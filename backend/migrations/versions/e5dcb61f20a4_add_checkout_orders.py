"""Store checkout orders and confirmed provider payments."""

from alembic import op
import sqlalchemy as sa

revision = "e5dcb61f20a4"
down_revision = "c3a1d9e5f201"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "checkout_orders",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("request_id", sa.Uuid(), nullable=False),
        sa.Column("items", sa.JSON(), nullable=False),
        sa.Column("total_cents", sa.Integer(), nullable=False),
        sa.Column("test_mode", sa.Boolean(), nullable=False),
        sa.Column("expires_at", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(), nullable=False),
        sa.Column("checkout_url", sa.String()),
        sa.Column("payment_id", sa.String()),
        sa.UniqueConstraint("user_id", "request_id"),
        sa.UniqueConstraint("payment_id"),
    )
    op.create_index("ix_checkout_orders_expires_at", "checkout_orders", ["expires_at"])


def downgrade() -> None:
    op.drop_table("checkout_orders")
