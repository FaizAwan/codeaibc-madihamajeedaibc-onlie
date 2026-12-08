/* ===========================================================
   CodeAIBC shared helpers: brand, API calls, alerts, modals,
   and sidebar auth (Login / Logout).
   =========================================================== */

const BRAND_NAME = 'Madi Mart';

/** Returns the brand markup used in headers and sidebars. */
function brandHTML() {
  return `<span class="brand-icon" aria-hidden="true">🛒</span>
          <span class="brand-text">${BRAND_NAME}<span class="brand-accent">.</span></span>`;
}

/** Puts the brand into every element with the .brand class. */
function applyBrand() {
  document.querySelectorAll('.brand').forEach((el) => {
    el.innerHTML = brandHTML();
  });
  // Keep the browser tab title in sync with the brand name.
  document.title = document.title.replace(/CodeAIBC/gi, BRAND_NAME);
}

/** Escapes text before inserting it into HTML. */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Small fetch wrapper that always returns JSON and throws on errors. */
async function api(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {
    data = null;
  }
  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

/** Shows a temporary alert box at the top of the page. */
function showAlert(message, type = 'success') {
  let box = document.getElementById('alert-box');
  if (!box) {
    box = document.createElement('div');
    box.id = 'alert-box';
    box.className = 'alert-box';
    box.setAttribute('role', 'status');
    document.body.appendChild(box);
  }
  box.textContent = message;
  box.className = `alert-box show alert-${type}`;
  clearTimeout(showAlert._timer);
  showAlert._timer = setTimeout(() => {
    box.classList.remove('show');
  }, 3500);
}

/** Filters table rows by the text typed in a search input. */
function filterTable(inputId, tableId) {
  const term = (document.getElementById(inputId)?.value || '').toLowerCase();
  document.querySelectorAll(`#${tableId} tbody tr`).forEach((row) => {
    row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
  });
}

/** Opens a modal by id. */
function openModal(id) {
  document.getElementById(id)?.classList.add('open');
}

/** Closes a modal by id. */
function closeModal(id) {
  document.getElementById(id)?.classList.remove('open');
}

/** Prints the current report section. */
function printReport() {
  window.print();
}

/* -----------------------------------------------------------
   Sidebar auth: shows Login when logged out, Logout when in.
   Expects <ul id="sidebar-auth"> inside the sidebar footer.
   ----------------------------------------------------------- */

/** Renders the Login link or Logout button inside #sidebar-auth. */
function renderSidebarAuth(user) {
  const list = document.getElementById('sidebar-auth');
  if (!list) return;

  const current = (location.pathname.split('/').pop() || '').toLowerCase();

  if (user) {
    list.innerHTML = `
      <li>
        <button type="button" class="nav-link nav-link-button" id="sidebar-logout-btn">
          <span class="nav-icon" aria-hidden="true">⏻</span>
          <span>Logout</span>
        </button>
      </li>`;
    document.getElementById('sidebar-logout-btn')
      ?.addEventListener('click', sidebarLogout);
  } else {
    const active = current === 'login.html';
    list.innerHTML = `
      <li>
        <a href="login.html" class="nav-link${active ? ' active' : ''}"
           ${active ? 'aria-current="page"' : ''}>
          <span class="nav-icon" aria-hidden="true">🔑</span>
          <span>Login</span>
        </a>
      </li>`;
  }
}

/** Logs the user out, then sends them to the home page. */
async function sidebarLogout() {
  const btn = document.getElementById('sidebar-logout-btn');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('loading');
  }
  try {
    await api('api/auth/logout.php', { method: 'POST' });
    window.location.href = 'index.html';
  } catch (err) {
    showAlert(err.message || 'Logout failed. Please try again.', 'error');
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('loading');
    }
  }
}

/** Checks the session and renders the right sidebar entry. */
async function initSidebarAuth() {
  if (!document.getElementById('sidebar-auth')) return;
  let user = null;
  try {
    const data = await api('api/auth/me.php');
    user = data && data.user ? data.user : null;
  } catch (_) {
    user = null;
  }
  renderSidebarAuth(user);
}

document.addEventListener('DOMContentLoaded', () => {
  applyBrand();
  initSidebarAuth();
});