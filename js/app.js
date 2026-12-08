// Buyer dashboard: load totals via AJAX and handle logout
async function loadDashboard() {
  try {
    const res = await api('api/dashboard/stats.php');
    const d = res.data || {};
    document.querySelector('[data-stat="orders"]').textContent = Number(d.orders || 0);
    document.querySelector('[data-stat="spent"]').textContent =
      'PKR ' + Number(d.spent || 0).toLocaleString('en-PK');
    document.querySelector('[data-stat="returns"]').textContent = Number(d.returns || 0);
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

async function logout() {
  try { await api('api/auth/logout.php', { method: 'POST' }); } catch (e) { /* ignore */ }
  location.href = '../../login.html';
}

document.addEventListener('DOMContentLoaded', function () {
  loadDashboard();
  document.getElementById('logout-btn').addEventListener('click', logout);
});