/**
 * audio.js · Music player module.
 *
 * Passacaglia opens the page as ambient music (looping until the button is
 * pressed). Pressing "Descubrir mi regalo" crossfades into Karol G as the
 * main song for the rest of the journey. If the browser blocks autoplay,
 * Passacaglia starts on the first touch/keypress anywhere on the page.
 */
(() => {
  'use strict';

  window.Melli = window.Melli || {};

  const CROSSFADE_MS = 1200;
  const FADE_MS = 320;
  const MAX_OUTPUT = 0.9;

  const tracks = {
    passacaglia: {
      label: 'Passacaglia',
      audio: document.getElementById('audio-passacaglia')
    },
    karolg: {
      label: 'Si Antes Te Hubiera Conocido',
      audio: document.getElementById('audio-karolg')
    }
  };

  const state = {
    active: 'passacaglia',
    playing: false,
    volume: 0.585,
    initialized: false,
    waitingForGesture: false
  };

  let fadeFrame = null;
  let fadeToken = 0;
  let ui = {};
  let gestureHandler = null;

  const clamp = (value) => Math.max(0, Math.min(MAX_OUTPUT, value));
  const announce = (message) => {
    if (ui.liveStatus) ui.liveStatus.textContent = message;
  };

  const cancelFade = () => {
    fadeToken += 1;
    if (fadeFrame !== null) {
      window.cancelAnimationFrame(fadeFrame);
      fadeFrame = null;
    }
  };

  const fadeVolume = (trackId, from, to, duration, onComplete) => {
    cancelFade();
    const token = fadeToken;
    const audio = tracks[trackId].audio;
    const startedAt = performance.now();

    const step = (now) => {
      if (token !== fadeToken) return;
      const progress = duration <= 0 ? 1 : Math.min((now - startedAt) / duration, 1);
      const eased = progress * progress * (3 - 2 * progress);
      audio.volume = clamp(from + (to - from) * eased);

      if (progress < 1) {
        fadeFrame = window.requestAnimationFrame(step);
      } else {
        fadeFrame = null;
        if (onComplete) onComplete();
      }
    };

    fadeFrame = window.requestAnimationFrame(step);
  };

  const updateUI = () => {
    if (!ui.player) return;
    document.body.classList.toggle('is-sound-on', state.playing);
    ui.player.classList.toggle('is-playing', state.playing);
    ui.toggle.setAttribute('aria-pressed', String(state.playing));
    ui.toggle.setAttribute('aria-label', state.playing ? 'Pausar música' : 'Reproducir música');
    ui.track.textContent = tracks[state.active].label;

    const nextTrack = state.active === 'passacaglia' ? 'karolg' : 'passacaglia';
    ui.trackSwitch.setAttribute('aria-label', `Cambiar a ${tracks[nextTrack].label}`);
  };

  const playAudio = (trackId) => {
    const result = tracks[trackId].audio.play();
    if (result && typeof result.then === 'function') {
      return result.then(
        () => true,
        () => {
          state.playing = false;
          updateUI();
          return false;
        }
      );
    }
    return Promise.resolve(true);
  };

  const removeGestureListener = () => {
    if (!gestureHandler) return;
    document.removeEventListener('pointerdown', gestureHandler);
    document.removeEventListener('keydown', gestureHandler);
    gestureHandler = null;
    state.waitingForGesture = false;
  };

  const registerGestureListener = () => {
    if (gestureHandler) return;
    state.waitingForGesture = true;
    gestureHandler = (event) => {
      // A click on the discover button is handled by startMainSong().
      if (event.target && event.target.closest && event.target.closest('#discover-button')) return;
      removeGestureListener();
      startAmbient();
    };
    document.addEventListener('pointerdown', gestureHandler, { once: true });
    document.addEventListener('keydown', gestureHandler, { once: true });
  };

  const crossfadeTo = (targetId, duration = CROSSFADE_MS) => {
    const fromId = state.active;
    if (fromId === targetId) return;

    cancelFade();
    const fromAudio = tracks[fromId].audio;
    const toAudio = tracks[targetId].audio;
    const fromStartVolume = fromAudio.volume;
    const wasPlaying = state.playing;
    const token = fadeToken;

    toAudio.volume = 0;
    if (targetId === 'passacaglia') toAudio.currentTime = 0;

    playAudio(targetId).then((ok) => {
      if (!ok || token !== fadeToken) {
        toAudio.pause();
        fromAudio.volume = fromStartVolume || state.volume;
        return;
      }

      const startedAt = performance.now();
      const step = (now) => {
        if (token !== fadeToken) return;
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = progress * progress * (3 - 2 * progress);

        fromAudio.volume = clamp(fromStartVolume * (1 - eased));
        toAudio.volume = clamp(state.volume * eased);

        if (progress < 1) {
          fadeFrame = window.requestAnimationFrame(step);
        } else {
          fromAudio.pause();
          fromAudio.volume = 0;
          fadeFrame = null;
          state.active = targetId;
          state.playing = wasPlaying;
          updateUI();
          announce(`Suena ahora: ${tracks[targetId].label}`);
        }
      };
      fadeFrame = window.requestAnimationFrame(step);
    });
  };

  const markListening = () => {
    if (window.Melli.narrative && window.Melli.narrative.setListening) {
      window.Melli.narrative.setListening();
    }
    announce('Suena Passacaglia para ti, Melli.');
  };

  const startAmbient = () => {
    removeGestureListener();
    if (state.playing && state.active === 'passacaglia') return Promise.resolve(true);

    cancelFade();
    state.active = 'passacaglia';
    state.playing = true;
    state.initialized = true;
    tracks.passacaglia.audio.loop = true;
    tracks.karolg.audio.pause();
    tracks.karolg.audio.currentTime = 0;
    tracks.karolg.audio.volume = 0;

    const audio = tracks.passacaglia.audio;
    audio.currentTime = 0;
    audio.volume = 0;
    updateUI();

    return playAudio('passacaglia').then((ok) => {
      if (!ok) {
        state.initialized = false;
        state.playing = false;
        updateUI();
        registerGestureListener();
        return false;
      }
      fadeVolume('passacaglia', 0, state.volume, 1400);
      markListening();
      return true;
    });
  };

  const startMainSong = () => {
    removeGestureListener();
    state.playing = true;
    state.initialized = true;
    tracks.passacaglia.audio.loop = false;
    tracks.karolg.audio.currentTime = 0;

    const passacagliaPlaying = !tracks.passacaglia.audio.paused;
    if (passacagliaPlaying) {
      crossfadeTo('karolg', CROSSFADE_MS);
      return;
    }

    cancelFade();
    state.active = 'karolg';
    const audio = tracks.karolg.audio;
    audio.currentTime = 0;
    audio.volume = 0;
    updateUI();
    playAudio('karolg').then((ok) => {
      if (ok) fadeVolume('karolg', 0, state.volume, 900);
    });
  };

  const togglePlayback = () => {
    if (!state.initialized) {
      startAmbient();
      return;
    }

    if (state.playing) {
      state.playing = false;
      const currentId = state.active;
      const startVolume = tracks[currentId].audio.volume;
      fadeVolume(currentId, startVolume, 0, FADE_MS, () => {
        if (!state.playing) tracks[currentId].audio.pause();
      });
      updateUI();
      announce('Música en pausa');
      return;
    }

    state.playing = true;
    const currentId = state.active;
    const audio = tracks[currentId].audio;
    playAudio(currentId).then((ok) => {
      if (!ok || !state.playing) return;
      fadeVolume(currentId, audio.volume, state.volume, FADE_MS);
    });
    updateUI();
    announce(`Suena ahora: ${tracks[currentId].label}`);
  };

  const switchTrack = () => {
    if (!state.initialized) {
      startAmbient();
      return;
    }
    const targetId = state.active === 'passacaglia' ? 'karolg' : 'passacaglia';
    if (!state.playing) {
      state.playing = true;
      tracks[targetId].audio.currentTime = 0;
      playAudio(targetId).then((ok) => {
        if (ok) fadeVolume(targetId, 0, state.volume, FADE_MS);
        state.active = targetId;
        updateUI();
      });
      return;
    }
    crossfadeTo(targetId, 1400);
  };

  const setVolume = (percent) => {
    state.volume = clamp((Number(percent) / 100) * MAX_OUTPUT);
    if (ui.volumeInput) {
      ui.volumeInput.style.setProperty('--volume-fill', `${percent}%`);
    }
    if (fadeFrame === null) {
      tracks.passacaglia.audio.volume = state.volume;
      tracks.karolg.audio.volume = state.volume;
    }
  };

  const init = () => {
    ui = {
      player: document.getElementById('music-player'),
      toggle: document.getElementById('player-toggle'),
      trackSwitch: document.getElementById('player-track-switch'),
      volumeInput: document.getElementById('player-volume'),
      track: document.getElementById('player-track'),
      liveStatus: document.getElementById('live-status')
    };

    if (!ui.player || !tracks.passacaglia.audio || !tracks.karolg.audio) return;

    tracks.karolg.audio.loop = true;
    ui.toggle.addEventListener('click', togglePlayback);
    ui.trackSwitch.addEventListener('click', switchTrack);
    ui.volumeInput.addEventListener('input', (event) => setVolume(event.target.value));
    setVolume(ui.volumeInput.value);
    updateUI();
    startAmbient();
  };

  window.Melli.audio = {
    init,
    startAmbient,
    startMainSong,
    togglePlayback,
    switchTrack,
    setVolume,
    get playing() { return state.playing; }
  };
})();
