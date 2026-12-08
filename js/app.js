// Dashboard logic: stats, logout and the "Add product" form.

async function loadDashboard() {
  try {
    const stats = await api('api/dashboard/stats.php');
    document.getElementById('stat-orders').textContent = stats.orders ?? 0;
    document.getElementById('stat-spent').textContent = stats.spent ?? 0;
    document.getElementById('stat-returns').textContent = stats.returns ?? 0;
  } catch (err) {
    showAlert(err.message || 'Could not load dashboard stats.', 'error');
  }
}

async function logout() {
  try {
    await api('api/auth/logout.php', { method: 'POST' });
  } finally {
    window.location.href = '../../login.html';
  }
}

function setupAddProductForm() {
  const form = document.getElementById('add-product-form');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const payload = {
      name: form.name.value.trim(),
      category: form.category.value.trim(),
      price: form.price.value,
      stock: form.stock.value,
    };

    if (!payload.name || !payload.category) {
      showAlert('Name and category are required.', 'error');
      return;
    }

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
      const res = await api('api/products/create.php', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
      });
      showAlert(res.message || 'Product added successfully.', 'success');
      form.reset();
    } catch (err) {
      showAlert(err.message || 'Could not add product.', 'error');
    } finally {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  setupAddProductForm();
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
});