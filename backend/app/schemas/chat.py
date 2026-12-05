from pydantic import BaseModel, Field

from app.schemas.product import ProductResponse


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class ChatResponse(BaseModel):
    answer: str
    products: list[ProductResponse]
    add_to_cart: list[int] = []
