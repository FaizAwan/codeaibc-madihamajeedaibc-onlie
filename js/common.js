/* Shared helpers used by every page. */

// Simple fetch wrapper that always sends and expects JSON.
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const json = await res.json().catch(() => ({ ok: false, error: 'Bad server response' }));
  if (!json.ok) throw new Error(json.error || 'Something went wrong');
  return json;
}

// Show a message in the #alert box. type = 'success' or 'error'.
function showAlert(message, type = 'success') {
  const box = document.getElementById('alert');
  if (!box) return;
  box.textContent = message;
  box.className = 'alert show ' + type;
}

// Filter table rows by typed text (client-side search).
function filterTable(tbodyId, text) {
  const q = text.toLowerCase();
  document.querySelectorAll('#' + tbodyId + ' tr').forEach(tr => {
    tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

// Open the shared modal with a title and HTML body.
function openModal(title, bodyHtml) {
  const modal = document.getElementById('modal');
  if (!modal) return;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  modal.classList.add('open');
}

function closeModal() {
  const modal = document.getElementById('modal');
  if (modal) modal.classList.remove('open');
}

// Escape text before putting it in HTML, to prevent XSS.
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Open a print-friendly window with report HTML.
function printReport(title, html) {
  const w = window.open('', '_blank');
  w.document.write('<html><head><title>' + esc(title) + '</title></head><body>' + html + '</body></html>');
  w.document.close();
  w.print();
}