/**
 * decor.js · Subtle pointer/scroll parallax for decorative layers.
 * Respects prefers-reduced-motion and coarse pointers.
 */
(() => {
  'use strict';

  window.Melli = window.Melli || {};

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let ticking = false;
  let pointer = { x: 0, y: 0 };
  let scrollY = 0;

  const apply = () => {
    ticking = false;

    document.querySelectorAll('[data-parallax]').forEach((element) => {
      const depth = Number(element.dataset.parallax || 12);
      element.style.translate = `${(pointer.x * depth).toFixed(2)}px ${(pointer.y * depth).toFixed(2)}px`;
    });

    document.querySelectorAll('[data-parallax-speed]').forEach((element) => {
      const speed = Number(element.dataset.parallaxSpeed || 0.08);
      element.style.translate = `0 ${(-scrollY * speed).toFixed(2)}px`;
    });
  };

  const schedule = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(apply);
  };

  const init = () => {
    if (prefersReducedMotion()) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (finePointer) {
      window.addEventListener('pointermove', (event) => {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
        schedule();
      }, { passive: true });
    }

    if (document.querySelector('[data-parallax-speed]')) {
      window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
        schedule();
      }, { passive: true });
    }
  };

  window.Melli.decor = { init };
})();
