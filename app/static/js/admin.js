const adminState = {
    pizzas: [],
    search: "",
    status: "todos",
    orders: [],
    orderSearch: "",
    orderStatus: "todos"
};

function adminMoney(value) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(Number(value || 0));
}

function adminEscape(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function adminCssClass(value) {
    const cssClass = String(value || "margherita").toLowerCase();
    return /^[a-z0-9_-]+$/.test(cssClass) ? cssClass : "margherita";
}

function pizzaImageClass(pizza) {
    return adminCssClass(pizza.imagem || pizza.imagemClasse);
}

function resetAdminForm() {
    const form = document.querySelector("[data-admin-form]");
    form.reset();
    document.querySelector("[data-pizza-id]").value = "";
    document.querySelector("[data-field='categoria']").value = "pizza";
    document.querySelector("[data-field='popularidade']").value = "99";
    document.querySelector("[data-field='disponivel']").checked = true;
    document.querySelector("[data-field='destaque']").checked = false;
    document.querySelector("[data-form-mode]").textContent = "Nova pizza";
}

function fillAdminForm(pizza) {
    document.querySelector("[data-pizza-id]").value = pizza.id;
    document.querySelector("[data-field='nome']").value = pizza.nome || "";
    document.querySelector("[data-field='descricao']").value = pizza.descricao || "";
    document.querySelector("[data-field='preco']").value = Number(pizza.preco || 0).toFixed(2);
    document.querySelector("[data-field='imagem']").value = pizzaImageClass(pizza);
    document.querySelector("[data-field='categoria']").value = pizza.categoria || "pizza";
    document.querySelector("[data-field='popularidade']").value = pizza.popularidade || 99;
    document.querySelector("[data-field='disponivel']").checked = Boolean(pizza.disponivel);
    document.querySelector("[data-field='destaque']").checked = Boolean(pizza.destaque);
    document.querySelector("[data-form-mode]").textContent = `Editando #${pizza.id}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function getAdminPayload() {
    return {
        nome: document.querySelector("[data-field='nome']").value.trim(),
        descricao: document.querySelector("[data-field='descricao']").value.trim(),
        preco: Number(document.querySelector("[data-field='preco']").value),
        imagem: document.querySelector("[data-field='imagem']").value,
        categoria: document.querySelector("[data-field='categoria']").value,
        popularidade: Number(document.querySelector("[data-field='popularidade']").value || 99),
        destaque: document.querySelector("[data-field='destaque']").checked,
        disponivel: document.querySelector("[data-field='disponivel']").checked
    };
}

function filteredAdminPizzas() {
    const search = adminState.search.trim().toLowerCase();

    return adminState.pizzas.filter((pizza) => {
        const matchesSearch = !search || `${pizza.nome} ${pizza.descricao}`.toLowerCase().includes(search);
        const matchesStatus =
            adminState.status === "todos" ||
            (adminState.status === "disponiveis" && pizza.disponivel) ||
            (adminState.status === "indisponiveis" && !pizza.disponivel);

        return matchesSearch && matchesStatus;
    });
}

function renderAdminPizzas() {
    const container = document.querySelector("[data-admin-pizzas]");
    if (!container) {
        return;
    }

    const pizzas = filteredAdminPizzas();

    if (!pizzas.length) {
        container.innerHTML = `
            <article class="empty-state">
                <h2>Nenhuma pizza encontrada</h2>
                <p>Cadastre um novo sabor ou ajuste os filtros.</p>
            </article>
        `;
        return;
    }

    container.innerHTML = pizzas.map((pizza) => {
        const imageClass = pizzaImageClass(pizza);
        const statusClass = pizza.disponivel ? "available" : "hidden";
        const statusText = pizza.disponivel ? "Disponivel" : "Oculta";
        const destaqueText = pizza.destaque ? "LP" : "Fora da LP";

        return `
            <article class="admin-pizza-card" data-admin-pizza-id="${pizza.id}">
                <div class="admin-thumb ${imageClass}"></div>
                <div>
                    <h2>${adminEscape(pizza.nome)}</h2>
                    <p>${adminEscape(pizza.descricao)}</p>
                    <div class="admin-meta">
                        <span class="admin-price">${adminMoney(pizza.preco)}</span>
                        <span class="admin-status ${statusClass}">${statusText}</span>
                        <span class="admin-status">${adminEscape(pizza.categoria || "pizza")}</span>
                        <span class="admin-status">${destaqueText}</span>
                        <span class="admin-status">Ordem ${Number(pizza.popularidade || 99)}</span>
                    </div>
                </div>
                <div class="admin-card-actions">
                    <button class="admin-secondary" type="button" data-admin-action="edit">Editar</button>
                    <button class="admin-secondary" type="button" data-admin-action="toggle">
                        ${pizza.disponivel ? "Ocultar" : "Ativar"}
                    </button>
                    <button class="admin-danger" type="button" data-admin-action="delete">Excluir</button>
                </div>
            </article>
        `;
    }).join("");
}

async function loadAdminPizzas() {
    if (!document.querySelector("[data-admin-pizzas]")) {
        return;
    }

    try {
        const response = await fetch("/api/pizzas/");
        adminState.pizzas = response.ok ? await response.json() : [];
    } catch {
        adminState.pizzas = [];
    }

    renderAdminPizzas();
}

function orderStatusOptions(current) {
    return ["Recebido", "Em preparo", "Saiu para entrega", "Entregue", "Cancelado"]
        .map((status) => `<option value="${status}" ${status === current ? "selected" : ""}>${status}</option>`)
        .join("");
}

function filteredAdminOrders() {
    const search = adminState.orderSearch.trim().toLowerCase();

    return adminState.orders.filter((order) => {
        const text = `${order.cliente_nome} ${order.cliente_telefone} ${order.endereco}`.toLowerCase();
        const matchesSearch = !search || text.includes(search);
        const matchesStatus = adminState.orderStatus === "todos" || order.status === adminState.orderStatus;
        return matchesSearch && matchesStatus;
    });
}

function renderAdminOrders() {
    const container = document.querySelector("[data-admin-orders]");
    if (!container) {
        return;
    }

    const orders = filteredAdminOrders();

    if (!orders.length) {
        container.innerHTML = `
            <article class="empty-state">
                <h2>Nenhum pedido encontrado</h2>
                <p>Quando um cliente finalizar o carrinho, o pedido aparece aqui.</p>
            </article>
        `;
        return;
    }

    container.innerHTML = orders.map((order) => {
        const itens = order.itens.map((item) => {
            let extras = "";
            try {
                extras = item.extras ? JSON.parse(item.extras).map((extra) => extra.nome).join(", ") : "";
            } catch {
                extras = "";
            }
            return `
                <li>
                    <strong>${item.quantidade}x ${adminEscape(item.nome)}</strong>
                    <span>${adminEscape([item.tamanho, extras, item.observacoes].filter(Boolean).join(" | "))}</span>
                </li>
            `;
        }).join("");
        const date = new Date(order.criado_em).toLocaleString("pt-BR");

        return `
            <article class="admin-order-card" data-admin-order-id="${order.id}">
                <div class="admin-order-top">
                    <div>
                        <span>Pedido #${order.id}</span>
                        <h2>${adminEscape(order.cliente_nome)}</h2>
                        <p>${adminEscape(order.cliente_telefone)} | ${adminEscape(order.endereco)}</p>
                    </div>
                    <strong>${adminMoney(order.total)}</strong>
                </div>
                <ul class="admin-order-items">${itens}</ul>
                <div class="admin-order-footer">
                    <p>${adminEscape(order.forma_pagamento)} | ${date}</p>
                    <select data-order-action="status">${orderStatusOptions(order.status)}</select>
                </div>
            </article>
        `;
    }).join("");
}

async function loadAdminOrders() {
    const container = document.querySelector("[data-admin-orders]");
    if (!container) {
        return;
    }

    try {
        const response = await fetch("/api/pedidos/");
        adminState.orders = response.ok ? await response.json() : [];
    } catch {
        adminState.orders = [];
    }

    renderAdminOrders();
}

async function saveAdminPizza(event) {
    event.preventDefault();
    const id = document.querySelector("[data-pizza-id]").value;
    const payload = getAdminPayload();

    if (!payload.nome || !payload.descricao || Number.isNaN(payload.preco)) {
        showToast("Preencha os dados da pizza");
        return;
    }

    const response = await fetch(id ? `/api/pizzas/${id}` : "/api/pizzas/", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        showToast("Nao foi possivel salvar");
        return;
    }

    resetAdminForm();
    await loadAdminPizzas();
    showToast("Pizza salva");
}

async function handleAdminAction(event) {
    const actionButton = event.target.closest("[data-admin-action]");
    if (!actionButton) {
        return;
    }

    const card = actionButton.closest("[data-admin-pizza-id]");
    const pizza = adminState.pizzas.find((item) => String(item.id) === card.dataset.adminPizzaId);
    if (!pizza) {
        return;
    }

    const action = actionButton.dataset.adminAction;

    if (action === "edit") {
        fillAdminForm(pizza);
        return;
    }

    if (action === "toggle") {
        await fetch(`/api/pizzas/${pizza.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ disponivel: !pizza.disponivel })
        });
        await loadAdminPizzas();
        showToast(pizza.disponivel ? "Pizza oculta" : "Pizza ativada");
        return;
    }

    if (action === "delete") {
        const confirmed = window.confirm(`Excluir ${pizza.nome}?`);
        if (!confirmed) {
            return;
        }

        await fetch(`/api/pizzas/${pizza.id}`, { method: "DELETE" });
        await loadAdminPizzas();
        resetAdminForm();
        showToast("Pizza excluida");
    }
}

function bindAdminEvents() {
    const form = document.querySelector("[data-admin-form]");
    if (form) {
        form.addEventListener("submit", saveAdminPizza);
        document.querySelector("[data-new-pizza]").addEventListener("click", resetAdminForm);
        document.querySelector("[data-cancel-edit]").addEventListener("click", resetAdminForm);
        document.querySelector("[data-admin-pizzas]").addEventListener("click", handleAdminAction);

        document.querySelector("[data-admin-search]").addEventListener("input", (event) => {
            adminState.search = event.target.value;
            renderAdminPizzas();
        });

        document.querySelector("[data-admin-status]").addEventListener("change", (event) => {
            adminState.status = event.target.value;
            renderAdminPizzas();
        });
    }

    const ordersContainer = document.querySelector("[data-admin-orders]");
    if (ordersContainer) {
        ordersContainer.addEventListener("change", async (event) => {
            const select = event.target.closest("[data-order-action='status']");
            if (!select) {
                return;
            }

            const card = select.closest("[data-admin-order-id]");
            await fetch(`/api/pedidos/${card.dataset.adminOrderId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: select.value })
            });
            await loadAdminOrders();
            showToast("Status atualizado");
        });

        document.querySelector("[data-refresh-orders]").addEventListener("click", loadAdminOrders);
        document.querySelector("[data-order-search]").addEventListener("input", (event) => {
            adminState.orderSearch = event.target.value;
            renderAdminOrders();
        });
        document.querySelector("[data-order-status]").addEventListener("change", (event) => {
            adminState.orderStatus = event.target.value;
            renderAdminOrders();
        });
    }
}

async function initAdmin() {
    bindAdminEvents();
    await loadAdminPizzas();
    await loadAdminOrders();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAdmin, { once: true });
} else {
    initAdmin();
}
