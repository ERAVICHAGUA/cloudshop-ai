from pgvector.sqlalchemy import Vector
from sqlalchemy import Column, Integer, String, Float
from app.database.database import Base

EMBEDDING_DIM = 768


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    stock = Column(Integer, nullable=False)
    embedding = Column(Vector(EMBEDDING_DIM), nullable=True) 