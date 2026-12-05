import logging
import time
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app.api.auth import get_current_user
from app.database.database import get_db
from app.models.checkout import CheckoutOrder
from app.models.product import Product
from app.models.user import User
from app.schemas.checkout import CheckoutRequest, CheckoutSession, CheckoutStatus
from app.services import mercado_pago

router = APIRouter(prefix="/api/checkout", tags=["Checkout"])
logger = logging.getLogger(__name__)
CHECKOUT_TTL_SECONDS = 30 * 60


def cents(amount) -> int:
    return int((Decimal(str(amount)) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


@router.get("/availability")
def availability():
    try:
        mercado_pago.checkout_origin()
    except HTTPException:
        return {"enabled": False}
    return {"enabled": True}


@router.post("/", response_model=CheckoutSession)
def start_checkout(
    data: CheckoutRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    origin = mercado_pago.checkout_origin()
    if data.delivery is None:
        raise HTTPException(422, "Completa los datos de entrega.")
    delivery = data.delivery.model_dump()
    quantities = Counter()
    for item in data.items:
        quantities[item.product_id] += item.quantity

    db.query(User.id).filter(User.id == user.id).with_for_update().one()
    now = int(time.time())
    test = mercado_pago.test_mode()
    existing = db.query(CheckoutOrder).filter_by(user_id=user.id, request_id=data.request_id).first()
    if existing:
        previous = {item["product_id"]: item["quantity"] for item in existing.items}
        if (
            previous != quantities
            or existing.delivery != delivery
            or existing.status != "pending"
            or existing.test_mode != test
            or existing.expires_at <= now
        ):
            raise HTTPException(409, "Esta sesión de pago ya fue utilizada.")
        return CheckoutSession(order_id=existing.id, checkout_url=existing.checkout_url)

    products = db.query(Product).filter(Product.id.in_(quantities)).order_by(Product.id).with_for_update().all()
    if len(products) != len(quantities):
        raise HTTPException(409, "Un producto ya no está disponible en el catálogo.")

    reserved = Counter()
    if not test:
        holds = db.query(CheckoutOrder.items).filter(
            CheckoutOrder.test_mode.is_(False),
            CheckoutOrder.payment_id.is_(None),
            CheckoutOrder.expires_at > now,
        )
        for (held_items,) in holds:
            for item in held_items:
                reserved[item["product_id"]] += item["quantity"]

    items = []
    for product in products:
        quantity = quantities[product.id]
        unit_cents = cents(product.price)
        if quantity > product.stock - reserved[product.id] or unit_cents <= 0:
            raise HTTPException(409, f"Revisa la disponibilidad de {product.name}.")
        items.append({
            "product_id": product.id,
            "name": product.name,
            "quantity": quantity,
            "unit_cents": unit_cents,
        })

    order_id = uuid4()
    expires_at = now + CHECKOUT_TTL_SECONDS
    url = mercado_pago.create_preference(origin, str(order_id), items, expires_at)
    db.add(CheckoutOrder(
        id=order_id,
        request_id=data.request_id,
        user_id=user.id,
        items=items,
        delivery=delivery,
        total_cents=sum(item["unit_cents"] * item["quantity"] for item in items),
        checkout_url=url,
        status="pending",
        test_mode=test,
        expires_at=expires_at,
    ))
    db.commit()
    return CheckoutSession(order_id=order_id, checkout_url=url)


@router.get("/orders/{order_id}", response_model=CheckoutStatus)
def order_status(
    order_id: UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.query(CheckoutOrder).filter_by(id=order_id, user_id=user.id).first()
    if order is None:
        raise HTTPException(404, "No encontramos este pedido.")
    status = order.status
    if status == "pending" and order.expires_at <= int(time.time()):
        status = "expired"
    return CheckoutStatus(order_id=order.id, status=status, items=order.items)


@router.post("/mercado-pago/webhook")
def payment_notification(request: Request, event: dict, db: Session = Depends(get_db)):
    mercado_pago.checkout_origin()
    if event.get("type") != "payment":
        return Response()
    payment_id = mercado_pago.signed_payment_id(request)
    payment = mercado_pago.mercado_pago_request(f"/v1/payments/{payment_id}")
    try:
        order_id = UUID(payment.get("external_reference") or "")
    except ValueError:
        return Response()

    order = db.query(CheckoutOrder).filter_by(id=order_id).with_for_update().first()
    if order is None:
        return Response()
    if (
        str(payment.get("id")) != payment_id
        or payment.get("currency_id") != "PEN"
        or payment.get("live_mode") is not (not order.test_mode)
        or Decimal(str(payment.get("transaction_amount") or 0)) != Decimal(order.total_cents) / 100
    ):
        logger.error("Mercado Pago payment %s did not match order %s", payment_id, order_id)
        raise HTTPException(422, "El pago recibido no coincide con el pedido.")

    status = payment.get("status")
    if order.payment_id:
        if order.payment_id != payment_id and status == "approved":
            logger.error("Additional approved payment %s for order %s", payment_id, order_id)
        if order.payment_id == payment_id and status in ("refunded", "charged_back"):
            order.status = "refunded"
            db.commit()
        return Response()
    if status in ("rejected", "cancelled"):
        order.status = "rejected"
    elif status == "approved":
        quantities = {item["product_id"]: item["quantity"] for item in order.items}
        products = db.query(Product).filter(
            Product.id.in_(quantities)
        ).order_by(Product.id).with_for_update().all()
        order.payment_id = payment_id
        if order.test_mode:
            order.status = "test_paid"
        elif len(products) != len(quantities) or any(
            product.stock < quantities[product.id] for product in products
        ):
            order.status = "paid_review"
            logger.error("Insufficient stock for paid checkout order %s", order_id)
        else:
            for product in products:
                product.stock -= quantities[product.id]
            order.status = "paid"
    db.commit()
    return Response()
