// Shared helpers for every Madi Mart page: brand logo, API calls, alerts, modal and utilities.

// Inline pink logo: a shopping-bag mark with a bold "M" monogram.
function brandHTML(showWord = true) {
  const icon = `
    <svg class="brand-icon" viewBox="0 0 40 40" role="img" aria-label="Madi Mart logo" focusable="false">
      <defs>
        <linearGradient id="mm-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fb7299"/>
          <stop offset="1" stop-color="#be124a"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#mm-grad)"/>
      <path d="M13 15h14l1.5 15H11.5z" fill="#ffffff" opacity="0.95"/>
      <path d="M16 15c0-4 8-4 8 0" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
      <path d="M16 27V19l4 4 4-4v8" fill="none" stroke="#e11d5f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="31" cy="9" r="3" fill="#fb923c"/>
    </svg>`;
  const word = showWord
    ? `<span class="brand-word">Madi</span><span class="brand-accent">Mart</span>`
    : "";
  return `${icon}${word}`;
}

// Fill every .brand element with the logo and wordmark.
function applyBrand() {
  document.querySelectorAll(".brand").forEach((el) => {
    el.setAttribute("aria-label", "Madi Mart home");
    if (!el.getAttribute("href")) el.setAttribute("href", "./index.html");
    el.innerHTML = brandHTML(true);
  });
}

// Escape user-provided text before putting it into HTML.
function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Call a JSON API endpoint with cookies enabled and return the parsed body.
async function api(url, options = {}) {
  const init = {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    ...options,
  };
  if (init.body && typeof init.body !== "string") init.body = JSON.stringify(init.body);
  const res = await fetch(url, init);
  let data = {};
  try { data = await res.json(); } catch (_) { data = {}; }
  if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
  return data;
}

// Show a short toast message in #alert.
function showAlert(message, type = "success") {
  const box = document.getElementById("alert");
  if (!box) { window.alert(message); return; }
  box.className = `alert ${type}`;
  box.setAttribute("role", type === "error" ? "alert" : "status");
  box.textContent = message;
  box.style.display = "block";
  clearTimeout(showAlert._timer);
  showAlert._timer = setTimeout(() => { box.style.display = "none"; }, 3500);
}

// Filter table rows by the text typed in an input.
function filterTable(input, tableId) {
  const term = input.value.trim().toLowerCase();
  document.querySelectorAll(`#${tableId} tbody tr`).forEach((row) => {
    row.style.display = row.textContent.toLowerCase().includes(term) ? "" : "none";
  });
}

// Open the shared modal with a title and HTML body.
function openModal(title, bodyHtml) {
  const modal = document.getElementById("modal");
  if (!modal) return;
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = bodyHtml;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  const first = modal.querySelector("button, a, input, select, textarea");
  if (first) first.focus();
}

// Close the shared modal.
function closeModal() {
  const modal = document.getElementById("modal");
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

// Print a report of the given element's HTML.
function printReport(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) return;
  win.document.write(`<html><head><title>Madi Mart Report</title>
    <link rel="stylesheet" href="../../css/stylex.css"></head><body>${el.innerHTML}</body></html>`);
  win.document.close();
  win.focus();
  win.print();
}

document.addEventListener("DOMContentLoaded", () => {
  applyBrand();
  const modal = document.getElementById("modal");
  if (modal) {
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  }
});