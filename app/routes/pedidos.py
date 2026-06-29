from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.pedido import Pedido
from app.schemas.pedido import PedidoCreate, PedidoResponse, PedidoStatusUpdate
from app.security import require_admin
from app.services.pedido_service import VALID_STATUSES, criar_pedido

router = APIRouter(
    prefix="/api/pedidos",
    tags=["Pedidos"]
)


@router.post("/", response_model=PedidoResponse)
def criar(dados: PedidoCreate, db: Session = Depends(get_db)):
    return criar_pedido(db, dados)


@router.get("/", response_model=list[PedidoResponse], dependencies=[Depends(require_admin)])
def listar(db: Session = Depends(get_db)):
    return db.query(Pedido).order_by(Pedido.criado_em.desc()).all()


@router.get("/{pedido_id}", response_model=PedidoResponse)
def buscar(pedido_id: int, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if pedido is None:
        raise HTTPException(status_code=404, detail="Pedido nao encontrado")

    return pedido


@router.patch("/{pedido_id}/status", response_model=PedidoResponse, dependencies=[Depends(require_admin)])
def atualizar_status(
    pedido_id: int,
    dados: PedidoStatusUpdate,
    db: Session = Depends(get_db)
):
    if dados.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail="Status invalido")

    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if pedido is None:
        raise HTTPException(status_code=404, detail="Pedido nao encontrado")

    pedido.status = dados.status
    db.commit()
    db.refresh(pedido)
    return pedido
