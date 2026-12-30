/**
 * reveal.js · Progressive reveal of [data-reveal] elements.
 * Uses IntersectionObserver, with a lightweight scroll safety check so
 * fast jumps (scrollbar drag, anchor links) never leave content hidden.
 * Exposes window.Melli.reveal so other modules can extend the choreography.
 */
(() => {
  'use strict';

  window.Melli = window.Melli || {};

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let observer = null;
  let pending = new Set();
  let ticking = false;

  const reveal = (element) => {
    if (!pending.has(element)) return;
    element.classList.add('is-revealed');
    pending.delete(element);
    if (observer) observer.unobserve(element);
  };

  const canReveal = (element) => {
    if (!document.documentElement.classList.contains('is-reel-locked')) return true;
    const section = element.closest('.section');
    return Boolean(section && section.classList.contains('is-active'));
  };

  const checkPassed = () => {
    ticking = false;
    const limit = window.innerHeight * 0.98;
    pending.forEach((element) => {
      if (canReveal(element) && element.getBoundingClientRect().top < limit) {
        reveal(element);
      }
    });
  };

  const scheduleCheck = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(checkPassed);
  };

  const init = () => {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    elements.forEach((element) => {
      const delay = Number(element.dataset.revealDelay || 0);
      element.style.setProperty('--reveal-delay', `${delay}ms`);
    });

    if (prefersReducedMotion()) {
      elements.forEach((element) => element.classList.add('is-revealed'));
      return;
    }

    pending = new Set(elements);

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!canReveal(entry.target)) return;
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
              reveal(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -2% 0px' }
      );
      pending.forEach((element) => observer.observe(element));
    }

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    checkPassed();
  };

  const observe = (element) => {
    if (!element) return;
    if (prefersReducedMotion()) {
      element.classList.add('is-revealed');
      return;
    }
    pending.add(element);
    if (observer) {
      observer.observe(element);
    } else {
      scheduleCheck();
    }
  };

  window.Melli.reveal = { init, observe, reveal, refresh: scheduleCheck };
})();
