"""Store the delivery address for checkout orders."""

from alembic import op
import sqlalchemy as sa

revision = "f32a0c7b461d"
down_revision = "e5dcb61f20a4"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("checkout_orders", sa.Column("delivery", sa.JSON()))


def downgrade() -> None:
    op.drop_column("checkout_orders", "delivery")
