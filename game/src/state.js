/**
 * Game state machine, progression storage, scoring, hints, and timers.
 */

import { PANEL_HEIGHT, PANEL_WIDTH, SCENES, getSceneById } from './scenes.js';
import { buildTwinRound, quadrantLabel } from './variants.js';

const STORAGE_KEY = 'stormglass_almanac_progress_v1';
export const WRONG_PENALTY_SECONDS = 8;
export const CHAIN_WINDOW_SECONDS = 6.5;
export const HINT_RECHARGE_SECONDS = 25;
export const MAX_HINT_CHARGES = 2;

export function loadProgress() {
  const fallback = { unlockedIndex: 1, records: {} };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      unlockedIndex: Math.max(1, Math.min(SCENES.length, Number(parsed.unlockedIndex) || 1)),
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress, shotMode = false) {
  if (shotMode) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage unavailable in restricted frames; keep in-memory state.
  }
}

export function computeStars(won, timeRemaining, timeLimit, accuracy, hintsUsed) {
  if (!won) return 0;
  const timeRatio = timeRemaining / Math.max(1, timeLimit);
  if (accuracy >= 88 && timeRatio >= 0.4 && hintsUsed <= 1) return 3;
  if (accuracy >= 70 && timeRatio >= 0.18) return 2;
  return 1;
}

export function createGameState() {
  const progress = loadProgress();
  return {
    screen: 'select', // 'select' | 'playing' | 'paused' | 'results'
    progress,
    scene: SCENES[0],
    seed: 1,
    round: null,
    foundIds: [],
    foundSet: new Set(),
    elapsed: 0,
    timeRemaining: SCENES[0].timeLimit,
    mistakes: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    lastFindElapsed: -999,
    hintsUsed: 0,
    hintCharges: 1,
    hintCooldown: 0,
    activeHint: null, // { quadrant, expiresAt }
    magnifierActive: false,
    cursor: { x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false },
    pointer: { x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, inside: false, panel: 'left' },
    effects: [],
    results: null,
    statusText: 'Select an observatory diorama to begin your inspection.',
    reducedMotion: false,
    shotMode: false,
    animTime: 0,
    missShakeUntil: 0,
  };
}

export function isSceneUnlocked(state, scene) {
  return scene.index <= state.progress.unlockedIndex;
}

export function unlockAllScenes(state) {
  state.progress.unlockedIndex = SCENES.length;
  saveProgress(state.progress, state.shotMode);
  state.statusText = 'All five observatory stations unlocked for inspection.';
}

export function startScene(state, sceneId, seed = 1) {
  const scene = getSceneById(sceneId);
  const round = buildTwinRound(scene, seed);
  state.scene = scene;
  state.seed = seed;
  state.round = round;
  state.screen = 'playing';
  state.foundIds = [];
  state.foundSet = new Set();
  state.elapsed = 0;
  state.timeRemaining = scene.timeLimit;
  state.mistakes = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.lastFindElapsed = -999;
  state.hintsUsed = 0;
  state.hintCharges = 1;
  state.hintCooldown = 0;
  state.activeHint = null;
  state.magnifierActive = false;
  state.cursor = { x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false };
  state.effects = [];
  state.results = null;
  state.missShakeUntil = 0;
  state.statusText = `${scene.title} opened. Spot ${round.diffs.length} differences across the twin plates.`;
}

export function remainingCount(state) {
  if (!state.round) return 0;
  return state.round.diffs.length - state.foundIds.length;
}

export function computeAccuracy(state) {
  const finds = state.foundIds.length;
  const total = finds + state.mistakes;
  if (total === 0) return 100;
  return Math.round((finds / total) * 100);
}

export function finalizeRound(state, won) {
  const accuracy = computeAccuracy(state);
  const stars = computeStars(won, state.timeRemaining, state.scene.timeLimit, accuracy, state.hintsUsed);
  const timeBonus = won ? Math.round(state.timeRemaining * 5) : 0;
  const finalScore = state.score + timeBonus;
  state.score = finalScore;
  state.screen = 'results';
  state.activeHint = null;

  let isNewBest = false;
  if (won) {
    const prev = state.progress.records[state.scene.id];
    if (!prev || finalScore > prev.bestScore) {
      isNewBest = true;
    }
    state.progress.records[state.scene.id] = {
      completed: true,
      bestTime: prev ? Math.min(prev.bestTime, Math.round(state.elapsed)) : Math.round(state.elapsed),
      bestAccuracy: prev ? Math.max(prev.bestAccuracy, accuracy) : accuracy,
      bestScore: prev ? Math.max(prev.bestScore, finalScore) : finalScore,
      stars: prev ? Math.max(prev.stars, stars) : stars,
    };
    if (state.scene.index >= state.progress.unlockedIndex && state.scene.index < SCENES.length) {
      state.progress.unlockedIndex = state.scene.index + 1;
    }
    saveProgress(state.progress, state.shotMode);
  }

  state.results = {
    won,
    sceneId: state.scene.id,
    sceneTitle: state.scene.title,
    found: state.foundIds.length,
    total: state.round ? state.round.diffs.length : state.scene.diffCount,
    elapsed: Math.round(state.elapsed),
    timeRemaining: Math.max(0, Math.round(state.timeRemaining)),
    timeBonus,
    accuracy,
    mistakes: state.mistakes,
    hintsUsed: state.hintsUsed,
    bestStreak: state.bestStreak,
    score: finalScore,
    stars,
    isNewBest,
  };

  state.statusText = won
    ? `Survey complete on ${state.scene.title}! ${stars} stars, ${accuracy}% accuracy.`
    : `Time expired on ${state.scene.title}. Found ${state.foundIds.length} of ${state.results.total} differences.`;
}

export function stepSimulation(state, dt) {
  state.animTime += dt;

  // Prune expired visual effects.
  if (state.effects.length > 0) {
    state.effects = state.effects.filter((fx) => state.animTime < fx.born + fx.duration);
  }

  if (state.screen !== 'playing' || !state.round) return null;

  state.elapsed += dt;
  state.timeRemaining = Math.max(0, state.timeRemaining - dt);

  if (state.hintCharges < MAX_HINT_CHARGES) {
    state.hintCooldown += dt;
    if (state.hintCooldown >= HINT_RECHARGE_SECONDS) {
      state.hintCooldown -= HINT_RECHARGE_SECONDS;
      state.hintCharges += 1;
    }
  } else {
    state.hintCooldown = 0;
  }

  if (state.activeHint && state.animTime >= state.activeHint.expiresAt) {
    state.activeHint = null;
  }

  if (state.timeRemaining <= 0) {
    finalizeRound(state, false);
    return 'timeout';
  }
  return null;
}

export function inspectCoordinates(state, x, y) {
  if (state.screen !== 'playing' || !state.round) return { kind: 'ignored' };

  // Ignore clicks right on top of an already-found marker.
  for (const diff of state.round.diffs) {
    if (!state.foundSet.has(diff.id)) continue;
    if (Math.hypot(x - diff.x, y - diff.y) <= diff.r * 0.72) {
      return { kind: 'already', diff };
    }
  }

  let match = null;
  let bestDist = Infinity;
  for (const diff of state.round.diffs) {
    if (state.foundSet.has(diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r && dist < bestDist) {
      bestDist = dist;
      match = diff;
    }
  }

  if (match) {
    state.foundIds.push(match.id);
    state.foundSet.add(match.id);
    const withinChain = state.elapsed - state.lastFindElapsed <= CHAIN_WINDOW_SECONDS;
    state.streak = withinChain ? state.streak + 1 : 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.lastFindElapsed = state.elapsed;
    const gained = 100 + (state.streak - 1) * 40;
    state.score += gained;
    if (state.activeHint && state.activeHint.quadrant === match.quadrant) {
      state.activeHint = null;
    }

    state.effects.push({
      type: 'find',
      x: match.x,
      y: match.y,
      label: `+${gained} ${match.label}`,
      born: state.animTime,
      duration: 1.15,
    });

    const left = remainingCount(state);
    state.statusText = `Found ${match.label} (#${state.foundIds.length}). ${left} remaining.`;
    if (left === 0) {
      finalizeRound(state, true);
      return { kind: 'win', diff: match, gained, streak: state.streak };
    }
    return { kind: 'find', diff: match, gained, streak: state.streak };
  }

  // Wrong click penalty
  state.mistakes += 1;
  state.streak = 0;
  state.timeRemaining = Math.max(0, state.timeRemaining - WRONG_PENALTY_SECONDS);
  state.missShakeUntil = state.animTime + 0.35;
  state.effects.push({
    type: 'miss',
    x,
    y,
    label: `-${WRONG_PENALTY_SECONDS}s`,
    born: state.animTime,
    duration: 0.9,
  });
  state.statusText = `No difference there. -${WRONG_PENALTY_SECONDS}s penalty; streak reset.`;

  if (state.timeRemaining <= 0) {
    finalizeRound(state, false);
    return { kind: 'timeout' };
  }
  return { kind: 'miss' };
}

export function triggerHint(state) {
  if (state.screen !== 'playing' || !state.round) return false;
  if (state.hintCharges <= 0) {
    state.statusText = 'Hint compass is recharging.';
    return false;
  }
  const unfound = state.round.diffs.filter((d) => !state.foundSet.has(d.id));
  if (unfound.length === 0) return false;

  // Deterministic choice among remaining diffs based on how many found so far
  const pick = unfound[state.foundIds.length % unfound.length];
  state.hintCharges -= 1;
  state.hintsUsed += 1;
  state.activeHint = {
    quadrant: pick.quadrant,
    expiresAt: state.animTime + 5.5,
  };
  state.statusText = `Compass hint pulsed ${quadrantLabel(pick.quadrant)}.`;
  return true;
}

export function toggleMagnifier(state) {
  if (state.screen !== 'playing') return false;
  state.magnifierActive = !state.magnifierActive;
  state.statusText = state.magnifierActive
    ? 'Dual loupe magnifier enabled.'
    : 'Dual loupe magnifier closed.';
  return state.magnifierActive;
}

export function togglePause(state) {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    state.statusText = 'Inspection paused. Diorama plates covered.';
    return true;
  }
  if (state.screen === 'paused') {
    state.screen = 'playing';
    state.statusText = 'Inspection resumed.';
    return false;
  }
  return false;
}
