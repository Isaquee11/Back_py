from fastapi import APIRouter, Request
from fastapi.templating import Jinja2Templates

router = APIRouter()
templates = Jinja2Templates(directory="app/templates")


@router.get("/")
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


@router.get("/carrinho")
def carrinho(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="carrinho.html"
    )


@router.get("/cardapio")
def cardapio(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="cardapio.html"
    )


@router.get("/pizza")
def pizza(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="pizza.html"
    )


@router.get("/pedidos")
def pedidos(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="pedidos.html"
    )
