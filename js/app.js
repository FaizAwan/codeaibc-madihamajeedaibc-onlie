// App helpers shared by dashboards (all roles): dashboard stats, logout,
// and a guard that sends users to login if they are not signed in.

// Load dashboard totals from the API and show them as stat tiles.
async function loadDashboard(role, targetId) {
  const target = document.getElementById(targetId);
  try {
    const res = await api('../../api/dashboard/stats.php?role=' + role);
    target.innerHTML = res.stats.map(s => `
      <div class="card stat">
        <div class="label">${esc(s.label)}</div>
        <div class="value">${esc(s.value)}</div>
      </div>`).join('');
  } catch (err) {
    showAlert(err.message, 'error');
  }
}

// Log out and go back to the public login page (relative path).
async function logout() {
  try { await api('../../api/auth/logout.php', 'POST', {}); } catch (e) {}
  location.href = '../../login.html';
}