/* ==========================================================================
   PULSEWAVE — PREMIUM EDITION — script.js
   Handles: sticky header, mobile nav, scroll progress bar, cursor glow,
   3D tilt cards, GSAP + AOS animations, marquee logos, animated counters,
   testimonial slider, FAQ accordion, pricing billing toggle, and forms.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------ */
  /* 1. AOS INIT                                                        */
  /* ------------------------------------------------------------------ */
  if (window.AOS) {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
    });
  }

  // Recalculate scroll-trigger positions once everything (fonts, images,
  // injected marquee content) has actually finished loading, so nothing
  // ends up stuck off-screen because of a late layout shift.
  window.addEventListener('load', () => {
    if (window.AOS) AOS.refreshHard();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  /* ------------------------------------------------------------------ */
  /* 2. SCROLL PROGRESS BAR                                             */
  /* ------------------------------------------------------------------ */
  const scrollProgress = document.getElementById('scrollProgress');
  const updateScrollProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  };
  updateScrollProgress();
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  /* ------------------------------------------------------------------ */
  /* 3. CURSOR GLOW (desktop / hover-capable devices only)              */
  /* ------------------------------------------------------------------ */
  const cursorGlow = document.getElementById('cursorGlow');
  const canHover = window.matchMedia('(hover: hover)').matches;

  if (canHover && cursorGlow) {
    let glowX = 0, glowY = 0, curX = 0, curY = 0;

    window.addEventListener('mousemove', (e) => {
      glowX = e.clientX;
      glowY = e.clientY;
      cursorGlow.classList.add('active');
    });

    const animateGlow = () => {
      curX += (glowX - curX) * 0.15;
      curY += (glowY - curY) * 0.15;
      cursorGlow.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateGlow);
    };
    animateGlow();

    document.addEventListener('mouseleave', () => cursorGlow.classList.remove('active'));
  }

  /* ------------------------------------------------------------------ */
  /* 4. 3D TILT ON GLASS CARDS                                          */
  /* ------------------------------------------------------------------ */
  if (canHover) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      const strength = 8; // max degrees of rotation

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. GSAP SETUP                                                      */
  /* ------------------------------------------------------------------ */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance: card lifts + fades in
    gsap.from('.hero-card', {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      delay: 0.2,
    });
    gsap.from('.floating-chip', {
      opacity: 0,
      scale: 0.8,
      duration: 0.8,
      delay: 0.8,
      stagger: 0.15,
      ease: 'back.out(1.7)',
    });

    // Sparkline path draws itself on load
    const sparkline = document.querySelector('.hero-sparkline polyline');
    if (sparkline) {
      const length = sparkline.getTotalLength ? sparkline.getTotalLength() : 300;
      gsap.set(sparkline, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(sparkline, { strokeDashoffset: 0, duration: 1.6, delay: 0.6, ease: 'power2.out' });
    }

    // Parallax drift on hero blobs as the page scrolls
    gsap.utils.toArray('.blob').forEach((blob, i) => {
      gsap.to(blob, {
        y: (i % 2 === 0 ? -80 : 80),
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    });

    // NOTE: Section reveals for .service-card / .work-card / .price-card / .cta-box
    // are handled by AOS (data-aos attributes in the HTML) — intentionally not
    // duplicated here. Having both GSAP ScrollTrigger AND AOS animate the same
    // elements caused a bug where GSAP's inline opacity:0 could get stuck
    // (it overrides AOS's CSS classes) if ScrollTrigger's fire point drifted
    // out of sync with the layout, leaving whole sections invisible.
  }

  /* ------------------------------------------------------------------ */
  /* 6. STICKY HEADER — background on scroll                            */
  /* ------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const toggleHeaderState = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  toggleHeaderState();
  window.addEventListener('scroll', toggleHeaderState, { passive: true });

  /* ------------------------------------------------------------------ */
  /* 7. MOBILE NAV TOGGLE                                                */
  /* ------------------------------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ------------------------------------------------------------------ */
  /* 7b. HOME NAV — always active                                        */
  /* ------------------------------------------------------------------ */
  const homeLink = mainNav.querySelector('a[href="#home"]');
  if (homeLink) homeLink.classList.add('active');

  /* ------------------------------------------------------------------ */
  /* 8. SCROLL-TO-TOP BUTTON                                             */
  /* ------------------------------------------------------------------ */
  const scrollTopBtn = document.getElementById('scrollTop');
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ------------------------------------------------------------------ */
  /* 9. MARQUEE — trusted-by strip (infinite scroll)                    */
  /* ------------------------------------------------------------------ */
  const brands = ['Kindred Home', 'Northbeam', 'Farrow & Finch', 'Vela Labs', 'Amberline', 'Foundry Co.', 'Rivet Goods', 'Northstar'];
  const marqueeTrack = document.getElementById('marqueeTrack');

  if (marqueeTrack) {
    const buildSet = () => brands.map((b) => `<span>${b}</span>`).join('');
    marqueeTrack.innerHTML = buildSet() + buildSet();

    if (window.gsap) {
      gsap.to(marqueeTrack, {
        xPercent: -50,
        duration: 26,
        ease: 'none',
        repeat: -1,
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* 10. ANIMATED COUNTERS — hero stats + about stats                   */
  /* ------------------------------------------------------------------ */
  const counters = document.querySelectorAll('[data-count]');

  const animateCounter = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const obj = { val: 0 };

    if (window.gsap) {
      gsap.to(obj, {
        val: target,
        duration: 1.8,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = obj.val.toFixed(decimals) + suffix; },
      });
    } else {
      el.textContent = target.toFixed(decimals) + suffix;
    }
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach((el) => counterObserver.observe(el));

  /* ------------------------------------------------------------------ */
  /* 11. TESTIMONIAL SLIDER                                              */
  /* ------------------------------------------------------------------ */
  const track = document.getElementById('testimonialTrack');
  const dotsWrap = document.getElementById('testimonialDots');
  const prevBtn = document.getElementById('testimonialPrev');
  const nextBtn = document.getElementById('testimonialNext');

  if (track) {
    const slides = track.children;
    let current = 0;
    let autoplayTimer;

    Array.from(slides).forEach((_, i) => {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });

    const dots = dotsWrap.children;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      Array.from(dots).forEach((d, i) => d.classList.toggle('active', i === current));
      resetAutoplay();
    }

    function resetAutoplay() {
      clearInterval(autoplayTimer);
      autoplayTimer = setInterval(() => goTo(current + 1), 6000);
    }

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    resetAutoplay();
  }

  /* ------------------------------------------------------------------ */
  /* 12. FAQ ACCORDION                                                   */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const question = item.querySelector('.faq-question');

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove('open');
          openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });

      item.classList.toggle('open', !isOpen);
      question.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* ------------------------------------------------------------------ */
  /* 13. PRICING — monthly / annual billing toggle                      */
  /* ------------------------------------------------------------------ */
  const billingSwitch = document.getElementById('billingSwitch');
  const labelMonthly = document.getElementById('labelMonthly');
  const labelAnnual = document.getElementById('labelAnnual');
  const priceNums = document.querySelectorAll('.price-num');

  if (billingSwitch) {
    billingSwitch.addEventListener('click', () => {
      const isAnnual = billingSwitch.getAttribute('aria-checked') !== 'true';
      billingSwitch.setAttribute('aria-checked', String(isAnnual));
      labelMonthly.classList.toggle('active', !isAnnual);
      labelAnnual.classList.toggle('active', isAnnual);

      priceNums.forEach((el) => {
        const target = parseInt(el.getAttribute(isAnnual ? 'data-annual' : 'data-monthly'), 10);
        const obj = { val: parseInt(el.textContent.replace(/,/g, ''), 10) || 0 };

        if (window.gsap) {
          gsap.to(obj, {
            val: target,
            duration: 0.6,
            ease: 'power2.out',
            onUpdate: () => { el.textContent = Math.round(obj.val).toLocaleString(); },
          });
        } else {
          el.textContent = target.toLocaleString();
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 14. CONTACT FORM — front-end handling (no backend wired up)         */
  /* ------------------------------------------------------------------ */
  const ctaForm = document.getElementById('ctaForm');
  const ctaNote = document.getElementById('ctaNote');

  if (ctaForm) {
    ctaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameField = ctaForm.querySelector('[name="name"]');
      ctaNote.textContent = `Thanks${nameField.value ? ', ' + nameField.value : ''} — we'll be in touch within one business day.`;
      ctaForm.reset();
    });
  }

  /* ------------------------------------------------------------------ */
  /* 15. NEWSLETTER FORM — front-end handling                           */
  /* ------------------------------------------------------------------ */
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      input.value = 'Subscribed ✓';
      input.disabled = true;
    });
  }

});
