import hashlib
import hmac
import json
import os
from datetime import datetime, timezone
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from fastapi import HTTPException, Request as WebhookRequest


def checkout_origin() -> str:
    origin = os.getenv("CHECKOUT_PUBLIC_URL", "").rstrip("/")
    try:
        url = urlsplit(origin)
        valid = url.scheme == "https" and url.hostname and not (
            url.username or url.password or url.path or url.query or url.fragment
        )
    except ValueError:
        valid = False
    if valid and os.getenv("MERCADO_PAGO_ACCESS_TOKEN") and os.getenv("MERCADO_PAGO_WEBHOOK_SECRET"):
        return origin
    raise HTTPException(503, "El pago en línea aún no está habilitado.")


def mercado_pago_request(path: str, payload: dict | None = None) -> dict:
    token = os.environ["MERCADO_PAGO_ACCESS_TOKEN"]
    request = Request(
        f"https://api.mercadopago.com{path}",
        data=json.dumps(payload).encode() if payload is not None else None,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=10) as response:
            return json.load(response)
    except (URLError, TimeoutError, ValueError) as error:
        raise HTTPException(502, "No pudimos conectar con Mercado Pago. Intenta de nuevo.") from error


def test_mode() -> bool:
    return os.getenv("MERCADO_PAGO_TEST_MODE", "true").lower() != "false"


def create_preference(origin: str, order_id: str, items: list[dict], expires_at: int) -> str:
    return_url = f"{origin}/?checkout_order={order_id}"
    preference = mercado_pago_request("/checkout/preferences", {
        "external_reference": order_id,
        "items": [
            {
                "id": str(item["product_id"]),
                "title": item["name"],
                "quantity": item["quantity"],
                "currency_id": "PEN",
                "unit_price": item["unit_cents"] / 100,
            }
            for item in items
        ],
        "notification_url": f"{origin}/api/checkout/mercado-pago/webhook?source_news=webhooks",
        "back_urls": dict.fromkeys(("success", "pending", "failure"), return_url),
        "auto_return": "approved",
        "expires": True,
        "expiration_date_to": datetime.fromtimestamp(expires_at, timezone.utc).isoformat(timespec="milliseconds"),
    })
    url = preference.get("sandbox_init_point" if test_mode() else "init_point") or ""
    parsed = urlsplit(url)
    if parsed.scheme != "https" or not parsed.hostname or not any(
        parsed.hostname.endswith(f".mercadopago.{domain}")
        for domain in ("com", "com.pe")
    ):
        raise HTTPException(502, "Mercado Pago no devolvió una dirección de pago válida.")
    return url


def signed_payment_id(request: WebhookRequest) -> str:
    payment_id = request.query_params.get("data.id", "")
    request_id = request.headers.get("x-request-id", "")
    signature = dict(
        part.strip().split("=", 1)
        for part in request.headers.get("x-signature", "").split(",")
        if "=" in part
    )
    timestamp = signature.get("ts", "")
    if not (payment_id.isascii() and payment_id.isdigit() and request_id and timestamp.isdigit()):
        raise HTTPException(401, "Firma inválida.")
    secret = os.environ["MERCADO_PAGO_WEBHOOK_SECRET"].encode()
    manifest = f"id:{payment_id};request-id:{request_id};ts:{timestamp};".encode()
    expected = hmac.new(secret, manifest, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected.encode(), signature.get("v1", "").encode()):
        raise HTTPException(401, "Firma inválida.")
    return payment_id
