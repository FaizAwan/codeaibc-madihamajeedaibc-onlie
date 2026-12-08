/* ===========================================================
   common.js - shared helpers used on every page
   =========================================================== */

/* ---------- Brand ---------- */
function brandHTML() {
  return `
    <span class="brand-icon" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor"/>
        <rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" opacity=".6"/>
        <rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" opacity=".6"/>
        <rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor"/>
      </svg>
    </span>
    <span class="brand-word">Code<span class="brand-accent">AIBC</span></span>`;
}

function applyBrand() {
  document.querySelectorAll(".brand").forEach(el => {
    el.innerHTML = brandHTML();
  });
}

/* ---------- Escaping ---------- */
function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ---------- API helper ---------- */
async function api(url, options = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {
    data = null;
  }
  if (!res.ok) {
    throw new Error((data && data.message) || `Request failed (${res.status})`);
  }
  return data;
}

/* ---------- Alerts ---------- */
function showAlert(message, type = "info") {
  const box = document.getElementById("alert");
  if (!box) return;
  box.className = `alert alert-${type}`;
  box.textContent = message;
  box.hidden = false;
  clearTimeout(showAlert._t);
  showAlert._t = setTimeout(() => { box.hidden = true; }, 4000);
}

/* ---------- Table filter ---------- */
function filterTable(inputId, tableId) {
  const input = document.getElementById(inputId);
  const table = document.getElementById(tableId);
  if (!input || !table) return;
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    table.querySelectorAll("tbody tr").forEach(row => {
      row.hidden = q !== "" && !row.textContent.toLowerCase().includes(q);
    });
  });
}

/* ---------- Modal ---------- */
function openModal(id) {
  const m = document.getElementById(id);
  if (m) {
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
  }
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) {
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
  }
}

/* ---------- Print ---------- */
function printReport() {
  window.print();
}

/* ===========================================================
   Sidebar auth item (Login / Logout)
   Renders a single nav entry into #sidebar-auth on every page
   that has the buyer sidebar. Logged in -> Logout button,
   logged out -> real <a href="login.html"> link.
   =========================================================== */

const SIDEBAR_LOGIN_ICON = `
  <svg class="nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="2" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
    <polyline points="10 17 15 12 10 7"/>
    <line x1="15" y1="12" x2="3" y2="12"/>
  </svg>`;

const SIDEBAR_LOGOUT_ICON = `
  <svg class="nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="2" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>`;

function renderSidebarAuth(user) {
  const slot = document.getElementById("sidebar-auth");
  if (!slot) return;

  const current = (location.pathname.split("/").pop() || "").toLowerCase();
  const onLoginPage = current === "login.html";

  if (user) {
    slot.innerHTML = `
      <button type="button" class="nav-link nav-link-button" id="sidebar-logout"
              aria-label="Logout from your account">
        ${SIDEBAR_LOGOUT_ICON}
        <span>Logout</span>
      </button>`;
    const btn = document.getElementById("sidebar-logout");
    btn.addEventListener("click", sidebarLogout);
  } else {
    slot.innerHTML = `
      <a href="login.html" class="nav-link${onLoginPage ? " active" : ""}"
         ${onLoginPage ? 'aria-current="page"' : ""}>
        ${SIDEBAR_LOGIN_ICON}
        <span>Login</span>
      </a>`;
  }
}

async function sidebarLogout() {
  const btn = document.getElementById("sidebar-logout");
  if (btn) {
    btn.disabled = true;
    btn.classList.add("loading");
  }
  try {
    await api("api/auth/logout.php", { method: "POST" });
  } catch (err) {
    showAlert("Logout failed. Please try again.", "error");
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("loading");
    }
    return;
  }
  window.location.href = "login.html";
}

async function initSidebarAuth() {
  const slot = document.getElementById("sidebar-auth");
  if (!slot) return;
  try {
    const data = await api("api/auth/me.php");
    renderSidebarAuth(data && data.user ? data.user : null);
  } catch (_) {
    // Not logged in or API unreachable: show the Login link.
    renderSidebarAuth(null);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyBrand();
  initSidebarAuth();
});