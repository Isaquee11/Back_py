const API = {
    products: "/api/pizzas/",
    orders: "/api/pedidos/"
};

const CART_KEY = "pizzaria_cart";
const ORDERS_KEY = "pizzaria_orders";

const fallbackProducts = [
    {
        id: "margherita",
        nome: "Margherita Especial",
        descricao: "Molho artesanal, mussarela, tomate fresco e manjericao.",
        preco: 34.9,
        categoria: "pizza",
        imagemClasse: "margherita",
        destaque: true,
        popularidade: 1
    },
    {
        id: "calabresa",
        nome: "Calabresa Acebolada",
        descricao: "Calabresa fatiada, cebola roxa, oregano e mussarela.",
        preco: 39.9,
        categoria: "pizza",
        imagemClasse: "calabresa",
        destaque: true,
        popularidade: 2
    },
    {
        id: "portuguesa",
        nome: "Portuguesa",
        descricao: "Presunto, ovos, cebola, ervilha, azeitona e queijo derretido.",
        preco: 42.9,
        categoria: "pizza",
        imagemClasse: "portuguesa",
        destaque: true,
        popularidade: 3
    },
    {
        id: "quatro-queijos",
        nome: "Quatro Queijos",
        descricao: "Mussarela, provolone, parmesao e catupiry cremoso.",
        preco: 44.9,
        categoria: "pizza",
        imagemClasse: "quatro-queijos",
        destaque: false,
        popularidade: 4
    },
    {
        id: "frango-catupiry",
        nome: "Frango com Catupiry",
        descricao: "Frango desfiado, catupiry, milho e oregano.",
        preco: 41.9,
        categoria: "pizza",
        imagemClasse: "frango",
        destaque: false,
        popularidade: 5
    },
    {
        id: "combo-familia",
        nome: "Combo Familia",
        descricao: "Duas pizzas grandes, refrigerante 2L e borda recheada.",
        preco: 79.9,
        categoria: "combo",
        imagemClasse: "combo",
        destaque: false,
        popularidade: 6
    },
    {
        id: "refrigerante-2l",
        nome: "Refrigerante 2L",
        descricao: "Bebida gelada para acompanhar seu pedido.",
        preco: 12.9,
        categoria: "bebida",
        imagemClasse: "bebida",
        destaque: false,
        popularidade: 7
    },
    {
        id: "brownie",
        nome: "Brownie da Casa",
        descricao: "Brownie macio com calda de chocolate.",
        preco: 15.9,
        categoria: "sobremesa",
        imagemClasse: "sobremesa",
        destaque: false,
        popularidade: 8
    }
];

const money = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

let products = [...fallbackProducts];
let catalogState = {
    category: "todos",
    search: "",
    sort: "popular"
};
let homeCategory = "todos";
let appInitialized = false;
let globalEventsBound = false;
let productPageBound = false;

function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function safeCssClass(value, fallback = "margherita") {
    const cssClass = String(value || fallback).toLowerCase();
    return /^[a-z0-9_-]+$/.test(cssClass) ? cssClass : fallback;
}

function normalizeProduct(product) {
    const id = String(product.id || product.slug || product.nome || product.name).toLowerCase().replace(/\s+/g, "-");

    return {
        id,
        nome: product.nome || product.name || "Produto",
        descricao: product.descricao || product.description || "",
        preco: Number(product.preco || product.price || 0),
        categoria: product.categoria || product.category || "pizza",
        imagemClasse: safeCssClass(product.imagemClasse || product.imageClass || product.imagem),
        disponivel: product.disponivel !== false,
        destaque: Boolean(product.destaque || product.featured),
        popularidade: Number(product.popularidade || product.popularity || 99)
    };
}

async function loadProducts() {
    try {
        const response = await fetch(API.products);
        if (!response.ok) {
            return;
        }

        const data = await response.json();
        if (Array.isArray(data) && data.length) {
            products = data
                .map(normalizeProduct)
                .filter((product) => product.disponivel);
        }
    } catch {
        products = [...fallbackProducts];
    }
}

function getCart() {
    return readStorage(CART_KEY, [])
        .filter((item) => item && item.key && item.id)
        .map((item) => ({
            ...item,
            preco: Number(item.preco || 0),
            quantidade: Math.max(Number(item.quantidade || 1), 1),
            extras: Array.isArray(item.extras) ? item.extras : [],
            imagemClasse: safeCssClass(item.imagemClasse)
        }));
}

function saveCart(cart) {
    writeStorage(CART_KEY, cart);
    updateCartCount();
}

function getOrders() {
    return readStorage(ORDERS_KEY, []);
}

function saveOrders(orders) {
    writeStorage(ORDERS_KEY, orders);
}

function getProductById(id) {
    return products.find((product) => product.id === id) || products[0];
}

function updateCartCount() {
    const count = getCart().reduce((total, item) => total + item.quantidade, 0);

    document.querySelectorAll("[data-cart-count]").forEach((element) => {
        element.textContent = count;
    });
}

function showToast(message) {
    let toast = document.querySelector("[data-toast]");

    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        toast.dataset.toast = "true";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => {
        toast.classList.remove("visible");
    }, 2200);
}

function addToCart(productId, options = {}) {
    const product = getProductById(productId);
    const cart = getCart();
    const extras = options.extras || [];
    const extrasTotal = extras.reduce((total, extra) => total + extra.preco, 0);
    const itemKey = [
        product.id,
        options.tamanho || "Grande",
        extras.map((extra) => extra.nome).join(","),
        options.observacoes || ""
    ].join("|");

    const existingItem = cart.find((item) => item.key === itemKey);

    if (existingItem) {
        existingItem.quantidade += 1;
    } else {
        cart.push({
            key: itemKey,
            id: product.id,
            nome: product.nome,
            descricao: product.descricao,
            preco: product.preco + extrasTotal,
            imagemClasse: product.imagemClasse,
            tamanho: options.tamanho || "Grande",
            extras,
            observacoes: options.observacoes || "",
            quantidade: 1
        });
    }

    saveCart(cart);
    showToast("Pizza adicionada ao carrinho");
}

function createProductCard(product) {
    const article = document.createElement("article");
    article.className = "pizza-card";
    const id = encodeURIComponent(product.id);
    const name = escapeHtml(product.nome);
    const description = escapeHtml(product.descricao);
    const imageClass = safeCssClass(product.imagemClasse);

    article.innerHTML = `
        <a href="/pizza?id=${id}" class="pizza-image ${imageClass}" aria-label="Ver ${name}"></a>
        <div class="pizza-info">
            <a href="/pizza?id=${id}"><h3>${name}</h3></a>
            <p>${description}</p>
            <div class="price-row">
                <strong>${money.format(product.preco)}</strong>
                <button class="add-button" type="button" data-add-product="${escapeHtml(product.id)}">Adicionar</button>
            </div>
        </div>
    `;

    return article;
}

function renderProductList(container, items) {
    container.innerHTML = "";

    if (!items.length) {
        container.innerHTML = `
            <article class="empty-state full-width">
                <h2>Nenhum item encontrado</h2>
                <p>Tente outra busca ou categoria.</p>
            </article>
        `;
        return;
    }

    items.forEach((product) => container.appendChild(createProductCard(product)));
}

function filteredCatalogProducts() {
    const search = catalogState.search.trim().toLowerCase();
    let items = [...products];

    if (catalogState.category !== "todos") {
        items = items.filter((product) => product.categoria === catalogState.category);
    }

    if (search) {
        items = items.filter((product) => {
            const text = `${product.nome} ${product.descricao}`.toLowerCase();
            return text.includes(search);
        });
    }

    if (catalogState.sort === "price-asc") {
        items.sort((a, b) => a.preco - b.preco);
    } else if (catalogState.sort === "price-desc") {
        items.sort((a, b) => b.preco - a.preco);
    } else {
        items.sort((a, b) => a.popularidade - b.popularidade);
    }

    return items;
}

function renderHome() {
    const container = document.querySelector("[data-featured-products]");
    if (!container) {
        return;
    }

    const featured = products
        .filter((product) => product.destaque)
        .filter((product) => homeCategory === "todos" || product.categoria === homeCategory)
        .slice(0, 3);

    renderProductList(container, featured.length ? featured : products.slice(0, 3));
}

function renderCatalog() {
    const container = document.querySelector("[data-catalog-products]");
    if (!container) {
        return;
    }

    renderProductList(container, filteredCatalogProducts());
}

function renderProductPage() {
    const nameElement = document.querySelector("[data-product-name]");
    if (!nameElement) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const product = getProductById(params.get("id"));
    const photo = document.querySelector("[data-product-photo]");

    nameElement.textContent = product.nome;
    document.querySelector("[data-product-description]").textContent = product.descricao;
    document.querySelector("[data-product-price]").textContent = money.format(product.preco);
    document.querySelector("[data-product-tag]").textContent = product.destaque ? "Mais pedida" : "Cardapio";
    photo.className = `product-photo ${safeCssClass(product.imagemClasse)}`;

    if (productPageBound) {
        return;
    }

    productPageBound = true;

    document.querySelector("[data-product-add]").addEventListener("click", () => {
        const tamanho = document.querySelector("input[name='size']:checked").value;
        const observacoes = document.querySelector("[data-product-notes]").value.trim();
        const extras = [...document.querySelectorAll("[data-extra]:checked")].map((input) => ({
            nome: input.value,
            preco: Number(input.dataset.extraPrice)
        }));

        addToCart(product.id, { tamanho, extras, observacoes });
    });
}

function cartTotals(cart) {
    const subtotal = cart.reduce((total, item) => total + item.preco * item.quantidade, 0);
    const delivery = subtotal > 0 ? 6 : 0;
    const discount = subtotal >= 75 ? 5 : 0;

    return {
        subtotal,
        delivery,
        discount,
        total: Math.max(subtotal + delivery - discount, 0)
    };
}

function renderCart() {
    const container = document.querySelector("[data-cart-items]");
    if (!container) {
        return;
    }

    const cart = getCart();
    const addMoreLink = '<a class="back-link" href="/cardapio">Adicionar mais itens</a>';

    if (!cart.length) {
        container.innerHTML = `
            <div class="empty-state cart-empty">
                <h2>Seu carrinho esta vazio</h2>
                <p>Escolha um item no cardapio para comecar o pedido.</p>
                <a class="add-button" href="/cardapio">Abrir cardapio</a>
            </div>
        `;
    } else {
        container.innerHTML = cart.map((item) => {
            const details = [
                item.tamanho,
                ...item.extras.map((extra) => extra.nome),
                item.observacoes ? `Obs: ${item.observacoes}` : ""
            ].filter(Boolean).join(" | ");
            const key = escapeHtml(item.key);
            const name = escapeHtml(item.nome);
            const detailsText = escapeHtml(details);
            const imageClass = safeCssClass(item.imagemClasse);

            return `
                <article class="cart-item" data-cart-key="${key}">
                    <div class="cart-thumb ${imageClass}"></div>
                    <div class="cart-item-info">
                        <h2>${name}</h2>
                        <p>${detailsText}</p>
                        <div class="quantity-control">
                            <button type="button" data-cart-action="decrease">-</button>
                            <strong>${item.quantidade}</strong>
                            <button type="button" data-cart-action="increase">+</button>
                            <button class="remove-button" type="button" data-cart-action="remove">Remover</button>
                        </div>
                    </div>
                    <strong class="item-price">${money.format(item.preco * item.quantidade)}</strong>
                </article>
            `;
        }).join("") + addMoreLink;
    }

    updateCartTotals();
}

function updateCartTotals() {
    const totals = cartTotals(getCart());
    const subtotalElement = document.querySelector("#cart-subtotal");
    const totalElement = document.querySelector("#cart-total");
    const deliveryElement = document.querySelector("#delivery-price");
    const discountElement = document.querySelector("#discount-price");

    if (!subtotalElement || !totalElement) {
        return;
    }

    subtotalElement.textContent = money.format(totals.subtotal);
    deliveryElement.textContent = money.format(totals.delivery);
    discountElement.textContent = `- ${money.format(totals.discount)}`;
    totalElement.textContent = money.format(totals.total);
}

function changeCartItem(key, action) {
    let cart = getCart();
    const item = cart.find((cartItem) => cartItem.key === key);

    if (!item) {
        return;
    }

    if (action === "increase") {
        item.quantidade += 1;
    }

    if (action === "decrease") {
        item.quantidade -= 1;
    }

    if (action === "remove" || item.quantidade <= 0) {
        cart = cart.filter((cartItem) => cartItem.key !== key);
    }

    saveCart(cart);
    renderCart();
}

async function checkout() {
    const cart = getCart();
    if (!cart.length) {
        showToast("Seu carrinho esta vazio");
        return;
    }

    const form = document.querySelector("[data-checkout-form]");
    const payload = {
        cliente_nome: document.querySelector("[data-checkout-field='cliente_nome']")?.value.trim(),
        cliente_telefone: document.querySelector("[data-checkout-field='cliente_telefone']")?.value.trim(),
        endereco: document.querySelector("[data-checkout-field='endereco']")?.value.trim(),
        forma_pagamento: document.querySelector("[data-checkout-field='forma_pagamento']")?.value || "Pix",
        observacoes: document.querySelector("[data-checkout-field='observacoes']")?.value.trim() || "",
        itens: cart.map((item) => ({
            id: item.id,
            nome: item.nome,
            tamanho: item.tamanho,
            extras: item.extras,
            observacoes: item.observacoes,
            quantidade: item.quantidade,
            preco: item.preco
        }))
    };

    if (form && !form.reportValidity()) {
        return;
    }

    try {
        const response = await fetch(API.orders, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error("Pedido recusado");
        }

        const order = await response.json();
        saveOrders([order, ...getOrders()].slice(0, 10));
    } catch {
        showToast("Nao foi possivel enviar o pedido");
        return;
    }

    saveCart([]);
    showToast("Pedido enviado");
    window.setTimeout(() => {
        window.location.href = "/pedidos";
    }, 700);
}

async function loadOrders() {
    const localOrders = getOrders();
    const refreshedOrders = await Promise.all(localOrders.map(async (order) => {
        try {
            const response = await fetch(`${API.orders}${order.id}`);
            return response.ok ? await response.json() : order;
        } catch {
            return order;
        }
    }));

    saveOrders(refreshedOrders);
    return refreshedOrders;
}

async function renderOrders() {
    const container = document.querySelector("[data-orders-list]");
    if (!container) {
        return;
    }

    const orders = await loadOrders();

    if (!orders.length) {
        container.innerHTML = `
            <article class="order-card empty-state">
                <h2>Nenhum pedido por aqui</h2>
                <p>Quando voce finalizar um carrinho, o pedido aparece nesta pagina.</p>
                <a class="add-button" href="/cardapio">Abrir cardapio</a>
            </article>
        `;
        return;
    }

    container.innerHTML = orders.map((order, index) => {
        const itens = order.itens || [];
        const totalItems = itens.reduce((total, item) => total + item.quantidade, 0);
        const criadoEm = order.criado_em || order.criadoEm;
        const date = new Date(criadoEm).toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        });

        return `
            <article class="order-card ${index === 0 ? "current" : ""}">
                <div class="order-top">
                    <div>
                        <span>Pedido #${order.id}</span>
                        <h2>${order.status}</h2>
                    </div>
                    <strong>${money.format(order.total)}</strong>
                </div>
                <div class="status-line">
                    <span class="done"></span>
                    <span class="${index === 0 ? "active" : "done"}"></span>
                    <span></span>
                    <span></span>
                </div>
                <div class="order-details">
                    <p>${totalItems} item(ns)</p>
                    <p>Enviado em ${date}</p>
                </div>
            </article>
        `;
    }).join("");
}

function bindGlobalEvents() {
    if (globalEventsBound) {
        return;
    }

    globalEventsBound = true;

    document.addEventListener("click", (event) => {
        const addButton = event.target.closest("[data-add-product]");
        const categoryButton = event.target.closest("[data-category]");
        const homeButton = event.target.closest("[data-home-category]");
        const cartButton = event.target.closest("[data-cart-action]");

        if (addButton) {
            event.preventDefault();
            addToCart(addButton.dataset.addProduct);
        }

        if (categoryButton) {
            catalogState.category = categoryButton.dataset.category;
            document.querySelectorAll("[data-category]").forEach((button) => button.classList.remove("active"));
            categoryButton.classList.add("active");
            renderCatalog();
        }

        if (homeButton) {
            homeCategory = homeButton.dataset.homeCategory;
            document.querySelectorAll("[data-home-category]").forEach((button) => button.classList.remove("active"));
            homeButton.classList.add("active");
            renderHome();
        }

        if (cartButton) {
            const item = cartButton.closest("[data-cart-key]");
            if (!item) {
                return;
            }
            changeCartItem(item.dataset.cartKey, cartButton.dataset.cartAction);
        }
    });

    const catalogSearch = document.querySelector("[data-catalog-search]");
    if (catalogSearch) {
        catalogSearch.addEventListener("input", () => {
            catalogState.search = catalogSearch.value;
            renderCatalog();
        });
    }

    const catalogSort = document.querySelector("[data-catalog-sort]");
    if (catalogSort) {
        catalogSort.addEventListener("change", () => {
            catalogState.sort = catalogSort.value;
            renderCatalog();
        });
    }

    const searchForm = document.querySelector("[data-search-form]");
    if (searchForm) {
        searchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const value = document.querySelector("[data-search-input]").value.trim();
            window.location.href = `/cardapio?busca=${encodeURIComponent(value)}`;
        });
    }

    const checkoutButton = document.querySelector("[data-checkout]");
    if (checkoutButton) {
        checkoutButton.addEventListener("click", checkout);
    }
}

function applyInitialSearch() {
    const searchInput = document.querySelector("[data-catalog-search]");
    if (!searchInput) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const search = params.get("busca") || "";
    catalogState.search = search;
    searchInput.value = search;
}

function markActiveNavigation() {
    const path = window.location.pathname;
    const active = path === "/" ? "inicio" : path.replace("/", "");

    document.querySelectorAll("[data-nav]").forEach((link) => {
        link.classList.toggle("active", link.dataset.nav === active);
    });
}

async function init() {
    if (appInitialized) {
        return;
    }

    appInitialized = true;
    bindGlobalEvents();
    markActiveNavigation();
    await loadProducts();
    applyInitialSearch();
    renderHome();
    renderCatalog();
    renderProductPage();
    renderCart();
    await renderOrders();
    updateCartCount();
}

window.initApp = init;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
    init();
}
