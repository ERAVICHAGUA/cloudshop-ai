"""Add phones, tablets and travel accessories to the storefront."""

from alembic import op
import sqlalchemy as sa


revision = "d17e92c5b834"
down_revision = "a7f14d08c2e6"
branch_labels = None
depends_on = None

PRODUCTS = (
    ("Apple iPhone 15 128 GB",
     "iPhone de 6,1 pulgadas con pantalla Super Retina XDR, chip A16 Bionic y 128 GB. El puerto USB-C facilita usar el mismo cable de carga que otros equipos y la cámara principal de 48 MP permite sacar fotos con encuadre de 2×.", 2799.90, 10),
    ("Apple iPhone 16 128 GB",
     "iPhone con chip A18, pantalla OLED de 6,1 pulgadas y 128 GB. Incluye un botón de Acción configurable y un control dedicado de cámara para abrirla y ajustar el encuadre con rapidez.", 3299.90, 8),
    ("Samsung Galaxy A55 5G 128 GB",
     "Celular Android con pantalla Super AMOLED de 6,6 pulgadas y hasta 120 Hz. Su cámara principal de 50 MP con estabilización óptica ayuda al grabar en movimiento, y los 128 GB dan espacio para aplicaciones y fotos.", 1299.90, 16),
    ("Apple iPad 11″ A16 Wi‑Fi 128 GB",
     "Tablet Wi‑Fi con chip A16, pantalla Liquid Retina de 11 pulgadas y 128 GB de almacenamiento. Su formato permite revisar PDFs, hacer videollamadas y tomar apuntes con un Apple Pencil compatible.", 1799.90, 10),
    ("Samsung Galaxy Tab A9+ Wi‑Fi 64 GB",
     "Tablet Android con pantalla de 11 pulgadas, frecuencia de hasta 90 Hz y 64 GB. Está pensada para ver contenido, leer y estudiar en casa. Admite ampliar el espacio de archivos con una tarjeta microSD compatible.", 679.90, 14),
    ("Xiaomi Smart Band 9",
     "Pulsera de actividad ligera con pantalla táctil AMOLED de 1,62 pulgadas. Puedes consultar entrenamientos y notificaciones en la muñeca y revisar el registro de actividad desde la app Mi Fitness.", 149.90, 22),
    ("Batería portátil USB-C 20 000 mAh",
     "Batería portátil de 20 000 mAh con salida USB-C para recargar un celular o un accesorio durante el viaje. El puerto USB-A ofrece una segunda opción para cables y equipos que todavía usan ese conector.", 129.90, 24),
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
    # Existing orders can reference the product IDs allocated by the database.
    pass
