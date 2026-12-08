/* ===========================================================
   CodeAIBC public site scripts
   Shared by index.html, contact.html, login.html and signup.html
   =========================================================== */

/* Single source of truth for contact details.
   Visible text uses the display format; the tel link uses the
   full international format so it dials correctly on mobile. */
const CONTACT_INFO = {
  phoneDisplay: '0332 619 8805',
  phoneTel: '+923326198805',
  email: 'hello@codeaibc.com'
};

/* Fill any element marked with data-contact="phone" or "email". */
function fillContactInfo() {
  document.querySelectorAll('[data-contact="phone"]').forEach((el) => {
    el.textContent = CONTACT_INFO.phoneDisplay;
    if (el.tagName === 'A') {
      el.setAttribute('href', 'tel:' + CONTACT_INFO.phoneTel);
      el.setAttribute('aria-label', 'Call us at ' + CONTACT_INFO.phoneDisplay);
    }
  });

  document.querySelectorAll('[data-contact="email"]').forEach((el) => {
    el.textContent = CONTACT_INFO.email;
    if (el.tagName === 'A') {
      el.setAttribute('href', 'mailto:' + CONTACT_INFO.email);
    }
  });
}

/* Basic email format check used by the contact form. */
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/* Show a status message under the contact form. */
function setStatus(message, type) {
  const box = document.getElementById('contact-status');
  if (!box) return;
  box.textContent = message;
  box.className = 'form-status ' + (type || '');
}

/* Wire up the contact form submit handler. */
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());

    if (!data.name || !data.message) {
      setStatus('Please fill in your name and message.', 'error');
      return;
    }
    if (!isValidEmail(data.email || '')) {
      setStatus('Please enter a valid email address.', 'error');
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    if (button) {
      button.disabled = true;
      button.classList.add('loading');
    }

    try {
      const response = await api('api/public/contact.php', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      setStatus(response.message || 'Thanks! We will get back to you soon.', 'success');
      form.reset();
    } catch (error) {
      setStatus(error.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      if (button) {
        button.disabled = false;
        button.classList.remove('loading');
      }
    }
  });
}

/* Put the current year into the footer. */
function setYear() {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', () => {
  fillContactInfo();
  setupContactForm();
  setYear();
});