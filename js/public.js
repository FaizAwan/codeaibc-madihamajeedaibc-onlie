/* ==========================================================
   CodeAIBC public site scripts
   Single source of truth for contact details.
   ========================================================== */

// Central contact data. Change the phone here and every page that uses
// data-contact="phone" updates automatically.
const CONTACT_INFO = {
  email: 'aibc1.madihamajeed@gmail.com',
  phone: '03325198805',
  phoneHref: 'tel:+923325198805', // international format for tap-to-call
  address: 'Karachi, Pakistan'
};

/* Fill every element that declares a contact field.
   Example:
     <a data-contact="phone" href="#"></a>
     <a data-contact="email" href="#"></a>
*/
function fillContactInfo() {
  document.querySelectorAll('[data-contact]').forEach((el) => {
    const key = el.getAttribute('data-contact');
    if (key === 'phone') {
      el.textContent = CONTACT_INFO.phone;
      if (el.tagName === 'A') el.setAttribute('href', CONTACT_INFO.phoneHref);
    } else if (key === 'email') {
      el.textContent = CONTACT_INFO.email;
      if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + CONTACT_INFO.email);
    } else if (key === 'address') {
      el.textContent = CONTACT_INFO.address;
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
  box.className = 'form-status form-status-' + type;
}

/* Contact form submission. The endpoint and its validation
   (api/public/contact.php) are unchanged. */
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());

    if (!data.name || !data.email || !data.message) {
      setStatus('Please fill in your name, email and message.', 'error');
      return;
    }
    if (!isValidEmail(data.email)) {
      setStatus('Please enter a valid email address.', 'error');
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    if (button) {
      button.disabled = true;
      button.classList.add('loading');
    }

    try {
      await api('api/public/contact.php', { method: 'POST', body: data });
      setStatus('Thanks! Your message has been sent. We will reply soon.', 'success');
      form.reset();
    } catch (err) {
      setStatus(err.message || 'Something went wrong. Please try again.', 'error');
    } finally {
      if (button) {
        button.disabled = false;
        button.classList.remove('loading');
      }
    }
  });
}

/* Footer year */
function setYear() {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', () => {
  fillContactInfo();
  setupContactForm();
  setYear();
});