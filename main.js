/* ==========================================================================
   Pro Drain Experts
   Mobile nav, rolling nav text, scroll reveal, image wipes, FAQ accordion,
   and the multi-step enquiry wizard.
   ========================================================================== */

// Paste the Apps Script URL here after running Skill 03
const ENDPOINT = '';

document.addEventListener('DOMContentLoaded', function () {

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */

  const header = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const drawer = document.getElementById('drawer');

  // The drawer opens directly under the header, so it needs the real height
  function measureNav() {
    if (!header) return;
    document.documentElement.style.setProperty('--nav-h', header.offsetHeight + 'px');
  }

  measureNav();
  window.addEventListener('resize', measureNav);
  window.addEventListener('load', measureNav);

  if (toggle && drawer) {
    const setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    };

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1200 && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     Rolling nav text
     Split each label into characters so they can stagger upward on hover.
     ------------------------------------------------------------------------ */

  document.querySelectorAll('.roll').forEach(function (el) {
    const text = el.textContent;
    el.textContent = '';
    text.split('').forEach(function (char, i) {
      const span = document.createElement('i');
      span.textContent = char === ' ' ? ' ' : char;
      span.style.setProperty('--i', String(i));
      el.appendChild(span);
    });
  });

  /* ------------------------------------------------------------------------
     Sticky mobile call bar
     Slides up once the hero CTA has scrolled away, so it never competes
     with the button already on screen.
     ------------------------------------------------------------------------ */

  const callbar = document.querySelector('.callbar');

  if (callbar) {
    document.body.classList.add('has-callbar');
    const hero = document.querySelector('.hero') || document.querySelector('.page-head');
    let heroGone = false;

    const syncCallbar = function () {
      callbar.classList.toggle('is-up', heroGone && !document.body.classList.contains('nav-open'));
    };

    if (hero && 'IntersectionObserver' in window) {
      // Watching the hero is cheaper and steadier than a scroll listener
      new IntersectionObserver(function (entries) {
        heroGone = !entries[0].isIntersecting;
        syncCallbar();
      }, { rootMargin: '-40px 0px 0px 0px' }).observe(hero);
    } else {
      window.addEventListener('scroll', function () {
        heroGone = window.scrollY > 400;
        syncCallbar();
      }, { passive: true });
    }

    if (toggle) toggle.addEventListener('click', function () { window.setTimeout(syncCallbar, 10); });
  }

  /* ------------------------------------------------------------------------
     Button arrow: duplicate the icon so it can roll diagonally on hover
     ------------------------------------------------------------------------ */

  document.querySelectorAll('.btn__arrow').forEach(function (arrow) {
    const icon = arrow.querySelector('svg');
    if (!icon || arrow.querySelector('.btn__arrow-clip')) return;

    const clip = document.createElement('span');
    clip.className = 'btn__arrow-clip';

    const first = document.createElement('span');
    first.className = 'btn__arrow-a';
    first.appendChild(icon.cloneNode(true));

    const second = document.createElement('span');
    second.className = 'btn__arrow-b';
    second.appendChild(icon.cloneNode(true));

    clip.appendChild(first);
    clip.appendChild(second);
    arrow.replaceChildren(clip);
  });

  /* ------------------------------------------------------------------------
     Scroll reveal and image wipes
     ------------------------------------------------------------------------ */

  const revealTargets = Array.from(document.querySelectorAll('.reveal, .media'));

  function revealAll() {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Anything already on screen is shown straight away, so the page is never
  // blank if the observer is slow to fire or the tab starts in the background.
  revealTargets.forEach(function (el) {
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) el.classList.add('is-in');
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealTargets.forEach(function (el) { observer.observe(el); });

    // Failsafe: if nothing has revealed after three seconds, show everything
    // rather than leave the visitor staring at empty sections.
    window.setTimeout(function () {
      if (!document.querySelector('.reveal.is-in')) revealAll();
    }, 3000);
  } else {
    revealAll();
  }

  /* ------------------------------------------------------------------------
     FAQ accordion
     ------------------------------------------------------------------------ */

  document.querySelectorAll('.faq__item').forEach(function (item) {
    const btn = item.querySelector('.faq__q');
    if (!btn) return;

    btn.addEventListener('click', function () {
      const isOpen = item.classList.contains('is-open');

      item.parentElement.querySelectorAll('.faq__item').forEach(function (other) {
        other.classList.remove('is-open');
        const b = other.querySelector('.faq__q');
        if (b) b.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     Enquiry wizard
     ------------------------------------------------------------------------ */

  const form = document.getElementById('quoteForm');
  if (!form) return;

  const panels = Array.from(form.querySelectorAll('.step-panel'));
  const dots = Array.from(form.querySelectorAll('.wizard__dot'));
  const stepNow = document.getElementById('stepNow');
  const submitBtn = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');
  const answers = {};
  let current = 1;

  function showStep(n) {
    current = Math.min(Math.max(n, 1), panels.length);

    panels.forEach(function (panel) {
      panel.classList.toggle('is-active', Number(panel.dataset.step) === current);
    });

    dots.forEach(function (dot) {
      dot.classList.toggle('is-done', Number(dot.dataset.dot) <= current);
    });

    if (stepNow) stepNow.textContent = String(current);

    const active = panels[current - 1];
    const heading = active ? active.querySelector('h2') : null;
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }

    const wrap = form.closest('.wizard-wrap');
    if (wrap) {
      const top = wrap.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  // Choice cards: select, store the answer, then advance
  form.querySelectorAll('.choice').forEach(function (choice) {
    choice.addEventListener('click', function () {
      const field = choice.dataset.field;

      choice.parentElement.querySelectorAll('.choice').forEach(function (sibling) {
        sibling.classList.remove('is-selected');
      });

      choice.classList.add('is-selected');
      answers[field] = choice.dataset.value;

      window.setTimeout(function () { showStep(current + 1); }, 180);
    });
  });

  // Back buttons
  form.querySelectorAll('[data-back]').forEach(function (btn) {
    btn.addEventListener('click', function () { showStep(current - 1); });
  });

  // Validation helpers
  function showError(name, show) {
    const el = form.querySelector('[data-error="' + name + '"]');
    if (el) el.hidden = !show;
  }

  function validateDetails() {
    let valid = true;
    const required = ['name', 'phone', 'email', 'town'];

    required.forEach(function (name) {
      const input = form.querySelector('#' + name);
      if (!input) return;

      let ok = input.value.trim().length > 1;
      if (name === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      if (name === 'phone') ok = input.value.replace(/\D/g, '').length >= 9;

      showError(name, !ok);
      if (!ok && valid) input.focus();
      if (!ok) valid = false;
    });

    return valid;
  }

  ['name', 'phone', 'email', 'town'].forEach(function (name) {
    const input = form.querySelector('#' + name);
    if (input) input.addEventListener('input', function () { showError(name, false); });
  });

  // Submit
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Honeypot: silently accept and stop if a bot filled the hidden field
    const honeypot = form.querySelector('#company');
    if (honeypot && honeypot.value) return;

    if (!validateDetails()) return;

    const payload = {
      service: answers.service || 'Not specified',
      property: answers.property || 'Not specified',
      urgency: answers.urgency || 'Not specified',
      name: form.querySelector('#name').value.trim(),
      phone: form.querySelector('#phone').value.trim(),
      email: form.querySelector('#email').value.trim(),
      town: form.querySelector('#town').value.trim(),
      message: form.querySelector('#message').value.trim(),
      page: window.location.href,
      submittedAt: new Date().toISOString()
    };

    submitBtn.disabled = true;
    submitBtn.querySelectorAll('.btn__label span').forEach(function (span) {
      span.textContent = 'Sending';
    });

    function finish() {
      form.hidden = true;
      if (success) success.classList.add('is-visible');
      const wrap = form.closest('.wizard-wrap');
      if (wrap) window.scrollTo({ top: wrap.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
    }

    function fail() {
      submitBtn.disabled = false;
      submitBtn.querySelectorAll('.btn__label span').forEach(function (span) {
        span.textContent = 'Try again';
      });
      window.alert('Sorry, that did not send. Please call us on 07427 436 501 and we will pick it up straight away.');
    }

    if (!ENDPOINT) {
      // No backend wired up yet. Log the payload so it can be checked locally.
      console.log('Enquiry payload (no ENDPOINT set yet):', payload);
      finish();
      return;
    }

    fetch(ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        finish();
      })
      .catch(fail);
  });

});
