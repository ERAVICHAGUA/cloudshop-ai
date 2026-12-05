from pydantic import BaseModel, Field

from app.schemas.product import ProductResponse


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    text: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[ChatMessage] = []


class ChatResponse(BaseModel):
    answer: str
    products: list[ProductResponse]
    add_to_cart: list[int] = []
