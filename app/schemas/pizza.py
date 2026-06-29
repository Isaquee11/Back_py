from pydantic import BaseModel


class PizzaBase(BaseModel):
    nome: str
    descricao: str
    preco: float
    imagem: str | None = None
    categoria: str = "pizza"
    destaque: bool = False
    popularidade: int = 99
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
    categoria: str | None = None
    destaque: bool | None = None
    popularidade: int | None = None
    disponivel: bool | None = None
