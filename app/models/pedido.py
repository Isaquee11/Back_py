
from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Pedido(Base):
    __tablename__ = "pedidos"

    id = Column(Integer, primary_key=True, index=True)
    cliente_nome = Column(String, nullable=False)
    cliente_telefone = Column(String, nullable=False)
    endereco = Column(String, nullable=False)
    forma_pagamento = Column(String, nullable=False, default="Pix")
    observacoes = Column(Text, nullable=True)
    status = Column(String, nullable=False, default="Recebido")
    subtotal = Column(Float, nullable=False, default=0)
    entrega = Column(Float, nullable=False, default=0)
    desconto = Column(Float, nullable=False, default=0)
    total = Column(Float, nullable=False, default=0)
    criado_em = Column(DateTime, nullable=False, default=datetime.utcnow)
    atualizado_em = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    itens = relationship(
        "PedidoItem",
        back_populates="pedido",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class PedidoItem(Base):
    __tablename__ = "pedido_itens"

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id"), nullable=False)
    pizza_id = Column(Integer, ForeignKey("pizzas.id"), nullable=True)
    nome = Column(String, nullable=False)
    tamanho = Column(String, nullable=False, default="Grande")
    extras = Column(Text, nullable=True)
    observacoes = Column(Text, nullable=True)
    quantidade = Column(Integer, nullable=False, default=1)
    preco_unitario = Column(Float, nullable=False)
    total = Column(Float, nullable=False)

    pedido = relationship("Pedido", back_populates="itens")
    pizza = relationship("Pizza")
