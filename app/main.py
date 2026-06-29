from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.database.init_db import init_database
from app.models import pedido, pizza
from app.routes.admin_pages import router as admin_pages_router
from app.routes.client_pages import router as client_pages_router
from app.routes.pedidos import router as pedidos_router
from app.routes.pizzas import router as pizzas_router

init_database()

app = FastAPI(
    title="Pizzaria API",
    description="Sistema de gerenciamento de pizzas",
    version="1.0.0"
)

app.mount("/static", StaticFiles(directory="app/static"), name="static")

app.include_router(client_pages_router)
app.include_router(admin_pages_router)
app.include_router(pizzas_router)
app.include_router(pedidos_router)


@app.get("/health")
def health():
    return {
        "status": "online",
        "api": "Pizzaria API"
    }
