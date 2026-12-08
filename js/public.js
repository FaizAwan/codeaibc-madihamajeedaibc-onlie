// Public website: contact form (AJAX) and login/signup forms.

document.addEventListener('DOMContentLoaded', () => {
  // Contact Us form
  const contact = document.getElementById('contact-form');
  if (contact) {
    contact.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = contact.querySelector('button');
      btn.disabled = true;
      try {
        const data = Object.fromEntries(new FormData(contact).entries());
        const res = await api('api/public/contact.php', 'POST', data);
        showAlert(res.message, 'success');
        contact.reset();
      } catch (err) {
        showAlert(err.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Login form
  const login = document.getElementById('login-form');
  if (login) {
    login.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const data = Object.fromEntries(new FormData(login).entries());
        const res = await api('api/auth/login.php', 'POST', data);
        location.href = res.redirect; // relative path to the dashboard
      } catch (err) {
        showAlert(err.message, 'error');
      }
    });
  }

  // Sign up form
  const signup = document.getElementById('signup-form');
  if (signup) {
    signup.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const data = Object.fromEntries(new FormData(signup).entries());
        const res = await api('api/auth/register.php', 'POST', data);
        showAlert(res.message, 'success');
        signup.reset();
      } catch (err) {
        showAlert(err.message, 'error');
      }
    });
  }
});