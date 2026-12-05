from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, Field, StringConstraints


class CheckoutItem(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0, le=1000)


class CheckoutDelivery(BaseModel):
    address: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
    district: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
    city: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]


class CheckoutRequest(BaseModel):
    request_id: UUID
    items: list[CheckoutItem] = Field(min_length=1, max_length=100)
    delivery: CheckoutDelivery | None = None


class CheckoutSession(BaseModel):
    order_id: UUID
    checkout_url: str


class CheckoutStatus(BaseModel):
    order_id: UUID
    status: str
    items: list[CheckoutItem]
