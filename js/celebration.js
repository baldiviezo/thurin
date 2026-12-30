/**
 * celebration.js · Two-beat typographic reveal for Section 02.
 * Adds .is-playing once the section becomes visible or when the
 * welcome button transitions into it. Plays only once.
 */
(() => {
  'use strict';

  window.Melli = window.Melli || {};

  let played = false;

  const play = () => {
    if (played) return;
    const section = document.getElementById('celebration');
    if (!section) return;
    played = true;
    section.classList.add('is-playing');
    if (window.Melli.narrative && window.Melli.narrative.setFolio) {
      window.Melli.narrative.setFolio('02');
    }
  };

  const init = () => {
    const section = document.getElementById('celebration');
    if (!section) return;

    if (!('IntersectionObserver' in window)) {
      play();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (!entry.target.classList.contains('is-active')) return;
          play();
          observer.disconnect();
        });
      },
      { threshold: 0.32 }
    );

    observer.observe(section);
  };

  const reset = () => {
    played = false;
    const section = document.getElementById('celebration');
    if (section) section.classList.remove('is-playing');
  };

  window.Melli.celebration = { init, play, reset };
})();
