/* ==========================================================
   PUBLIC PAGES SCRIPT
   Edit your contact details in ONE place: CONTACT_INFO below.
   ========================================================== */

// ---- Yahan apni real details likhein ----
const CONTACT_INFO = {
  name: 'Madi Mart Support',
  email: 'info@example.com',
  phone: '+92 300 0000000',
  phoneLink: '+923000000000',
  address: 'Your street address, Your city, Pakistan',
  hours: 'Mon - Sat, 9:00 AM - 6:00 PM'
};

// Fill the contact info card on contact.html (only runs if the card exists)
function fillContactInfo() {
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  set('contact-name', CONTACT_INFO.name);
  set('contact-hours', CONTACT_INFO.hours);
  set('contact-address', CONTACT_INFO.address);

  const email = document.getElementById('contact-email');
  if (email) {
    email.href = 'mailto:' + CONTACT_INFO.email;
    email.textContent = CONTACT_INFO.email;
  }
  const phone = document.getElementById('contact-phone');
  if (phone) {
    phone.href = 'tel:' + CONTACT_INFO.phoneLink;
    phone.textContent = CONTACT_INFO.phone;
  }
}

// Client-side validation helpers
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setStatus(el, message, type) {
  el.textContent = message;
  el.classList.remove('form-status-success', 'form-status-error');
  if (type) el.classList.add('form-status-' + type);
}

// Contact form: validates, shows loading/success/error, posts to the API
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('contact-status');
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      setStatus(status, 'Please fill in all fields.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      setStatus(status, 'Please enter a valid email address.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    setStatus(status, 'Sending your message...', null);

    try {
      await api('api/public/contact.php', {
        method: 'POST',
        body: JSON.stringify({ name, email, message })
      });
      form.reset();
      setStatus(status, 'Thanks! Your message has been sent.', 'success');
    } catch (err) {
      setStatus(status, err.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send message';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  fillContactInfo();
  setupContactForm();
});