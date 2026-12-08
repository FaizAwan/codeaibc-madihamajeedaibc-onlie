/**
 * common.js: shared helpers for every page.
 * Brand name is defined once here (SITE_NAME) so it can be changed in one place.
 */

const SITE_NAME = 'Madi Mart';

/** Returns the brand HTML used in headers and footers. */
function brandHTML() {
  return `
    <span class="brand-icon" aria-hidden="true">M</span>
    <span class="brand-text">Madi<span class="brand-accent"> Mart</span></span>
  `;
}

/** Fills every element with class "brand" and updates the document title. */
function applyBrand() {
  document.querySelectorAll('.brand').forEach((el) => {
    el.innerHTML = brandHTML();
    el.setAttribute('aria-label', SITE_NAME);
  });
  document.querySelectorAll('[data-site-name]').forEach((el) => {
    el.textContent = SITE_NAME;
  });
  if (!document.title.includes(SITE_NAME)) {
    document.title = `${document.title.split('|')[0].trim()} | ${SITE_NAME}`;
  }
}

/** Escapes a string for safe insertion into HTML. */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** Small wrapper around fetch for JSON APIs with relative paths. */
async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options,
    body: options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  });
  let data = {};
  try { data = await res.json(); } catch (_) { /* non-JSON response */ }
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

/** Shows a temporary alert box (success or error). */
function showAlert(message, type = 'success') {
  let box = document.querySelector('.alert-box');
  if (!box) {
    box = document.createElement('div');
    box.className = 'alert-box';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
  }
  box.textContent = message;
  box.dataset.type = type;
  box.classList.add('show');
  clearTimeout(box._timer);
  box._timer = setTimeout(() => box.classList.remove('show'), 3500);
}

/** Filters table rows by search text. */
function filterTable(input, tableId) {
  const term = input.value.trim().toLowerCase();
  document.querySelectorAll(`#${tableId} tbody tr`).forEach((row) => {
    row.hidden = term !== '' && !row.textContent.toLowerCase().includes(term);
  });
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); }
}

function printReport() {
  window.print();
}

/** Renders the Login or Logout item in the sidebar, based on session state. */
function renderSidebarAuth(user) {
  const list = document.getElementById('sidebar-auth');
  if (!list) return;
  const onLoginPage = location.pathname.endsWith('/login.html');

  if (user) {
    list.innerHTML = `
      <li>
        <button type="button" class="nav-link nav-link-button" id="sidebar-logout">
          <span class="nav-icon" aria-hidden="true">&#x23FB;</span>
          <span>Logout</span>
        </button>
      </li>`;
    document.getElementById('sidebar-logout')
      .addEventListener('click', sidebarLogout);
  } else {
    list.innerHTML = `
      <li>
        <a href="login.html" class="nav-link${onLoginPage ? ' active' : ''}"
           ${onLoginPage ? 'aria-current="page"' : ''}>
          <span class="nav-icon" aria-hidden="true">&#x1F511;</span>
          <span>Login</span>
        </a>
      </li>`;
  }
}

/** Logs the user out and returns to the login page. */
async function sidebarLogout(event) {
  const btn = event.currentTarget;
  btn.classList.add('loading');
  btn.disabled = true;
  try {
    await api('api/auth/logout.php', { method: 'POST' });
    showAlert('You have been logged out.', 'success');
    setTimeout(() => { location.href = 'login.html'; }, 600);
  } catch (err) {
    showAlert(err.message || 'Logout failed. Please try again.', 'error');
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

/** Checks the session on load and fills the sidebar accordingly. */
async function initSidebarAuth() {
  try {
    const data = await api('api/auth/me.php');
    renderSidebarAuth(data.user || null);
  } catch (_) {
    renderSidebarAuth(null);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyBrand();
  if (document.getElementById('sidebar-auth')) initSidebarAuth();
});