from fastapi import APIRouter, Request
from fastapi.responses import RedirectResponse
from fastapi.templating import Jinja2Templates

router = APIRouter(prefix="/admin")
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
