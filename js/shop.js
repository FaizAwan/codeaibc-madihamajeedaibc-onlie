// Buyer shop: loads products, filters them, manages the cart and
// lets the seller add new products through api/products/create.php.

(function () {
  'use strict';

  const state = { products: [], cart: [] };

  function pkr(n) {
    return 'PKR ' + Number(n || 0).toLocaleString('en-PK');
  }

  function $(id) {
    return document.getElementById(id);
  }

  /* ---------- Product list ---------- */

  async function loadProducts() {
    const grid = $('product-grid');
    if (grid) grid.innerHTML = '<p class="loading">Loading products…</p>';

    try {
      const data = await api('api/products/search.php');
      state.products = Array.isArray(data.products) ? data.products : [];
      fillCategories();
      renderProducts();
    } catch (err) {
      if (grid) {
        grid.innerHTML = '<p class="empty-state">Could not load products. ' +
          esc(err.message || '') + '</p>';
      }
      showAlert('error', 'Could not load products.');
    }
  }

  function fillCategories() {
    const select = $('category-filter');
    if (!select) return;
    const current = select.value;
    const cats = [...new Set(state.products.map(p => p.category).filter(Boolean))].sort();
    select.innerHTML = '<option value="">All categories</option>' +
      cats.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
    select.value = current;
  }

  function renderProducts() {
    const grid = $('product-grid');
    if (!grid) return;

    const q = ($('search-input') ? $('search-input').value : '').trim().toLowerCase();
    const cat = $('category-filter') ? $('category-filter').value : '';

    const list = state.products.filter(p => {
      const matchQ = !q || String(p.name || '').toLowerCase().includes(q);
      const matchC = !cat || p.category === cat;
      return matchQ && matchC;
    });

    if (!list.length) {
      grid.innerHTML = '<p class="empty-state">No products match your search.</p>';
      return;
    }

    grid.innerHTML = list.map(p => `
      <article class="card product-card">
        <img class="product-img" src="${esc(p.image || '')}" alt="${esc(p.name)}"
             width="320" height="240" loading="lazy">
        <h3>${esc(p.name)}</h3>
        <p class="muted">${esc(p.category || '')}</p>
        <p class="price">${pkr(p.price)}</p>
        <button class="btn btn-block" type="button" data-add="${esc(p.id)}"
                ${Number(p.stock) <= 0 ? 'disabled' : ''}>
          ${Number(p.stock) <= 0 ? 'Out of stock' : 'Add to cart'}
        </button>
      </article>`).join('');

    grid.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const product = state.products.find(p => String(p.id) === btn.dataset.add);
        if (!product) return;
        const item = state.cart.find(c => c.id === product.id);
        if (item) item.qty += 1;
        else state.cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
        renderCart();
        showAlert('success', product.name + ' added to cart.');
      });
    });
  }

  /* ---------- Cart ---------- */

  function renderCart() {
    const list = $('cart-list');
    const total = $('cart-total');
    if (!list) return;

    if (!state.cart.length) {
      list.innerHTML = '<li class="empty-state">Your cart is empty.</li>';
    } else {
      list.innerHTML = state.cart.map(c => `
        <li class="cart-item">
          <span>${esc(c.name)} × ${c.qty}</span>
          <span>${pkr(c.price * c.qty)}</span>
          <button class="btn btn-danger btn-sm" type="button" data-remove="${esc(c.id)}">Remove</button>
        </li>`).join('');

      list.querySelectorAll('[data-remove]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.cart = state.cart.filter(c => String(c.id) !== btn.dataset.remove);
          renderCart();
        });
      });
    }

    if (total) {
      const sum = state.cart.reduce((s, c) => s + c.price * c.qty, 0);
      total.textContent = pkr(sum);
    }
  }

  /* ---------- Add product form ---------- */

  function clearAddErrors() {
    document.querySelectorAll('#add-product-form .field-error').forEach(el => {
      el.textContent = '';
    });
    document.querySelectorAll('#add-product-form [aria-invalid="true"]').forEach(el => {
      el.removeAttribute('aria-invalid');
    });
  }

  function setAddError(field, message) {
    const input = $('ap-' + field);
    const err = $('ap-' + field + '-error');
    if (input) input.setAttribute('aria-invalid', 'true');
    if (err) err.textContent = message;
  }

  function validateProduct(v) {
    let ok = true;
    if (!v.name || v.name.length < 2) { setAddError('name', 'Enter a product name (at least 2 characters).'); ok = false; }
    if (!v.category) { setAddError('category', 'Enter a category.'); ok = false; }
    if (!(Number(v.price) > 0)) { setAddError('price', 'Price must be greater than 0.'); ok = false; }
    if (!(Number(v.stock) >= 0) || !Number.isInteger(Number(v.stock))) { setAddError('stock', 'Stock must be a whole number, 0 or more.'); ok = false; }
    if (v.image && !/^https?:\/\//i.test(v.image) && !/^(\.\.?\/)?[\w\-\/]+\.(png|jpe?g|webp|gif|svg)$/i.test(v.image)) {
      setAddError('image', 'Use a full http(s) image URL or a relative image path.'); ok = false;
    }
    return ok;
  }

  function setupAddProductForm() {
    const form = $('add-product-form');
    if (!form) return;
    const status = $('add-product-status');
    const submit = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAddErrors();
      if (status) status.textContent = '';

      const v = {
        name: $('ap-name').value.trim(),
        category: $('ap-category').value.trim(),
        price: $('ap-price').value.trim(),
        stock: $('ap-stock').value.trim(),
        image: $('ap-image').value.trim(),
        description: $('ap-description').value.trim()
      };

      if (!validateProduct(v)) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      submit.disabled = true;
      submit.classList.add('loading');
      try {
        await api('api/products/create.php', {
          method: 'POST',
          body: JSON.stringify({
            name: v.name,
            category: v.category,
            price: Number(v.price),
            stock: Number(v.stock),
            image: v.image,
            description: v.description
          })
        });
        form.reset();
        showAlert('success', 'Product added.');
        if (status) status.textContent = 'Product added successfully.';
        await loadProducts();
      } catch (err) {
        const msg = err.message || 'Could not add product.';
        showAlert('error', msg);
        if (status) status.textContent = msg;
      } finally {
        submit.disabled = false;
        submit.classList.remove('loading');
      }
    });
  }

  /* ---------- Init ---------- */

  function init() {
    const search = $('search-input');
    const cat = $('category-filter');
    if (search) search.addEventListener('input', renderProducts);
    if (cat) cat.addEventListener('change', renderProducts);
    setupAddProductForm();
    renderCart();
    loadProducts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();