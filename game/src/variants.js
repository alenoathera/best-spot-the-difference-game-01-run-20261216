/**
 * Seeded variant generator that constructs near-identical twin panel models
 * from a scene's authored difference pool.
 */

import { createRng, hashString, shuffleWithRng } from './random.js';
import { PANEL_HEIGHT, PANEL_WIDTH } from './scenes.js';

export function quadrantOf(x, y) {
  const ns = y < PANEL_HEIGHT / 2 ? 'N' : 'S';
  const ew = x < PANEL_WIDTH / 2 ? 'W' : 'E';
  return `${ns}${ew}`;
}

export function quadrantLabel(q) {
  switch (q) {
    case 'NW':
      return 'North-West Sector';
    case 'NE':
      return 'North-East Sector';
    case 'SW':
      return 'South-West Sector';
    case 'SE':
      return 'South-East Sector';
    default:
      return 'Observatory Sector';
  }
}

export function buildTwinRound(scene, seed = 1) {
  const rng = createRng((seed >>> 0) ^ hashString(scene.id));
  const shuffled = shuffleWithRng(scene.differences, rng);
  const chosen = shuffled.slice(0, scene.diffCount);
  const chosenSet = new Set(chosen.map((d) => d.id));

  const leftValues = {};
  const rightValues = {};
  const activeDiffs = [];

  for (const def of scene.differences) {
    const [v0, v1] = def.variants;
    if (chosenSet.has(def.id)) {
      const flip = rng() < 0.5;
      leftValues[def.id] = flip ? v0 : v1;
      rightValues[def.id] = flip ? v1 : v0;
      activeDiffs.push({
        ...def,
        quadrant: quadrantOf(def.x, def.y),
        leftVal: leftValues[def.id],
        rightVal: rightValues[def.id],
      });
    } else {
      const shared = rng() < 0.5 ? v0 : v1;
      leftValues[def.id] = shared;
      rightValues[def.id] = shared;
    }
  }

  return {
    sceneId: scene.id,
    seed,
    leftValues,
    rightValues,
    diffs: activeDiffs,
  };
}
