/* ==========================================================================
   Madi Mart - shared helpers (loaded by every page)
   ========================================================================== */

const BRAND = {
  name: 'Madi Mart',
  home: 'index.html',
};

/* Inline SVG logo: a shopping-bag mark with an "M" cut-out and an amber
   accent dot. Uses currentColor so it adapts to light and dark backgrounds. */
const LOGO_ICON_SVG = `
<svg class="brand-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <rect x="4" y="12" width="40" height="32" rx="8" fill="currentColor"/>
  <path d="M16 18 V12 a8 8 0 0 1 16 0 V18" fill="none" stroke="currentColor"
        stroke-width="4" stroke-linecap="round"/>
  <path d="M14 36 V24 l10 8 10-8 V36" fill="none" stroke="var(--brand-bg, #ffffff)"
        stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="38" cy="10" r="4.5" fill="var(--brand-accent, #f5a524)"/>
</svg>`;

/* Brand lockup used in headers and footers. */
function brandHTML(variant = 'full') {
  const word = variant === 'icon'
    ? ''
    : `<span class="brand-word">Madi <span class="brand-accent">Mart</span></span>`;
  return `
<a class="brand brand-${variant}" href="${BRAND.home}" aria-label="Madi Mart home">
  ${LOGO_ICON_SVG}
  ${word}
</a>`;
}

/* Replace any element with class "brand" with the Madi Mart lockup. */
function applyBrand() {
  document.querySelectorAll('.brand').forEach((el) => {
    const variant = el.dataset.variant === 'icon' ? 'icon' : 'full';
    const wrapper = document.createElement('div');
    wrapper.innerHTML = brandHTML(variant).trim();
    const fresh = wrapper.firstElementChild;
    if (fresh) el.replaceWith(fresh);
  });
  document.title = document.title.replace(/CodeAIBC/gi, BRAND.name);
}

/* Fetch JSON from the PHP API with credentials. */
async function api(url, options = {}) {
  const opts = {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    ...options,
  };
  if (opts.body && typeof opts.body !== 'string') {
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, opts);
  let data = {};
  try { data = await res.json(); } catch (_) { /* non-JSON response */ }
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

/* Show a dismissible status message in #alert. type: success | error | info */
function showAlert(message, type = 'info') {
  const box = document.getElementById('alert');
  if (!box) return;
  box.className = `alert alert-${type}`;
  box.setAttribute('role', type === 'error' ? 'alert' : 'status');
  box.textContent = message;
  box.hidden = false;
  clearTimeout(showAlert._t);
  showAlert._t = setTimeout(() => { box.hidden = true; }, 4500);
}

/* Filter table rows by text typed in an input. */
function filterTable(inputId, tableId) {
  const input = document.getElementById(inputId);
  const table = document.getElementById(tableId);
  if (!input || !table) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    table.querySelectorAll('tbody tr').forEach((row) => {
      row.hidden = q !== '' && !row.textContent.toLowerCase().includes(q);
    });
  });
}

/* Open and close the shared modal (#modal, #modal-title, #modal-body). */
function openModal(title, html) {
  const modal = document.getElementById('modal');
  if (!modal) return;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  modal.hidden = false;
  modal.querySelector('[data-close]')?.focus();
}

function closeModal() {
  const modal = document.getElementById('modal');
  if (modal) modal.hidden = true;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

/* Escape text before inserting it into HTML. */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/* Print a report section (#report). */
function printReport() {
  window.print();
}

document.addEventListener('DOMContentLoaded', applyBrand);