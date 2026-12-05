from uuid import UUID

from pydantic import BaseModel, Field


class CheckoutItem(BaseModel):
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0, le=1000)


class CheckoutRequest(BaseModel):
    request_id: UUID
    items: list[CheckoutItem] = Field(min_length=1, max_length=100)


class CheckoutSession(BaseModel):
    order_id: UUID
    checkout_url: str


class CheckoutStatus(BaseModel):
    order_id: UUID
    status: str
    items: list[CheckoutItem]
