/**
 * VITTI — Gelateria Artigianale
 * Interactions: header, mobile nav, reveal on scroll, contact form
 */
(() => {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Header scroll ---------- */
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  /* ---------- Mobile menu ---------- */
  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.classList.toggle('active', open);
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    document.body.classList.toggle('nav-open', open);
  };

  if (toggle) {
    toggle.addEventListener('click', () => setMenu(!toggle.classList.contains('active')));
  }

  if (nav) {
    nav.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  document.addEventListener('click', (e) => {
    if (!nav || !toggle) return;
    if (!nav.classList.contains('open')) return;
    const within = nav.contains(e.target) || toggle.contains(e.target);
    if (!within) setMenu(false);
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 980) setMenu(false);
    }, 100);
  });

  /* ---------- Smooth anchor offset for fixed header ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 20;
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: reduceMotion.matches ? 'auto' : 'smooth'
      });
      // keep URL hash cleanly
      history.pushState(null, '', id);
    });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (revealItems.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      revealItems.forEach((el) => io.observe(el));
    }
  }

  /* ---------- Contact form ---------- */
  if (form) {
    const getField = (name) => form.querySelector(`[name="${name}"]`);
    const setError = (name, hasError) => {
      const input = getField(name);
      const field = input ? input.closest('.field') : null;
      if (field) field.classList.toggle('has-error', hasError);
    };
    const clearFeedback = () => {
      if (!feedback) return;
      feedback.textContent = '';
      feedback.className = 'form-feedback';
    };

    form.querySelectorAll('input, textarea').forEach((input) => {
      input.addEventListener('input', () => {
        setError(input.name, false);
        clearFeedback();
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFeedback();

      const name = (getField('name')?.value || '').trim();
      const contact = (getField('contact')?.value || '').trim();
      const message = (getField('message')?.value || '').trim();

      let firstInvalid = null;
      const nameInvalid = name.length < 2;
      const contactInvalid = contact.length < 5;
      const messageInvalid = message.length < 8;

      setError('name', nameInvalid);
      setError('contact', contactInvalid);
      setError('message', messageInvalid);

      if (nameInvalid) firstInvalid = getField('name');
      else if (contactInvalid) firstInvalid = getField('contact');
      else if (messageInvalid) firstInvalid = getField('message');

      if (firstInvalid) {
        feedback.textContent = 'Per favore controlla i campi evidenziati.';
        feedback.classList.add('is-error');
        firstInvalid.focus({ preventScroll: false });
        return;
      }

      const firstName = name.split(/\s+/)[0];
      feedback.textContent = `Grazie ${firstName}! Il tuo messaggio è pronto. Per inviarlo, chiamaci o scrivici direttamente: saremo felici di risponderti.`;
      form.reset();
    });
  }
})();
