"""Generate embeddings for products that don't have one yet.

Run inside the backend container/venv after the pgvector migration:
    python -m scripts.backfill_embeddings
"""
import argparse
import math
import time

from app.database.database import SessionLocal
from app.models.product import Product
from app.services.embeddings import embed_text, product_embedding_text


EMBEDDING_DELAY_SECONDS = 1.5


def main(delay_seconds: float = EMBEDDING_DELAY_SECONDS) -> None:
    db = SessionLocal()

    try:
        products = db.query(Product).filter(Product.embedding.is_(None)).all()

        for index, product in enumerate(products):
            if index > 0:
                time.sleep(delay_seconds)
            product.embedding = embed_text(
                product_embedding_text(product.name, product.description)
            )
            db.commit()
            print(f"Embedded: {product.name}", flush=True)

        print(f"Done. {len(products)} product(s) embedded.")
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--delay", type=float, default=EMBEDDING_DELAY_SECONDS,
                        help="Seconds to wait between requests (minimum 1.5)")
    args = parser.parse_args()
    if not math.isfinite(args.delay) or args.delay < EMBEDDING_DELAY_SECONDS:
        parser.error("--delay must be at least 1.5 seconds")
    main(args.delay)
