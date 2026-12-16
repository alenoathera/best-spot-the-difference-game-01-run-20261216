/**
 * Application entry point: wires state, renderer, input, audio, HUD, and overlays.
 */

import { SoundEngine } from './audio.js';
import { InputController } from './input.js';
import { TwinRenderer } from './render.js';
import { PANEL_HEIGHT, PANEL_WIDTH, SCENES, getSceneById } from './scenes.js';
import { applyShotStage } from './shots.js';
import {
  HINT_RECHARGE_SECONDS,
  MAX_HINT_CHARGES,
  createGameState,
  inspectCoordinates,
  isSceneUnlocked,
  remainingCount,
  startScene,
  stepSimulation,
  toggleMagnifier,
  togglePause,
  triggerHint,
  unlockAllScenes,
} from './state.js';

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function renderStarsText(count) {
  let out = '';
  for (let i = 0; i < 3; i++) out += i < count ? '★' : '☆';
  return out;
}

function initGame() {
  const leftCanvas = document.getElementById('canvas-left');
  const rightCanvas = document.getElementById('canvas-right');
  const renderer = new TwinRenderer(leftCanvas, rightCanvas);
  const sound = new SoundEngine();
  const state = createGameState();

  const mediaMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  state.reducedMotion = Boolean(mediaMotion && mediaMotion.matches);
  if (mediaMotion && mediaMotion.addEventListener) {
    mediaMotion.addEventListener('change', (e) => {
      state.reducedMotion = e.matches;
    });
  }

  // DOM references
  const hudSceneLabel = document.getElementById('hud-scene-label');
  const hudRemaining = document.getElementById('hud-remaining');
  const hudTimer = document.getElementById('hud-timer');
  const hudMistakes = document.getElementById('hud-mistakes');
  const hudStreak = document.getElementById('hud-streak');
  const hudScore = document.getElementById('hud-score');
  const pipStrip = document.getElementById('pip-strip');
  const statusLive = document.getElementById('status-live');

  const btnHint = document.getElementById('btn-hint');
  const hintMeta = document.getElementById('hint-meta');
  const hintBar = document.getElementById('hint-recharge-fill');
  const btnMagnifier = document.getElementById('btn-magnifier');
  const btnAudio = document.getElementById('btn-audio');
  const btnPause = document.getElementById('btn-pause');
  const btnRestart = document.getElementById('btn-restart');
  const btnSelect = document.getElementById('btn-select');

  const selectOverlay = document.getElementById('overlay-select');
  const selectGrid = document.getElementById('scene-grid');
  const btnUnlockAll = document.getElementById('btn-unlock-all');

  const pauseOverlay = document.getElementById('overlay-pause');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseRestart = document.getElementById('btn-pause-restart');
  const btnPauseSelect = document.getElementById('btn-pause-select');

  const resultsOverlay = document.getElementById('overlay-results');
  const resultsStamp = document.getElementById('results-stamp');
  const resultsTitle = document.getElementById('results-title');
  const resultsStars = document.getElementById('results-stars');
  const resultsBestBadge = document.getElementById('results-best-badge');
  const resultsStats = document.getElementById('results-stats');
  const btnNextScene = document.getElementById('btn-next-scene');
  const btnReplayScene = document.getElementById('btn-replay-scene');
  const btnResultsSelect = document.getElementById('btn-results-select');

  function handleInspectResult(res) {
    if (res.kind === 'find') {
      sound.playFind(res.streak);
    } else if (res.kind === 'win') {
      sound.playVictory();
    } else if (res.kind === 'miss') {
      sound.playMiss();
    } else if (res.kind === 'timeout') {
      sound.playTimeout();
    }
    syncUi();
  }

  function handleHint() {
    if (triggerHint(state)) {
      sound.playHint();
    }
    syncUi();
  }

  function handleMagnifier() {
    const active = toggleMagnifier(state);
    sound.playMagnifier(active);
    syncUi();
  }

  function handlePause() {
    if (state.screen !== 'playing' && state.screen !== 'paused') return;
    togglePause(state);
    syncUi();
  }

  function handleRestart() {
    if (!state.scene) return;
    const nextSeed = state.shotMode ? state.seed : state.seed + 1;
    startScene(state, state.scene.id, nextSeed);
    syncUi();
  }

  function openSceneSelect() {
    state.screen = 'select';
    state.statusText = 'Station Almanac open. Choose an unlocked diorama.';
    syncUi();
  }

  const input = new InputController(leftCanvas, rightCanvas, {
    onInspect: (x, y) => {
      if (state.screen !== 'playing') return;
      state.pointer = { x, y, inside: true, panel: 'left' };
      const res = inspectCoordinates(state, x, y);
      handleInspectResult(res);
    },
    onPointerMove: (x, y, panel, inside) => {
      state.pointer = { x, y, inside, panel };
    },
    onPointerLeave: () => {
      state.pointer.inside = false;
    },
    onHint: handleHint,
    onMagnifier: handleMagnifier,
    onPause: handlePause,
    onRestart: handleRestart,
    onEscape: () => {
      if (state.screen === 'paused') {
        togglePause(state);
        syncUi();
      } else if (state.screen === 'playing' || state.screen === 'results') {
        openSceneSelect();
      }
    },
    onCursorNudge: (code, key, step) => {
      if (state.screen !== 'playing') return;
      state.cursor.visible = true;
      let dx = 0;
      let dy = 0;
      if (code === 'ArrowLeft' || key === 'a') dx = -step;
      if (code === 'ArrowRight' || key === 'd') dx = step;
      if (code === 'ArrowUp' || key === 'w') dy = -step;
      if (code === 'ArrowDown' || key === 's') dy = step;
      state.cursor.x = Math.max(12, Math.min(PANEL_WIDTH - 12, state.cursor.x + dx));
      state.cursor.y = Math.max(12, Math.min(PANEL_HEIGHT - 12, state.cursor.y + dy));
    },
    onCursorConfirm: () => {
      if (state.screen !== 'playing') return;
      state.cursor.visible = true;
      const res = inspectCoordinates(state, state.cursor.x, state.cursor.y);
      handleInspectResult(res);
    },
  });

  // Button bindings
  btnHint.addEventListener('click', handleHint);
  btnMagnifier.addEventListener('click', handleMagnifier);
  btnAudio.addEventListener('click', () => {
    sound.setMuted(!sound.isMuted());
    syncUi();
  });
  btnPause.addEventListener('click', handlePause);
  btnRestart.addEventListener('click', handleRestart);
  btnSelect.addEventListener('click', openSceneSelect);

  btnResume.addEventListener('click', () => {
    if (state.screen === 'paused') {
      togglePause(state);
      syncUi();
    }
  });
  btnPauseRestart.addEventListener('click', handleRestart);
  btnPauseSelect.addEventListener('click', openSceneSelect);

  btnUnlockAll.addEventListener('click', () => {
    unlockAllScenes(state);
    syncUi();
  });

  btnReplayScene.addEventListener('click', handleRestart);
  btnResultsSelect.addEventListener('click', openSceneSelect);
  btnNextScene.addEventListener('click', () => {
    const nextIdx = Math.min(SCENES.length, state.scene.index + 1);
    const nextScene = SCENES.find((s) => s.index === nextIdx) || SCENES[0];
    startScene(state, nextScene.id, state.seed + 1);
    syncUi();
  });

  function renderSceneSelectCards() {
    selectGrid.replaceChildren();
    for (const scene of SCENES) {
      const unlocked = isSceneUnlocked(state, scene);
      const rec = state.progress.records[scene.id];

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `scene-card${unlocked ? '' : ' is-locked'}${rec && rec.completed ? ' is-completed' : ''}`;
      card.disabled = !unlocked;
      card.dataset.sceneId = scene.id;

      const topRow = document.createElement('div');
      topRow.className = 'scene-card-top';
      const numTag = document.createElement('span');
      numTag.className = 'scene-num';
      numTag.textContent = `STATION 0${scene.index}`;
      const diffTag = document.createElement('span');
      diffTag.className = 'scene-diff-pill';
      diffTag.textContent = `${scene.diffCount} DIFFS · ${scene.difficulty.toUpperCase()}`;
      topRow.append(numTag, diffTag);

      const titleEl = document.createElement('h3');
      titleEl.className = 'scene-card-title';
      titleEl.textContent = scene.title;

      const subEl = document.createElement('p');
      subEl.className = 'scene-card-sub';
      subEl.textContent = scene.subtitle;

      const footer = document.createElement('div');
      footer.className = 'scene-card-footer';

      if (!unlocked) {
        const lockSpan = document.createElement('span');
        lockSpan.className = 'scene-lock-badge';
        lockSpan.textContent = `LOCKED · COMPLETE STATION 0${scene.index - 1}`;
        footer.append(lockSpan);
      } else if (rec && rec.completed) {
        const stamp = document.createElement('span');
        stamp.className = 'scene-stamp';
        stamp.textContent = 'STAMPED';
        const stars = document.createElement('span');
        stars.className = 'scene-stars';
        stars.textContent = renderStarsText(rec.stars);
        const best = document.createElement('span');
        best.className = 'scene-best';
        best.textContent = `${rec.bestTime}s · ${rec.bestAccuracy}%`;
        footer.append(stamp, stars, best);
      } else {
        const ready = document.createElement('span');
        ready.className = 'scene-ready-badge';
        ready.textContent = 'READY TO INSPECT';
        const limit = document.createElement('span');
        limit.className = 'scene-best';
        limit.textContent = `${formatTime(scene.timeLimit)} LIMIT`;
        footer.append(ready, limit);
      }

      card.append(topRow, titleEl, subEl, footer);
      if (unlocked) {
        card.addEventListener('click', () => {
          startScene(state, scene.id, state.seed);
          syncUi();
        });
      }
      selectGrid.append(card);
    }
  }

  function renderResultsOverlay() {
    if (!state.results) return;
    const r = state.results;
    resultsStamp.textContent = r.won ? 'SURVEY COMPLETE' : 'TIME EXPIRED';
    resultsStamp.className = `results-stamp ${r.won ? 'is-win' : 'is-loss'}`;
    resultsTitle.textContent = r.sceneTitle;
    resultsStars.textContent = renderStarsText(r.stars);
    resultsBestBadge.hidden = !r.isNewBest;

    const entries = [
      ['DIFFERENCES', `${r.found} / ${r.total}`],
      ['TIME USED', `${r.elapsed}s`],
      ['TIME BONUS', `+${r.timeBonus}`],
      ['ACCURACY', `${r.accuracy}%`],
      ['MISTAKES', String(r.mistakes)],
      ['HINTS USED', String(r.hintsUsed)],
      ['BEST CHAIN', `×${Math.max(1, r.bestStreak)}`],
      ['FINAL SCORE', r.score.toLocaleString('en-US')],
    ];
    resultsStats.replaceChildren();
    for (const [k, v] of entries) {
      const box = document.createElement('div');
      box.className = 'stat-box';
      const label = document.createElement('span');
      label.className = 'stat-k';
      label.textContent = k;
      const val = document.createElement('strong');
      val.className = 'stat-v';
      val.textContent = v;
      box.append(label, val);
      resultsStats.append(box);
    }

    const hasNext = r.won && state.scene.index < SCENES.length;
    btnNextScene.hidden = !hasNext;
  }

  function syncUi() {
    const rem = remainingCount(state);
    const total = state.round ? state.round.diffs.length : state.scene.diffCount;
    const foundCount = total - rem;

    hudSceneLabel.textContent = `0${state.scene.index} · ${state.scene.title.toUpperCase()}`;
    hudRemaining.textContent = String(rem);
    hudTimer.textContent = formatTime(state.timeRemaining);
    hudTimer.classList.toggle('is-urgent', state.timeRemaining <= 25 && state.screen === 'playing');
    hudMistakes.textContent = String(state.mistakes);
    hudStreak.textContent = `×${Math.max(1, state.streak)}`;
    hudStreak.classList.toggle('is-hot', state.streak >= 2);
    hudScore.textContent = state.score.toLocaleString('en-US');

    hintMeta.textContent = `${state.hintCharges}/${MAX_HINT_CHARGES}`;
    const pct = state.hintCharges >= MAX_HINT_CHARGES
      ? 100
      : Math.round((state.hintCooldown / HINT_RECHARGE_SECONDS) * 100);
    hintBar.style.width = `${pct}%`;
    btnHint.disabled = state.screen !== 'playing' || state.hintCharges <= 0;

    btnMagnifier.classList.toggle('is-active', state.magnifierActive);
    btnMagnifier.setAttribute('aria-pressed', String(state.magnifierActive));
    btnAudio.textContent = sound.isMuted() ? 'Audio Off' : 'Audio On';
    btnAudio.setAttribute('aria-pressed', String(!sound.isMuted()));
    btnPause.textContent = state.screen === 'paused' ? 'Resume (P)' : 'Pause (P)';

    // Difference pip strip
    pipStrip.replaceChildren();
    for (let i = 1; i <= total; i++) {
      const pip = document.createElement('span');
      pip.className = `diff-pip${i <= foundCount ? ' is-found' : ''}`;
      pip.textContent = String(i);
      pipStrip.append(pip);
    }

    statusLive.textContent = state.statusText;

    selectOverlay.hidden = state.screen !== 'select';
    pauseOverlay.hidden = state.screen !== 'paused';
    resultsOverlay.hidden = state.screen !== 'results';

    if (state.screen === 'select') {
      renderSceneSelectCards();
    } else if (state.screen === 'results') {
      renderResultsOverlay();
    }
  }

  // Initial state: check ?shot= parameter or launch Station 1 / Select
  state.shotMode = new URLSearchParams(window.location.search).has('shot');
  const shot = applyShotStage(state, window.location.search);
  state.shotMode = Boolean(shot);
  if (!shot) {
    // Initialize Station 1 diorama in background so select backdrop is rich too
    startScene(state, getSceneById('cloudbreak-roof').id, 1);
    state.screen = 'select';
    state.statusText = 'Welcome to Stormglass Almanac. Select Station 01 to begin.';
  }

  syncUi();
  renderer.render(state);

  let lastTs = performance.now();
  let lastHudSync = 0;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;

    if (!state.shotMode) {
      input.stepContinuousCursor(dt, state);
      const event = stepSimulation(state, dt);
      if (event === 'timeout') {
        sound.playTimeout();
        syncUi();
      } else if (now - lastHudSync > 180) {
        lastHudSync = now;
        hudTimer.textContent = formatTime(state.timeRemaining);
        hudTimer.classList.toggle('is-urgent', state.timeRemaining <= 25 && state.screen === 'playing');
        const pct = state.hintCharges >= MAX_HINT_CHARGES
          ? 100
          : Math.round((state.hintCooldown / HINT_RECHARGE_SECONDS) * 100);
        hintBar.style.width = `${pct}%`;
        hintMeta.textContent = `${state.hintCharges}/${MAX_HINT_CHARGES}`;
        btnHint.disabled = state.screen !== 'playing' || state.hintCharges <= 0;
      }
    }

    renderer.render(state);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', initGame);
