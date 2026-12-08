/*
  js/common.js
  Shared helpers for every page of Madi Mart.
  - Brand: injects the Madi Mart logo + name into any element with class "brand"
  - api(): calls the PHP backend with JSON
  - showAlert(), openModal(), closeModal(), filterTable(), esc(), printReport()
*/

/* ---------- Brand / logo ---------- */
const BRAND = {
  name: 'Madi Mart',
  tagline: 'Shop smart. Shop local.',
};

/* Unique inline SVG mark: a rounded tile with a stylised shopping bag
   and a rising sparkle, using the site's green/gold palette. */
const LOGO_SVG = `
<svg class="brand-mark" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="mm-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#0f766e"/>
      <stop offset="1" stop-color="#14b8a6"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="46" height="46" rx="14" fill="url(#mm-grad)"/>
  <path d="M14 18h20l-2 16a3 3 0 0 1-3 2.6H19a3 3 0 0 1-3-2.6L14 18z" fill="#ffffff"/>
  <path d="M19 18v-2.5a5 5 0 0 1 10 0V18" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M33.5 9.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#fbbf24"/>
</svg>`;

/* Builds the logo + wordmark markup used by .brand elements. */
function brandHTML() {
  return `
    <span class="brand-logo">${LOGO_SVG}</span>
    <span class="brand-text">
      <span class="brand-name">${BRAND.name}</span>
      <span class="brand-tagline">${BRAND.tagline}</span>
    </span>`;
}

/* Replaces the text of every .brand element and sets the page title prefix. */
function applyBrand() {
  document.querySelectorAll('.brand').forEach((el) => {
    el.classList.add('brand-lockup');
    el.setAttribute('aria-label', BRAND.name + ' home');
    el.innerHTML = brandHTML();
  });
  document.querySelectorAll('[data-brand-name]').forEach((el) => {
    el.textContent = BRAND.name;
  });
  if (document.title && /CodeAIBC/i.test(document.title)) {
    document.title = document.title.replace(/CodeAIBC/gi, BRAND.name);
  }
}

/* ---------- API ---------- */
async function api(path, options = {}) {
  const opts = {
    method: options.method || 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
  };
  if (options.body !== undefined) opts.body = JSON.stringify(options.body);

  const res = await fetch('api/' + path, opts);
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }

  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || ('Request failed (' + res.status + ')');
    throw new Error(msg);
  }
  return data;
}

/* ---------- UI helpers ---------- */
function showAlert(message, type = 'info') {
  const box = document.getElementById('alert');
  if (!box) { alert(message); return; }
  box.className = 'alert alert-' + type;
  box.textContent = message;
  box.hidden = false;
  clearTimeout(box._timer);
  box._timer = setTimeout(() => { box.hidden = true; }, 4000);
}

function filterTable(inputId, tableId) {
  const q = (document.getElementById(inputId).value || '').toLowerCase();
  const rows = document.querySelectorAll('#' + tableId + ' tbody tr');
  rows.forEach((row) => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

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

/* Escapes text before inserting it into HTML. */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function printReport(title, html) {
  const w = window.open('', '_blank');
  if (!w) { showAlert('Please allow pop-ups to print.', 'warning'); return; }
  w.document.write(
    '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + ' - ' + BRAND.name +
    '</title><link rel="stylesheet" href="css/stylex.css"></head><body class="print-body">' +
    '<h1>' + esc(title) + '</h1>' + html + '</body></html>'
  );
  w.document.close();
  w.focus();
  w.print();
}

/* Run branding as soon as the DOM is ready. */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyBrand);
} else {
  applyBrand();
}