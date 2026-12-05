"""Add demo electronics to the product catalog."""

from alembic import op
import sqlalchemy as sa


revision = "8c9314a2d7bc"
down_revision = "f32a0c7b461d"
branch_labels = None
depends_on = None

PRODUCTS = (
    ("Laptop 14” Ryzen 5",
     "Laptop de 14 pulgadas con procesador Ryzen 5, 16 GB de RAM y SSD de 512 GB para estudiar y trabajar.", 2199.90, 14),
    ("Laptop 15.6” Core i7",
     "Laptop de 15.6 pulgadas con procesador Core i7, 16 GB de RAM y SSD de 1 TB para trabajo y multitarea.", 3299.90, 8),
    ("Monitor IPS 27” QHD",
     "Monitor de 27 pulgadas con pantalla IPS, resolución 2560 × 1440, HDMI y DisplayPort.", 929.90, 12),
    ("Monitor 24” Full HD 100 Hz",
     "Monitor de 24 pulgadas y 100 Hz con entrada HDMI para oficina, estudios y entretenimiento.", 479.90, 16),
    ("Mouse inalámbrico silencioso",
     "Mouse compacto de clic silencioso con receptor USB para oficina, estudio y viajes.", 79.90, 35),
    ("Teclado mecánico TKL RGB",
     "Teclado mecánico de 87 teclas con distribución en español, retroiluminación RGB y conexión USB.", 219.90, 20),
    ("Webcam Full HD con micrófono",
     "Cámara web USB de 1080p con micrófono integrado y soporte para colocar sobre el monitor.", 159.90, 18),
    ("Audífonos Bluetooth con cancelación de ruido",
     "Audífonos inalámbricos de diadema con cancelación activa de ruido, micrófono y carga USB-C.", 259.90, 24),
    ("Parlante Bluetooth resistente a salpicaduras",
     "Parlante portátil con Bluetooth, batería recargable y resistencia a salpicaduras para uso al aire libre.", 139.90, 22),
    ("SSD NVMe 2 TB",
     "Unidad SSD interna de 2 TB, formato M.2 2280 e interfaz PCIe para equipos compatibles.", 519.90, 14),
    ("SSD SATA 500 GB",
     "Unidad SSD interna de 500 GB y 2.5 pulgadas con interfaz SATA para ampliar laptops y PC compatibles.", 159.90, 28),
    ("Hub USB-C 8 en 1",
     "Concentrador USB-C con HDMI, Ethernet, lectores de tarjetas, puertos USB y carga Power Delivery.", 199.90, 18),
    ("Mouse pad XXL antideslizante",
     "Alfombrilla de 90 × 40 cm con base antideslizante y bordes cosidos para teclado y mouse.", 69.90, 32),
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
        values = sa.select(
            sa.literal(name),
            sa.literal(description),
            sa.literal(price),
            sa.literal(stock),
        ).where(~sa.exists(sa.select(1).where(products.c.name == name)))
        op.execute(products.insert().from_select(
            ["name", "description", "price", "stock"],
            values,
        ))


def downgrade() -> None:
    # Keep catalog rows because their product IDs can already appear in orders.
    pass
