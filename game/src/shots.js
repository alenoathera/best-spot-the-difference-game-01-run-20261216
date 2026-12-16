/**
 * Deterministic ?shot= staging for automated screenshot verification.
 * Stages exact seeded mid-hunt, scene-select, hard-mode, and results states.
 */

import { SCENES } from './scenes.js';
import { finalizeRound, inspectCoordinates, startScene, triggerHint } from './state.js';

export function parseShotParams(search = '') {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seedRaw = Number(params.get('seed'));
  const seed = Number.isInteger(seedRaw) && seedRaw > 0 ? seedRaw : 1;
  return { shot, seed };
}

export function applyShotStage(state, search) {
  const { shot, seed } = parseShotParams(search);
  if (!shot) return null;

  if (shot === 'select') {
    startScene(state, SCENES[0].id, seed);
    state.screen = 'select';
    state.progress = {
      unlockedIndex: 3,
      records: {
        'cloudbreak-roof': {
          completed: true,
          bestTime: 54,
          bestAccuracy: 100,
          bestScore: 1320,
          stars: 3,
        },
        'sparrow-kite-loft': {
          completed: true,
          bestTime: 96,
          bestAccuracy: 89,
          bestScore: 1410,
          stars: 2,
        },
      },
    };
    state.statusText = 'Scene select: 2 stations completed, Station 3 ready, Stations 4-5 locked.';
    return shot;
  }

  if (shot === 'cover') {
    startScene(state, 'moonwater-tide-clock', seed);
    const diffs = state.round.diffs;
    // Mark first 4 differences cleanly across the diorama
    for (let i = 0; i < 4; i++) {
      const d = diffs[i];
      state.elapsed = 14 + i * 4.2;
      state.timeRemaining = state.scene.timeLimit - state.elapsed;
      inspectCoordinates(state, d.x, d.y);
    }
    state.effects = [];
    state.timeRemaining = 164;
    state.elapsed = state.scene.timeLimit - state.timeRemaining;
    state.statusText = 'Moonwater Tide-Clock: 4 found, 6 remaining.';
    return shot;
  }

  if (shot === 'hard') {
    startScene(state, 'galebeacon-tower', seed);
    const diffs = state.round.diffs;
    for (let i = 0; i < 5; i++) {
      const d = diffs[i];
      state.elapsed = 12 + i * 5.0;
      state.timeRemaining = state.scene.timeLimit - state.elapsed;
      inspectCoordinates(state, d.x, d.y);
    }
    state.effects = [];
    state.mistakes = 1;
    state.timeRemaining = 188;
    state.elapsed = state.scene.timeLimit - state.timeRemaining;
    triggerHint(state);
    state.magnifierActive = true;
    // Center loupe over the unfound sea-chart & desk area so it showcases a live discrepancy
    state.pointer = { x: 298, y: 332, inside: true, panel: 'left' };
    state.statusText = 'Galebeacon Tower: compass hint & 2.0x loupe active.';
    return shot;
  }

  if (shot === 'results') {
    startScene(state, 'frostmeasure-yard', seed);
    state.progress.unlockedIndex = 5;
    const diffs = state.round.diffs;
    for (let i = 0; i < diffs.length - 1; i++) {
      const d = diffs[i];
      state.elapsed = 10 + i * 4.5;
      state.timeRemaining = state.scene.timeLimit - state.elapsed;
      inspectCoordinates(state, d.x, d.y);
    }
    state.mistakes = 1;
    state.hintsUsed = 0;
    state.elapsed = 108;
    state.timeRemaining = state.scene.timeLimit - state.elapsed;
    const last = diffs[diffs.length - 1];
    inspectCoordinates(state, last.x, last.y);
    if (state.screen !== 'results') {
      finalizeRound(state, true);
    }
    state.effects = [];
    return shot;
  }

  return null;
}
