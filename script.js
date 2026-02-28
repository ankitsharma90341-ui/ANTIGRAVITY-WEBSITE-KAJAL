/**
 * AK BEAUTY — Main Script
 * Bold. Aggressive. Unapologetic.
 *
 * Sections:
 * 1. Loading Screen
 * 2. Custom Cursor
 * 3. Navbar Scroll Behaviour
 * 4. Mobile Navigation
 * 5. Anti-Gravity Physics Engine
 * 6. Scroll-Reveal (Intersection Observer)
 * 7. Counter Animation
 * 8. Testimonial Carousel
 * 9. Ripple Micro-interaction
 * 10. Button "Click" micro-interactions
 * 11. Mouse Parallax on Hero
 * 12. Init
 */

'use strict';

/* =======================================
   1. LOADING SCREEN
   ======================================= */
function initLoader() {
  const loader = document.querySelector('.loader');
  if (!loader) return;

  // Add progress bar element
  const bar = document.createElement('div');
  bar.className = 'loader-bar';
  loader.appendChild(bar);

  // Hide loader after CSS animation finishes (~1.9s)
  setTimeout(() => {
    loader.classList.add('hidden');
    // Remove from DOM after fade-out
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    // Re-enable scroll
    document.body.style.overflow = '';
  }, 1900);

  // Prevent scroll during load
  document.body.style.overflow = 'hidden';
}

/* =======================================
   2. CUSTOM CURSOR
   ======================================= */
function initCursor() {
  const dot    = document.querySelector('.custom-cursor');
  const ring   = document.querySelector('.custom-cursor-follower');
  if (!dot || !ring) return;

  let mouseX = -100, mouseY = -100;
  let ringX  = -100, ringY  = -100;

  // Direct dot — no lag
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  // Ring follows with smooth lerp
  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover state on interactive elements
  const interactive = 'a, button, .product-card, .nav-dot, .social-icon, .carousel-arrow';
  document.querySelectorAll(interactive).forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    ring.style.opacity = '0.7';
  });
}

/* =======================================
   3. NAVBAR SCROLL BEHAVIOUR
   ======================================= */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}

/* =======================================
   4. MOBILE NAVIGATION
   ======================================= */
function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  });

  // Close on link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* =======================================
   5. ANTI-GRAVITY PHYSICS ENGINE
   ======================================= */
function initGravity() {
  const container = document.getElementById('gravity-container');
  if (!container) return;

  // Allow pointer events on container
  container.classList.add('interactive');

  // Collect all gravity items
  const items = Array.from(container.querySelectorAll('.gv-item'));
  const hint  = document.querySelector('.gravity-hint');

  /* ---- Physics state for each item ---- */
  const state = items.map(el => {
    const rect = el.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    return {
      el,
      originX: rect.left - containerRect.left + rect.width  / 2,
      originY: rect.top  - containerRect.top  + rect.height / 2,
      x: rect.left - containerRect.left,
      y: rect.top  - containerRect.top,
      vx: 0,
      vy: 0,
      w: rect.width,
      h: rect.height,
      floatPhase: Math.random() * Math.PI * 2,
      floatSpeed: 0.6 + Math.random() * 0.6,
      floatAmp:   8 + Math.random() * 14,
      dropped: false,
    };
  });

  /* ---- Apply absolute positioning ---- */
  state.forEach(s => {
    s.el.style.position = 'absolute';
    s.el.style.left = s.x + 'px';
    s.el.style.top  = s.y + 'px';
    s.el.style.transition = 'none';
    s.el.style.willChange = 'transform';
  });

  let droppedAll = false;
  let time = 0;
  const GRAVITY    = 0.55;
  const DAMPING    = 0.62;
  const BOUNCE     = 0.65;
  const containerH = container.offsetHeight;
  const FLOOR       = containerH; // bottom boundary

  /* ---- Floating (pre-click) animation ---- */
  let floatRAF;
  function floatLoop() {
    time += 0.016;
    state.forEach(s => {
      if (s.dropped) return;
      const offsetY = Math.sin(time * s.floatSpeed + s.floatPhase) * s.floatAmp;
      const offsetX = Math.cos(time * s.floatSpeed * 0.5 + s.floatPhase) * (s.floatAmp * 0.4);
      s.el.style.transform = `translate(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px)`;
    });
    floatRAF = requestAnimationFrame(floatLoop);
  }

  /* ---- Gravity / physics loop (post-click) ---- */
  let physicsRAF;
  function physicsLoop() {
    let allSettled = true;
    state.forEach(s => {
      if (!s.dropped) return;

      s.vy += GRAVITY;
      s.vx *= 0.99; // mild friction
      s.x  += s.vx;
      s.y  += s.vy;

      // Floor collision
      if (s.y + s.h >= FLOOR) {
        s.y  = FLOOR - s.h;
        s.vy = -Math.abs(s.vy) * BOUNCE;
        s.vx *=  DAMPING;
        if (Math.abs(s.vy) < 0.6) s.vy = 0;
      }

      // Left/Right wall collision
      const contW = container.offsetWidth;
      if (s.x < 0) { s.x = 0; s.vx = Math.abs(s.vx) * BOUNCE; }
      if (s.x + s.w > contW) { s.x = contW - s.w; s.vx = -Math.abs(s.vx) * BOUNCE; }

      s.el.style.transform = `translate(${(s.x - (parseFloat(s.el.style.left))).toFixed(2)}px, ${(s.y - (parseFloat(s.el.style.top))).toFixed(2)}px)`;

      // Check if still moving
      if (Math.abs(s.vy) > 0.3 || Math.abs(s.vx) > 0.3 || s.y + s.h < FLOOR) {
        allSettled = false;
      }
    });

    if (!allSettled) {
      physicsRAF = requestAnimationFrame(physicsLoop);
    }
  }

  /* ---- Mouse Parallax on floating elements ---- */
  container.addEventListener('mousemove', (e) => {
    if (droppedAll) return;
    const rect   = container.getBoundingClientRect();
    const cx     = rect.width  / 2;
    const cy     = rect.height / 2;
    const relX   = (e.clientX - rect.left - cx) / cx;  // -1 to 1
    const relY   = (e.clientY - rect.top  - cy) / cy;

    state.forEach((s, i) => {
      if (s.dropped) return;
      const depth = 0.5 + (i % 3) * 0.4; // parallax depth variance
      const px = relX * 18 * depth;
      const py = relY * 10 * depth;
      const floatY = Math.sin(time * s.floatSpeed + s.floatPhase) * s.floatAmp;
      s.el.style.transform = `translate(${px.toFixed(2)}px, ${(floatY + py).toFixed(2)}px)`;
    });
  });

  /* ---- Drop on click ---- */
  function triggerDrop() {
    if (droppedAll) return;
    droppedAll = true;
    cancelAnimationFrame(floatRAF);

    if (hint) {
      hint.style.transition = 'opacity 0.4s';
      hint.style.opacity = '0';
    }

    state.forEach(s => {
      const currentTransform = new DOMMatrix(getComputedStyle(s.el).transform);
      // Absorb current transform offset into x/y
      s.x = parseFloat(s.el.style.left) + currentTransform.m41;
      s.y = parseFloat(s.el.style.top)  + currentTransform.m42;
      s.el.style.left = s.x + 'px';
      s.el.style.top  = s.y + 'px';
      s.el.style.transform = 'translate(0, 0)';

      // Random initial velocity
      s.vx = (Math.random() - 0.5) * 4;
      s.vy = -(2 + Math.random() * 4);
      s.dropped = true;
    });

    physicsLoop();
  }

  container.addEventListener('click', triggerDrop);
  // Also trigger on scroll past hero
  const hero  = document.getElementById('hero');
  if (hero) {
    const heroObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting && !droppedAll) triggerDrop();
      });
    }, { threshold: 0.1 });
    heroObs.observe(hero);
  }

  // Start floating
  floatLoop();
}

/* =======================================
   6. SCROLL-REVEAL (Intersection Observer)
   ======================================= */
function initScrollReveal() {
  const targets = document.querySelectorAll('.fade-up-scroll, .fade-left-scroll');
  if (!targets.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target); // animate once
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => obs.observe(el));
}

/* =======================================
   7. COUNTER ANIMATION
   ======================================= */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800; // ms
      const start  = performance.now();

      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * target);

        // Format: 10000 → "10K", 98 → "98"
        if (target >= 1000) {
          el.textContent = (value >= 1000)
            ? (value / 1000).toFixed(1).replace('.0', '') + 'K'
            : value;
        } else {
          el.textContent = value;
        }

        if (progress < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => obs.observe(el));
}

/* =======================================
   8. TESTIMONIAL CAROUSEL
   ======================================= */
function initCarousel() {
  const track  = document.querySelector('.carousel-track');
  const dots   = document.querySelectorAll('.nav-dot');
  const prevBtn = document.querySelector('.carousel-arrow.prev');
  const nextBtn = document.querySelector('.carousel-arrow.next');
  if (!track) return;

  const slides = track.querySelectorAll('.testimonial-slide');
  let current  = 0;
  let autoplayTimer;

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
  }

  function nextSlide() { goTo(current + 1); }
  function prevSlide() { goTo(current - 1); }

  // Auto-advance every 5 seconds
  function startAutoplay() {
    autoplayTimer = setInterval(nextSlide, 5000);
  }
  function resetAutoplay() {
    clearInterval(autoplayTimer);
    startAutoplay();
  }

  // Dot nav
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goTo(parseInt(dot.dataset.index, 10));
      resetAutoplay();
    });
  });

  // Arrow nav
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoplay(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoplay(); });

  // Touch/swipe support
  let touchStartX = 0, touchEndX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? nextSlide() : prevSlide();
      resetAutoplay();
    }
  });

  goTo(0);
  startAutoplay();
}

/* =======================================
   9. RIPPLE MICRO-INTERACTION
   ======================================= */
function initRipple() {
  const targets = document.querySelectorAll('.cta-btn, .nav-btn, .about-cta');
  targets.forEach(btn => {
    btn.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');

      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width  = ripple.style.height = size + 'px';
      ripple.style.left   = (e.clientX - rect.left  - size / 2) + 'px';
      ripple.style.top    = (e.clientY - rect.top   - size / 2) + 'px';

      btn.style.position   = 'relative';
      btn.style.overflow   = 'hidden';
      btn.appendChild(ripple);

      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });
}

/* =======================================
   10. SMOOTH SCROLL FOR NAV LINKS
   ======================================= */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* =======================================
   11. FLOATING PARALLAX DOTS IN HERO
   ======================================= */
function initParallaxDots() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const dotContainer = document.createElement('div');
  dotContainer.className = 'hero-parallax-dots';
  hero.prepend(dotContainer);

  // Create small ambient floating dots
  const count = 9;
  const dots  = [];
  for (let i = 0; i < count; i++) {
    const d = document.createElement('div');
    d.classList.add('pdot');
    const size = 6 + Math.random() * 24;
    d.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation-duration: ${6 + Math.random() * 10}s;
      animation-delay: ${Math.random() * -8}s;
    `;
    dotContainer.appendChild(d);
    dots.push({ el: d, baseX: parseFloat(d.style.left), baseY: parseFloat(d.style.top) });
  }

  // Parallax: shift slightly on mouse
  document.addEventListener('mousemove', (e) => {
    const cx  = window.innerWidth  / 2;
    const cy  = window.innerHeight / 2;
    const rX  = (e.clientX - cx) / cx;
    const rY  = (e.clientY - cy) / cy;

    dots.forEach((d, i) => {
      const depth = 0.3 + (i % 4) * 0.35;
      const dx = rX * 25 * depth;
      const dy = rY * 15 * depth;
      d.el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
  }, { passive: true });
}

/* =======================================
   12. MARQUEE — ensure infinite seamless scroll
   ======================================= */
function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;
  // Duplicate children for seamless loop
  const clone = track.cloneNode(true);
  track.parentElement.appendChild(clone);
}

/* =======================================
   13. PRODUCT CARD — hover sound (subtle)
   ======================================= */
function initProductHover() {
  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      // Using Web Audio API for a tiny "tick" sound — very subtle
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = ctx.createOscillator();
        const gainNode   = ctx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.09);
        gainNode.gain.setValueAtTime(0.04, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.12);
      } catch(e) {
        /* AudioContext not available, silently ignore */
      }
    });
  });
}

/* =======================================
   INIT — Run everything on DOM ready
   ======================================= */
function init() {
  initLoader();
  initCursor();
  initNavbar();
  initMobileNav();
  initGravity();
  initScrollReveal();
  initCounters();
  initCarousel();
  initRipple();
  initSmoothScroll();
  initParallaxDots();
  initMarquee();
  initProductHover();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
