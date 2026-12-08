// Shop page logic: load products, cart, checkout.
// Uses api() and setCsrf() from js/common.js.

// Built-in demo products, shown when the API returns nothing
// so the shop is never empty during a demo.
const DEMO_PRODUCTS = [
    { id: 1001, name: 'Wireless Headphones', category: 'Electronics', price: 2499, stock: 15, description: 'Over-ear headphones with 20 hour battery.' },
    { id: 1002, name: 'Cotton T-Shirt', category: 'Clothing', price: 899, stock: 40, description: 'Soft 100% cotton t-shirt.' },
    { id: 1003, name: 'Running Shoes', category: 'Footwear', price: 3499, stock: 12, description: 'Lightweight shoes for daily use.' },
    { id: 1004, name: 'Stainless Steel Bottle', category: 'Home', price: 1199, stock: 25, description: 'Keeps drinks cold for 24 hours.' },
    { id: 1005, name: 'Smart Watch', category: 'Electronics', price: 5999, stock: 8, description: 'Fitness tracking and notifications.' },
    { id: 1006, name: 'Backpack', category: 'Accessories', price: 1899, stock: 20, description: 'Water resistant with laptop sleeve.' }
];

const state = {
    products: [],
    cart: {}, // productId -> quantity
    category: 'all',
    search: ''
};

// Short helper for getElementById.
function $(id) {
    return document.getElementById(id);
}

// Format a number as Pakistani rupees.
function pkr(amount) {
    return 'PKR ' + Number(amount || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 });
}

// Load products from the API, falling back to demo products.
async function loadProducts() {
    const params = new URLSearchParams();
    if (state.search) params.set('q', state.search);
    if (state.category !== 'all') params.set('category', state.category);

    let list = [];
    try {
        const data = await api('api/products/search.php?' + params.toString());
        list = data.products || data.items || data || [];
    } catch (err) {
        list = [];
    }

    if (!Array.isArray(list) || list.length === 0) {
        list = DEMO_PRODUCTS.filter(p =>
            (state.category === 'all' || p.category === state.category) &&
            (!state.search || p.name.toLowerCase().includes(state.search.toLowerCase()))
        );
    }

    state.products = list;
    fillCategories();
    renderProducts();
}

// Fill the category dropdown from the loaded products.
function fillCategories() {
    const select = $('category-filter');
    if (!select) return;
    const current = select.value || 'all';
    const cats = [...new Set(DEMO_PRODUCTS.concat(state.products).map(p => p.category))].filter(Boolean);
    select.innerHTML = '<option value="all">All categories</option>' +
        cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    select.value = current;
}

// Draw the product cards.
function renderProducts() {
    const grid = $('product-grid');
    if (!grid) return;
    if (state.products.length === 0) {
        grid.innerHTML = '<p class="empty">No products found.</p>';
        return;
    }
    grid.innerHTML = state.products.map(p => `
        <article class="product-card">
            <h3>${esc(p.name)}</h3>
            <p class="product-cat">${esc(p.category || '')}</p>
            <p class="product-desc">${esc(p.description || '')}</p>
            <p class="product-price">${pkr(p.price)}</p>
            <p class="product-stock">${Number(p.stock) > 0 ? 'In stock: ' + p.stock : 'Out of stock'}</p>
            <button class="btn btn-primary" data-add="${p.id}" ${Number(p.stock) <= 0 ? 'disabled' : ''}>Add to cart</button>
        </article>
    `).join('');

    grid.querySelectorAll('[data-add]').forEach(btn => {
        btn.addEventListener('click', () => addToCart(Number(btn.dataset.add)));
    });
}

// Add one unit of a product to the cart.
function addToCart(productId) {
    const product = state.products.find(p => Number(p.id) === productId);
    if (!product) return;
    const current = state.cart[productId] || 0;
    if (current + 1 > Number(product.stock)) {
        alertBox('Not enough stock for ' + product.name, 'error');
        return;
    }
    state.cart[productId] = current + 1;
    renderCart();
}

// Change quantity of a cart item (+1 / -1).
function changeQty(productId, delta) {
    const next = (state.cart[productId] || 0) + delta;
    if (next <= 0) {
        delete state.cart[productId];
    } else {
        state.cart[productId] = next;
    }
    renderCart();
}

// Draw the cart panel and total.
function renderCart() {
    const box = $('cart-items');
    const totalEl = $('cart-total');
    if (!box) return;

    const ids = Object.keys(state.cart);
    if (ids.length === 0) {
        box.innerHTML = '<p class="empty">Your cart is empty.</p>';
        if (totalEl) totalEl.textContent = pkr(0);
        return;
    }

    let total = 0;
    box.innerHTML = ids.map(id => {
        const p = state.products.find(x => String(x.id) === id) || {};
        const qty = state.cart[id];
        total += Number(p.price || 0) * qty;
        return `
            <div class="cart-row">
                <span>${esc(p.name || 'Product')}</span>
                <span class="qty">
                    <button data-dec="${id}">-</button>
                    ${qty}
                    <button data-inc="${id}">+</button>
                </span>
                <span>${pkr(Number(p.price || 0) * qty)}</span>
            </div>`;
    }).join('');

    box.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => changeQty(Number(b.dataset.inc), 1)));
    box.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => changeQty(Number(b.dataset.dec), -1)));
    if (totalEl) totalEl.textContent = pkr(total);
}

// Send the cart to the server as an order.
async function checkout() {
    const items = Object.keys(state.cart).map(id => ({
        product_id: Number(id),
        quantity: state.cart[id]
    }));
    if (items.length === 0) {
        alertBox('Your cart is empty.', 'error');
        return;
    }
    try {
        await api('api/orders/place.php', { method: 'POST', body: { items } });
        state.cart = {};
        renderCart();
        alertBox('Order placed successfully!', 'success');
    } catch (err) {
        alertBox(err.message || 'Could not place order.', 'error');
    }
}

// Escape text for safe HTML output (wrapper around common.js esc).
function esc(text) {
    return String(text ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// Wire up the page.
function init() {
    const search = $('search-input');
    const category = $('category-filter');
    const checkoutBtn = $('checkout-btn');

    if (search) {
        let timer;
        search.addEventListener('input', () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                state.search = search.value.trim();
                loadProducts();
            }, 300);
        });
    }
    if (category) {
        category.addEventListener('change', () => {
            state.category = category.value;
            loadProducts();
        });
    }
    if (checkoutBtn) checkoutBtn.addEventListener('click', checkout);

    loadProducts();
    renderCart();
}

document.addEventListener('DOMContentLoaded', init);