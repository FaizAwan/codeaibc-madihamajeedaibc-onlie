// ----------------------------------------------------------------------------
// js/public.js
// Public-site behaviour: contact info, contact form, footer year.
// ----------------------------------------------------------------------------

// Single source of truth for contact details shown on the public pages.
// Edit values here; the pages read them from this object.
const CONTACT_INFO = {
  name: 'AIBC Support',
  email: 'aibc1.madihamajeed@gmail.com',
  phone: '+92 300 0000000',
  address: 'Your Street, Your City, Pakistan',
  hours: 'Mon - Sat, 9:00 AM - 6:00 PM'
};

// Fill every element that displays contact details.
function fillContactInfo() {
  document.querySelectorAll('[data-contact]').forEach((el) => {
    const key = el.getAttribute('data-contact');
    if (!CONTACT_INFO[key]) return;
    el.textContent = CONTACT_INFO[key];
  });

  document.querySelectorAll('[data-contact-href]').forEach((el) => {
    const type = el.getAttribute('data-contact-href');
    if (type === 'email') el.href = 'mailto:' + CONTACT_INFO.email;
    if (type === 'phone') el.href = 'tel:' + CONTACT_INFO.phone.replace(/\s+/g, '');
  });
}

// Basic client-side email format check (server still validates).
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Show a status message under the contact form.
function setStatus(el, message, type) {
  el.textContent = message;
  el.classList.remove('form-status-success', 'form-status-error');
  if (type === 'success') el.classList.add('form-status-success');
  if (type === 'error') el.classList.add('form-status-error');
}

// Contact form submission (posts to api/public/contact.php).
function setupContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-status');
  if (!form || !status) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());

    if (!data.name || !data.email || !data.message) {
      return setStatus(status, 'Please fill in all required fields.', 'error');
    }
    if (!isValidEmail(data.email)) {
      return setStatus(status, 'Please enter a valid email address.', 'error');
    }

    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.classList.add('loading');
    setStatus(status, 'Sending...', null);

    try {
      await api('api/public/contact.php', { method: 'POST', body: data });
      form.reset();
      setStatus(status, 'Thanks! Your message has been sent.', 'success');
    } catch (err) {
      setStatus(status, err.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      submit.disabled = false;
      submit.classList.remove('loading');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fillContactInfo();
  setupContactForm();

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
});