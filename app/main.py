from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.database.connection import Base, engine
from app.models import pizza
from app.routes.admin_pages import router as admin_pages_router
from app.routes.client_pages import router as client_pages_router
from app.routes.pizzas import router as pizzas_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Pizzaria API",
    description="Sistema de gerenciamento de pizzas",
    version="1.0.0"
)

app.mount("/static", StaticFiles(directory="app/static"), name="static")

app.include_router(client_pages_router)
app.include_router(admin_pages_router)
app.include_router(pizzas_router)


@app.get("/health")
def health():
    return {
        "status": "online",
        "api": "Pizzaria API"
    }
