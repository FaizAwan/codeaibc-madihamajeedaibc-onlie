// Buyer returns: track return requests (AJAX/JSON)
(function () {
  const box = document.getElementById('returns');

  function pkr(n) {
    return 'PKR ' + Number(n || 0).toLocaleString('en-PK');
  }

  async function load() {
    try {
      const res = await api('api/returns/list.php');
      render(res.data || []);
    } catch (err) {
      box.innerHTML = '<p class="empty-state">' + esc(err.message) + '</p>';
    }
  }

  function render(items) {
    if (!items.length) {
      box.innerHTML = '<p class="empty-state">No return requests yet.</p>';
      return;
    }
    const rows = items.map(function (r) {
      return (
        '<tr>' +
          '<td>#' + r.id + '</td>' +
          '<td>#' + r.order_id + '</td>' +
          '<td>' + esc(r.reason) + '</td>' +
          '<td><span class="badge badge-' + esc(r.status) + '">' + esc(r.status) + '</span></td>' +
          '<td>' + pkr(r.refund_pkr) + '</td>' +
        '</tr>'
      );
    }).join('');
    box.innerHTML =
      '<table><thead><tr><th>Return</th><th>Order</th><th>Reason</th><th>Status</th><th>Refund</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>';
  }

  document.getElementById('logout-btn').addEventListener('click', function () {
    api('api/auth/logout.php', { method: 'POST' }).finally(function () {
      location.href = '../../login.html';
    });
  });

  load();
})();