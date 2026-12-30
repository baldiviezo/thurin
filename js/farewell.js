/**
 * farewell.js · Closing scene interaction.
 * "Volver al principio" restores the welcome threshold so the journey
 * can be relived, while the music keeps playing uninterrupted.
 */
(() => {
  'use strict';

  window.Melli = window.Melli || {};

  const init = () => {
    const button = document.getElementById('replay-button');
    if (!button) return;

    button.addEventListener('click', () => {
      if (window.Melli.narrative && window.Melli.narrative.replay) {
        window.Melli.narrative.replay();
        return;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  };

  window.Melli.farewell = { init };
})();
