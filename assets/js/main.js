/* ==========================================================================
   FrameCraft Studio — Main Interactive Script
   Handles: Mobile Nav, Blog Read More / Filter, Affiliate Hover Tooltip,
            Cookie Consent Banner + Preferences Dialog, Contact Form Validation
   ========================================================================== */

(function () {
  'use strict';

  const COOKIE_KEY = 'fc_cookie_consent_v1';

  /* ---------- Toast Notification ---------- */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById('fc-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'fc-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3200);
  }

  /* ---------- Mobile Menu Toggle ---------- */
  function initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const drawer = document.querySelector('.mobile-nav');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }

    toggle.addEventListener('click', () => {
      setOpen(!drawer.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ---------- Blog "Read More" Accordion ---------- */
  function initBlogReadMore() {
    const buttons = document.querySelectorAll('.read-more-btn');
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.blog-card');
        if (!card) return;

        const isExpanded = card.classList.contains('is-expanded');
        const nextState = !isExpanded;

        card.classList.toggle('is-expanded', nextState);
        btn.setAttribute('aria-expanded', String(nextState));

        const label = btn.querySelector('.read-more-label');
        if (label) {
          label.textContent = nextState ? 'Read Less' : 'Read More';
        }

        const panelId = btn.getAttribute('aria-controls');
        if (panelId) {
          const panel = document.getElementById(panelId);
          if (panel) panel.setAttribute('aria-hidden', String(!nextState));
        }

        if (nextState) {
          setTimeout(() => {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 120);
        }
      });
    });
  }

  /* ---------- Blog Category Filter ---------- */
  function initBlogFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.blog-grid .blog-card[data-category]');
    if (!filterButtons.length || !cards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-filter');

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        cards.forEach((card) => {
          const matches = category === 'all' || card.getAttribute('data-category') === category;
          card.hidden = !matches;
          if (!matches && card.classList.contains('is-expanded')) {
            card.classList.remove('is-expanded');
            const toggle = card.querySelector('.read-more-btn');
            if (toggle) {
              toggle.setAttribute('aria-expanded', 'false');
              const label = toggle.querySelector('.read-more-label');
              if (label) label.textContent = 'Read More';
            }
          }
        });
      });
    });
  }

  /* ---------- Footer Affiliate Tooltip (Hover + Focus + Tap/Click) ---------- */
  function initAffiliateTooltip() {
    const wraps = document.querySelectorAll('.affiliate-wrap');
    if (!wraps.length) return;

    wraps.forEach((wrap) => {
      const btn = wrap.querySelector('.affiliate-btn');
      if (!btn) return;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = wrap.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });

    document.addEventListener('click', (e) => {
      wraps.forEach((wrap) => {
        if (!wrap.contains(e.target)) {
          wrap.classList.remove('is-open');
          const btn = wrap.querySelector('.affiliate-btn');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        wraps.forEach((wrap) => {
          wrap.classList.remove('is-open');
          const btn = wrap.querySelector('.affiliate-btn');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });
      }
    });
  }

  /* ---------- Cookies Popup Banner & Preferences Modal ---------- */
  function readConsent() {
    try {
      const raw = localStorage.getItem(COOKIE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveConsent(prefs) {
    const payload = {
      essential: true,
      analytics: Boolean(prefs.analytics),
      marketing: Boolean(prefs.marketing),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(COOKIE_KEY, JSON.stringify(payload));
    } catch {
      /* Ignore storage quota / privacy mode issues */
    }
    return payload;
  }

  function initCookies() {
    const existingBanner = document.getElementById('cookie-banner');
    if (!existingBanner) {
      document.body.insertAdjacentHTML(
        'beforeend',
        `
        <div id="cookie-banner" class="cookie-banner" role="dialog" aria-labelledby="cookie-banner-title" aria-live="polite" hidden>
          <div class="cookie-banner-copy">
            <div class="cookie-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/>
                <path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/>
              </svg>
            </div>
            <div>
              <h3 id="cookie-banner-title">We value your privacy</h3>
              <p>FrameCraft Studio uses essential cookies to keep this website working smoothly, plus optional cookies to improve performance and affiliate transparency. Read our <a href="privacy-policy.html">Privacy Policy</a>.</p>
            </div>
          </div>
          <div class="cookie-banner-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="customize">Customize</button>
            <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="reject">Reject Optional</button>
            <button type="button" class="btn btn-primary btn-sm" data-cookie-action="accept">Accept All</button>
          </div>
        </div>

        <dialog id="cookie-dialog" class="cookie-dialog" aria-labelledby="cookie-dialog-title">
          <div class="dialog-head">
            <h2 id="cookie-dialog-title">Cookie Preferences</h2>
            <button type="button" class="dialog-close" data-cookie-action="close" aria-label="Close cookie preferences">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="dialog-body">
            <p>Manage which cookies FrameCraft Studio may store in your browser. You can update these settings anytime using the Cookies button in the footer.</p>

            <div class="cookie-option">
              <div>
                <strong>Essential Cookies</strong>
                <span>Required for navigation, page preferences, and remembering your cookie choice.</span>
              </div>
              <label class="switch" aria-label="Essential cookies always active">
                <input type="checkbox" checked disabled />
                <span class="slider"></span>
              </label>
            </div>

            <div class="cookie-option">
              <div>
                <strong>Analytics Cookies</strong>
                <span>Help us understand which editing guides, blogs, and service pages are most helpful.</span>
              </div>
              <label class="switch" aria-label="Toggle analytics cookies">
                <input type="checkbox" id="cookie-analytics" />
                <span class="slider"></span>
              </label>
            </div>

            <div class="cookie-option">
              <div>
                <strong>Marketing &amp; Affiliate Cookies</strong>
                <span>Track referral visits from affiliate links so we may earn a commission at no extra cost to you.</span>
              </div>
              <label class="switch" aria-label="Toggle marketing and affiliate cookies">
                <input type="checkbox" id="cookie-marketing" />
                <span class="slider"></span>
              </label>
            </div>
          </div>
          <div class="dialog-foot">
            <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="reject">Reject Optional</button>
            <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="save">Save Preferences</button>
            <button type="button" class="btn btn-primary btn-sm" data-cookie-action="accept">Accept All</button>
          </div>
        </dialog>
        `
      );
    }

    const banner = document.getElementById('cookie-banner');
    const dialog = document.getElementById('cookie-dialog');
    const analyticsInput = document.getElementById('cookie-analytics');
    const marketingInput = document.getElementById('cookie-marketing');

    function openPreferences() {
      const saved = readConsent();
      if (analyticsInput) analyticsInput.checked = saved ? Boolean(saved.analytics) : true;
      if (marketingInput) marketingInput.checked = saved ? Boolean(saved.marketing) : false;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }

    function closePreferences() {
      if (typeof dialog.close === 'function' && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }

    // Light dismiss when clicking backdrop
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closePreferences();
    });

    // Show banner automatically on first visit
    if (!readConsent()) {
      banner.hidden = false;
    }

    // Wire footer "Cookies" buttons on every page
    document.querySelectorAll('[data-open-cookies]').forEach((trigger) => {
      trigger.addEventListener('click', openPreferences);
    });

    // Wire banner + dialog action buttons
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cookie-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-cookie-action');

      if (action === 'accept') {
        saveConsent({ analytics: true, marketing: true });
        banner.hidden = true;
        closePreferences();
        showToast('All cookies accepted. Preferences saved.');
      } else if (action === 'reject') {
        saveConsent({ analytics: false, marketing: false });
        banner.hidden = true;
        closePreferences();
        showToast('Optional cookies rejected. Only essential cookies active.');
      } else if (action === 'customize') {
        openPreferences();
      } else if (action === 'save') {
        saveConsent({
          analytics: analyticsInput && analyticsInput.checked,
          marketing: marketingInput && marketingInput.checked
        });
        banner.hidden = true;
        closePreferences();
        showToast('Your cookie preferences have been saved.');
      } else if (action === 'close') {
        closePreferences();
      }
    });
  }

  /* ---------- Contact Form Validation & Demo Submit ---------- */
  function initContactForm() {
    const form = document.getElementById('project-contact-form');
    if (!form) return;
    const feedback = document.getElementById('form-feedback');

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = form.querySelector('#contact-name').value.trim();
      const email = form.querySelector('#contact-email').value.trim();
      const phone = form.querySelector('#contact-phone').value.trim();
      const service = form.querySelector('#contact-service').value;
      const message = form.querySelector('#contact-message').value.trim();

      if (name.length < 2) {
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'Please enter your full name so Aarav can respond properly.';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'Please enter a valid email address (for example, yourname@gmail.com).';
        return;
      }

      if (phone && !/^[+\d\s()-]{8,18}$/.test(phone)) {
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'Please enter a valid phone number (e.g., +91 98201 45678).';
        return;
      }

      if (message.length < 10) {
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'Please share a brief description of your video project (at least 10 characters).';
        return;
      }

      feedback.className = 'form-feedback is-success';
      feedback.textContent = `Thank you, ${name}! Your demo inquiry for "${service}" has been recorded. Our team will reach out to ${email} within 24 hours.`;
      form.reset();
      showToast('Inquiry submitted successfully!');
    });
  }

  /* ---------- Set Current Year ---------- */
  function initYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-current-year]').forEach((el) => {
      el.textContent = year;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initBlogReadMore();
    initBlogFilter();
    initAffiliateTooltip();
    initCookies();
    initContactForm();
    initYear();
  });
})();
