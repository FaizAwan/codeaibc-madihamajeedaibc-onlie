// Public website behaviour: mobile menu, contact form (AJAX), and active nav link.
(function () {
  // Highlight the current page link
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sx-navlinks a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });

  // Contact form: sends JSON to the API and shows the result without reloading
  const form = document.getElementById('contactForm');
  if (form) {
    const note = document.getElementById('contactAlert');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Sending...';
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await window.SX.api('contact.php', { method: 'POST', body: payload });
        window.SX.alertBox(note, res.message, 'success');
        form.reset();
      } catch (err) {
        window.SX.alertBox(note, err.message, 'error');
      } finally {
        btn.disabled = false; btn.textContent = 'Send message';
      }
    });
  }
})();