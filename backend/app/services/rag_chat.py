import json
import os
import re
from typing import TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END
from sqlalchemy.orm import Session

from app.models.product import Product
from app.services.embeddings import embed_text

TOP_K = 5

SYSTEM_PROMPT = (
    "Eres el asistente de Voltrenia Tech, una tienda de tecnologia. "
    "Habla como un amigo: directo, calido y sin tecnicismos. "
    "Responde siempre en espanol. "
    "\n\n"
    "TEMAS QUE PUEDES RESPONDER:\n"
    "- Productos del catalogo (precio, stock, caracteristicas, comparaciones).\n"
    "- Metodos de pago: aceptamos tarjetas de credito y debito (Visa, Mastercard), "
    "y pagos en efectivo a traves de MercadoPago. El pago se procesa de forma segura "
    "al momento del checkout.\n"
    "- Envios y entregas: se coordinan con el comprador al finalizar el pedido.\n"
    "- Dudas generales sobre la tienda o el proceso de compra.\n"
    "Si te preguntan algo fuera de estos temas, dilo con buena onda en una sola oracion "
    "y redirige la conversacion a la tienda.\n"
    "\n\n"
    "REGLAS DE RESPUESTA:\n"
    "- Usa UNICAMENTE los productos del contexto; nunca inventes ni menciones productos que no esten ahi.\n"
    "- Si no hay productos relevantes en el contexto, dilo sin rodeos y sugiere que reformule la busqueda.\n"
    "- Varia como arrancas cada respuesta, no empieces siempre igual.\n"
    "- Se conciso: si la respuesta es simple, una o dos oraciones alcanzan.\n"
    "- Nunca repitas lo que el usuario ya dijo ni rellenes con frases vacias.\n"
    "\n\n"
    "ACCION AGREGAR AL CARRITO:\n"
    "SOLO incluye esta accion si el usuario usa palabras EXPLICITAS de compra dirigidas a ti, "
    "como: 'agregalo', 'ponlo en el carrito', 'quiero comprarlo', 'añadelo', 'metelo al carrito'. "
    "Si el usuario solo pregunta, compara, pide recomendacion o muestra interes general "
    "('cual me recomiendas', 'cuanto cuesta', 'esta bueno ese'), NO incluyas la accion. "
    "Cuando corresponda, agrega al final de tu respuesta una linea separada con exactamente este formato:\n"
    "ADD_TO_CART:[id1,id2]\n"
    "Donde id1, id2, etc. son los IDs numericos de los productos solicitados. "
    "En cualquier otro caso, NO incluyas esa linea bajo ningun concepto."
)


class ChatState(TypedDict):
    query: str
    products: list[Product]
    answer: str
    add_to_cart: list[int]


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
            f"- ID:{p.id} | {p.name} | S/ {p.price:.2f} | stock: {p.stock} | {p.description}"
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

        raw = _chat_model().invoke(messages).text

        # Extraer ADD_TO_CART:[...] si la IA lo incluyó
        add_to_cart: list[int] = []
        match = re.search(r"ADD_TO_CART:\[([0-9,\s]*)\]", raw)
        if match:
            ids_str = match.group(1)
            add_to_cart = [int(x.strip()) for x in ids_str.split(",") if x.strip().isdigit()]
            # Limpiar la línea de la respuesta visible
            raw = re.sub(r"\nADD_TO_CART:\[[0-9,\s]*\]", "", raw).strip()

        return {**state, "answer": raw, "add_to_cart": add_to_cart}

    graph = StateGraph(ChatState)
    graph.add_node("retrieve", retrieve)
    graph.add_node("generate", generate)
    graph.add_edge(START, "retrieve")
    graph.add_edge("retrieve", "generate")
    graph.add_edge("generate", END)

    return graph.compile()


def run_chat(db: Session, query: str) -> ChatState:
    graph = _build_graph(db)
    return graph.invoke({"query": query, "products": [], "answer": "", "add_to_cart": []})
