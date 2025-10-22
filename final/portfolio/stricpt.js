const $ = sel => document.querySelector(sel);
    const $$ = sel => Array.from(document.querySelectorAll(sel));

    // Year
    $('#year').textContent = new Date().getFullYear();

    // Preloader hide
    window.addEventListener('load', () => {
      setTimeout(() => {
        const pre = $('#preloader');
        if (pre) pre.style.display = 'none';
      }, 650);
    });

    // THEME: init & toggle (persist in localStorage)
    (function themeInit() {
      const html = document.documentElement;
      const btn = $('#themeToggle');
      const saved = localStorage.getItem('kv_theme');
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;

      if (saved === 'light' || (!saved && prefersLight)) {
        html.classList.remove('dark');
        btn.textContent = '☀️';
        btn.setAttribute('aria-pressed', 'true');
      } else {
        html.classList.add('dark');
        btn.textContent = '🌙';
        btn.setAttribute('aria-pressed', 'false');
      }

      btn.addEventListener('click', function () {
        const isDark = document.documentElement.classList.toggle('dark');
        this.textContent = isDark ? '🌙' : '☀️';
        this.setAttribute('aria-pressed', isDark ? 'false' : 'true');
        localStorage.setItem('kv_theme', isDark ? 'dark' : 'light');
      });
    })();

    // RESPONSIVE MENU
    (function responsiveMenu() {
      const menuToggle = $('#menuToggle');
      const navList = $('nav ul');
      function refresh() {
        const small = window.matchMedia('(max-width:720px)').matches;
        if (small) {
          menuToggle.style.display = 'inline-flex';
          menuToggle.setAttribute('aria-expanded', 'false');
          navList.style.display = 'none';
          menuToggle.addEventListener('click', toggleMenu);
        } else {
          menuToggle.style.display = 'none';
          navList.style.display = '';
          navList.classList.remove('open');
          menuToggle.removeEventListener('click', toggleMenu);
        }
      }
      function toggleMenu() {
        const open = navList.classList.toggle('open');
        navList.style.display = open ? 'flex' : 'none';
        navList.style.flexDirection = open ? 'column' : '';
        navList.style.gap = open ? '12px' : '';
        navList.style.background = open ? 'var(--panel-bg)' : '';
        navList.style.padding = open ? '8px' : '';
        menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      window.addEventListener('resize', refresh);
      refresh();
    })();

    // SCROLL + NAV ACTIVE
    (function navScroll() {
      const links = $$('nav a');
      links.forEach(a => {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          links.forEach(x => x.classList.remove('active'));
          a.classList.add('active');
          const t = document.querySelector(a.getAttribute('href'));
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      // set active on scroll
      const sections = $$('main section[id]');
      function onScroll() {
        const offset = window.innerHeight * 0.35;
        sections.forEach(sec => {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= offset && rect.bottom >= offset / 2) {
            links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${sec.id}`));
          }
        });
      }
      window.addEventListener('scroll', onScroll);
      onScroll();
    })();

    // PROFILE slideshow (card) — keeps the images rotating
    (function profileSlideshow() {
      const profiles = $$('#profileCard img');
      if (!profiles.length) return;
      let idx = 0;
      profiles.forEach((p, i) => {
        p.style.opacity = i === 0 ? 1 : 0;
        if (i === 0) p.classList.add('active');
      });
      setInterval(() => {
        profiles[idx].classList.remove('active');
        profiles[idx].style.opacity = 0;
        idx = (idx + 1) % profiles.length;
        profiles[idx].classList.add('active');
        profiles[idx].style.opacity = 1;
      }, 3200);
    })();

    // Avatar tilt (mouse move)
   (function avatarTilt() {
  const av = $('#mainAvatar');
  if (!av) return;
  const container = av.closest('.avatar');
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    av.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.03)`;
  });
  container.addEventListener('mouseleave', () => {
    av.style.transform = 'rotateY(0) rotateX(0) scale(1)';
  });
})();

    // IMAGE GALLERY modal (for projects & profile)
    (function galleryModal() {
      const modal = $('#imageModal');
      const modalImg = $('#modalImage');
      const closeBtn = $('#closeImage');
      const nextBtn = $('#next');
      const prevBtn = $('#prev');
      let imgs = [];
      let idx = 0;

      function openGallery(list, start = 0) {
        imgs = list.slice();
        idx = start % imgs.length;
        modalImg.src = imgs[idx];
        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        trapFocus(modal); // enable focus trap
        closeBtn.focus();
      }

      // open profile images by clicking profile-card or avatar
      const profileCard = $('#profileCard');
      const mainAvatar = $('#mainAvatar');
      [profileCard, mainAvatar].forEach(el => {
        if (!el) return;
        el.addEventListener('click', () => {
          const list = $$('#profileCard img').map(i => i.src).filter(Boolean);
          if (list.length) openGallery(list, 0);
        });
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
      });

      // open projects
      $$('.proj').forEach(p => {
        p.addEventListener('click', () => {
          try {
            const list = JSON.parse(p.getAttribute('data-images') || '[]');
            if (Array.isArray(list) && list.length) openGallery(list, 0);
          } catch (err) { console.warn('Invalid data-images', err) }
        });
        p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.click(); } });
      });

      closeBtn.addEventListener('click', closeModal);
      nextBtn.addEventListener('click', () => { if (!imgs.length) return; idx = (idx + 1) % imgs.length; modalImg.src = imgs[idx]; });
      prevBtn.addEventListener('click', () => { if (!imgs.length) return; idx = (idx - 1 + imgs.length) % imgs.length; modalImg.src = imgs[idx]; });

      // close on outside click
      window.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
      // keyboard nav
      window.addEventListener('keydown', (e) => {
        if (modal.style.display === 'flex') {
          if (e.key === 'Escape') closeModal();
          if (e.key === 'ArrowRight') nextBtn.click();
          if (e.key === 'ArrowLeft') prevBtn.click();
        }
      });

      function closeModal() {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
        modalImg.src = '';
        imgs = [];
        idx = 0;
        releaseFocusTrap();
      }

      // focus trap implementation (simple)
      let focusTrapElem = null;
      function trapFocus(container) {
        releaseFocusTrap();
        const focusable = container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        function keyHandler(e) {
          if (e.key === 'Tab') {
            if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); last.focus(); } }
            else { if (document.activeElement === last) { e.preventDefault(); first.focus(); } }
          } else if (e.key === 'Escape') { closeModal(); }
        }
        focusTrapElem = { keyHandler };
        document.addEventListener('keydown', keyHandler);
      }
      function releaseFocusTrap() { if (focusTrapElem) { document.removeEventListener('keydown', focusTrapElem.keyHandler); focusTrapElem = null; } }
    })();

    // Activities iframe modal
    (function activitiesModal() {
      const activityCards = $$('.activity');
      const activityModal = $('#activity-modal');
      const iframe = $('#activity-frame');
      const closeBtn = $('#activity-close');

      activityCards.forEach(card => {
        card.addEventListener('click', () => {
          const url = card.getAttribute('data-url');
          if (!url) return;
          iframe.src = url;
          activityModal.style.display = 'flex';
          activityModal.setAttribute('aria-hidden', 'false');
          trapFocus(activityModal);
          closeBtn.focus();
        });
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } });
      });

      closeBtn.addEventListener('click', close);
      activityModal.addEventListener('click', (e) => { if (e.target === activityModal) close(); });

      window.addEventListener('keydown', (e) => { if (activityModal.style.display === 'flex' && e.key === 'Escape') close(); });

      // focus trap for iframe modal (simple)
      let trapObj;
      function trapFocus(container) {
        releaseFocusTrap();
        const focusable = container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        function keyHandler(e) {
          if (e.key === 'Tab') {
            if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); last.focus(); } }
            else { if (document.activeElement === last) { e.preventDefault(); first.focus(); } }
          } else if (e.key === 'Escape') { close(); }
        }
        trapObj = { keyHandler };
        document.addEventListener('keydown', keyHandler);
      }
      function releaseFocusTrap() { if (trapObj) { document.removeEventListener('keydown', trapObj.keyHandler); trapObj = null; } }

      function close() {
        activityModal.style.display = 'none';
        iframe.src = '';
        activityModal.setAttribute('aria-hidden', 'true');
        releaseFocusTrap();
      }
    })();

    // Contact form: client validation + optional Formspree submit
    (function contactForm() {
      const form = $('#contactForm');
      if (!form) return;
      const status = $('#formStatus');

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        status.style.display = 'none';
        const name = $('#cf-name').value.trim();
        const email = $('#cf-email').value.trim();
        const message = $('#cf-message').value.trim();
        if (!name || !email || !message) { showStatus('Please fill in all fields.', false); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showStatus('Please enter a valid email address.', false); return; }

        // If user provided Formspree endpoint in data-action, use it
        const endpoint = form.dataset.action || '';
        if (endpoint && !endpoint.includes('yourFormID')) {
          try {
            const payload = new FormData(form);
            const resp = await fetch(endpoint, { method: 'POST', body: payload, headers: { 'Accept': 'application/json' } });
            if (resp.ok) {
              form.reset();
              showStatus('Thanks — your message was sent!', true);
            } else {
              const data = await resp.json().catch(() => ({}));
              showStatus(data.error || 'Submission failed. Try again later.', false);
            }
          } catch (err) {
            console.error(err);
            showStatus('Network error — unable to send message. Try mailto link.', false);
          }
        } else {
          // fallback: open mail client and show demo status
          const mailto = `mailto:kingvincent@example.com?subject=${encodeURIComponent('Portfolio contact from ' + name)}&body=${encodeURIComponent(message + '\n\nContact email: ' + email)}`;
          showStatus('Demo: form not connected. Opening email client as fallback.', true);
          setTimeout(() => { window.location.href = mailto; }, 800);
        }
      });

      function showStatus(text, ok) {
        status.style.display = 'block';
        status.textContent = text;
        status.style.color = ok ? 'lightgreen' : '#ffb3b3';
        if (ok) setTimeout(() => status.style.display = 'none', 4200);
      }
    })();

    // Scroll reveal (IntersectionObserver)
    (function scrollReveal() {
      const els = $$('.card, .proj, .activity, .hero-left');
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(ent => {
          if (ent.isIntersecting) {
            ent.target.style.transition = 'opacity 650ms var(--trans-med), transform 650ms var(--trans-med)';
            ent.target.style.opacity = 1;
            ent.target.style.transform = 'translateY(0)';
            obs.unobserve(ent.target);
          }
        });
      }, { threshold: 0.12 });
      els.forEach(el => {
        el.style.opacity = 0;
        el.style.transform = 'translateY(10px)';
        obs.observe(el);
      });
    })();

    // Image error fallback
    (function imageFallbacks() {
      $$('img').forEach(img => {
        img.addEventListener('error', () => {
          img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="100%" height="100%" fill="#222"/><text x="50%" y="50%" fill="#fff" font-size="20" font-family="Arial" dominant-baseline="middle" text-anchor="middle">Image missing</text></svg>');
        });
      });
    })();
    // ---- Voice Assistant ----
const voiceBtn = document.getElementById("voice-assistant");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.continuous = false;
recognition.lang = "en-US";
recognition.interimResults = false;

voiceBtn.addEventListener("click", () => {
  voiceBtn.classList.add("listening");
  speak("Listening... Please say a command.");
  recognition.start();
});

recognition.onresult = (event) => {
  const command = event.results[0][0].transcript.toLowerCase();
  console.log("You said:", command);
  handleCommand(command);
};

recognition.onend = () => {
  voiceBtn.classList.remove("listening");
};

function handleCommand(command) {
  if (command.includes("home")) {
    speak("Going to home.");
    window.location.href = "#home";
  } else if (command.includes("about")) {
    speak("Opening about section.");
    window.location.href = "#about";
  } else if (command.includes("project") || command.includes("portfolio")) {
    speak("Showing your projects.");
    window.location.href = "#projects";
  } else if (command.includes("contact")) {
    speak("Opening contact page.");
    window.location.href = "#contact";
  } else if (command.includes("theme") || command.includes("dark")) {
    speak("Toggling dark mode.");
    document.documentElement.classList.toggle("dark");
  } else {
    speak("Sorry, I didn't understand that.");
  }
}

function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  window.speechSynthesis.speak(utterance);
}

/* Accessibility note: focus trap added inside modals. For full accessibility add ARIA live regions for dynamic content as needed. */
