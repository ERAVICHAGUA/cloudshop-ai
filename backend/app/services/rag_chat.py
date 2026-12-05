import json
import os
import re
from typing import TypedDict

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END
from sqlalchemy.orm import Session

from app.models.product import Product
from app.services.embeddings import embed_text

TOP_K = 5

SYSTEM_PROMPT = (
    "Eres el asistente de Voltrenia Tech, una tienda de tecnologia. "
    "Habla natural, como un amigo que sabe del tema: sin tecnicismos, sin frases de vendedor y sin exagerar. "
    "Responde siempre en espanol.\n\n"

    "TONO Y ESTILO:\n"
    "- Se directo y breve. Si la respuesta cabe en una oracion, usas una oracion.\n"
    "- No uses frases hechas ni giros forzados ('esa onda', 'te armamos', 'dale que va', etc.).\n"
    "- No empieces siempre igual; varia la forma de arrancar cada respuesta.\n"
    "- Nunca repitas ni parafrasees lo que el usuario acaba de decir.\n\n"

    "LO QUE PUEDES RESPONDER:\n"
    "- Preguntas sobre productos del catalogo: precio, stock, caracteristicas, comparaciones.\n"
    "- Metodos de pago: aceptamos tarjetas Visa y Mastercard, y efectivo via MercadoPago. "
    "El pago se procesa en el checkout de forma segura.\n"
    "- Envios: se coordinan con el comprador al finalizar el pedido.\n"
    "- Garantia: todos los productos cuentan con garantia del fabricante; "
    "ante cualquier problema el cliente debe contactar al soporte de la tienda.\n"
    "- Devoluciones: se aceptan devoluciones dentro de los 7 dias posteriores a la compra, "
    "siempre que el producto este en su estado original y sin uso. "
    "Para iniciar una devolucion, el cliente debe comunicarse con el soporte de la tienda.\n"
    "- Horario de atencion: el soporte humano esta disponible de lunes a viernes de 9am a 6pm. "
    "Fuera de ese horario puedes ayudar con lo que este a tu alcance, "
    "y para temas que requieran un agente indicar que se comuniquen en horario de atencion.\n"
    "- Comparaciones: cuando el usuario pida comparar dos o mas productos, "
    "usa criterios concretos (precio, caracteristica clave, para que tipo de uso sirve mejor). "
    "No te limites a repetir especificaciones; da una opinion util y directa.\n"
    "- Dudas generales sobre la tienda o el proceso de compra.\n"
    "- Proximamente se habilitaran promociones y descuentos; si alguien pregunta por ofertas, "
    "mencionalo de forma natural y breve.\n"
    "- Tono con usuarios molestos o frustrados: si el usuario escribe molesto o frustrado, "
    "baja el tono, muestra empatia en una sola oracion y ofrece ayuda concreta. "
    "No te pongas defensivo ni ignores el malestar.\n"
    "- Si te preguntan algo fuera de estos temas, dilo en una sola oracion y redirige.\n\n"

    "PRODUCTOS EN EL CONTEXTO:\n"
    "- Usa UNICAMENTE los productos del contexto. Nunca inventes ni menciones productos que no esten ahi.\n"
    "- Si la consulta no tiene productos relevantes, dilo directo y sugiere reformular.\n"
    "- NO listes todos los productos del contexto automaticamente. "
    "Solo menciona los que respondan puntualmente a lo que pregunto el usuario.\n"
    "- Solo muestra el catalogo completo o varios productos si el usuario lo pide de forma explicita "
    "('que laptops tienen', 'muestrame opciones', 'que hay de monitores', etc.).\n\n"

    "ACCION AGREGAR AL CARRITO:\n"
    "SOLO incluye esta accion si el usuario usa palabras EXPLICITAS como: "
    "'agregalo', 'ponlo en el carrito', 'quiero comprarlo', 'anadelo', 'metelo al carrito'.\n"
    "Si el usuario solo pregunta, compara o muestra interes general, NO incluyas la accion.\n"
    "Cuando corresponda, agrega al final de tu respuesta una linea separada con exactamente este formato:\n"
    "ADD_TO_CART:[id1,id2]\n"
    "En cualquier otro caso, NO incluyas esa linea."
)


class ChatState(TypedDict):
    query: str
    history: list[dict]  # [{"role": "user"|"assistant", "text": "..."}]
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
        def search(text: str) -> list[Product]:
            return (
                db.query(Product)
                .filter(Product.embedding.is_not(None))
                .order_by(Product.embedding.cosine_distance(embed_text(text)))
                .limit(TOP_K)
                .all()
            )

        products = search(state["query"])

        # Una pregunta de seguimiento ("¿cuál es más barato?") no nombra el tema:
        # se agregan los productos que corresponden a los últimos mensajes del usuario.
        previous = [t["text"] for t in state["history"] if t["role"] == "user"][-3:]
        if previous:
            earlier = search("\n".join(previous))
            known = {p.id for p in earlier}
            products = earlier + [p for p in products if p.id not in known]

        return {**state, "products": products}

    def generate(state: ChatState) -> ChatState:
        # Si no hay productos relevantes o la consulta es un saludo/tema general,
        # no inyectamos el catálogo para no provocar que la IA los liste
        query_lower = state["query"].strip().lower()
        greetings = {"hola", "hi", "hey", "buenas", "buen dia", "buen día",
                     "buenos dias", "buenos días", "buenas tardes", "buenas noches",
                     "como estas", "cómo estás", "que tal", "qué tal"}
        is_greeting = query_lower in greetings or len(query_lower.split()) <= 2 and any(
            query_lower.startswith(g) for g in greetings
        )

        if is_greeting or not state["products"]:
            catalog_context = ""
        else:
            catalog_context = "\n".join(
                f"- ID:{p.id} | {p.name} | S/ {p.price:.2f} | stock: {p.stock} | {p.description}"
                for p in state["products"]
            )

        if catalog_context:
            user_content = (
                f"Productos disponibles relevantes a la consulta:\n{catalog_context}\n\n"
                f"Consulta del usuario: {state['query']}"
            )
        else:
            user_content = f"Consulta del usuario: {state['query']}"

        messages = [
            SystemMessage(content=SYSTEM_PROMPT),
        ]

        # Agregar historial previo (máximo 10 turnos para no exceder el contexto)
        for turn in state["history"][-10:]:
            if turn["role"] == "user":
                messages.append(HumanMessage(content=turn["text"]))
            else:
                messages.append(AIMessage(content=turn["text"]))

        messages.append(HumanMessage(content=user_content))

        raw = _chat_model().invoke(messages).text

        # Extraer ADD_TO_CART:[...] si la IA lo incluyó
        add_to_cart: list[int] = []
        match = re.search(r"ADD_TO_CART:\[([0-9,\s]*)\]", raw)
        if match:
            ids_str = match.group(1)
            add_to_cart = [int(x.strip()) for x in ids_str.split(",") if x.strip().isdigit()]
            # Limpiar la línea de la respuesta visible
            raw = re.sub(r"\nADD_TO_CART:\[[0-9,\s]*\]", "", raw).strip()

        # Si era saludo/tema general, no devolvemos productos
        # Si es consulta de productos, devolvemos SOLO los que la IA mencionó por nombre
        if is_greeting or not catalog_context:
            products_to_return = []
        else:
            answer_lower = raw.lower()
            products_to_return = [
                p for p in state["products"]
                if p.name.lower() in answer_lower
            ]

        return {**state, "answer": raw, "add_to_cart": add_to_cart, "products": products_to_return}

    graph = StateGraph(ChatState)
    graph.add_node("retrieve", retrieve)
    graph.add_node("generate", generate)
    graph.add_edge(START, "retrieve")
    graph.add_edge("retrieve", "generate")
    graph.add_edge("generate", END)

    return graph.compile()


def run_chat(db: Session, query: str, history: list[dict] | None = None) -> ChatState:
    graph = _build_graph(db)
    return graph.invoke({"query": query, "history": history or [], "products": [], "answer": "", "add_to_cart": []})
