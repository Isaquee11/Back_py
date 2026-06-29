from sqlalchemy import Column, Integer, String, Float, Boolean

from app.database.connection import Base


class Pizza(Base):
    __tablename__ = "pizzas"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    descricao = Column(String, nullable=False)
    preco = Column(Float, nullable=False)
    imagem = Column(String, nullable=True)
    categoria = Column(String, nullable=False, default="pizza")
    destaque = Column(Boolean, default=False)
    popularidade = Column(Integer, default=99)
    disponivel = Column(Boolean, default=True)
