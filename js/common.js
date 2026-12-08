// Shared helpers used by every page: AJAX (fetch + JSON), alerts, modals,
// and the table search/print features.

// Send JSON to the API and always get a JSON answer back.
async function api(url, method = 'GET', data = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
  };
  if (data && method !== 'GET') options.body = JSON.stringify(data);
  const res = await fetch(url, options);
  let json;
  try { json = await res.json(); }
  catch (e) { throw new Error('Server returned an invalid response.'); }
  if (!res.ok || json.ok === false) {
    throw new Error(json.error || 'Something went wrong.');
  }
  return json;
}

// Show a success or error message in an element with id="alert".
function showAlert(message, type = 'success') {
  const box = document.getElementById('alert');
  if (!box) { alert(message); return; }
  box.className = 'alert show alert-' + type;
  box.textContent = message;
  setTimeout(() => box.classList.remove('show'), 4000);
}

// Simple search: hides table rows that do not contain the search text.
function filterTable(tableId, text) {
  const q = text.toLowerCase();
  document.querySelectorAll('#' + tableId + ' tbody tr').forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

// Open/close the shared modal.
function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal').classList.add('open');
}
function closeModal() {
  document.getElementById('modal').classList.remove('open');
}

// Escape text before putting it into HTML (protects against XSS).
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Print the page (used by the printable report button).
function printReport() { window.print(); }

// Dashboard sidebar: highlight the current page
document.addEventListener('DOMContentLoaded', () => {
  const here = location.pathname.split('/').pop();
  document.querySelectorAll('.sidebar a').forEach(a => {
    if (a.getAttribute('href') === here) a.classList.add('active');
  });
  const modal = document.getElementById('modal');
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
});