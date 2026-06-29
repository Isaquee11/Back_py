from fastapi import APIRouter, Depends, Request
from fastapi.responses import RedirectResponse
from fastapi.templating import Jinja2Templates

from app.security import require_admin

router = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])
templates = Jinja2Templates(directory="app/templates")


@router.get("/")
def admin_home():
    return RedirectResponse(url="/admin/cardapio", status_code=307)


@router.get("/cardapio")
def admin_cardapio(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="catalogo_admin.html"
    )


@router.get("/pedidos")
def admin_pedidos(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="pedidos_admin.html"
    )
