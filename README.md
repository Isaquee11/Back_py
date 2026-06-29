# Pizzaria do Isaque

Sistema web de delivery para pizzaria com cardapio, carrinho, pedidos em banco de dados e area administrativa.

## Como rodar

1. Crie e ative um ambiente virtual.
2. Instale as dependencias:

```bash
pip install -r requirements.txt
```

3. Inicie o servidor:

```bash
uvicorn app.main:app --reload
```

4. Acesse:

- Loja: http://127.0.0.1:8000
- Admin do cardapio: http://127.0.0.1:8000/admin/cardapio
- Admin de pedidos: http://127.0.0.1:8000/admin/pedidos

O banco SQLite `pizzaria.db` e criado automaticamente na primeira execucao, com produtos iniciais.

## Acesso administrativo

Por padrao, a area administrativa usa:

- Usuario: `admin`
- Senha: `admin123`

Em producao, configure as variaveis de ambiente `ADMIN_USER` e `ADMIN_PASSWORD` antes de iniciar o servidor.
