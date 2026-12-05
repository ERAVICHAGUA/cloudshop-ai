"""Add Samsung phones and wireless headphones to the storefront."""

import sqlalchemy as sa
from alembic import op


revision = "f28b03d1ca76"
down_revision = "d17e92c5b834"
branch_labels = None
depends_on = None

PRODUCTS = (
    ("Samsung Galaxy A36 5G 128 GB",
     "Celular 5G con pantalla Super AMOLED de 6,7 pulgadas, 128 GB y batería de 5 000 mAh. La pantalla de hasta 120 Hz hace más fluido el desplazamiento al navegar y leer.", 1099.90, 14),
    ("Samsung Galaxy S24 FE 128 GB",
     "Celular con pantalla Dynamic AMOLED 2X de 6,7 pulgadas y chip Exynos 2400e. Cuenta con un teleobjetivo de 3× para retratos y para acercarte a sujetos distantes.", 1999.90, 9),
    ("Audífonos inalámbricos Samsung Galaxy Buds FE",
     "Audífonos Bluetooth compactos con aletas de ajuste, cancelación activa de ruido y modo ambiente. El estuche permite recargarlos entre trayectos.", 349.90, 14),
    ("Audífonos inalámbricos JBL Wave Buds 2",
     "Audífonos Bluetooth de botón con cancelación activa y control del sonido ambiente. Úsalos para escuchar música o atender llamadas y guárdalos en su estuche de carga al terminar.", 249.90, 18),
    ("Audífonos inalámbricos JBL Tune 770NC",
     "Audífonos Bluetooth plegables que cubren la oreja, con cancelación activa adaptativa. La conexión multipunto facilita alternar entre el celular y la computadora.", 469.90, 12),
)


def upgrade() -> None:
    products = sa.table(
        "products",
        sa.column("name", sa.String),
        sa.column("description", sa.String),
        sa.column("price", sa.Float),
        sa.column("stock", sa.Integer),
    )
    for name, description, price, stock in PRODUCTS:
        item = sa.select(
            sa.literal(name), sa.literal(description), sa.literal(price), sa.literal(stock),
        ).where(~sa.exists(sa.select(1).where(products.c.name == name)))
        op.execute(products.insert().from_select(["name", "description", "price", "stock"], item))


def downgrade() -> None:
    # Keep product IDs referenced by existing orders.
    pass
