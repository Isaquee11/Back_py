from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from app.routes.pizzas import router as pizzas_router

from app.database.connection import Base, engine
from app.models import pizza
from app.routes.paginas import router as paginas_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Pizzaria API",
    description="Sistema de gerenciamento de pizzas",
    version="1.0.0"
)

app.mount("/static", StaticFiles(directory="app/static"), name="static")

app.include_router(paginas_router)
app.include_router(pizzas_router)

@app.get("/health")
def health():
    return {
        "status": "online",
        "api": "Pizzaria API"
    }