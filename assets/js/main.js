(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let initialized = false;

  function initNavigationSpy() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('section[id]');
    if (!navItems.length || !sections.length) return;

    function updateNavHighlight(sectionKey) {
      navItems.forEach((item) => {
        item.classList.toggle('active', item.dataset.section === sectionKey);
      });
    }

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            updateNavHighlight(entry.target.id);
          }
        });
      },
      {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0.1,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  function initAvatarFlight() {
    if (prefersReducedMotion) return;

    const heroSlot = document.getElementById('heroAvatarSlot');
    const aboutSlot = document.getElementById('aboutAvatarSlot');
    const flyingWrapper = document.getElementById('flyingAvatar');
    const flyingImg = document.getElementById('avatarImgElement');

    if (!heroSlot || !aboutSlot || !flyingWrapper || !flyingImg) return;

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);

      ScrollTrigger.getAll().forEach((st) => {
        if (st.vars.id === 'avatarFlight') st.kill();
      });

      function calculateDeltas() {
        const heroRect = heroSlot.getBoundingClientRect();
        const aboutRect = aboutSlot.getBoundingClientRect();

        const heroCenterX = heroRect.left + heroRect.width / 2;
        const heroCenterY = heroRect.top + window.scrollY + heroRect.height / 2;

        const aboutCenterX = aboutRect.left + aboutRect.width / 2;
        const aboutCenterY = aboutRect.top + window.scrollY + aboutRect.height / 2;

        return {
          deltaX: aboutCenterX - heroCenterX,
          deltaY: aboutCenterY - heroCenterY,
          scaleRatio: aboutRect.width / heroRect.width,
        };
      }

      const flightTimeline = gsap.timeline({
        scrollTrigger: {
          id: 'avatarFlight',
          trigger: '#home',
          start: 'top top',
          endTrigger: '#about',
          end: 'center center',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      flightTimeline
        .to(
          flyingWrapper,
          {
            x: () => calculateDeltas().deltaX,
            y: () => calculateDeltas().deltaY,
            scale: () => calculateDeltas().scaleRatio,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          flyingImg,
          {
            borderRadius: '18px',
            borderWidth: '3px',
            borderColor: '#FFFFFF',
            boxShadow: '0 10px 24px rgba(15, 23, 42, 0.22)',
            ease: 'power2.inOut',
          },
          0
        );

      window.addEventListener('resize', () => ScrollTrigger.refresh());
      return;
    }

    let ticking = false;

    function updateFlightNative() {
      const heroRect = heroSlot.getBoundingClientRect();
      const aboutRect = aboutSlot.getBoundingClientRect();

      const homeSection = document.getElementById('home');
      const aboutSection = document.getElementById('about');
      if (!homeSection || !aboutSection) return;

      const startScroll = homeSection.offsetTop;
      const endScroll = aboutSection.offsetTop + aboutSection.offsetHeight / 2 - window.innerHeight / 2;
      const span = Math.max(1, endScroll - startScroll);
      const progress = Math.min(Math.max((window.scrollY - startScroll) / span, 0), 1);

      const heroCenterX = heroRect.left + heroRect.width / 2;
      const heroCenterY = heroRect.top + window.scrollY + heroRect.height / 2;

      const aboutCenterX = aboutRect.left + aboutRect.width / 2;
      const aboutCenterY = aboutRect.top + window.scrollY + aboutRect.height / 2;

      const currentX = (aboutCenterX - heroCenterX) * progress;
      const currentY = (aboutCenterY - heroCenterY) * progress;
      const currentScale = 1 + (aboutRect.width / heroRect.width - 1) * progress;

      flyingWrapper.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(${currentScale})`;
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateFlightNative);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateFlightNative();
  }

  function initScrollDrawnSVGs() {
    const drawTargets = document.querySelectorAll('.draw-on-scroll');
    if (!drawTargets.length) return;

    if (prefersReducedMotion) return;

    drawTargets.forEach((target) => {
      const paths = target.querySelectorAll('.draw-path');
      paths.forEach((path) => {
        const length = path.getTotalLength ? path.getTotalLength() : 300;
        path.style.strokeDasharray = `${length + 2}px`;
        path.style.strokeDashoffset = `${length + 2}px`;
      });
    });

    const drawObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const paths = entry.target.querySelectorAll('.draw-path');
            paths.forEach((path, i) => {
              setTimeout(() => {
                path.style.transition = 'stroke-dashoffset 0.9s cubic-bezier(0.34, 1.3, 0.64, 1)';
                path.style.strokeDashoffset = '0px';
              }, i * 140);
            });
            drawObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    drawTargets.forEach((target) => drawObserver.observe(target));
  }

  function initMagneticChips() {
    if (prefersReducedMotion) return;

    const chips = document.querySelectorAll('.tech-chip');
    chips.forEach((chip) => {
      chip.addEventListener('mousemove', (e) => {
        const rect = chip.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.38;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.38;

        chip.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${x * 0.08}deg)`;
        chip.style.transition = 'transform 0.08s ease-out';
      });

      chip.addEventListener('mouseleave', () => {
        chip.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
        chip.style.transition = 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)';
      });
    });
  }

  function initFrameScrollPreviews() {
    const browserScreens = document.querySelectorAll('.browser-screen');
    browserScreens.forEach((screen) => {
      const img = screen.querySelector('img');
      if (!img) return;

      if (!screen.querySelector('.screen-scroll-hint')) {
        const hint = document.createElement('div');
        hint.className = 'screen-scroll-hint';
        hint.textContent = '↕ Hover / Drag to explore';
        screen.appendChild(hint);
      }

      let isDragging = false;
      let startY = 0;
      let currentTranslateY = 0;
      let maxTranslateY = 0;

      function updateMaxTranslate() {
        const screenHeight = screen.clientHeight;
        const imgHeight =
          img.naturalHeight && img.naturalWidth
            ? (screen.clientWidth / img.naturalWidth) * img.naturalHeight
            : img.clientHeight;
        maxTranslateY = Math.max(0, imgHeight - screenHeight);
      }

      if (img.complete) {
        updateMaxTranslate();
      } else {
        img.addEventListener('load', updateMaxTranslate);
      }
      window.addEventListener('resize', updateMaxTranslate);

      screen.addEventListener('mousemove', (e) => {
        if (isDragging) return;
        updateMaxTranslate();
        if (maxTranslateY <= 0) return;

        const rect = screen.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        img.style.transform = `translateY(${-progress * maxTranslateY}px)`;
      });

      screen.addEventListener('mouseleave', () => {
        if (isDragging) return;
        img.style.transform = 'translateY(0px)';
      });

      screen.addEventListener('mousedown', (e) => {
        updateMaxTranslate();
        if (maxTranslateY <= 0) return;
        isDragging = true;
        startY = e.clientY;

        const matrix = window.getComputedStyle(img).transform;
        if (matrix !== 'none' && matrix.includes('matrix')) {
          const values = matrix.split('(')[1].split(')')[0].split(',');
          currentTranslateY = parseFloat(values[5]) || 0;
        } else {
          currentTranslateY = 0;
        }

        screen.classList.add('is-dragging');
        e.preventDefault();
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaY = e.clientY - startY;
        const newY = Math.max(-maxTranslateY, Math.min(0, currentTranslateY + deltaY));
        img.style.transform = `translateY(${newY}px)`;
      });

      window.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          screen.classList.remove('is-dragging');
        }
      });
    });
  }

  function initAll() {
    if (initialized) return;
    initialized = true;
    initNavigationSpy();
    initAvatarFlight();
    initScrollDrawnSVGs();
    initMagneticChips();
    initFrameScrollPreviews();
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.addEventListener('load', () => {
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  });
})();
