from pydantic import BaseModel


class PizzaBase(BaseModel):
    nome: str
    descricao: str
    preco: float
    imagem: str | None = None
    disponivel: bool = True


class PizzaCreate(PizzaBase):
    pass


class PizzaResponse(PizzaBase):
    id: int

    class Config:
        from_attributes = True


class PizzaUpdate(BaseModel):
    nome: str | None = None
    descricao: str | None = None
    preco: float | None = None
    imagem: str | None = None
    disponivel: bool | None = None
    
from app.schemas.pizza import (
    PizzaCreate,
    PizzaResponse,
    PizzaUpdate
)
