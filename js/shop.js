/* Buyer shop: product search, cart and checkout (AJAX/JSON). */

const pkr = n => 'PKR ' + Number(n || 0).toLocaleString('en-PK');
let cart = [];

async function loadProducts() {
  const q = document.getElementById('search').value.trim();
  const cat = document.getElementById('category').value;
  const res = await api('api/products/search.php?q=' + encodeURIComponent(q) + '&category=' + encodeURIComponent(cat));
  if (!res.ok) { showAlert(res.error, 'error'); return; }
  fillCategories(res.data.categories || []);
  renderProducts(res.data.products || []);
}

function fillCategories(list) {
  const sel = document.getElementById('category');
  const current = sel.value;
  sel.innerHTML = '<option value="">All categories</option>' +
    list.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
  sel.value = current;
}

function renderProducts(products) {
  const grid = document.getElementById('product-grid');
  if (!products.length) {
    grid.innerHTML = '<p>No products found.</p>';
    return;
  }
  grid.innerHTML = products.map(p => `
    <article class="card product-card">
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.category)} &middot; Stock: ${Number(p.stock)}</p>
      <p class="price">${pkr(p.price_pkr)}</p>
      <button class="btn btn-block" type="button" data-add="${Number(p.id)}" ${p.stock < 1 ? 'disabled' : ''}>
        ${p.stock < 1 ? 'Out of stock' : 'Add to cart'}
      </button>
    </article>`).join('');

  grid.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.add);
      const product = products.find(p => Number(p.id) === id);
      const existing = cart.find(i => i.product_id === id);
      const qty = existing ? existing.quantity + 1 : 1;
      if (qty > product.stock) { showAlert('Not enough stock', 'error'); return; }
      if (existing) existing.quantity = qty;
      else cart.push({ product_id: id, name: product.name, price: Number(product.price_pkr), stock: Number(product.stock), quantity: 1 });
      renderCart();
      showAlert('Added to cart', 'success');
    });
  });
}

function renderCart() {
  const body = document.getElementById('cart-list');
  if (!cart.length) {
    body.innerHTML = '<tr><td colspan="4">Your cart is empty.</td></tr>';
    document.getElementById('cart-total').textContent = '0';
    return;
  }
  let total = 0;
  body.innerHTML = cart.map((i, idx) => {
    const line = i.price * i.quantity;
    total += line;
    return `<tr>
      <td>${esc(i.name)}</td>
      <td>${i.quantity}</td>
      <td>${pkr(line)}</td>
      <td><button class="btn btn-danger btn-sm" type="button" data-remove="${idx}">Remove</button></td>
    </tr>`;
  }).join('');
  document.getElementById('cart-total').textContent = total.toLocaleString('en-PK');

  body.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      cart.splice(Number(btn.dataset.remove), 1);
      renderCart();
    });
  });
}

document.getElementById('search').addEventListener('input', loadProducts);
document.getElementById('category').addEventListener('change', loadProducts);

document.getElementById('checkout-btn').addEventListener('click', async (e) => {
  if (!cart.length) { showAlert('Your cart is empty', 'error'); return; }
  const btn = e.currentTarget;
  btn.classList.add('loading');
  const res = await api('api/orders/place.php', {
    method: 'POST',
    body: JSON.stringify({ items: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity })), payment_method: 'cod' })
  });
  btn.classList.remove('loading');
  if (res.ok) {
    cart = [];
    renderCart();
    showAlert(res.message || 'Order placed', 'success');
    loadProducts();
  } else {
    showAlert(res.error, 'error');
  }
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await api('api/auth/logout.php', { method: 'POST' });
  location.href = '../../login.html';
});

renderCart();
loadProducts();