/* ==========================================================================
   Juris Lex — Elegant CV Web App
   Vanilla JS only. No frameworks, no backend.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- header scroll state + reading progress ribbon ---------- */
  const header = document.getElementById('siteHeader');
  const ribbon = document.getElementById('progressRibbon');
  const toTopBtn = document.getElementById('toTop');

  const onScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    header.classList.toggle('scrolled', scrollY > 12);
    toTopBtn.classList.toggle('show', scrollY > 480);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    ribbon.style.width = pct + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- mobile drawer ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');

  const closeDrawer = () => {
    drawer.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  drawer.querySelectorAll('.drawer-link').forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  /* ---------- scroll reveal (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 0.08}s`;
    revealObserver.observe(el);
  });

  /* ---------- animated skill bars (trigger once visible) ---------- */
  const bars = document.querySelectorAll('.bar-fill');
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        const value = target.getAttribute('data-value') || '0';
        requestAnimationFrame(() => {
          target.style.width = value + '%';
        });
        barObserver.unobserve(target);
      }
    });
  }, { threshold: 0.4 });

  bars.forEach(bar => barObserver.observe(bar));

  /* ---------- animated stat counters (count-up on scroll) ---------- */
  const statNumbers = document.querySelectorAll('.stat-number');
  const animateCount = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(tick);
  };

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(stat => statObserver.observe(stat));

  /* ---------- active nav link on scroll ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  const setActive = (id) => {
    navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
    drawerLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

  sections.forEach(sec => sectionObserver.observe(sec));

  /* ---------- smooth-scroll for in-page anchors (with header offset) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerOffset = 84;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      window.scrollTo({ top, behavior: 'smooth' });
      closeDrawer();
    });
  });

  /* ---------- download / print CV ---------- */
  const printCV = () => window.print();
  document.getElementById('downloadBtn').addEventListener('click', printCV);
  document.getElementById('printBtn').addEventListener('click', printCV);

  /* ---------- contact form (client-side only, no backend) ---------- */
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  const submitLabel = document.getElementById('submitLabel');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      statusEl.textContent = 'Mohon lengkapi semua kolom sebelum mengirim.';
      statusEl.style.color = '#ba1a1a';
      statusEl.classList.add('show');
      return;
    }
    if (!emailPattern.test(email)) {
      statusEl.textContent = 'Mohon masukkan alamat email yang valid.';
      statusEl.style.color = '#ba1a1a';
      statusEl.classList.add('show');
      return;
    }

    // Tidak ada backend pada aplikasi statis ini — pesan dialihkan
    // ke aplikasi email pengguna dengan isi yang sudah terisi otomatis.
    submitLabel.textContent = 'Membuka aplikasi email…';
    const subject = encodeURIComponent(`Permintaan konsultasi hukum dari ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:raditya@lelawliet.com?subject=${subject}&body=${body}`;

    statusEl.textContent = 'Aplikasi email Anda sedang terbuka dengan pesan ini terisi otomatis.';
    statusEl.style.color = 'var(--legal-blue)';
    statusEl.classList.add('show');

    setTimeout(() => { submitLabel.textContent = 'Kirim Pesan'; }, 2200);
  });

  /* ---------- initial load state ---------- */
  document.body.classList.remove('is-loading');
});
