from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.rag_chat import run_chat

router = APIRouter(
    prefix="/api/chat",
    tags=["Chat"],
)


@router.post("/", response_model=ChatResponse)
def chat(data: ChatRequest, db: Session = Depends(get_db)):
    history = [turn.model_dump() for turn in data.history]
    result = run_chat(db, data.message, history)

    return ChatResponse(answer=result["answer"], products=result["products"], add_to_cart=result["add_to_cart"])
