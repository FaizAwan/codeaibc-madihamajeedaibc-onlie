// Buyer shop: product search, cart and checkout (all via AJAX/JSON)
(function () {
  const grid = document.getElementById('product-grid');
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const cartList = document.getElementById('cart-list');
  const cartTotal = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');

  let cart = [];          // [{ product_id, name, price_pkr, quantity }]
  let searchTimer = null;

  function pkr(n) {
    return 'PKR ' + Number(n || 0).toLocaleString('en-PK');
  }

  // Load products using the search/filter inputs
  async function loadProducts() {
    const params = new URLSearchParams({
      q: search.value.trim(),
      category: category.value
    });
    try {
      const res = await api('api/products/search.php?' + params.toString());
      renderProducts(res.data || []);
      fillCategories(res.categories || []);
    } catch (err) {
      grid.innerHTML = '<p class="empty-state">Could not load products. ' + esc(err.message) + '</p>';
    }
  }

  function fillCategories(list) {
    if (category.options.length > 1) return; // already filled
    list.forEach(function (c) {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      category.appendChild(opt);
    });
  }

  function renderProducts(items) {
    if (!items.length) {
      grid.innerHTML = '<p class="empty-state">No products match your search.</p>';
      return;
    }
    grid.innerHTML = items.map(function (p) {
      const out = Number(p.stock) <= 0;
      return (
        '<article class="product-card">' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<p class="muted">' + esc(p.category) + ' &middot; ' + esc(p.shop_name) + '</p>' +
          '<p class="price">' + pkr(p.price_pkr) + '</p>' +
          '<p class="muted">' + (out ? 'Out of stock' : 'In stock: ' + p.stock) + '</p>' +
          '<button class="btn btn-primary" type="button" data-add="' + p.id + '"' +
            (out ? ' disabled' : '') + '>Add to cart</button>' +
        '</article>'
      );
    }).join('');
  }

  // Add to cart (client-side cart; stock is re-checked on the server at checkout)
  grid.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const id = Number(btn.getAttribute('data-add'));
    const card = btn.closest('.product-card');
    const name = card.querySelector('h3').textContent;
    const price = Number(card.querySelector('.price').textContent.replace(/[^\d]/g, ''));
    const existing = cart.find(function (i) { return i.product_id === id; });
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ product_id: id, name: name, price_pkr: price, quantity: 1 });
    }
    renderCart();
    showAlert('Added to cart.', 'success');
  });

  function renderCart() {
    if (!cart.length) {
      cartList.innerHTML = '<li class="muted">Your cart is empty.</li>';
      cartTotal.textContent = pkr(0);
      return;
    }
    let total = 0;
    cartList.innerHTML = cart.map(function (i, idx) {
      const line = i.price_pkr * i.quantity;
      total += line;
      return (
        '<li>' +
          '<span>' + esc(i.name) + ' x ' + i.quantity + '</span>' +
          '<span>' + pkr(line) + '</span>' +
          '<button class="btn btn-danger btn-sm" type="button" data-remove="' + idx + '">Remove</button>' +
        '</li>'
      );
    }).join('');
    cartTotal.textContent = pkr(total);
  }

  cartList.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    cart.splice(Number(btn.getAttribute('data-remove')), 1);
    renderCart();
  });

  // Checkout: server checks stock and writes the order in one transaction
  checkoutBtn.addEventListener('click', async function () {
    if (!cart.length) {
      showAlert('Your cart is empty.', 'error');
      return;
    }
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Placing order...';
    try {
      const res = await api('api/orders/place.php', {
        method: 'POST',
        body: { items: cart.map(function (i) { return { product_id: i.product_id, quantity: i.quantity }; }),
                payment_method: 'cash_on_delivery' }
      });
      cart = [];
      renderCart();
      showAlert(res.message || 'Order placed.', 'success');
      loadProducts();
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      checkoutBtn.disabled = false;
      checkoutBtn.textContent = 'Place order';
    }
  });

  search.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadProducts, 300);
  });
  category.addEventListener('change', loadProducts);

  document.getElementById('logout-btn').addEventListener('click', function () {
    api('api/auth/logout.php', { method: 'POST' }).finally(function () {
      location.href = '../../login.html';
    });
  });

  renderCart();
  loadProducts();
})();