/**
 * narrative.js · Automatic, scroll-free cinematic journey.
 *
 * Passacaglia plays on the welcome threshold. Pressing "Descubrir mi regalo"
 * starts Karol G and locks scrolling; Sections 02–05 then advance on a fixed
 * timeline: 8 s · 8 s · 12 s (letter) · final farewell.
 */
(() => {
  'use strict';

  window.Melli = window.Melli || {};

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const REEL_SEQUENCE = [
    { id: 'celebration', duration: 8000 },
    { id: 'universe', duration: 8000 },
    { id: 'letter', duration: 12000 },
    { id: 'farewell', duration: 0 }
  ];

  let reelTimers = [];
  let started = false;

  const clearReelTimers = () => {
    reelTimers.forEach((timer) => window.clearTimeout(timer));
    reelTimers = [];
  };

  const setFolio = (number) => {
    const current = document.querySelector('.site-chrome__folio-current');
    if (current) current.textContent = number;
    const folio = document.querySelector('.site-chrome__folio');
    if (folio) folio.setAttribute('aria-label', `Sección ${Number(number)} de 5`);
  };

  const setStatus = (text) => {
    const status = document.getElementById('live-status');
    if (status) status.textContent = text;
  };

  const setListening = () => {
    if (document.body.dataset.experienceState === 'closed') {
      document.body.dataset.experienceState = 'listening';
    }
  };

  const activateSection = (id) => {
    document.querySelectorAll('.section.is-active').forEach((section) => {
      section.classList.remove('is-active');
    });
    const section = document.getElementById(id);
    if (!section) return;

    section.classList.add('is-active');
    const index = REEL_SEQUENCE.findIndex((item) => item.id === id);
    setFolio(String(index + 2).padStart(2, '0'));
    setStatus(`Sección ${index + 2} de 5`);

    if (window.Melli.reveal) window.Melli.reveal.refresh();
    if (id === 'celebration' && window.Melli.celebration) window.Melli.celebration.play();
    if (id === 'letter' && window.Melli.letter) window.Melli.letter.open();
  };

  const runFrom = (index) => {
    clearReelTimers();
    const item = REEL_SEQUENCE[index];
    if (!item) return;

    activateSection(item.id);
    if (item.duration > 0) {
      reelTimers.push(window.setTimeout(() => runFrom(index + 1), item.duration));
    }
  };

  const start = () => {
    if (started) return;
    started = true;
    clearReelTimers();

    if (window.Melli.audio) window.Melli.audio.startMainSong();

    document.documentElement.classList.add('is-reel-locked');
    document.body.dataset.experienceState = 'entering';
    setStatus('Comienza la celebración');

    const delay = prefersReducedMotion() ? 0 : 1150;
    reelTimers.push(window.setTimeout(() => {
      document.body.dataset.experienceState = 'reel';
      runFrom(0);
    }, delay));
  };

  const replay = () => {
    clearReelTimers();
    document.documentElement.classList.remove('is-reel-locked');
    document.querySelectorAll('.section.is-active').forEach((section) => {
      section.classList.remove('is-active');
    });
    if (window.Melli.letter) window.Melli.letter.reset();
    if (window.Melli.celebration) window.Melli.celebration.reset();

    started = false;
    document.body.dataset.experienceState = 'closed';
    setFolio('01');
    const label = document.querySelector('#discover-button .btn-editorial__label');
    if (label) label.textContent = 'Descubrir mi regalo';
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (window.Melli.audio) window.Melli.audio.startAmbient();
    setStatus('De vuelta al inicio de tu regalo, Melli.');
  };

  const initFolioObserver = () => {
    const sections = document.querySelectorAll('section[data-folio]');
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (document.documentElement.classList.contains('is-reel-locked')) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) setFolio(entry.target.dataset.folio);
        });
      },
      { threshold: 0, rootMargin: '-45% 0px -45% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  };

  const init = () => {
    const button = document.getElementById('discover-button');
    if (button) button.addEventListener('click', start);
    initFolioObserver();
  };

  window.Melli.narrative = { init, start, replay, setFolio, setListening };
})();
