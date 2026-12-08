// Buyer orders: list orders with status and request returns (AJAX/JSON)
(function () {
  const box = document.getElementById('orders');

  function pkr(n) {
    return 'PKR ' + Number(n || 0).toLocaleString('en-PK');
  }

  async function load() {
    try {
      const res = await api('api/orders/list.php');
      render(res.data || []);
    } catch (err) {
      box.innerHTML = '<p class="empty-state">' + esc(err.message) + '</p>';
    }
  }

  function render(orders) {
    if (!orders.length) {
      box.innerHTML = '<p class="empty-state">You have not placed any orders yet.</p>';
      return;
    }
    const rows = orders.map(function (o) {
      return (
        '<tr>' +
          '<td>#' + o.id + '</td>' +
          '<td>' + esc(o.created_at) + '</td>' +
          '<td>' + pkr(o.total_pkr) + '</td>' +
          '<td><span class="badge badge-' + esc(o.status) + '">' + esc(o.status) + '</span></td>' +
          '<td>' + esc(o.last_note || '') + '</td>' +
          '<td>' +
            (o.status === 'delivered'
              ? '<button class="btn btn-secondary btn-sm" type="button" data-return="' + o.id + '">Request return</button>'
              : '') +
          '</td>' +
        '</tr>'
      );
    }).join('');
    box.innerHTML =
      '<table><thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th><th>Latest update</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>';
  }

  box.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-return]');
    if (!btn) return;
    const orderId = btn.getAttribute('data-return');
    const reason = prompt('Why are you returning this order?');
    if (!reason || !reason.trim()) return;
    api('api/returns/create.php', { method: 'POST', body: { order_id: Number(orderId), reason: reason.trim() } })
      .then(function (res) { showAlert(res.message, 'success'); load(); })
      .catch(function (err) { showAlert(err.message, 'error'); });
  });

  document.getElementById('logout-btn').addEventListener('click', function () {
    api('api/auth/logout.php', { method: 'POST' }).finally(function () {
      location.href = '../../login.html';
    });
  });

  load();
})();