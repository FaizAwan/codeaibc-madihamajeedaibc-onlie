/* ==========================================================================
   CodeAIBC Studio: shared helpers used by every page
   ========================================================================== */

/* ---- Brand (logo) -------------------------------------------------------
   The logo is an inline SVG mark plus a two-tone wordmark. Pages keep using
   the .brand, .brand-icon and .brand-accent hooks, so only this file needs
   to change when the logo changes. */
const SITE_BRAND = {
  name: 'Madi',
  accent: 'Mart'
};

function brandMarkSVG() {
  // Rounded tile with a shopping bag: a clean, scalable mark that reads well
  // at 32px in the header and 64px in the auth cards.
  return `
    <svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="40" height="40" rx="11" fill="currentColor"/>
      <path d="M13.5 15.5h13l-1.2 11.2a2 2 0 0 1-2 1.8h-6.6a2 2 0 0 1-2-1.8L13.5 15.5z" fill="#ffffff" fill-opacity="0.95"/>
      <path d="M16.5 15.5v-1.8a3.5 3.5 0 0 1 7 0v1.8" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="17.2" cy="21.4" r="1.1" fill="currentColor"/>
      <circle cx="22.8" cy="21.4" r="1.1" fill="currentColor"/>
    </svg>`;
}

function brandHTML() {
  return `
    <span class="brand-icon">${brandMarkSVG()}</span>
    <span class="brand-text">${SITE_BRAND.name}<span class="brand-accent">${SITE_BRAND.accent}</span></span>`;
}

function applyBrand() {
  document.querySelectorAll('.brand').forEach(el => {
    el.setAttribute('href', el.getAttribute('href') || 'index.html');
    el.setAttribute('aria-label', `${SITE_BRAND.name}${SITE_BRAND.accent} home`);
    el.innerHTML = brandHTML();
  });
}

/* ---- Escaping ---------------------------------------------------------- */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

/* ---- API helper -------------------------------------------------------- */
async function api(path, options = {}) {
  const init = {
    method: options.method || 'GET',
    headers: { 'Accept': 'application/json' },
    credentials: 'same-origin'
  };
  if (options.body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(options.body);
  }
  const res = await fetch(`api/${path}`, init);
  let data = null;
  try { data = await res.json(); } catch (_) { data = null; }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

/* ---- Alerts / toasts ---------------------------------------------------
   Uses the #alert element in the page when present, otherwise creates one. */
function showAlert(message, type = 'info') {
  let box = document.getElementById('alert');
  if (!box) {
    box = document.createElement('div');
    box.id = 'alert';
    box.className = 'alert-box';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
  }
  box.textContent = message;
  box.className = `alert-box show alert-${type}`;
  clearTimeout(box._timer);
  box._timer = setTimeout(() => box.classList.remove('show'), 3800);
}

/* ---- Tables ------------------------------------------------------------ */
function filterTable(inputId, tableId) {
  const input = document.getElementById(inputId);
  const table = document.getElementById(tableId);
  if (!input || !table) return;
  const q = input.value.trim().toLowerCase();
  table.querySelectorAll('tbody tr').forEach(row => {
    row.hidden = q !== '' && !row.textContent.toLowerCase().includes(q);
  });
}

/* ---- Modals ------------------------------------------------------------ */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('open');
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('open');
}

/* ---- Print ------------------------------------------------------------- */
function printReport() {
  window.print();
}

/* ---- Sidebar auth (logged-in state) ------------------------------------ */
function renderSidebarAuth(user) {
  const slot = document.getElementById('sidebar-auth');
  if (!slot) return;
  if (!user) {
    slot.innerHTML = `
      <a class="nav-link" href="login.html"><span class="nav-icon" aria-hidden="true">&#128273;</span> Sign in</a>
      <a class="nav-link" href="signup.html"><span class="nav-icon" aria-hidden="true">&#10024;</span> Create account</a>`;
    return;
  }
  slot.innerHTML = `
    <span class="nav-link nav-user">Signed in as <strong>${esc(user.name || user.email || 'Buyer')}</strong></span>
    <button type="button" class="nav-link nav-link-button" id="sidebar-logout">
      <span class="nav-icon" aria-hidden="true">&#128682;</span> Logout
    </button>`;
  document.getElementById('sidebar-logout').addEventListener('click', sidebarLogout);
}

async function sidebarLogout() {
  const btn = document.getElementById('sidebar-logout');
  if (btn) { btn.classList.add('loading'); btn.disabled = true; }
  try {
    await api('auth/logout.php', { method: 'POST' });
    showAlert('You have been signed out.', 'success');
  } catch (_) {
    showAlert('Could not sign out. Please try again.', 'error');
  } finally {
    setTimeout(() => { window.location.href = 'login.html'; }, 400);
  }
}

async function initSidebarAuth() {
  try {
    const me = await api('auth/me.php');
    renderSidebarAuth(me && me.user ? me.user : null);
  } catch (_) {
    renderSidebarAuth(null);
  }
}

/* ---- Boot -------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  applyBrand();
  if (document.getElementById('sidebar-auth')) initSidebarAuth();
});