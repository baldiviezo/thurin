/**
 * letter.js · Sealed letter interaction and progressive reading.
 * During the automatic journey it is opened by narrative.js on arrival;
 * the seal and the button also allow opening it manually.
 */
(() => {
  'use strict';

  window.Melli = window.Melli || {};

  let opened = false;

  const open = () => {
    if (opened) return;
    const section = document.getElementById('letter');
    const stage = document.getElementById('letter-stage');
    const paper = document.getElementById('letter-paper');
    if (!section || !stage || !paper) return;

    opened = true;
    stage.dataset.letterState = 'open';
    section.classList.add('is-open');
    paper.setAttribute('aria-hidden', 'false');

    const status = document.getElementById('live-status');
    if (status) status.textContent = 'Tu carta está abierta. Con mucho cariño, para ti, Melli.';
  };

  const reset = () => {
    const section = document.getElementById('letter');
    const stage = document.getElementById('letter-stage');
    const paper = document.getElementById('letter-paper');
    if (!section || !stage || !paper) return;

    opened = false;
    stage.dataset.letterState = 'closed';
    section.classList.remove('is-open');
    paper.setAttribute('aria-hidden', 'true');
  };

  const init = () => {
    const triggers = [
      document.getElementById('open-letter-button'),
      document.getElementById('letter-seal')
    ];

    triggers.forEach((trigger) => {
      if (trigger) trigger.addEventListener('click', open);
    });
  };

  window.Melli.letter = { init, open, reset };
})();
