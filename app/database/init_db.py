from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from app.database.connection import Base, engine
from app.models.pizza import Pizza


SEED_PRODUCTS = [
    ("Margherita Especial", "Molho artesanal, mussarela, tomate fresco e manjericao.", 34.9, "margherita", "pizza", True, 1),
    ("Calabresa Acebolada", "Calabresa fatiada, cebola roxa, oregano e mussarela.", 39.9, "calabresa", "pizza", True, 2),
    ("Portuguesa", "Presunto, ovos, cebola, ervilha, azeitona e queijo derretido.", 42.9, "portuguesa", "pizza", True, 3),
    ("Quatro Queijos", "Mussarela, provolone, parmesao e catupiry cremoso.", 44.9, "quatro-queijos", "pizza", False, 4),
    ("Frango com Catupiry", "Frango desfiado, catupiry, milho e oregano.", 41.9, "frango", "pizza", False, 5),
    ("Combo Familia", "Duas pizzas grandes, refrigerante 2L e borda recheada.", 79.9, "combo", "combo", False, 6),
    ("Refrigerante 2L", "Bebida gelada para acompanhar seu pedido.", 12.9, "bebida", "bebida", False, 7),
    ("Brownie da Casa", "Brownie macio com calda de chocolate.", 15.9, "sobremesa", "sobremesa", False, 8),
]


def ensure_pizza_columns():
    inspector = inspect(engine)
    if "pizzas" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("pizzas")}
    statements = []

    if "categoria" not in columns:
        statements.append("ALTER TABLE pizzas ADD COLUMN categoria VARCHAR NOT NULL DEFAULT 'pizza'")
    if "destaque" not in columns:
        statements.append("ALTER TABLE pizzas ADD COLUMN destaque BOOLEAN DEFAULT 0")
    if "popularidade" not in columns:
        statements.append("ALTER TABLE pizzas ADD COLUMN popularidade INTEGER DEFAULT 99")

    with engine.begin() as connection:
        for statement in statements:
            connection.execute(text(statement))


def seed_products():
    with Session(engine) as db:
        if db.query(Pizza).count() > 0:
            return

        for nome, descricao, preco, imagem, categoria, destaque, popularidade in SEED_PRODUCTS:
            db.add(Pizza(
                nome=nome,
                descricao=descricao,
                preco=preco,
                imagem=imagem,
                categoria=categoria,
                destaque=destaque,
                popularidade=popularidade,
                disponivel=True,
            ))

        db.commit()


def init_database():
    ensure_pizza_columns()
    Base.metadata.create_all(bind=engine)
    seed_products()
