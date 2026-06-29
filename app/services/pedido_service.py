import json

from sqlalchemy.orm import Session

from app.models.pedido import Pedido, PedidoItem
from app.models.pizza import Pizza
from app.schemas.pedido import PedidoCreate


VALID_STATUSES = [
    "Recebido",
    "Em preparo",
    "Saiu para entrega",
    "Entregue",
    "Cancelado",
]


def calcular_totais(itens):
    subtotal = sum(item.preco * item.quantidade for item in itens)
    entrega = 0 if subtotal >= 50 else 6
    desconto = 5 if subtotal >= 75 else 0
    total = max(subtotal + entrega - desconto, 0)

    return subtotal, entrega, desconto, total


def criar_pedido(db: Session, dados: PedidoCreate) -> Pedido:
    subtotal, entrega, desconto, total = calcular_totais(dados.itens)
    pedido = Pedido(
        cliente_nome=dados.cliente_nome.strip(),
        cliente_telefone=dados.cliente_telefone.strip(),
        endereco=dados.endereco.strip(),
        forma_pagamento=dados.forma_pagamento.strip() or "Pix",
        observacoes=(dados.observacoes or "").strip() or None,
        subtotal=subtotal,
        entrega=entrega,
        desconto=desconto,
        total=total,
    )

    db.add(pedido)
    db.flush()

    for item in dados.itens:
        pizza_id = int(item.id) if str(item.id or "").isdigit() else None
        pizza = db.query(Pizza).filter(Pizza.id == pizza_id).first() if pizza_id else None
        nome = pizza.nome if pizza else item.nome
        preco_unitario = float(item.preco)
        quantidade = int(item.quantidade)

        db.add(PedidoItem(
            pedido_id=pedido.id,
            pizza_id=pizza.id if pizza else None,
            nome=nome,
            tamanho=item.tamanho,
            extras=json.dumps(item.extras, ensure_ascii=False),
            observacoes=(item.observacoes or "").strip() or None,
            quantidade=quantidade,
            preco_unitario=preco_unitario,
            total=preco_unitario * quantidade,
        ))

    db.commit()
    db.refresh(pedido)
    return pedido
