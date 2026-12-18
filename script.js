/**
 * LUME Gelateria — interactions
 * - mobile nav toggle
 * - header scroll state
 * - contact form validation (demo)
 */
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  // Header scroll
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.classList.toggle('active', open);
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    document.body.classList.toggle('nav-open', open);
  };

  if (toggle) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.classList.contains('active');
      setMenu(!isOpen);
    });
  }

  // Close menu on nav link click
  if (nav) {
    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setMenu(false));
    });
  }

  // Close menu on Escape / resize to desktop
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 980) setMenu(false);
    }, 100);
  });

  // Contact form (demo handler)
  if (form) {
    const fields = Array.from(form.querySelectorAll('input, textarea'));

    const clearError = (field) => {
      const wrap = field.closest('.field');
      if (wrap) wrap.classList.remove('has-error');
    };

    fields.forEach((field) => {
      field.addEventListener('input', () => clearError(field));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      feedback.textContent = '';
      feedback.className = 'form-feedback';

      let firstInvalid = null;
      fields.forEach((field) => {
        const wrap = field.closest('.field');
        const value = field.value.trim();
        let invalid = false;
        if (field.hasAttribute('required') && !value) invalid = true;
        if (field.type === 'email' && value) {
          const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
          if (!ok) invalid = true;
        }
        if (wrap) wrap.classList.toggle('has-error', invalid);
        if (invalid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        feedback.textContent = 'Controlla i campi evidenziati e riprova.';
        feedback.classList.add('error');
        firstInvalid.focus();
        return;
      }

      const name = form.querySelector('[name="name"]').value.trim().split(/\s+/)[0];
      feedback.textContent = `Grazie ${name}, il tuo messaggio è pronto. Ti risponderemo al più presto.`;
      form.reset();
    });
  }
})();
