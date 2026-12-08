// Shared helpers used by every page (AJAX wrapper, alerts, modal, escaping, print)

// Fetch JSON from the API. Throws an Error with the server message on failure.
async function api(url, options = {}) {
  const opts = {
    method: options.method || 'GET',
    credentials: 'same-origin',
    headers: { 'Accept': 'application/json' }
  };
  if (options.body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(options.body);
  }
  const res = await fetch(url, opts);
  let json = {};
  try { json = await res.json(); } catch (e) { /* non-JSON response */ }
  if (!res.ok || json.ok === false) {
    throw new Error(json.error || ('Request failed (' + res.status + ')'));
  }
  return json;
}

// Show a short message at the top of the page
function showAlert(message, type = 'success') {
  const el = document.getElementById('alert');
  if (!el) return;
  el.textContent = message;
  el.className = 'alert show alert-' + type;
  clearTimeout(el._timer);
  el._timer = setTimeout(function () { el.classList.remove('show'); }, 4000);
}

// Filter rows of a table by typing in an input (client-side helper)
function filterTable(inputId, tableId) {
  const input = document.getElementById(inputId);
  const table = document.getElementById(tableId);
  if (!input || !table) return;
  input.addEventListener('input', function () {
    const term = input.value.toLowerCase();
    table.querySelectorAll('tbody tr').forEach(function (row) {
      row.hidden = !row.textContent.toLowerCase().includes(term);
    });
  });
}

// Open the shared modal with a title and HTML body
function openModal(title, bodyHtml) {
  const modal = document.getElementById('modal');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (!modal || !titleEl || !bodyEl) return;
  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;
  modal.hidden = false;
  modal.classList.add('open');
  const first = modal.querySelector('input, button, select, textarea');
  if (first) first.focus();
}

function closeModal() {
  const modal = document.getElementById('modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.hidden = true;
}

// Escape text before putting it into HTML (prevents XSS)
function esc(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Print a report area in a print-friendly way
function printReport(title, html) {
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(
    '<!DOCTYPE html><html><head><title>' + esc(title) + '</title>' +
    '<link rel="stylesheet" href="' + new URL('css/stylex.css', location.href).href + '">' +
    '</head><body class="print-body"><h1>' + esc(title) + '</h1>' + html + '</body></html>'
  );
  w.document.close();
  w.focus();
  w.print();
}

// Close modal with Escape key
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeModal();
});