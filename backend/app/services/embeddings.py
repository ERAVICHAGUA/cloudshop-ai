import os

from langchain_google_genai import GoogleGenerativeAIEmbeddings

_embeddings_model: GoogleGenerativeAIEmbeddings | None = None


def _get_model() -> GoogleGenerativeAIEmbeddings:
    global _embeddings_model

    if _embeddings_model is None:
        _embeddings_model = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001",
            google_api_key=os.environ["GOOGLE_API_KEY"],
            output_dimensionality=768,
        )

    return _embeddings_model


def embed_text(text: str) -> list[float]:
    return _get_model().embed_query(text)


def product_embedding_text(name: str, description: str) -> str:
    return f"{name}. {description}"
