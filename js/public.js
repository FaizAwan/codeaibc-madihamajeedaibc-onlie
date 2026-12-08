// ============================================================
// CONTACT INFO - edit this block to change the details shown
// on the Contact Us page. Keep the layout code below untouched.
// ============================================================
const CONTACT_INFO = {
  name: 'Madiha Majeed',
  email: 'aibc1.madihamajeed@gmail.com',
  phone: '+92 300 0000000',
  address: 'Your Address, City, Pakistan',
  hours: 'Mon - Sat, 9:00 AM - 6:00 PM'
};

// Fill the contact info block (if present on the page)
function fillContactInfo() {
  const map = {
    'contact-name': CONTACT_INFO.name,
    'contact-email': CONTACT_INFO.email,
    'contact-phone': CONTACT_INFO.phone,
    'contact-address': CONTACT_INFO.address,
    'contact-hours': CONTACT_INFO.hours
  };
  Object.keys(map).forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = map[id];
    if (id === 'contact-email') el.setAttribute('href', 'mailto:' + CONTACT_INFO.email);
    if (id === 'contact-phone') el.setAttribute('href', 'tel:' + CONTACT_INFO.phone.replace(/\s+/g, ''));
  });
}

// Basic email format check (server validates again)
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Show a status message under the contact form
function setStatus(el, message, type) {
  el.textContent = message;
  el.classList.remove('form-status-success', 'form-status-error');
  if (type === 'success') el.classList.add('form-status-success');
  if (type === 'error') el.classList.add('form-status-error');
}

// Contact form submission to api/public/contact.php
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('contact-status');
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());

    if (!data.name || !data.email || !data.message) {
      setStatus(status, 'Please fill in all required fields.', 'error');
      return;
    }
    if (!isValidEmail(data.email)) {
      setStatus(status, 'Please enter a valid email address.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    setStatus(status, 'Sending your message...', '');

    try {
      await api('api/public/contact.php', { method: 'POST', body: JSON.stringify(data) });
      setStatus(status, 'Thanks! Your message has been sent.', 'success');
      form.reset();
    } catch (err) {
      setStatus(status, err.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('loading');
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  fillContactInfo();
  setupContactForm();
});