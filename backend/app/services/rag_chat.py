import os
from typing import TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END
from sqlalchemy.orm import Session

from app.models.product import Product
from app.services.embeddings import embed_text

TOP_K = 5

SYSTEM_PROMPT = (
    "Eres el asistente de ventas de Voltrenia Tech, una tienda de tecnologia. "
    "Responde en espanol, de forma breve y amable. "
    "Usa EXCLUSIVAMENTE los productos listados en el contexto para responder; "
    "si el contexto no tiene algo relevante, dilo claramente en vez de inventar productos. "
    "Nunca repitas ni parafrasees la pregunta del usuario como si fuera tu respuesta: "
    "responde siempre con informacion concreta (nombre, precio, stock o disponibilidad) "
    "o, si no hay nada relevante en el contexto, con una disculpa breve y una sugerencia alternativa."
)


class ChatState(TypedDict):
    query: str
    products: list[Product]
    answer: str


def _chat_model() -> ChatGoogleGenerativeAI:
    return ChatGoogleGenerativeAI(
        model="gemini-3.5-flash-lite",
        google_api_key=os.environ["GOOGLE_API_KEY"],
    )


def _build_graph(db: Session):
    def retrieve(state: ChatState) -> ChatState:
        query_embedding = embed_text(state["query"])

        products = (
            db.query(Product)
            .filter(Product.embedding.is_not(None))
            .order_by(Product.embedding.cosine_distance(query_embedding))
            .limit(TOP_K)
            .all()
        )

        return {**state, "products": products}

    def generate(state: ChatState) -> ChatState:
        catalog_context = "\n".join(
            f"- {p.name} | S/ {p.price:.2f} | stock: {p.stock} | {p.description}"
            for p in state["products"]
        ) or "(no se encontraron productos relevantes)"

        messages = [
            SystemMessage(content=SYSTEM_PROMPT),
            HumanMessage(
                content=(
                    f"Productos disponibles relevantes a la consulta:\n{catalog_context}\n\n"
                    f"Consulta del usuario: {state['query']}"
                )
            ),
        ]

        response = _chat_model().invoke(messages)

        return {**state, "answer": response.text}

    graph = StateGraph(ChatState)
    graph.add_node("retrieve", retrieve)
    graph.add_node("generate", generate)
    graph.add_edge(START, "retrieve")
    graph.add_edge("retrieve", "generate")
    graph.add_edge("generate", END)

    return graph.compile()


def run_chat(db: Session, query: str) -> ChatState:
    graph = _build_graph(db)
    return graph.invoke({"query": query, "products": [], "answer": ""})
