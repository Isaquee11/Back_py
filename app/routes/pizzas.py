from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.pizza import Pizza
from app.schemas.pizza import (
    PizzaCreate,
    PizzaResponse,
    PizzaUpdate
)

router = APIRouter(
    prefix="/api/pizzas",
    tags=["Pizzas"]
)


@router.post("/", response_model=PizzaResponse)
def criar_pizza(pizza: PizzaCreate, db: Session = Depends(get_db)):
    nova_pizza = Pizza(
        nome=pizza.nome,
        descricao=pizza.descricao,
        preco=pizza.preco,
        imagem=pizza.imagem,
        disponivel=pizza.disponivel
    )

    db.add(nova_pizza)
    db.commit()
    db.refresh(nova_pizza)

    return nova_pizza

@router.get("/", response_model=list[PizzaResponse])
def listar_pizzas(db: Session = Depends(get_db)):
    pizzas = db.query(Pizza).all()
    return pizzas

@router.get("/{pizza_id}", response_model=PizzaResponse)
def buscar_pizza(pizza_id: int, db: Session = Depends(get_db)):
    pizza = db.query(Pizza).filter(Pizza.id == pizza_id).first()

    if pizza is None:
        raise HTTPException(
            status_code=404,
            detail="Pizza nao encontrada"
        )

    return pizza

@router.put("/{pizza_id}", response_model=PizzaResponse)
def atualizar_pizza(
    pizza_id: int,
    dados: PizzaUpdate,
    db: Session = Depends(get_db)
):
    pizza = db.query(Pizza).filter(
        Pizza.id == pizza_id
    ).first()

    if pizza is None:
        raise HTTPException(
            status_code=404,
            detail="Pizza nao encontrada"
        )

    for campo, valor in dados.model_dump(
        exclude_unset=True
    ).items():
        setattr(pizza, campo, valor)

    db.commit()
    db.refresh(pizza)

    return pizza

@router.delete("/{pizza_id}")
def deletar_pizza(
    pizza_id: int,
    db: Session = Depends(get_db)
):
    pizza = db.query(Pizza).filter(
        Pizza.id == pizza_id
    ).first()

    if pizza is None:
        raise HTTPException(
            status_code=404,
            detail="Pizza nao encontrada"
        )

    db.delete(pizza)
    db.commit()

    return {
        "message": "Pizza removida com sucesso"
    }
