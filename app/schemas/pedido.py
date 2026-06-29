from datetime import datetime

from pydantic import BaseModel, Field


class PedidoItemCreate(BaseModel):
    id: int | str | None = None
    nome: str
    tamanho: str = "Grande"
    extras: list[dict] = Field(default_factory=list)
    observacoes: str | None = None
    quantidade: int = Field(default=1, ge=1)
    preco: float = Field(ge=0)


class PedidoCreate(BaseModel):
    cliente_nome: str = Field(min_length=2)
    cliente_telefone: str = Field(min_length=8)
    endereco: str = Field(min_length=5)
    forma_pagamento: str = "Pix"
    observacoes: str | None = None
    itens: list[PedidoItemCreate] = Field(min_length=1)


class PedidoItemResponse(BaseModel):
    id: int
    pizza_id: int | None
    nome: str
    tamanho: str
    extras: str | None
    observacoes: str | None
    quantidade: int
    preco_unitario: float
    total: float

    class Config:
        from_attributes = True


class PedidoResponse(BaseModel):
    id: int
    cliente_nome: str
    cliente_telefone: str
    endereco: str
    forma_pagamento: str
    observacoes: str | None
    status: str
    subtotal: float
    entrega: float
    desconto: float
    total: float
    criado_em: datetime
    atualizado_em: datetime
    itens: list[PedidoItemResponse]

    class Config:
        from_attributes = True


class PedidoStatusUpdate(BaseModel):
    status: str
