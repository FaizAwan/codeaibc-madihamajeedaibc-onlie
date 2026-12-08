/**
 * Shop page logic.
 * Loads products from api/products/search.php, handles search, category filter,
 * pagination, the cart and checkout through api/orders/place.php.
 */

const state = {
  q: '',
  category: '',
  page: 1,
  per: 12,
  products: [],
  cart: [], // { id, name, price, qty, stock }
};

const $ = (id) => document.getElementById(id);

function pkr(n) {
  return 'PKR ' + Number(n || 0).toLocaleString('en-PK');
}

/** Fetch a page of products from the search endpoint and render it. */
async function loadProducts() {
  const grid = $('productGrid');
  grid.setAttribute('aria-busy', 'true');
  setStatus('Loading products...');

  const params = new URLSearchParams({
    q: state.q,
    category: state.category,
    page: state.page,
    per: state.per,
  });

  try {
    const data = await api('api/products/search.php?' + params.toString());
    state.products = data.products || [];
    renderProducts(data);
    fillCategories(data.categories || []);
    setStatus(data.total ? `${data.total} product(s) found.` : '');
  } catch (err) {
    grid.innerHTML = '';
    setStatus('Could not load products. Please try again.', true);
    alertBox(err.message || 'Could not load products.', 'error');
  } finally {
    grid.setAttribute('aria-busy', 'false');
  }
}

/** Fill the category dropdown once, keeping the current selection. */
function fillCategories(categories) {
  const select = $('categoryFilter');
  if (select.dataset.filled === '1' || !categories.length) return;
  categories.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
  select.dataset.filled = '1';
  select.value = state.category;
}

/** Render product cards, the empty state and pagination. */
function renderProducts(data) {
  const grid = $('productGrid');
  const empty = $('emptyState');
  grid.innerHTML = '';

  if (!state.products.length) {
    empty.hidden = false;
    $('pagination').hidden = true;
    return;
  }
  empty.hidden = true;

  state.products.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'product-card' + (p.inStock ? '' : ' product-card--out');
    card.innerHTML = `
      <div class="product-card__media">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" width="400" height="300" loading="lazy">
        ${p.inStock ? '' : '<span class="badge badge--out">Out of stock</span>'}
      </div>
      <div class="product-card__body">
        <p class="product-card__category">${esc(p.category)}</p>
        <h3 class="product-card__name">${esc(p.name)}</h3>
        <p class="product-card__desc">${esc(p.description)}</p>
        <div class="product-card__foot">
          <span class="product-card__price">${pkr(p.price)}</span>
          <button type="button" class="btn btn-primary btn-sm" data-add="${p.id}" ${p.inStock ? '' : 'disabled'}>
            ${p.inStock ? 'Add to cart' : 'Unavailable'}
          </button>
        </div>
      </div>`;
    grid.appendChild(card);
  });

  renderPagination(data);
}

function renderPagination(data) {
  const nav = $('pagination');
  if (!data.totalPages || data.totalPages <= 1) {
    nav.hidden = true;
    nav.innerHTML = '';
    return;
  }
  nav.hidden = false;
  nav.innerHTML = `
    <button type="button" class="btn btn-ghost btn-sm" data-page="${data.page - 1}" ${data.page <= 1 ? 'disabled' : ''}>Previous</button>
    <span>Page ${data.page} of ${data.totalPages}</span>
    <button type="button" class="btn btn-ghost btn-sm" data-page="${data.page + 1}" ${data.page >= data.totalPages ? 'disabled' : ''}>Next</button>`;
}

/** Add one unit of a product to the cart (or increase its quantity). */
function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product || !product.inStock) return;

  const line = state.cart.find((i) => i.id === productId);
  if (line) {
    if (line.qty >= product.stock) {
      setCartMessage(`Only ${product.stock} available for ${product.name}.`, true);
      return;
    }
    line.qty += 1;
  } else {
    state.cart.push({ id: product.id, name: product.name, price: product.price, qty: 1, stock: product.stock });
  }
  setCartMessage(`${product.name} added to cart.`);
  renderCart();
}

/** Change a cart line quantity, removing it at zero. */
function changeQty(productId, delta) {
  const line = state.cart.find((i) => i.id === productId);
  if (!line) return;
  const next = line.qty + delta;
  if (next > line.stock) {
    setCartMessage(`Only ${line.stock} available for ${line.name}.`, true);
    return;
  }
  line.qty = next;
  state.cart = state.cart.filter((i) => i.qty > 0);
  renderCart();
}

/** Draw the cart list, total and checkout button state. */
function renderCart() {
  const list = $('cartItems');
  const total = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  if (!state.cart.length) {
    list.innerHTML = '<li class="cart-empty">Your cart is empty.</li>';
  } else {
    list.innerHTML = state.cart
      .map((i) => `
        <li class="cart-line">
          <div>
            <strong>${esc(i.name)}</strong>
            <span class="cart-line__price">${pkr(i.price)}</span>
          </div>
          <div class="qty">
            <button type="button" class="btn btn-ghost btn-sm" data-qty="${i.id}" data-delta="-1" aria-label="Decrease quantity of ${esc(i.name)}">-</button>
            <span aria-live="off">${i.qty}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-qty="${i.id}" data-delta="1" aria-label="Increase quantity of ${esc(i.name)}">+</button>
          </div>
        </li>`)
      .join('');
  }

  $('cartTotal').textContent = pkr(total);
  $('checkoutBtn').disabled = state.cart.length === 0;
}

/** Send the cart to api/orders/place.php. */
async function checkout() {
  if (!state.cart.length) return;
  const btn = $('checkoutBtn');
  btn.disabled = true;
  btn.textContent = 'Placing order...';

  try {
    const items = state.cart.map((i) => ({ product_id: i.id, quantity: i.qty }));
    await api('api/orders/place.php', { method: 'POST', body: { items } });
    state.cart = [];
    renderCart();
    setCartMessage('Order placed successfully. You can track it in Orders.');
    alertBox('Order placed successfully.', 'success');
    loadProducts();
  } catch (err) {
    setCartMessage(err.message || 'Could not place the order.', true);
    alertBox(err.message || 'Could not place the order.', 'error');
    btn.disabled = state.cart.length === 0;
  } finally {
    btn.textContent = 'Place order';
  }
}

function setStatus(text, isError = false) {
  const el = $('shopStatus');
  el.textContent = text;
  el.classList.toggle('is-error', isError);
}

function setCartMessage(text, isError = false) {
  const el = $('cartMessage');
  el.textContent = text;
  el.classList.toggle('is-error', isError);
}

function esc(value) {
  const div = document.createElement('div');
  div.textContent = value == null ? '' : String(value);
  return div.innerHTML;
}

function init() {
  $('year').textContent = new Date().getFullYear();

  // Search form: keep state and reload from page 1.
  $('shopSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = $('searchInput').value.trim();
    state.page = 1;
    loadProducts();
  });

  $('categoryFilter').addEventListener('change', (e) => {
    state.category = e.target.value;
    state.page = 1;
    loadProducts();
  });

  // Live search with a short debounce for smooth typing.
  let timer;
  $('searchInput').addEventListener('input', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = e.target.value.trim();
      state.page = 1;
      loadProducts();
    }, 350);
  });

  // Delegated clicks: add to cart, quantity, pagination.
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) return addToCart(Number(addBtn.dataset.add));

    const qtyBtn = e.target.closest('[data-qty]');
    if (qtyBtn) return changeQty(Number(qtyBtn.dataset.qty), Number(qtyBtn.dataset.delta));

    const pageBtn = e.target.closest('[data-page]');
    if (pageBtn && !pageBtn.disabled) {
      state.page = Number(pageBtn.dataset.page);
      loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  $('checkoutBtn').addEventListener('click', checkout);

  renderCart();
  loadProducts();
}

document.addEventListener('DOMContentLoaded', init);