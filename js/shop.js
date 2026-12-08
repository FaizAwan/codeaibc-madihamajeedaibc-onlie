// Buyer shop: product list, cart and checkout.
(function () {
  const cart = new Map(); // productId -> { product, qty }
  let products = [];

  const $ = (id) => document.getElementById(id);

  function pkr(n) {
    return 'PKR ' + Number(n || 0).toLocaleString('en-PK');
  }

  async function loadProducts() {
    const status = $('shop-status');
    status.textContent = 'Loading products...';
    try {
      const q = encodeURIComponent($('search').value.trim());
      const cat = encodeURIComponent($('category').value);
      const data = await api('products/search.php?q=' + q + '&category=' + cat);
      products = data.products || [];
      fillCategories();
      renderProducts();
      status.textContent = products.length ? '' : 'No products found.';
    } catch (err) {
      status.textContent = err.message || 'Could not load products.';
    }
  }

  function fillCategories() {
    const sel = $('category');
    const current = sel.value;
    const cats = [...new Set(products.map((p) => p.category).filter(Boolean))];
    sel.innerHTML = '<option value="">All categories</option>' +
      cats.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
    sel.value = current;
  }

  function renderProducts() {
    const grid = $('product-grid');
    grid.innerHTML = products.map((p) => `
      <article class="product-card">
        <h3>${esc(p.name)}</h3>
        <p class="muted">${esc(p.category || '')}</p>
        <p class="price">${pkr(p.price)}</p>
        <p class="muted">In stock: ${Number(p.stock || 0)}</p>
        <button type="button" class="btn btn-outline add-to-cart" data-id="${Number(p.id)}"
          ${Number(p.stock) <= 0 ? 'disabled' : ''}>Add to cart</button>
      </article>`).join('');
  }

  function addToCart(id) {
    const product = products.find((p) => Number(p.id) === Number(id));
    if (!product) return;
    const entry = cart.get(product.id) || { product, qty: 0 };
    if (entry.qty + 1 > Number(product.stock)) {
      $('checkout-status').textContent = 'Not enough stock for ' + product.name + '.';
      return;
    }
    entry.qty += 1;
    cart.set(product.id, entry);
    $('checkout-status').textContent = '';
    renderCart();
  }

  function changeQty(id, delta) {
    const entry = cart.get(Number(id));
    if (!entry) return;
    entry.qty += delta;
    if (entry.qty <= 0) cart.delete(Number(id));
    renderCart();
  }

  function renderCart() {
    const list = $('cart-items');
    let total = 0;
    if (cart.size === 0) {
      list.innerHTML = '<li class="muted">Your cart is empty.</li>';
    } else {
      list.innerHTML = [...cart.values()].map(({ product, qty }) => {
        const line = Number(product.price) * qty;
        total += line;
        return `
          <li class="cart-item">
            <span>${esc(product.name)} x ${qty}</span>
            <span>${pkr(line)}</span>
            <span class="qty-controls">
              <button type="button" class="btn btn-small" data-action="dec" data-id="${product.id}" aria-label="Decrease quantity">-</button>
              <button type="button" class="btn btn-small" data-action="inc" data-id="${product.id}" aria-label="Increase quantity">+</button>
            </span>
          </li>`;
      }).join('');
    }
    $('cart-total').textContent = pkr(total);
    $('checkout-btn').disabled = cart.size === 0;
  }

  async function checkout() {
    const status = $('checkout-status');
    const btn = $('checkout-btn');
    const items = [...cart.values()].map(({ product, qty }) => ({
      product_id: product.id,
      quantity: qty,
    }));
    if (items.length === 0) return;

    btn.disabled = true;
    status.textContent = 'Placing order...';
    try {
      await api('orders/place.php', {
        method: 'POST',
        body: JSON.stringify({ items }),
      });
      cart.clear();
      renderCart();
      status.textContent = 'Order placed successfully.';
      await loadProducts();
    } catch (err) {
      status.textContent = err.message || 'Could not place order.';
      btn.disabled = cart.size === 0;
    }
  }

  function init() {
    $('search').addEventListener('input', debounce(loadProducts, 300));
    $('category').addEventListener('change', loadProducts);
    $('product-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('.add-to-cart');
      if (btn) addToCart(btn.dataset.id);
    });
    $('cart-items').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      changeQty(btn.dataset.id, btn.dataset.action === 'inc' ? 1 : -1);
    });
    $('checkout-btn').addEventListener('click', checkout);
    renderCart();
    loadProducts();
  }

  init();
})();