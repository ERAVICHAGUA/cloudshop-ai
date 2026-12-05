from sqlalchemy import Boolean, Column, ForeignKey, Integer, JSON, String, Uuid, UniqueConstraint

from app.database.database import Base


class CheckoutOrder(Base):
    __tablename__ = "checkout_orders"
    __table_args__ = (UniqueConstraint("user_id", "request_id"),)

    id = Column(Uuid, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    request_id = Column(Uuid, nullable=False)
    items = Column(JSON, nullable=False)
    delivery = Column(JSON)
    total_cents = Column(Integer, nullable=False)
    test_mode = Column(Boolean, nullable=False)
    expires_at = Column(Integer, nullable=False, index=True)
    status = Column(String, nullable=False)
    checkout_url = Column(String)
    payment_id = Column(String, unique=True)
