/**
 * Dashboard behaviour: loads stats, handles logout and the Add Product form.
 * Relies on api() and showAlert() from js/common.js.
 */

/** Loads the dashboard statistics into the stat cards. */
async function loadDashboard() {
  try {
    const data = await api('api/dashboard/stats.php');
    document.getElementById('stat-orders').textContent = data.orders ?? 0;
    document.getElementById('stat-spent').textContent = 'PKR ' + (data.spent ?? 0);
    document.getElementById('stat-returns').textContent = data.returns ?? 0;
  } catch (err) {
    showAlert(err.message || 'Could not load dashboard stats.', 'error');
  }
}

/** Logs the user out and redirects to the login page. */
async function logout() {
  try {
    await api('api/auth/logout.php', { method: 'POST' });
  } catch (err) {
    // Even if the request fails, send the user to login.
  }
  window.location.href = '../../login.html';
}

/** Clears all inline field errors in the Add Product form. */
function clearProductErrors(form) {
  form.querySelectorAll('.field-error').forEach((el) => (el.textContent = ''));
  form.querySelectorAll('input, textarea').forEach((el) => el.removeAttribute('aria-invalid'));
}

/** Shows an inline error under a named field. */
function setFieldError(form, fieldName, message) {
  const input = form.querySelector(`[name="${fieldName}"]`);
  const errorEl = document.getElementById(`p-${fieldName === 'image_url' ? 'image' : fieldName}-error`);
  if (input) input.setAttribute('aria-invalid', 'true');
  if (errorEl) errorEl.textContent = message;
}

/** Client-side validation that mirrors the server rules. Returns true if valid. */
function validateProduct(form) {
  clearProductErrors(form);
  let ok = true;
  const f = (name) => form.querySelector(`[name="${name}"]`).value.trim();

  const name = f('name');
  if (name.length < 2 || name.length > 120) {
    setFieldError(form, 'name', 'Product name must be between 2 and 120 characters.');
    ok = false;
  }
  if (f('description').length > 1000) {
    setFieldError(form, 'description', 'Description must be 1000 characters or fewer.');
    ok = false;
  }
  const price = f('price');
  if (!/^\d+(\.\d{1,2})?$/.test(price) || parseFloat(price) <= 0) {
    setFieldError(form, 'price', 'Enter a positive price with up to two decimals.');
    ok = false;
  }
  if (!/^\d+$/.test(f('stock'))) {
    setFieldError(form, 'stock', 'Stock must be a whole number of zero or more.');
    ok = false;
  }
  if (f('category').length > 60) {
    setFieldError(form, 'category', 'Category must be 60 characters or fewer.');
    ok = false;
  }
  const image = f('image_url');
  if (image && !/^https?:\/\/.+/i.test(image)) {
    setFieldError(form, 'image_url', 'Image URL must start with http:// or https://.');
    ok = false;
  }
  if (!ok) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
  }
  return ok;
}

/** Wires up the Add Product form: validation, loading state and success feedback. */
function setupAddProductForm() {
  const form = document.getElementById('add-product-form');
  if (!form) return;

  const submitBtn = document.getElementById('add-product-btn');
  const successBox = document.getElementById('add-product-success');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    successBox.hidden = true;
    if (!validateProduct(form)) return;

    const payload = {
      name: form.name.value.trim(),
      description: form.description.value.trim(),
      price: form.price.value.trim(),
      stock: form.stock.value.trim(),
      category: form.category.value.trim(),
      image_url: form.image_url.value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.setAttribute('aria-busy', 'true');
    submitBtn.textContent = 'Saving...';

    try {
      await api('api/products/create.php', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
      });
      form.reset();
      clearProductErrors(form);
      successBox.hidden = false;
      successBox.focus?.();
      showAlert('Product added successfully.', 'success');
    } catch (err) {
      showAlert(err.message || 'Could not save the product. Please try again.', 'error');
      if (err.field) setFieldError(form, err.field, err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('loading');
      submitBtn.removeAttribute('aria-busy');
      submitBtn.textContent = 'Add product';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  setupAddProductForm();
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
});