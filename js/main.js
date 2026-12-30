/**
 * main.js · Application bootstrap.
 * Initializes every independent module once the DOM is ready.
 * Audio starts last so all narrative handlers are already in place.
 */
(() => {
  'use strict';

  const boot = () => {
    if (window.Melli.reveal) window.Melli.reveal.init();
    if (window.Melli.decor) window.Melli.decor.init();
    if (window.Melli.narrative) window.Melli.narrative.init();
    if (window.Melli.celebration) window.Melli.celebration.init();
    if (window.Melli.letter) window.Melli.letter.init();
    if (window.Melli.farewell) window.Melli.farewell.init();
    if (window.Melli.audio) window.Melli.audio.init();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
