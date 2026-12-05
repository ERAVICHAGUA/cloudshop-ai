"""Generate embeddings for products that don't have one yet.

Run inside the backend container/venv after the pgvector migration:
    python -m scripts.backfill_embeddings
"""
from app.database.database import SessionLocal
from app.models.product import Product
from app.services.embeddings import embed_text, product_embedding_text


def main() -> None:
    db = SessionLocal()

    try:
        products = db.query(Product).filter(Product.embedding.is_(None)).all()

        for product in products:
            product.embedding = embed_text(
                product_embedding_text(product.name, product.description)
            )
            print(f"Embedded: {product.name}")

        db.commit()
        print(f"Done. {len(products)} product(s) embedded.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
