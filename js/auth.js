// Login and signup forms for the public site. Uses fetch (AJAX) so pages never reload on errors.
(function () {
  function bindForm(id, endpoint, onSuccess) {
    const form = document.getElementById(id);
    if (!form) return;
    const note = form.querySelector('.sx-alert');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      const original = btn.textContent;
      btn.textContent = 'Please wait...';
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await window.SX.api(endpoint, { method: 'POST', body: payload });
        onSuccess(res, note);
      } catch (err) {
        window.SX.alertBox(note, err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });
  }

  // Login: redirect based on role returned by the server
  bindForm('loginForm', 'auth.php?action=login', (res, note) => {
    window.SX.alertBox(note, 'Login successful. Redirecting...', 'success');
    setTimeout(() => { location.href = res.redirect; }, 500);
  });

  // Signup: creates the business and asks for payment
  bindForm('signupForm', 'auth.php?action=signup', (res, note) => {
    window.SX.alertBox(note, res.message, 'success');
    setTimeout(() => { location.href = 'login.html'; }, 2500);
  });
})();