"""seed initial product catalog

Revision ID: 8044b60304ca
Revises: ad957d2a68ca
Create Date: 2026-11-28 08:28:14.308176

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '8044b60304ca'
down_revision: Union[str, Sequence[str], None] = 'ad957d2a68ca'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


PRODUCTS = [
    {"id": 1, "name": "Laptop Lenovo IdeaPad", "description": "Laptop de 15 pulgadas para estudio y trabajo", "price": 2499.9, "stock": 12},
    {"id": 2, "name": "Mouse Logitech M185", "description": "Mouse inalambrico ergonomico", "price": 59.9, "stock": 40},
    {"id": 3, "name": "Teclado Redragon Kumara", "description": "Teclado mecanico para gaming", "price": 189.9, "stock": 25},
    {"id": 4, "name": "Monitor Samsung 24", "description": "Monitor Full HD de 24 pulgadas", "price": 549.9, "stock": 18},
    {"id": 5, "name": "Audifonos JBL Tune 520BT", "description": "Audifonos Bluetooth inalambricos", "price": 179.9, "stock": 30},
    {"id": 6, "name": "SSD Kingston 1TB", "description": "Unidad SSD de almacenamiento de 1TB", "price": 299.9, "stock": 20},
    {"id": 7, "name": "Webcam Logitech C920", "description": "Camara web Full HD para videollamadas", "price": 319.9, "stock": 15},
    {"id": 8, "name": "Mouse Pad XL", "description": "Alfombrilla extendida para escritorio", "price": 49.9, "stock": 50},
    {"id": 9, "name": "Hub USB-C 6 en 1", "description": "Adaptador multipuerto USB-C", "price": 129.9, "stock": 22},
    {"id": 10, "name": "Parlante Bluetooth Sony", "description": "Parlante portatil con conectividad Bluetooth", "price": 229.9, "stock": 16},
]


def _products_table():
    return sa.table(
        "products",
        sa.column("id", sa.Integer),
        sa.column("name", sa.String),
        sa.column("description", sa.String),
        sa.column("price", sa.Float),
        sa.column("stock", sa.Integer),
    )


def upgrade() -> None:
    """Seed the initial product catalog (idempotent - skips rows that already exist)."""
    products_table = _products_table()

    insert_stmt = postgresql.insert(products_table).on_conflict_do_nothing(
        index_elements=["id"]
    )
    op.execute(insert_stmt.values(PRODUCTS))

    # Explicit ids were inserted above, so the id sequence must be advanced
    # past them or the next ORM-side insert would collide.
    op.execute(
        "SELECT setval(pg_get_serial_sequence('products', 'id'), "
        "COALESCE((SELECT MAX(id) FROM products), 1))"
    )


def downgrade() -> None:
    """Remove the seeded product catalog."""
    products_table = _products_table()
    seeded_ids = [product["id"] for product in PRODUCTS]

    op.execute(products_table.delete().where(products_table.c.id.in_(seeded_ids)))
