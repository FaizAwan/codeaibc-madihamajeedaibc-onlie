/* Buyer dashboard: totals loaded via AJAX (JSON). */

async function loadDashboard() {
  const res = await api('api/dashboard/stats.php');
  if (!res.ok) { showAlert(res.error, 'error'); return; }
  document.getElementById('stat-orders').textContent = res.data.orders;
  document.getElementById('stat-spent').textContent = Number(res.data.spent || 0).toLocaleString('en-PK');
  document.getElementById('stat-returns').textContent = res.data.open_returns;
}

async function logout() {
  await api('api/auth/logout.php', { method: 'POST' });
  location.href = '../../login.html';
}

document.getElementById('logout-btn').addEventListener('click', logout);
loadDashboard();