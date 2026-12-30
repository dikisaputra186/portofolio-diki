/* =====================================================================
   DIKI SAPUTRA — EDITORIAL PORTFOLIO INTERACTIVITY
   - Smooth Cursor Parallax (Hero Layered Typography & Cutout)
   - Scroll Progress & Active Navigation State
   - Scroll Reveal Observer
   - Interactive Geophysical Signal Canvas (Gravity / Magnetic / Seismic)
   - Project Filter Tabs & 3D Tilt Spotlight Hover
   - Interactive Project Detail Modal + Lab Metamorf Mini Filter
   - Interactive Skill Badge Inspector
   - One-click Email Copy with Offline/file:// Fallback
===================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------------------
     0. CINEMATIC DIMENSIONAL PORTAL LOADER (EVERY PAGE OPEN)
  ----------------------------------------------------------------- */
  const portalLoader = document.getElementById('portalLoader');
  const portalPct = document.getElementById('portalPct');
  const portalStatus = document.getElementById('portalStatus');
  const portalBarFill = document.getElementById('portalBarFill');

  if (portalLoader) {
    let dismissed = false;
    function dismissPortal() {
      if (dismissed) return;
      dismissed = true;
      if (portalPct) portalPct.textContent = '100%';
      if (portalBarFill) portalBarFill.style.width = '100%';
      if (portalStatus) portalStatus.textContent = 'SELAMAT DATANG.';
      setTimeout(() => {
        portalLoader.classList.add('is-done');
        document.body.classList.remove('is-loading');
      }, 220);
    }

    if (prefersReducedMotion) {
      dismissPortal();
    } else {
      const startTime = performance.now();
      const duration = 2050;

      function tickLoader(now) {
        if (dismissed) return;
        const t = Math.min(1, (now - startTime) / duration);
        // Smooth ease-out cubic progress
        const eased = 1 - Math.pow(1 - t, 2.4);
        const pct = Math.min(100, Math.round(eased * 100));

        if (portalPct) portalPct.textContent = `${String(pct).padStart(2, '0')}%`;
        if (portalBarFill) portalBarFill.style.width = `${pct}%`;

        if (portalStatus) {
          if (pct < 32) portalStatus.textContent = 'MENGINISIALISASI DUNIA 3D...';
          else if (pct < 64) portalStatus.textContent = 'MEMBANGUN PERMUKAAN GEOFISIKA...';
          else if (pct < 92) portalStatus.textContent = 'MENYUSUN RUANG VISUAL...';
          else portalStatus.textContent = 'MEMASUKI PORTOFOLIO...';
        }

        if (t < 1) {
          requestAnimationFrame(tickLoader);
        } else {
          dismissPortal();
        }
      }

      requestAnimationFrame(tickLoader);
      // Hard fail-safe so the loader can never stay stuck
      setTimeout(dismissPortal, 3400);
    }
  } else {
    document.body.classList.remove('is-loading');
  }

  /* -----------------------------------------------------------------
     0B. INTERACTIVE LIVE HERO PARTICLE NETWORK & SEISMIC RIPPLES
  ----------------------------------------------------------------- */
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas && !prefersReducedMotion) {
    const hCtx = heroCanvas.getContext('2d');
    const heroSection = document.getElementById('hero');
    let cw = 0;
    let ch = 0;
    let particles = [];
    const ripples = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let heroVisible = true;

    function resizeHeroCanvas() {
      if (!heroSection) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = heroSection.clientWidth;
      ch = heroSection.clientHeight;
      heroCanvas.width = Math.max(1, Math.floor(cw * dpr));
      heroCanvas.height = Math.max(1, Math.floor(ch * dpr));
      hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = cw < 640 ? 34 : cw < 1100 ? 52 : 74;
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.52,
        vy: (Math.random() - 0.5) * 0.44,
        r: Math.random() * 1.9 + 1.1,
        lime: i % 5 === 0,
      }));
    }

    resizeHeroCanvas();
    window.addEventListener('resize', resizeHeroCanvas, { passive: true });

    if (heroSection) {
      heroSection.addEventListener('pointermove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      }, { passive: true });

      heroSection.addEventListener('pointerleave', () => {
        pointer.active = false;
      });

      // Click/tap spawns expanding dual seismic sonar ripple
      heroSection.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button')) return;
        const rect = heroSection.getBoundingClientRect();
        ripples.push({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          r: 8,
          maxR: Math.min(cw, ch) * 0.52,
          alpha: 0.9,
        });
      });

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          heroVisible = entries[0]?.isIntersecting ?? true;
        }).observe(heroSection);
      }
    }

    function drawHeroField() {
      if (heroVisible && cw > 0 && ch > 0) {
        hCtx.clearRect(0, 0, cw, ch);

        // Update particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -10) p.x = cw + 10;
          else if (p.x > cw + 10) p.x = -10;
          if (p.y < -10) p.y = ch + 10;
          else if (p.y > ch + 10) p.y = -10;

          // Subtle interactive swirl/repulsion near pointer
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 140 && dist > 1) {
              const force = (1 - dist / 140) * 0.55;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }
        }

        // Draw delicate connecting lines between nearby particles
        const maxDist = cw < 640 ? 95 : 135;
        hCtx.lineWidth = 0.85;
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < maxDist) {
              const alpha = (1 - dist / maxDist) * 0.24;
              hCtx.strokeStyle = a.lime || b.lime
                ? `rgba(206, 255, 82, ${alpha.toFixed(3)})`
                : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
              hCtx.beginPath();
              hCtx.moveTo(a.x, a.y);
              hCtx.lineTo(b.x, b.y);
              hCtx.stroke();
            }
          }

          // Connect nearby particles to pointer with crisp glow line
          if (pointer.active) {
            const pDist = Math.hypot(a.x - pointer.x, a.y - pointer.y);
            if (pDist < 175) {
              const alpha = (1 - pDist / 175) * 0.52;
              hCtx.strokeStyle = a.lime
                ? `rgba(206, 255, 82, ${alpha.toFixed(3)})`
                : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
              hCtx.beginPath();
              hCtx.moveTo(a.x, a.y);
              hCtx.lineTo(pointer.x, pointer.y);
              hCtx.stroke();
            }
          }
        }

        // Draw glowing nodes
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          hCtx.beginPath();
          hCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          hCtx.fillStyle = p.lime ? 'rgba(206, 255, 82, 0.78)' : 'rgba(56, 189, 248, 0.68)';
          hCtx.fill();
        }

        // Draw expanding click/tap seismic sonar ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 5.4;
          rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);

          hCtx.beginPath();
          hCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          hCtx.strokeStyle = `rgba(56, 189, 248, ${(rp.alpha * 0.65).toFixed(3)})`;
          hCtx.lineWidth = 1.6;
          hCtx.stroke();

          if (rp.r > 24) {
            hCtx.beginPath();
            hCtx.arc(rp.x, rp.y, rp.r - 22, 0, Math.PI * 2);
            hCtx.strokeStyle = `rgba(206, 255, 82, ${(rp.alpha * 0.42).toFixed(3)})`;
            hCtx.lineWidth = 1;
            hCtx.stroke();
          }

          if (rp.alpha <= 0.01) ripples.splice(i, 1);
        }
      }
      requestAnimationFrame(drawHeroField);
    }

    drawHeroField();
  }

  /* -----------------------------------------------------------------
     1. MASTHEAD SCROLL, PROGRESS BAR & ACTIVE NAV
  ----------------------------------------------------------------- */
  const masthead = document.getElementById('masthead');
  const hero = document.getElementById('hero');
  const heroBg = hero ? hero.querySelector('.hero__bg') : null;
  const heroTopo = hero ? hero.querySelector('.hero__topo') : null;
  const heroBackType = hero ? hero.querySelector('.hero__back-type') : null;
  const scrollProgress = document.getElementById('scrollProgress');
  const cursorGlow = document.getElementById('cursorGlow');
  const geoBackdrop = document.querySelector('.geo-backdrop');
  const timelineEl = document.getElementById('experienceTimeline');
  const timelineProgress = document.getElementById('timelineProgress');
  const timelineNodes = timelineEl ? Array.from(timelineEl.querySelectorAll('.timeline__node')) : [];
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  // Soft mouse offset tracked globally for combining Hero cursor + scroll parallax
  let heroPointerX = 0;
  let heroPointerY = 0;

  function updateScrollUI() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    if (masthead) masthead.classList.toggle('is-scrolled', scrollY > 40);

    // Subtle scroll-linked parallax on Hero background elements
    if (hero && !prefersReducedMotion) {
      const heroHeight = hero.offsetHeight || 800;
      if (scrollY <= heroHeight * 1.2) {
        const sBg = Math.min(scrollY * 0.14, 140);
        const sTopo = Math.min(scrollY * 0.22, 200);
        const sType = Math.min(scrollY * 0.18, 160);
        if (heroBg) {
          heroBg.style.transform = `translate3d(${heroPointerX * 2.5}px, ${(heroPointerY * 1.9 + sBg).toFixed(1)}px, 0)`;
        }
        if (heroTopo) {
          heroTopo.style.transform = `translate3d(${heroPointerX * 4.5}px, ${(heroPointerY * 3.4 + sTopo).toFixed(1)}px, 0)`;
        }
        if (heroBackType) {
          heroBackType.style.transform = `translate(-50%, -56%) translate3d(${(heroPointerX * -6.5).toFixed(1)}px, ${(heroPointerY * -4.8 + sType).toFixed(1)}px, 0)`;
        }
      }
    }

    // Show subtle moving cyber-grid + contour/seismic lines once scrolled past hero
    if (geoBackdrop) {
      const heroHeight = hero ? hero.offsetHeight : 600;
      geoBackdrop.classList.toggle('is-active', scrollY > heroHeight * 0.35);
    }

    // Glowing vertical timeline scroll fill
    if (timelineEl && timelineProgress) {
      const rect = timelineEl.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.65;
      const total = Math.max(1, rect.height - 16);
      const filled = Math.max(0, Math.min(total, triggerY - rect.top));
      const pct = (filled / total) * 100;
      timelineProgress.style.height = `${pct.toFixed(1)}%`;

      timelineNodes.forEach((node) => {
        const nRect = node.getBoundingClientRect();
        node.classList.toggle('is-reached', nRect.top <= triggerY);
      });
    }

    let currentId = 'hero';
    const offset = scrollY + window.innerHeight * 0.35;
    for (const sec of sections) {
      const top = sec.getBoundingClientRect().top + scrollY;
      if (top <= offset) currentId = sec.id;
    }

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* -----------------------------------------------------------------
     2. MOBILE MENU DRAWER
  ----------------------------------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle('is-open', isOpen);
    mobileDrawer.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      setDrawerOpen(!mobileDrawer.classList.contains('is-open'));
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  /* -----------------------------------------------------------------
     3. SMOOTH CURSOR PARALLAX ON HERO LAYERS
  ----------------------------------------------------------------- */
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax-speed]'));

  if (hero && parallaxItems.length && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    // Cache original CSS transforms so we preserve centering translate(-50%, ...)
    const baseTransforms = new Map();
    parallaxItems.forEach((el) => {
      if (el.classList.contains('hero__back-type')) {
        baseTransforms.set(el, 'translate(-50%, -56%)');
      } else if (el.classList.contains('hero__portrait-wrap')) {
        baseTransforms.set(el, 'translateX(-50%)');
      } else {
        baseTransforms.set(el, '');
      }
    });

    function animateParallax() {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;
      heroPointerX = currentX;
      heroPointerY = currentY;
      const scrollY = window.scrollY;

      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.dataset.parallaxSpeed || '0');
        const moveX = (currentX * speed * 100).toFixed(2);
        let scrollOffset = 0;
        if (el === heroBg) scrollOffset = Math.min(scrollY * 0.14, 140);
        else if (el === heroTopo) scrollOffset = Math.min(scrollY * 0.22, 200);
        else if (el === heroBackType) scrollOffset = Math.min(scrollY * 0.18, 160);
        const moveY = (currentY * speed * 75 + scrollOffset).toFixed(2);
        const base = baseTransforms.get(el) || '';
        el.style.transform = `${base} translate3d(${moveX}px, ${moveY}px, 0)`.trim();
      });

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = requestAnimationFrame(animateParallax);
      } else {
        rafId = null;
      }
    }

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = (e.clientX - rect.left) / rect.width - 0.5;
      targetY = (e.clientY - rect.top) / rect.height - 0.5;
      if (!rafId) rafId = requestAnimationFrame(animateParallax);
    });

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(animateParallax);
    });
  }

  /* -----------------------------------------------------------------
     4. SAFE ANTI-BLANK FADE-UP & STAGGER SCROLL REVEAL
        Default CSS stays opacity: 1 so content is NEVER blank black.
        Animations run cleanly via Web Animations API only on scroll-in.
  ----------------------------------------------------------------- */
  const animatedSet = new WeakSet();
  const revealTargets = document.querySelectorAll(
    '.reveal, .stat-cell, .edu-card, .project-card, .timeline__item, .cert-card, .skill-badge'
  );

  // Immediately mark visible so no CSS rule can ever hide content
  revealTargets.forEach((el) => el.classList.add('is-visible'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
    const safeObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (animatedSet.has(el)) {
            obs.unobserve(el);
            return;
          }
          animatedSet.add(el);

          // Compute subtle stagger delay based on sibling index
          const siblings = el.parentElement
            ? Array.from(el.parentElement.children).filter((c) => c.matches(el.tagName))
            : [];
          const idx = Math.max(0, siblings.indexOf(el));
          const delay = Math.min(idx * 75, 420);

          el.animate(
            [
              { opacity: 0.2, transform: 'translateY(26px) scale(0.97)' },
              { opacity: 1, transform: 'translateY(0) scale(1)' },
            ],
            {
              duration: 680,
              delay,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'none',
            }
          );
          obs.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealTargets.forEach((el) => safeObserver.observe(el));
  }

  // Smooth anchor scrolling (handles header offset reliably across browsers)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerHeight = masthead ? masthead.getBoundingClientRect().height : 0;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight);
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', targetId);
    });
  });

  /* -----------------------------------------------------------------
     4B. IMAGE FALLBACK PLACEHOLDER ("Dokumentasi Kegiatan")
  ----------------------------------------------------------------- */
  function createPlaceholder(label) {
    const box = document.createElement('div');
    box.className = 'img-placeholder';
    box.innerHTML = `
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
        <circle cx="12" cy="13" r="3"/>
      </svg>
      <span>${label || 'Dokumentasi Kegiatan'}</span>
    `;
    return box;
  }

  document.querySelectorAll('img[data-fallback-label]').forEach((img) => {
    function handleImgError() {
      const label = img.dataset.fallbackLabel || 'Dokumentasi Kegiatan';
      const parent = img.parentElement;
      if (!parent || parent.querySelector('.img-placeholder')) return;
      img.style.display = 'none';
      const hint = parent.querySelector('.media-zoom-hint');
      if (hint) hint.style.display = 'none';
      parent.appendChild(createPlaceholder(label));
      parent.dataset.imgMissing = 'true';
    }
    img.addEventListener('error', handleImgError);
    if (img.complete && img.naturalWidth === 0) {
      handleImgError();
    }
  });

  /* -----------------------------------------------------------------
     4C. LAB METAMORF 3-PHOTO CAROUSEL
  ----------------------------------------------------------------- */
  const carouselTrack = document.getElementById('metamorfTrack');
  const carouselPrev = document.getElementById('carouselPrev');
  const carouselNext = document.getElementById('carouselNext');
  const carouselCaption = document.getElementById('carouselCaption');
  const carouselDots = Array.from(document.querySelectorAll('.carousel__dot'));
  const carouselCaptions = [
    '1/3 · Lembar Deskripsi Batuan Metamorf',
    '2/3 · Komposisi Mineral dari CSV',
    '3/3 · Riwayat Deskripsi SQLite',
  ];
  let slideIdx = 0;

  function goToSlide(index) {
    if (!carouselTrack) return;
    slideIdx = (index + carouselCaptions.length) % carouselCaptions.length;
    carouselTrack.style.transform = `translateX(-${slideIdx * 100}%)`;
    if (carouselCaption) carouselCaption.textContent = carouselCaptions[slideIdx];
    carouselDots.forEach((dot, i) => {
      const active = i === slideIdx;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  if (carouselPrev) {
    carouselPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(slideIdx - 1);
    });
  }
  if (carouselNext) {
    carouselNext.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(slideIdx + 1);
    });
  }
  carouselDots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(Number(dot.dataset.slide || 0));
    });
  });

  /* -----------------------------------------------------------------
     4D. LIGHTBOX MODAL (CERTIFICATES, CAROUSEL & EXPERIENCE PHOTOS)
  ----------------------------------------------------------------- */
  const lightboxBackdrop = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxImgWrap = document.getElementById('lightboxImgWrap');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSub = document.getElementById('lightboxSub');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');

  let lightboxGroup = [];
  let lightboxIndex = 0;

  function renderLightboxItem() {
    const item = lightboxGroup[lightboxIndex];
    if (!item || !lightboxImg || !lightboxImgWrap) return;

    const existingPlaceholder = lightboxImgWrap.querySelector('.img-placeholder');
    if (existingPlaceholder) existingPlaceholder.remove();

    lightboxImg.style.display = 'block';
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxSub.textContent = item.sub || '';
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxGroup.length}`;

    const showNav = lightboxGroup.length > 1;
    if (lightboxPrev) lightboxPrev.classList.toggle('is-hidden', !showNav);
    if (lightboxNext) lightboxNext.classList.toggle('is-hidden', !showNav);

    lightboxImg.onerror = () => {
      lightboxImg.style.display = 'none';
      if (!lightboxImgWrap.querySelector('.img-placeholder')) {
        const ph = createPlaceholder('Dokumentasi Kegiatan');
        ph.style.maxWidth = '420px';
        ph.style.minHeight = '240px';
        lightboxImgWrap.appendChild(ph);
      }
    };
  }

  function openLightbox(trigger) {
    if (!lightboxBackdrop || trigger.dataset.imgMissing === 'true') return;
    // Group navigation by section container (carousel slides / experience / certificates)
    const groupContainer = trigger.closest('.carousel__track, .timeline, .cert-grid');
    const triggers = groupContainer
      ? Array.from(groupContainer.querySelectorAll('[data-lightbox-src]')).filter((t) => t.dataset.imgMissing !== 'true')
      : [trigger];

    lightboxGroup = triggers.map((t) => ({
      src: t.dataset.lightboxSrc,
      title: t.dataset.lightboxTitle || '',
      sub: t.dataset.lightboxSub || '',
    }));
    lightboxIndex = Math.max(0, triggers.indexOf(trigger));

    renderLightboxItem();
    lightboxBackdrop.classList.add('is-open');
    lightboxBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeLightboxBtn) closeLightboxBtn.focus();
  }

  function closeLightbox() {
    if (!lightboxBackdrop) return;
    lightboxBackdrop.classList.remove('is-open');
    lightboxBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(trigger);
    });
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => {
      if (lightboxGroup.length < 2) return;
      lightboxIndex = (lightboxIndex - 1 + lightboxGroup.length) % lightboxGroup.length;
      renderLightboxItem();
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => {
      if (lightboxGroup.length < 2) return;
      lightboxIndex = (lightboxIndex + 1) % lightboxGroup.length;
      renderLightboxItem();
    });
  }
  if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) {
    lightboxBackdrop.addEventListener('click', (e) => {
      if (e.target === lightboxBackdrop) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!lightboxBackdrop?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && lightboxGroup.length > 1) {
      lightboxIndex = (lightboxIndex - 1 + lightboxGroup.length) % lightboxGroup.length;
      renderLightboxItem();
    }
    if (e.key === 'ArrowRight' && lightboxGroup.length > 1) {
      lightboxIndex = (lightboxIndex + 1) % lightboxGroup.length;
      renderLightboxItem();
    }
  });

  /* -----------------------------------------------------------------
     5. PROJECT FILTER TABS & SPOTLIGHT TILT
  ----------------------------------------------------------------- */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const projectCards = document.querySelectorAll('.project-card');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) card.classList.add('is-visible');
      });
    });
  });

  /* -----------------------------------------------------------------
     5B. AMBIENT CURSOR GLOW & 3D TILT + BORDER SPOTLIGHT ON CARDS
  ----------------------------------------------------------------- */
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    // Smooth ambient radial glow following cursor across the viewport
    if (cursorGlow) {
      let gx = window.innerWidth * 0.5;
      let gy = window.innerHeight * 0.35;
      let tx = gx;
      let ty = gy;
      let glowRaf = null;

      function moveGlow() {
        gx += (tx - gx) * 0.1;
        gy += (ty - gy) * 0.1;
        cursorGlow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
        if (Math.abs(tx - gx) > 0.5 || Math.abs(ty - gy) > 0.5) {
          glowRaf = requestAnimationFrame(moveGlow);
        } else {
          glowRaf = null;
        }
      }

      document.addEventListener('pointermove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
        cursorGlow.classList.add('is-active');
        if (!glowRaf) glowRaf = requestAnimationFrame(moveGlow);
      }, { passive: true });

      document.addEventListener('pointerleave', () => {
        cursorGlow.classList.remove('is-active');
      });
    }

    // 3D tilt + border spotlight glow on Project, Experience, Certificate & Education cards
    const interactiveCards = document.querySelectorAll(
      '.spotlight-card, .timeline__content, .cert-card, .edu-card'
    );
    interactiveCards.forEach((card) => {
      const isProject = card.classList.contains('spotlight-card');
      const maxTilt = isProject ? 4.2 : 3.2;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x.toFixed(1)}px`);
        card.style.setProperty('--my', `${y.toFixed(1)}px`);

        const rotateY = ((x / rect.width) - 0.5) * maxTilt * 2;
        const rotateX = ((y / rect.height) - 0.5) * -maxTilt * 2;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* -----------------------------------------------------------------
     6. INTERACTIVE GEOPHYSICAL SIGNAL CANVAS (ILLUSTRATIVE GRAPHIC)
  ----------------------------------------------------------------- */
  const canvas = document.getElementById('signalCanvas');
  const signalLabel = document.getElementById('signalLabel');
  const waveBtns = document.querySelectorAll('.wave-btn');
  let activeWave = 'gravity';
  let phase = 0;

  const waveMeta = {
    gravity: 'ANOMALI GRAVITASI (ILUSTRATIF)',
    magnetic: 'ANOMALI MAGNETIK (ILUSTRATIF)',
    seismic: 'JEJAK MIKROSEISMIK (ILUSTRATIF)',
  };

  function drawSignal() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Subtle scientific grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center baseline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw curve
    ctx.beginPath();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = activeWave === 'gravity' ? '#ceff52' : '#38bdf8';

    for (let x = 0; x <= w; x += 2) {
      const t = x / w;
      let y = h / 2;

      if (activeWave === 'gravity') {
        const cx = 0.5 + Math.sin(phase * 0.4) * 0.06;
        const bell = Math.exp(-Math.pow((t - cx) / 0.16, 2));
        const sub = Math.exp(-Math.pow((t - 0.24) / 0.11, 2)) * 0.35;
        y = h * 0.72 - (bell * 0.85 + sub) * (h * 0.56) + Math.sin(t * 22 + phase) * 3;
      } else if (activeWave === 'magnetic') {
        const cx = 0.5 + Math.sin(phase * 0.35) * 0.05;
        const d = (t - cx) / 0.11;
        const dipole = (-d * Math.exp(-d * d * 0.75)) * 1.15;
        y = h / 2 + dipole * (h * 0.36) + Math.cos(t * 18 - phase) * 2.5;
      } else {
        const env = Math.exp(-Math.pow((t - 0.48) / 0.16, 2));
        const env2 = Math.exp(-Math.pow((t - 0.76) / 0.09, 2)) * 0.55;
        y = h / 2 + (env * Math.sin(t * 105 - phase * 2.2) + env2 * Math.sin(t * 130 - phase * 2.6)) * (h * 0.36);
      }

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.stroke();

    // Soft area fill under curve
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (activeWave === 'gravity') {
      grad.addColorStop(0, 'rgba(206, 255, 82, 0.16)');
      grad.addColorStop(1, 'rgba(206, 255, 82, 0)');
    } else {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    if (!prefersReducedMotion) {
      phase += 0.032;
      requestAnimationFrame(drawSignal);
    }
  }

  waveBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      activeWave = btn.dataset.wave;
      waveBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (signalLabel) signalLabel.textContent = waveMeta[activeWave];
      if (prefersReducedMotion) drawSignal();
    });
  });

  if (canvas) drawSignal();

  /* -----------------------------------------------------------------
     7. INTERACTIVE SKILL BADGE INSPECTOR
  ----------------------------------------------------------------- */
  const skillData = {
    python: {
      category: 'PEMROGRAMAN UTAMA',
      project: 'Proyek: Lab Metamorf & Data Geofisika',
      title: 'Python',
      desc: 'Bahasa utama untuk membangun aplikasi web geosains, skrip otomasi pengolahan data survei geofisika, serta integrasi database SQLite dan visualisasi ilmiah.',
    },
    pandas: {
      category: 'DATA WRANGLING',
      project: 'Proyek: Analisis Data Geofisika',
      title: 'Pandas',
      desc: 'Digunakan untuk membaca, membersihkan, memfilter, dan menstrukturkan dataset survei geofisika serta katalog mineral dan batuan dalam format tabel maupun CSV.',
    },
    numpy: {
      category: 'KOMPUTASI NUMERIK',
      project: 'Proyek: Analisis Data Geofisika',
      title: 'NumPy',
      desc: 'Mendukung operasi array dan perhitungan matematis cepat untuk pengolahan anomali gravitasi, magnetik, serta analisis sinyal seismik dan mikroseismik.',
    },
    matplotlib: {
      category: 'VISUALISASI ILMIAH',
      project: 'Proyek: Analisis Data Geofisika',
      title: 'Matplotlib',
      desc: 'Menghasilkan visualisasi grafik ilmiah, profil anomali, serta plot QC data seismik agar pola bawah permukaan mudah dievaluasi dan dipresentasikan.',
    },
    sqlite: {
      category: 'BASIS DATA LOKAL',
      project: 'Proyek: Lab Metamorf & Survei Geofisika',
      title: 'SQLite',
      desc: 'Menyimpan riwayat klasifikasi identifikasi mineral/batuan pada Lab Metamorf serta membangun database survei geofisika yang ringan, terstruktur, dan portabel.',
    },
    streamlit: {
      category: 'APLIKASI WEB PYTHON',
      project: 'Proyek: Lab Metamorf',
      title: 'Streamlit',
      desc: 'Memungkinkan pengembangan antarmuka web interaktif berbasis Python secara cepat untuk pencarian katalog 28 mineral & 16 batuan metamorf lengkap dengan filter parameter.',
    },
    csv: {
      category: 'FORMAT DATASET',
      project: 'Proyek: Lab Metamorf & Mikroseismik',
      title: 'CSV',
      desc: 'Digunakan untuk pengelolaan katalog mineral/batuan yang terstruktur serta input/output data mikroseismik dan dataset lapangan lintas perangkat lunak.',
    },
    geofisika: {
      category: 'DOMAIN UTAMA',
      project: 'Proyek: Analisis Data Geofisika',
      title: 'Analisis Data Geofisika',
      desc: 'Mencakup pengolahan dan interpretasi awal data gravitasi & magnetik, quality control (QC) data seismik, serta pengolahan dataset mikroseismik berbasis Python.',
    },
    metamorf: {
      category: 'GEOLOGI & PETROLOGI',
      project: 'Proyek: Lab Metamorf',
      title: 'Identifikasi Mineral & Batuan Metamorf',
      desc: 'Klasifikasi sistematis berdasarkan ciri diagnostik fisik seperti warna, skala kekerasan Mohs, kilap, dan referensi tekstur 16 batuan metamorf.',
    },
  };

  const skillBadges = document.querySelectorAll('.skill-badge');
  const skillCategory = document.getElementById('skillCategory');
  const skillProject = document.getElementById('skillProject');
  const skillTitle = document.getElementById('skillTitle');
  const skillDesc = document.getElementById('skillDesc');

  skillBadges.forEach((badge) => {
    badge.addEventListener('click', () => {
      const key = badge.dataset.skill;
      const info = skillData[key];
      if (!info) return;

      skillBadges.forEach((b) => b.classList.toggle('is-active', b === badge));
      skillCategory.textContent = info.category;
      skillProject.textContent = info.project;
      skillTitle.textContent = info.title;
      skillDesc.textContent = info.desc;
    });
  });

  /* -----------------------------------------------------------------
     8. PROJECT DETAIL MODAL & MINI LAB METAMORF FILTER
  ----------------------------------------------------------------- */
  const modalBackdrop = document.getElementById('projectModal');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const closeModalBtn = document.getElementById('closeModalBtn');

  const sampleSpecimens = [
    { name: 'Garnet', type: 'Mineral', color: 'Merah / Cokelat', mohs: '6.5–7.5', luster: 'Kaca' },
    { name: 'Kianit', type: 'Mineral', color: 'Biru', mohs: '4.5–7', luster: 'Mutiara / Kaca' },
    { name: 'Grafit', type: 'Mineral', color: 'Hitam / Abu-abu', mohs: '1–2', luster: 'Metalik' },
    { name: 'Kuarsa', type: 'Mineral', color: 'Putih / Bening', mohs: '7', luster: 'Kaca' },
    { name: 'Muskovit', type: 'Mineral', color: 'Perak / Bening', mohs: '2–2.5', luster: 'Mutiara' },
    { name: 'Sekis', type: 'Batuan', color: 'Abu-abu / Hijau', mohs: 'Foliasi', luster: 'Kilap mika' },
    { name: 'Gneis', type: 'Batuan', color: 'Terang–Gelap', mohs: 'Foliasi pita', luster: 'Kristalin' },
    { name: 'Marmer', type: 'Batuan', color: 'Putih / Krem', mohs: 'Non-foliasi', luster: 'Kaca / Gula' },
  ];

  function openProjectModal(projectId) {
    if (!modalBackdrop) return;

    if (projectId === 'metamorf') {
      modalKicker.textContent = 'PROYEK 01 · PYTHON / STREAMLIT / SQLITE / CSV';
      modalTitle.textContent = 'Lab Metamorf — Aplikasi Klasifikasi Mineral & Batuan Metamorf';
      modalBody.innerHTML = `
        <p class="modal__desc">
          Aplikasi edukasi dan identifikasi laboratorium berbasis <strong>Streamlit</strong> yang dirancang untuk mempermudah klasifikasi spesimen geologi metamorf secara cepat, terstruktur, dan terdokumentasi di database lokal <strong>SQLite</strong>.
        </p>
        <ul class="modal__features">
          <li>Katalog <strong>28 mineral metamorf</strong> lengkap dengan parameter fisik</li>
          <li>Referensi <strong>16 batuan metamorf</strong> foliasi &amp; non-foliasi</li>
          <li>Pencarian &amp; klasifikasi berdasarkan <strong>warna, kekerasan Mohs, dan kilap</strong></li>
          <li>Penyimpanan <strong>riwayat identifikasi SQLite</strong> &amp; sumber data CSV</li>
        </ul>
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
          <a href="https://labmetamorf25.streamlit.app/" target="_blank" rel="noopener noreferrer" class="btn btn--lime btn--sm">
            Live Demo
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 17 17 7M7 7h10v10"/>
            </svg>
          </a>
        </div>
        <div class="mini-lab">
          <div class="mini-lab__head">
            <span>PRATINJAU INTERAKTIF FILTER CONTOH</span>
            <span id="miniCount">8 spesimen sampel ditampilkan</span>
          </div>
          <div class="mini-lab__controls">
            <input type="text" class="mini-input" id="miniSearch" placeholder="Cari warna, kilap, atau nama (mis. Biru, Kaca, Sekis)...">
            <select class="mini-input" id="miniType" aria-label="Filter tipe spesimen" style="flex:0 0 150px;">
              <option value="all">Semua Tipe</option>
              <option value="Mineral">Mineral</option>
              <option value="Batuan">Batuan</option>
            </select>
          </div>
          <div class="mini-grid" id="miniGrid"></div>
        </div>
      `;

      const miniSearch = document.getElementById('miniSearch');
      const miniType = document.getElementById('miniType');
      const miniGrid = document.getElementById('miniGrid');
      const miniCount = document.getElementById('miniCount');

      function renderMini() {
        const q = (miniSearch.value || '').toLowerCase().trim();
        const t = miniType.value;
        const filtered = sampleSpecimens.filter((item) => {
          const matchType = t === 'all' || item.type === t;
          const hay = `${item.name} ${item.type} ${item.color} ${item.mohs} ${item.luster}`.toLowerCase();
          return matchType && (!q || hay.includes(q));
        });

        miniCount.textContent = `${filtered.length} spesimen sampel ditampilkan`;
        miniGrid.innerHTML = filtered.length
          ? filtered
              .map(
                (i) => `
              <div class="mini-card">
                <strong>${i.name} <em style="color:#38bdf8;font-style:normal;font-size:0.72rem;font-weight:600;">· ${i.type}</em></strong>
                <span>Warna: ${i.color} · ${i.type === 'Mineral' ? 'Mohs: ' + i.mohs : i.mohs} · Kilap: ${i.luster}</span>
              </div>`
              )
              .join('')
          : `<div class="mini-card" style="grid-column:1/-1;"><strong>Tidak ada hasil</strong><span>Coba kata kunci lain seperti "Kaca", "Biru", atau "Marmer".</span></div>`;
      }

      miniSearch.addEventListener('input', renderMini);
      miniType.addEventListener('change', renderMini);
      renderMini();
    } else {
      modalKicker.textContent = 'PROYEK 02 · PYTHON / NUMPY / PANDAS / MATPLOTLIB / SQLITE';
      modalTitle.textContent = 'Analisis & Pengolahan Data Geofisika';
      modalBody.innerHTML = `
        <p class="modal__desc">
          Kumpulan modul dan workflow pengolahan data kebumian berbasis Python untuk mendukung eksplorasi geofisika mulai dari pembacaan data mentah CSV, <em>quality control</em>, visualisasi grafik ilmiah, hingga penyimpanan terstruktur di <strong>SQLite</strong>.
        </p>
        <ul class="modal__features">
          <li><strong>Analisis data gravitasi &amp; magnetik</strong> menggunakan NumPy &amp; Pandas</li>
          <li><strong>Quality Control (QC) data seismik</strong> untuk validasi integritas sinyal</li>
          <li><strong>Pengolahan data mikroseismik (CSV)</strong> secara terstruktur dan efisien</li>
          <li><strong>Visualisasi ilmiah (Matplotlib)</strong> &amp; database survei geofisika SQLite</li>
        </ul>
        <div class="mini-lab">
          <div class="mini-lab__head">
            <span>ALUR KERJA PIPELINE</span>
            <span>CSV → QC → ANALISIS → SQLITE</span>
          </div>
          <div class="mini-grid">
            <div class="mini-card">
              <strong>1. Akuisisi &amp; Impor CSV</strong>
              <span>Pembacaan &amp; pembersihan tabel survei lapangan dengan Pandas.</span>
            </div>
            <div class="mini-card">
              <strong>2. QC Data Seismik</strong>
              <span>Pemeriksaan nilai kosong, anomali amplitudo, dan konsistensi waktu.</span>
            </div>
            <div class="mini-card">
              <strong>3. Komputasi &amp; Plotting</strong>
              <span>Analisis numerik NumPy &amp; visualisasi kurva ilmiah Matplotlib.</span>
            </div>
            <div class="mini-card">
              <strong>4. Arsip Survei SQLite</strong>
              <span>Penyimpanan terindeks hasil olahan ke database lokal portabel.</span>
            </div>
          </div>
        </div>
      `;
    }

    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeModalBtn) closeModalBtn.focus();
  }

  function closeProjectModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.openModal));
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeProjectModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop?.classList.contains('is-open')) {
      closeProjectModal();
    }
  });

  /* -----------------------------------------------------------------
     9. COPY EMAIL TO CLIPBOARD WITH TOAST NOTIFICATION
  ----------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyBtnText = document.getElementById('copyBtnText');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  const EMAIL = 'diki.125120186@student.itera.ac.id';
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 2800);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await copyText(EMAIL);
        if (copyBtnText) copyBtnText.textContent = 'Tersalin ✓';
        showToast('Email berhasil disalin ke clipboard!');
        setTimeout(() => {
          if (copyBtnText) copyBtnText.textContent = 'Salin Email';
        }, 2200);
      } catch {
        showToast('Gagal menyalin otomatis. Silakan salin manual.');
      }
    });
  }
});
