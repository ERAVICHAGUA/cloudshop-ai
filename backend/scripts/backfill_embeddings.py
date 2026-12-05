"""Generate embeddings for products that don't have one yet.

Run inside the backend container/venv after the pgvector migration:
    python -m scripts.backfill_embeddings
"""
import time

from app.database.database import SessionLocal
from app.models.product import Product
from app.services.embeddings import embed_text, product_embedding_text


EMBEDDING_DELAY_SECONDS = 1.5


def main() -> None:
    db = SessionLocal()

    try:
        products = db.query(Product).filter(Product.embedding.is_(None)).all()

        for index, product in enumerate(products):
            if index > 0:
                time.sleep(EMBEDDING_DELAY_SECONDS)
            product.embedding = embed_text(
                product_embedding_text(product.name, product.description)
            )
            db.commit()
            print(f"Embedded: {product.name}", flush=True)

        print(f"Done. {len(products)} product(s) embedded.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
