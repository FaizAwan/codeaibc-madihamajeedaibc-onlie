// Shared helpers for every page: AJAX fetch with JSON, CSRF, alerts, modal, navbar and logout.
// All API calls go through api() so the CSRF token is sent automatically.
(function () {
  let csrf = '';

  // Relative API path resolver (pages inside app/ or admin/ use ../api/)
  function apiBase() {
    return location.pathname.includes('/app/') || location.pathname.includes('/admin/')
      ? '../api/' : './api/';
  }

  async function api(endpoint, { method = 'GET', body = null } = {}) {
    const opts = { method, headers: { 'Accept': 'application/json' }, credentials: 'same-origin' };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    if (method !== 'GET') opts.headers['X-CSRF-Token'] = csrf;
    const res = await fetch(apiBase() + endpoint, opts);
    let json = {};
    try { json = await res.json(); } catch (e) { json = { ok: false, error: 'Server returned an invalid response.' }; }
    if (!res.ok || json.ok === false) {
      const err = new Error(json.error || 'Something went wrong.');
      err.status = res.status;
      throw err;
    }
    return json;
  }

  function setCsrf(token) { csrf = token || ''; }

  function alertBox(el, message, type = 'success') {
    if (!el) return;
    el.className = 'sx-alert sx-alert-' + type;
    el.textContent = message;
    el.classList.remove('sx-hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('sx-hidden'), 4500);
  }

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function money(n) {
    return 'PKR ' + Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  // Debounce helper for live search boxes
  function debounce(fn, ms = 300) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  // Mobile navbar and sidebar toggles
  function bindToggles() {
    document.querySelectorAll('[data-burger]').forEach(btn => {
      btn.addEventListener('click', () => document.querySelector('.sx-navlinks')?.classList.toggle('open'));
    });
    document.querySelectorAll('[data-menu-toggle]').forEach(btn => {
      btn.addEventListener('click', () => document.querySelector('.sx-sidebar')?.classList.toggle('open'));
    });
  }

  // Modal helpers
  function openModal(id) { document.getElementById(id)?.classList.add('open'); }
  function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }
  document.addEventListener('click', e => {
    if (e.target.matches('[data-close-modal]')) e.target.closest('.sx-modal-backdrop')?.classList.remove('open');
    if (e.target.classList.contains('sx-modal-backdrop')) e.target.classList.remove('open');
  });

  // Logout links (any element with data-logout)
  document.addEventListener('click', async e => {
    const link = e.target.closest('[data-logout]');
    if (!link) return;
    e.preventDefault();
    try { await api('logout.php', { method: 'POST' }); } catch (_) {}
    location.href = location.pathname.includes('/app/') || location.pathname.includes('/admin/') ? '../login.html' : 'login.html';
  });

  document.addEventListener('DOMContentLoaded', bindToggles);

  window.SX = { api, setCsrf, alertBox, esc, money, debounce, openModal, closeModal };
})();