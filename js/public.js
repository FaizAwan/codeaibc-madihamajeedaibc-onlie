// Shared public-site helpers: contact info, footer year and contact form.

// Single source of truth for contact details shown on the public pages.
const CONTACT_INFO = {
  email: "aibc1.madihamajeed@gmail.com",
  phone: "0332-5198805",
  phoneLink: "+923325198805",
  address: "",
  hours: ""
};

// Fill every element that shows contact info.
function fillContactInfo() {
  document.querySelectorAll("[data-contact]").forEach(function (el) {
    const key = el.getAttribute("data-contact");
    if (!CONTACT_INFO[key]) return;

    if (el.tagName === "A") {
      if (key === "email") el.href = "mailto:" + CONTACT_INFO.email;
      if (key === "phone") el.href = "tel:" + CONTACT_INFO.phoneLink;
    }
    el.textContent = CONTACT_INFO[key];
  });
}

// Basic email format check used by the contact form.
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Show a success or error message under the contact form.
function setStatus(el, message, type) {
  el.textContent = message;
  el.classList.remove("form-status-success", "form-status-error");
  el.classList.add(type === "success" ? "form-status-success" : "form-status-error");
}

// Send the contact form to api/public/contact.php.
function setupContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("contact-status");
  if (!form || !status) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name || !data.message) {
      setStatus(status, "Please fill in your name and message.", "error");
      return;
    }
    if (!isValidEmail(data.email || "")) {
      setStatus(status, "Please enter a valid email address.", "error");
      return;
    }

    const button = form.querySelector("button[type='submit']");
    if (button) button.classList.add("loading");

    try {
      await api("api/public/contact.php", { method: "POST", body: data });
      form.reset();
      setStatus(status, "Thanks! Your message has been sent.", "success");
    } catch (err) {
      setStatus(status, err.message || "Could not send message. Please try again.", "error");
    } finally {
      if (button) button.classList.remove("loading");
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  fillContactInfo();
  setupContactForm();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});