/**
 * Procedural Canvas 2D diorama illustrators for the five weather-station scenes.
 * Every scene reads its mutable difference states from `values` so twin panels
 * share identical geometry except at the seeded mutation points.
 */

import { PANEL_HEIGHT, PANEL_WIDTH } from './scenes.js';

const INK = '#1a2330';

function fillSky(ctx, top, bottom) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_HEIGHT);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCloud(ctx, x, y, scale, fill = 'rgba(255, 250, 240, 0.85)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.arc(20, -6, 26, 0, Math.PI * 2);
  ctx.arc(46, 0, 20, 0, Math.PI * 2);
  ctx.arc(22, 8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDial(ctx, x, y, radius, angleDeg, rimColor = '#d4a64a', faceColor = '#f7f1df') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = rimColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = faceColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let i = -4; i <= 4; i++) {
    const a = (-90 + i * 28) * (Math.PI / 180);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (radius - 10), Math.sin(a) * (radius - 10));
    ctx.lineTo(Math.cos(a) * (radius - 6), Math.sin(a) * (radius - 6));
    ctx.strokeStyle = i < 0 ? '#326789' : i > 1 ? '#b84a39' : INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  const rad = ((angleDeg - 90) * Math.PI) / 180;
  ctx.strokeStyle = '#a83226';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-Math.cos(rad) * 4, -Math.sin(rad) * 4);
  ctx.lineTo(Math.cos(rad) * (radius - 9), Math.sin(rad) * (radius - 9));
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRoofScene(ctx, scene, v) {
  fillSky(ctx, scene.skyTop, scene.skyBottom);

  // Soft sun & distant ridge silhouettes
  ctx.fillStyle = 'rgba(255, 232, 178, 0.35)';
  ctx.beginPath();
  ctx.arc(480, 120, 56, 0, Math.PI * 2);
  ctx.fill();
  drawCloud(ctx, 165, 86, 0.9, 'rgba(255, 246, 232, 0.72)');
  drawCloud(ctx, 330, 68, 0.65, 'rgba(255, 246, 232, 0.55)');

  ctx.fillStyle = '#53687e';
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.quadraticCurveTo(150, 275, 310, 325);
  ctx.quadraticCurveTo(460, 260, 600, 318);
  ctx.lineTo(600, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();

  // Slate rooftop body & pitched gable
  ctx.fillStyle = '#3c4d63';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(30, 355);
  ctx.lineTo(300, 235);
  ctx.lineTo(570, 355);
  ctx.lineTo(570, 540);
  ctx.lineTo(30, 540);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Slate tile courses
  ctx.strokeStyle = 'rgba(24, 34, 46, 0.38)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 5; row++) {
    const y = 285 + row * 22;
    const spread = 85 + row * 48;
    ctx.beginPath();
    ctx.moveTo(300 - spread, y);
    ctx.lineTo(300 + spread, y);
    ctx.stroke();
  }

  // Timber deck platform foreground
  ctx.fillStyle = '#8b5e3c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  roundRect(ctx, 48, 385, 504, 128, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a4744f';
  ctx.fillRect(52, 388, 496, 28);
  ctx.strokeStyle = '#5e3c23';
  ctx.lineWidth = 1.5;
  for (let x = 90; x < 530; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 388);
    ctx.lineTo(x, 510);
    ctx.stroke();
  }

  // Brick chimney on left
  ctx.fillStyle = '#9c4c3b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillRect(72, 206, 68, 152);
  ctx.strokeRect(72, 206, 68, 152);
  ctx.fillStyle = '#c8b89f';
  roundRect(ctx, 66, 200, 80, 12, 3);
  ctx.fill();
  ctx.stroke();

  // Diff: roof_chimney_pots (2 or 3 terracotta pots at x=106, y=185)
  const potCount = v.roof_chimney_pots;
  const potXs = potCount === 2 ? [88, 124] : [80, 106, 132];
  for (const px of potXs) {
    ctx.fillStyle = '#c96f45';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(px - 8, 174, 16, 26);
    ctx.strokeRect(px - 8, 174, 16, 26);
    ctx.fillStyle = '#dfa078';
    ctx.fillRect(px - 10, 170, 20, 6);
    ctx.strokeRect(px - 10, 170, 20, 6);
  }

  // Anemometer & weathervane mast on right
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(455, 385);
  ctx.lineTo(455, 120);
  ctx.stroke();

  // Mast base collar
  ctx.fillStyle = '#d4a64a';
  ctx.lineWidth = 2;
  roundRect(ctx, 441, 368, 28, 20, 3);
  ctx.fill();
  ctx.stroke();

  // Diff: roof_anemometer_cups (2 or 3 cups at 455, 215)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(426, 218);
  ctx.lineTo(484, 218);
  ctx.stroke();
  const drawCup = (cx, cy, color = '#d4a64a') => {
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  drawCup(424, 218);
  drawCup(486, 218);
  if (v.roof_anemometer_cups === 3) {
    ctx.beginPath();
    ctx.moveTo(455, 218);
    ctx.lineTo(455, 190);
    ctx.stroke();
    drawCup(455, 188, '#e8c468');
  }

  // Diff: roof_vane_dir ('west' or 'east' at 455, 108)
  ctx.save();
  ctx.translate(455, 108);
  if (v.roof_vane_dir === 'west') ctx.scale(-1, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(28, 0);
  ctx.stroke();
  // Arrow tip
  ctx.fillStyle = '#d98c3f';
  ctx.beginPath();
  ctx.moveTo(32, 0);
  ctx.lineTo(18, -7);
  ctx.lineTo(18, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sparrow tail silhouette
  ctx.fillStyle = '#c87236';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-8, -18, 4, -10);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-28, 7);
  ctx.lineTo(-26, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Diff: roof_bunting_pattern ('stripes' or 'dots' along rope from chimney 138,162 to mast 455,152)
  ctx.strokeStyle = '#efe5cf';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(138, 162);
  ctx.quadraticCurveTo(295, 194, 455, 152);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const t = (i + 1) / 7;
    const bx = 138 + (455 - 138) * t;
    const by = (1 - t) * (1 - t) * 162 + 2 * (1 - t) * t * 194 + t * t * 152;
    ctx.fillStyle = i % 2 === 0 ? '#c94c38' : '#326f96';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by);
    ctx.lineTo(bx + 12, by);
    ctx.lineTo(bx, by + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (v.roof_bunting_pattern === 'stripes') {
      ctx.strokeStyle = '#f8f0dc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 9);
      ctx.lineTo(bx + 6, by + 9);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f8f0dc';
      ctx.beginPath();
      ctx.arc(bx, by + 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Diff: roof_skylight_shape ('arched-teal' or 'hex-amber' at 300, 305)
  ctx.save();
  ctx.translate(300, 305);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  if (v.roof_skylight_shape === 'arched-teal') {
    ctx.fillStyle = '#d9cfb8';
    ctx.beginPath();
    ctx.arc(0, -4, 34, Math.PI, 0);
    ctx.lineTo(34, 32);
    ctx.lineTo(-34, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4f9ea8';
    ctx.beginPath();
    ctx.arc(0, -4, 24, Math.PI, 0);
    ctx.lineTo(24, 24);
    ctx.lineTo(-24, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(0, 24);
    ctx.moveTo(-24, 2);
    ctx.lineTo(24, 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#c89b54';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const px = Math.cos(a) * 35;
      const py = Math.sin(a) * 35;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0ba5a';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const px = Math.cos(a) * 24;
      const py = Math.sin(a) * 24;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Diff: roof_pigeon_present (true/false at 386, 245)
  if (v.roof_pigeon_present) {
    ctx.save();
    ctx.translate(386, 245);
    ctx.fillStyle = '#7f98b0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 6, 14, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-10, -5, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e09a43';
    ctx.beginPath();
    ctx.moveTo(-17, -6);
    ctx.lineTo(-23, -3);
    ctx.lineTo(-16, -1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-12, -6, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Diff: roof_gauge_level (18 or 76 at 145, 375)
  ctx.save();
  ctx.translate(145, 375);
  // Tripod stand
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 48);
  ctx.lineTo(-4, 16);
  ctx.moveTo(14, 48);
  ctx.lineTo(4, 16);
  ctx.stroke();
  // Glass cylinder
  ctx.fillStyle = '#e9f2f7';
  ctx.lineWidth = 2;
  roundRect(ctx, -14, -44, 28, 66, 4);
  ctx.fill();
  ctx.stroke();
  // Water level
  const waterH = v.roof_gauge_level > 50 ? 48 : 15;
  ctx.fillStyle = '#3b8ec4';
  ctx.fillRect(-12, 20 - waterH, 24, waterH);
  // Brass rim & scale lines
  ctx.fillStyle = '#d4a64a';
  roundRect(ctx, -17, -50, 34, 8, 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (let ty = -32; ty <= 12; ty += 11) {
    ctx.beginPath();
    ctx.moveTo(-12, ty);
    ctx.lineTo(-3, ty);
    ctx.stroke();
  }
  ctx.restore();

  // Diff: roof_crate_shift ('left' at 204 vs 'right' at 240, y=442)
  const crateX = v.roof_crate_shift === 'left' ? 204 : 240;
  ctx.save();
  ctx.translate(crateX, 442);
  ctx.fillStyle = '#b9834b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  roundRect(ctx, -26, -24, 52, 48, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#734b25';
  ctx.beginPath();
  ctx.moveTo(-26, -8);
  ctx.lineTo(26, -8);
  ctx.moveTo(-26, 8);
  ctx.lineTo(26, 8);
  ctx.moveTo(-22, -20);
  ctx.lineTo(22, 20);
  ctx.stroke();
  ctx.restore();

  // Potted cloud-fern on right deck (constant prop)
  ctx.fillStyle = '#b96444';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(465, 428);
  ctx.lineTo(505, 428);
  ctx.lineTo(498, 468);
  ctx.lineTo(472, 468);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4c8256';
  for (let a = -0.7; a <= 0.7; a += 0.35) {
    ctx.beginPath();
    ctx.ellipse(485 + a * 26, 412 + Math.abs(a) * 8, 9, 20, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawKiteLoftScene(ctx, scene, v) {
  // Warm attic timber walls
  ctx.fillStyle = '#d9c6a3';
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);

  // Wooden wainscoting & plank floor
  ctx.fillStyle = '#8b5e38';
  ctx.fillRect(0, 390, PANEL_WIDTH, 150);
  ctx.strokeStyle = '#5c3c22';
  ctx.lineWidth = 1.6;
  for (let y = 415; y < 540; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PANEL_WIDTH, y);
    ctx.stroke();
  }

  // Exposed diagonal rafters
  ctx.fillStyle = '#6f4828';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.lineTo(300, 16);
  ctx.lineTo(600, 120);
  ctx.lineTo(600, 82);
  ctx.lineTo(300, -18);
  ctx.lineTo(0, 82);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal collar beam
  ctx.fillRect(45, 76, 510, 18);
  ctx.strokeRect(45, 76, 510, 18);

  // Dormer window overlooking sky
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, 232, 98, 178, 138, 8);
  ctx.clip();
  fillSky(ctx, scene.skyTop, scene.skyBottom);
  // Diff: loft_cloud_shift ('left' vs 'right' at 332, 138)
  const cx = v.loft_cloud_shift === 'left' ? 294 : 344;
  drawCloud(ctx, cx, 146, 0.72, '#ffffff');
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  roundRect(ctx, 232, 98, 178, 138, 8);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(321, 98);
  ctx.lineTo(321, 236);
  ctx.moveTo(232, 168);
  ctx.lineTo(410, 168);
  ctx.stroke();

  // Diff: loft_diamond_kite_pattern ('chevron' or 'checker' at 150, 145)
  ctx.save();
  ctx.translate(150, 145);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(38, 0);
  ctx.lineTo(0, 56);
  ctx.lineTo(-38, 0);
  ctx.closePath();
  ctx.fillStyle = v.loft_diamond_kite_pattern === 'chevron' ? '#c94c38' : '#2f5878';
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (v.loft_diamond_kite_pattern === 'chevron') {
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.moveTo(-40, -10);
    ctx.lineTo(0, -28);
    ctx.lineTo(40, -10);
    ctx.lineTo(40, 8);
    ctx.lineTo(0, -10);
    ctx.lineTo(-40, 8);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#eab44c';
    ctx.fillRect(-38, -48, 38, 48);
    ctx.fillRect(0, 0, 38, 56);
  }
  ctx.restore();
  ctx.stroke();
  // Cross spars
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, 56);
  ctx.moveTo(-38, 0);
  ctx.lineTo(38, 0);
  ctx.stroke();
  ctx.restore();

  // Diff: loft_kite_tail_mirror ('left' or 'right' at 150, 242)
  ctx.save();
  ctx.translate(150, 201);
  if (v.loft_kite_tail_mirror === 'right') ctx.scale(-1, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-24, 18, -32, 46, -12, 66);
  ctx.stroke();
  for (const [bx, by] of [[-16, 24], [-22, 46]]) {
    ctx.fillStyle = '#eab44c';
    ctx.beginPath();
    ctx.moveTo(bx - 7, by - 5);
    ctx.lineTo(bx + 7, by + 5);
    ctx.lineTo(bx + 7, by - 5);
    ctx.lineTo(bx - 7, by + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Diff: loft_box_kite_color ('coral-oct' or 'cerulean-box' at 418, 112)
  ctx.save();
  ctx.translate(418, 112);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(0, -20);
  ctx.stroke();
  if (v.loft_box_kite_color === 'coral-oct') {
    ctx.fillStyle = '#d9644a';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(26, -10);
    ctx.lineTo(26, 16);
    ctx.lineTo(0, 28);
    ctx.lineTo(-26, 16);
    ctx.lineTo(-26, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5ebd6';
    ctx.fillRect(-16, -8, 32, 16);
    ctx.strokeRect(-16, -8, 32, 16);
  } else {
    ctx.fillStyle = '#3a7da8';
    ctx.fillRect(-24, -22, 48, 44);
    ctx.strokeRect(-24, -22, 48, 44);
    ctx.fillStyle = '#f2cc66';
    ctx.fillRect(-24, -6, 48, 12);
    ctx.strokeRect(-24, -6, 48, 12);
  }
  ctx.restore();

  // Diff: loft_lantern_shape ('round-amber' or 'tall-emerald' at 492, 156)
  ctx.save();
  ctx.translate(492, 156);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(0, -24);
  ctx.stroke();
  if (v.loft_lantern_shape === 'round-amber') {
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#a86924';
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(20, -6);
    ctx.moveTo(-20, 6);
    ctx.lineTo(20, 6);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#43967a';
    roundRect(ctx, -15, -24, 30, 48, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d4a64a';
    ctx.fillRect(-19, -27, 38, 7);
    ctx.strokeRect(-19, -27, 38, 7);
    ctx.fillRect(-19, 20, 38, 7);
    ctx.strokeRect(-19, 20, 38, 7);
  }
  ctx.restore();

  // Pinned wing blueprint chart on left wall
  ctx.fillStyle = '#294c6b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(58, 266, 76, 86);
  ctx.strokeRect(58, 266, 76, 86);
  ctx.strokeStyle = 'rgba(220, 238, 250, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(64, 272, 64, 74);

  // Diff: loft_chart_glyph ('sunburst' or 'compass' at 96, 304)
  ctx.save();
  ctx.translate(96, 304);
  ctx.strokeStyle = '#f0e7cf';
  ctx.fillStyle = '#f0e7cf';
  ctx.lineWidth = 1.8;
  if (v.loft_chart_glyph === 'sunburst') {
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a) * 21, Math.sin(a) * 21);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(6, -6);
    ctx.lineTo(22, 0);
    ctx.lineTo(6, 6);
    ctx.lineTo(0, 22);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-22, 0);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  // Workbench
  ctx.fillStyle = '#a87444';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  roundRect(ctx, 118, 362, 386, 26, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7c512c';
  ctx.fillRect(142, 388, 20, 102);
  ctx.strokeRect(142, 388, 20, 102);
  ctx.fillRect(458, 388, 20, 102);
  ctx.strokeRect(458, 388, 20, 102);

  // Barograph housing on bench
  ctx.fillStyle = '#6f4828';
  roundRect(ctx, 232, 286, 76, 76, 6);
  ctx.fill();
  ctx.stroke();
  // Diff: loft_barograph_needle (-48 or 52 at 270, 318)
  drawDial(ctx, 270, 318, 25, v.loft_barograph_needle);

  // Diff: loft_spools_count (2 or 4 at 438, 355)
  const spoolPositions =
    v.loft_spools_count === 2
      ? [[422, 348], [456, 348]]
      : [[414, 348], [446, 348], [478, 348], [430, 322]];
  for (const [sx, sy] of spoolPositions) {
    ctx.fillStyle = '#e5d4ae';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.fillRect(sx - 10, sy - 10, 20, 22);
    ctx.strokeRect(sx - 10, sy - 10, 20, 22);
    ctx.fillStyle = '#7b4d2b';
    ctx.fillRect(sx - 13, sy - 13, 26, 4);
    ctx.strokeRect(sx - 13, sy - 13, 26, 4);
    ctx.fillRect(sx - 13, sy + 11, 26, 4);
    ctx.strokeRect(sx - 13, sy + 11, 26, 4);
  }

  // Diff: loft_scissors_present (true/false at 185, 386)
  if (v.loft_scissors_present) {
    ctx.save();
    ctx.translate(185, 380);
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#d4a64a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-14, 4, 6, 0, Math.PI * 2);
    ctx.arc(-14, -8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#cfd8df';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-8, 2);
    ctx.lineTo(22, -6);
    ctx.moveTo(-8, -6);
    ctx.lineTo(22, 2);
    ctx.stroke();
    ctx.restore();
  }

  // Diff: loft_stool_shift ('left' vs 'right' at 300, 454)
  const stoolX = v.loft_stool_shift === 'left' ? 280 : 322;
  ctx.save();
  ctx.translate(stoolX, 454);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -18);
  ctx.lineTo(-22, 34);
  ctx.moveTo(14, -18);
  ctx.lineTo(22, 34);
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 34);
  ctx.stroke();
  ctx.fillStyle = '#b9834b';
  ctx.lineWidth = 2;
  roundRect(ctx, -26, -24, 52, 11, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTideClockScene(ctx, scene, v) {
  // Coastal granite wall & timber floor
  ctx.fillStyle = '#cad2d9';
  ctx.fillRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  ctx.strokeStyle = 'rgba(65, 80, 95, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 40; y < 400; y += 45) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PANEL_WIDTH, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#4e5b68';
  ctx.fillRect(0, 412, PANEL_WIDTH, 128);

  // Arched harbor window on right
  ctx.save();
  ctx.beginPath();
  ctx.arc(465, 138, 56, Math.PI, 0);
  ctx.lineTo(521, 224);
  ctx.lineTo(409, 224);
  ctx.closePath();
  ctx.clip();
  fillSky(ctx, scene.skyTop, scene.skyBottom);
  ctx.fillStyle = '#2b5d7a';
  ctx.fillRect(405, 160, 120, 68);
  // Diff: tide_sailboat_shift ('left' vs 'right' at 465, 126)
  const bx = v.tide_sailboat_shift === 'left' ? 444 : 484;
  ctx.fillStyle = '#f2ead8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx, 112);
  ctx.lineTo(bx + 14, 146);
  ctx.lineTo(bx - 12, 146);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9c4c3b';
  ctx.beginPath();
  ctx.moveTo(bx - 16, 148);
  ctx.lineTo(bx + 16, 148);
  ctx.lineTo(bx + 10, 156);
  ctx.lineTo(bx - 10, 156);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Arched window frame & Diff: tide_window_panes (1 or 2 bars at 465, 174)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(465, 138, 56, Math.PI, 0);
  ctx.lineTo(521, 224);
  ctx.lineTo(409, 224);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(465, 82);
  ctx.lineTo(465, 224);
  ctx.moveTo(409, 168);
  ctx.lineTo(521, 168);
  if (v.tide_window_panes === 2) {
    ctx.moveTo(409, 196);
    ctx.lineTo(521, 196);
  }
  ctx.stroke();

  // Monumental oak & brass Tide-Clock at center (300, 150)
  ctx.fillStyle = 'rgba(20, 30, 42, 0.22)';
  roundRect(ctx, 238, 78, 136, 196, 18);
  ctx.fill();
  ctx.fillStyle = '#6c492d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  roundRect(ctx, 232, 72, 136, 196, 18);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#9a6b42';
  ctx.lineWidth = 1.6;
  roundRect(ctx, 239, 79, 122, 182, 14);
  ctx.stroke();
  // Corner brass rivets
  ctx.fillStyle = '#d4a64a';
  for (const [rx, ry] of [[247, 88], [353, 88], [247, 252], [353, 252]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diff: tide_clock_hand (15 or 225 at 300, 150)
  drawDial(ctx, 300, 150, 50, v.tide_clock_hand, '#d4a64a', '#faf3e0');

  // Diff: tide_moon_phase ('crescent' or 'full' at 300, 216)
  ctx.save();
  ctx.translate(300, 224);
  ctx.fillStyle = '#182b44';
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5da78';
  if (v.tide_moon_phase === 'crescent') {
    ctx.beginPath();
    ctx.arc(-2, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182b44';
    ctx.beginPath();
    ctx.arc(5, -2, 11, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b54e';
    ctx.beginPath();
    ctx.arc(-4, -3, 3.2, 0, Math.PI * 2);
    ctx.arc(5, 4, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Wall mercury gauge at (204, 168) — Diff: tide_thermometer_level (22 or 82)
  ctx.save();
  ctx.translate(204, 168);
  ctx.fillStyle = '#8b5e38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  roundRect(ctx, -14, -52, 28, 104, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4efe2';
  ctx.fillRect(-6, -42, 12, 74);
  ctx.strokeRect(-6, -42, 12, 74);
  const mercH = v.tide_thermometer_level > 50 ? 60 : 18;
  ctx.fillStyle = '#c43b31';
  ctx.fillRect(-3, 32 - mercH, 6, mercH);
  ctx.beginPath();
  ctx.arc(0, 36, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Upper left oak shelf + Diff: tide_flasks_count (3 or 5 at 122, 234)
  ctx.fillStyle = '#784f2f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(58, 250, 136, 12);
  ctx.strokeRect(58, 250, 136, 12);
  const count = v.tide_flasks_count;
  const xs = count === 3 ? [84, 124, 164] : [72, 98, 124, 150, 176];
  xs.forEach((fx, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#7ec3d4' : '#a8d5ba';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(fx - 8, 224, 16, 26, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c88c58';
    ctx.fillRect(fx - 4, 218, 8, 6);
    ctx.strokeRect(fx - 4, 218, 8, 6);
  });

  // Hanging buoy at (492, 216) — Diff: tide_buoy_shape ('cone-crimson' or 'sphere-ochre')
  ctx.save();
  ctx.translate(492, 216);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(0, -22);
  ctx.stroke();
  if (v.tide_buoy_shape === 'cone-crimson') {
    ctx.fillStyle = '#c94c38';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(22, 18);
    ctx.lineTo(-22, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(-12, 0, 24, 7);
  } else {
    ctx.fillStyle = '#e0a23b';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#254d6e';
    ctx.fillRect(-20, -4, 40, 8);
  }
  ctx.restore();

  // Tide chalkboard on left wall at (124, 346) — Diff: tide_chalk_glyph ('wave' or 'anchor')
  ctx.fillStyle = '#263a35';
  ctx.strokeStyle = '#784f2f';
  ctx.lineWidth = 4;
  ctx.fillRect(66, 304, 116, 84);
  ctx.strokeRect(66, 304, 116, 84);
  ctx.strokeStyle = '#e6eee4';
  ctx.lineWidth = 2.2;
  if (v.tide_chalk_glyph === 'wave') {
    ctx.beginPath();
    ctx.moveTo(82, 348);
    ctx.bezierCurveTo(104, 316, 126, 380, 166, 342);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(82, 366);
    ctx.lineTo(166, 366);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(124, 322);
    ctx.lineTo(124, 368);
    ctx.moveTo(108, 334);
    ctx.lineTo(140, 334);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(124, 352, 18, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Worktable foreground
  ctx.fillStyle = '#8b5e38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  roundRect(ctx, 198, 416, 220, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#654024';
  ctx.fillRect(216, 438, 16, 68);
  ctx.strokeRect(216, 438, 16, 68);
  ctx.fillRect(384, 438, 16, 68);
  ctx.strokeRect(384, 438, 16, 68);

  // Diff: tide_crab_mirror ('left' or 'right' at 242, 404)
  ctx.save();
  ctx.translate(242, 402);
  if (v.tide_crab_mirror === 'right') ctx.scale(-1, 1);
  ctx.fillStyle = '#cc5d3b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 4, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Big asymmetric claw on left
  ctx.beginPath();
  ctx.arc(-20, -4, 7, 0.3, Math.PI * 1.7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Diff: tide_mug_mirror ('left' or 'right' at 356, 394)
  ctx.save();
  ctx.translate(356, 398);
  if (v.tide_mug_mirror === 'right') ctx.scale(-1, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-12, 0, 7, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#f2ead8';
  ctx.lineWidth = 2;
  roundRect(ctx, -10, -14, 22, 28, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#326f96';
  ctx.fillRect(-10, -4, 22, 6);
  ctx.restore();

  // Diff: tide_compass_present (true/false at 146, 446)
  if (v.tide_compass_present) {
    ctx.save();
    ctx.translate(146, 448);
    ctx.fillStyle = '#6f4828';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundRect(ctx, -22, -14, 44, 28, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d4a64a';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Diff: tide_rope_present (true/false at 474, 444)
  if (v.tide_rope_present) {
    ctx.save();
    ctx.translate(474, 446);
    ctx.fillStyle = '#c8aa74';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (let r = 24; r >= 8; r -= 7) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawFrostYardScene(ctx, scene, v) {
  fillSky(ctx, scene.skyTop, scene.skyBottom);

  // Diff: frost_moon_shift ('left' vs 'right' at 345, 86)
  const mx = v.frost_moon_shift === 'left' ? 320 : 370;
  ctx.fillStyle = '#f9ebb2';
  ctx.beginPath();
  ctx.arc(mx, 84, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = scene.skyTop;
  ctx.beginPath();
  ctx.arc(mx + 8, 80, 15, 0, Math.PI * 2);
  ctx.fill();

  // Distant snowy ridge & snow ground
  ctx.fillStyle = '#9bb5cf';
  ctx.beginPath();
  ctx.moveTo(0, 310);
  ctx.lineTo(140, 235);
  ctx.lineTo(290, 295);
  ctx.lineTo(445, 222);
  ctx.lineTo(600, 288);
  ctx.lineTo(600, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#eef5fb';
  ctx.beginPath();
  ctx.moveTo(0, 372);
  ctx.quadraticCurveTo(290, 344, 600, 368);
  ctx.lineTo(600, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();

  // Diff: frost_pine_count (2 or 3 at 96, 232)
  const pineXs = v.frost_pine_count === 2 ? [74, 118] : [62, 96, 130];
  for (const px of pineXs) {
    ctx.fillStyle = '#2d5c4e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px, 188);
    ctx.lineTo(px + 20, 258);
    ctx.lineTo(px - 20, 258);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0f7fc';
    ctx.beginPath();
    ctx.moveTo(px, 188);
    ctx.lineTo(px + 10, 215);
    ctx.lineTo(px - 10, 215);
    ctx.closePath();
    ctx.fill();
  }

  // Stevenson screen shelter on stilts (centered at x=215)
  ctx.fillStyle = '#6f4e33';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillRect(166, 276, 14, 102);
  ctx.strokeRect(166, 276, 14, 102);
  ctx.fillRect(250, 276, 14, 102);
  ctx.strokeRect(250, 276, 14, 102);

  // Shelter box
  ctx.fillStyle = '#f3eee2';
  ctx.fillRect(156, 148, 118, 130);
  ctx.strokeRect(156, 148, 118, 130);

  // Diff: frost_door_pattern ('slats' or 'brace' at 215, 215)
  ctx.strokeStyle = '#6f8296';
  ctx.lineWidth = 2;
  ctx.strokeRect(172, 166, 86, 98);
  if (v.frost_door_pattern === 'slats') {
    for (let sy = 178; sy <= 254; sy += 12) {
      ctx.beginPath();
      ctx.moveTo(178, sy);
      ctx.lineTo(252, sy);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(172, 166);
    ctx.lineTo(258, 264);
    ctx.moveTo(258, 166);
    ctx.lineTo(172, 264);
    ctx.stroke();
  }

  // Pitched shelter roof
  ctx.fillStyle = '#3f5870';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(136, 148);
  ctx.lineTo(215, 96);
  ctx.lineTo(294, 148);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Snow cap on roof
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(136, 144);
  ctx.lineTo(215, 92);
  ctx.lineTo(294, 144);
  ctx.lineTo(278, 148);
  ctx.lineTo(215, 108);
  ctx.lineTo(152, 148);
  ctx.closePath();
  ctx.fill();

  // Diff: frost_bird_present (true/false at 215, 84)
  if (v.frost_bird_present) {
    ctx.save();
    ctx.translate(215, 84);
    ctx.fillStyle = '#c94c38';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 4, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8, -4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eab44c';
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(20, -2);
    ctx.lineTo(14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Diff: frost_icicles_count (4 or 7 at 215, 142)
  const icicleN = v.frost_icicles_count;
  const step = 128 / (icicleN + 1);
  ctx.fillStyle = '#b9e3f7';
  ctx.strokeStyle = '#5c8aa8';
  ctx.lineWidth = 1.4;
  for (let i = 1; i <= icicleN; i++) {
    const ix = 151 + i * step;
    const len = 14 + (i % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(ix - 4, 148);
    ctx.lineTo(ix + 4, 148);
    ctx.lineTo(ix, 148 + len);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // External Hygrometer dial on post at (342, 242)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(342, 370);
  ctx.lineTo(342, 242);
  ctx.stroke();
  // Diff: frost_dial_needle (-52 or 48 at 342, 242)
  drawDial(ctx, 342, 242, 26, v.frost_dial_needle);

  // Calibrated Snow Stake at (416, 324) — Diff: frost_snow_stake (38 or 82)
  ctx.fillStyle = '#faf8f2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(408, 224, 16, 168);
  ctx.strokeRect(408, 224, 16, 168);
  for (let sy = 236; sy < 380; sy += 24) {
    ctx.fillStyle = '#c94c38';
    ctx.fillRect(408, sy, 16, 12);
  }
  const snowBankY = v.frost_snow_stake > 60 ? 314 : 362;
  ctx.fillStyle = '#dff0fa';
  ctx.strokeStyle = '#7ba6c4';
  ctx.beginPath();
  ctx.moveTo(384, 392);
  ctx.quadraticCurveTo(416, snowBankY - 12, 448, 392);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Windsock & Post Lantern mast on right
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(496, 405);
  ctx.lineTo(496, 98);
  ctx.stroke();

  // Diff: frost_windsock_mirror ('left' or 'right' at 468, 104)
  ctx.save();
  ctx.translate(496, 104);
  if (v.frost_windsock_mirror === 'right') ctx.scale(-1, 1);
  ctx.fillStyle = '#e85d3f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(-46, -4);
  ctx.lineTo(-46, 8);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-30, -6, 11, 15);
  ctx.restore();

  // Diff: frost_lantern_shape ('diamond-amber' or 'cylinder-cyan' at 496, 208)
  ctx.save();
  ctx.translate(496, 208);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  if (v.frost_lantern_shape === 'diamond-amber') {
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(20, 0);
    ctx.lineTo(0, 24);
    ctx.lineTo(-20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#5cd4e6';
    roundRect(ctx, -14, -22, 28, 44, 5);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Diff: frost_scarf_pattern ('striped' or 'dotted' at 506, 382)
  ctx.save();
  ctx.translate(496, 362);
  ctx.fillStyle = '#c94c38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(34, 18);
  ctx.lineTo(22, 34);
  ctx.lineTo(-4, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (v.frost_scarf_pattern === 'striped') {
    ctx.strokeStyle = '#f8f0dc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.lineTo(20, 22);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f8f0dc';
    ctx.beginPath();
    ctx.arc(14, 16, 3.2, 0, Math.PI * 2);
    ctx.arc(23, 21, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Diff: frost_sled_mirror ('left' or 'right' at 142, 442)
  ctx.save();
  ctx.translate(142, 442);
  if (v.frost_sled_mirror === 'right') ctx.scale(-1, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, 16);
  ctx.lineTo(28, 16);
  ctx.quadraticCurveTo(-48, 14, -44, -6);
  ctx.stroke();
  ctx.fillStyle = '#a46434';
  ctx.lineWidth = 2;
  roundRect(ctx, -30, -2, 62, 12, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Diff: frost_bucket_shift ('left' vs 'right' at 235, 432)
  const pailX = v.frost_bucket_shift === 'left' ? 218 : 252;
  ctx.save();
  ctx.translate(pailX, 434);
  ctx.fillStyle = '#8fa4b8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(14, -14);
  ctx.lineTo(11, 16);
  ctx.lineTo(-11, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -14, 13, Math.PI, 0);
  ctx.stroke();
  ctx.restore();

  // Crate & Diff: frost_thermos_shape ('domed-red' or 'flat-forest' at 306, 426)
  ctx.fillStyle = '#8b5e38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(284, 442, 46, 30);
  ctx.strokeRect(284, 442, 46, 30);
  ctx.save();
  ctx.translate(306, 426);
  if (v.frost_thermos_shape === 'domed-red') {
    ctx.fillStyle = '#c94c38';
    roundRect(ctx, -10, -16, 20, 32, 8);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#387659';
    ctx.fillRect(-11, -14, 22, 30);
    ctx.strokeRect(-11, -14, 22, 30);
    ctx.fillStyle = '#d4a64a';
    ctx.fillRect(-8, -20, 16, 6);
    ctx.strokeRect(-8, -20, 16, 6);
  }
  ctx.restore();

  // Diff: frost_footprints_present (true/false at 382, 468)
  if (v.frost_footprints_present) {
    ctx.fillStyle = '#9bb8d4';
    for (const [fx, fy] of [[364, 462], [386, 474], [408, 464]]) {
      ctx.beginPath();
      ctx.ellipse(fx, fy, 8, 4.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGaleBeaconScene(ctx, scene, v) {
  fillSky(ctx, scene.skyTop, scene.skyBottom);

  // Storm sea waves in lower band
  ctx.fillStyle = '#1f445e';
  ctx.fillRect(0, 388, PANEL_WIDTH, 152);
  ctx.strokeStyle = '#6da4c4';
  ctx.lineWidth = 2;
  for (let wx = 18; wx < 185; wx += 48) {
    ctx.beginPath();
    ctx.arc(wx, 405, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }

  // Diff: gale_lightning_present (true/false at 498, 112)
  if (v.gale_lightning_present) {
    ctx.strokeStyle = '#ffe985';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(506, 66);
    ctx.lineTo(488, 108);
    ctx.lineTo(504, 112);
    ctx.lineTo(486, 154);
    ctx.stroke();
  }

  // Diff: gale_seagull_present (true/false at 112, 88)
  if (v.gale_seagull_present) {
    ctx.strokeStyle = '#edf4fa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(92, 92);
    ctx.quadraticCurveTo(104, 76, 112, 88);
    ctx.quadraticCurveTo(122, 76, 134, 92);
    ctx.stroke();
  }

  // Rocky cliff base on right & under tower
  ctx.fillStyle = '#474f5c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(145, 540);
  ctx.lineTo(175, 488);
  ctx.lineTo(435, 488);
  ctx.lineTo(558, 438);
  ctx.lineTo(600, 446);
  ctx.lineTo(600, 540);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lighthouse tower cutaway shell
  ctx.fillStyle = '#d9d1c3';
  ctx.fillRect(192, 194, 212, 296);
  ctx.strokeRect(192, 194, 212, 296);

  // Watch room & vault interior
  ctx.fillStyle = '#313d4d';
  ctx.fillRect(202, 206, 192, 162);
  ctx.strokeRect(202, 206, 192, 162);

  ctx.fillStyle = '#53473e';
  ctx.fillRect(202, 378, 192, 104);
  ctx.strokeRect(202, 378, 192, 104);

  // Lantern gallery & Fresnel dome
  ctx.fillStyle = '#2b3644';
  ctx.fillRect(228, 102, 140, 82);
  ctx.strokeRect(228, 102, 140, 82);
  ctx.fillStyle = '#b94435';
  ctx.beginPath();
  ctx.moveTo(218, 102);
  ctx.lineTo(298, 56);
  ctx.lineTo(378, 102);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Gallery balcony rail
  ctx.fillStyle = '#1c242e';
  ctx.fillRect(208, 184, 180, 12);
  ctx.strokeRect(208, 184, 180, 12);

  // Diff: gale_fresnel_pattern ('bullseye' or 'prisms' at 298, 140)
  ctx.save();
  ctx.translate(298, 142);
  ctx.fillStyle = '#ffe27a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  roundRect(ctx, -34, -30, 68, 60, 6);
  ctx.fill();
  ctx.stroke();
  if (v.gale_fresnel_pattern === 'bullseye') {
    for (const r of [22, 13, 5]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    for (let px = -22; px <= 22; px += 11) {
      ctx.beginPath();
      ctx.moveTo(px, -30);
      ctx.lineTo(px, 30);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Diff: gale_semaphore_mirror ('up-left' or 'up-right' at 422, 120)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(422, 184);
  ctx.lineTo(422, 102);
  ctx.stroke();
  ctx.save();
  ctx.translate(422, 118);
  if (v.gale_semaphore_mirror === 'up-right') ctx.scale(-1, 1);
  ctx.fillStyle = '#d9543d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-34, -22);
  ctx.lineTo(-30, -30);
  ctx.lineTo(4, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Storm signal halyard mast on left gallery (x=144)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(144, 194);
  ctx.lineTo(144, 105);
  ctx.moveTo(144, 116);
  ctx.lineTo(192, 116);
  ctx.stroke();

  // Diff: gale_cone_shape ('cone-crimson' or 'drum-gold' at 144, 152)
  ctx.save();
  ctx.translate(144, 152);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  if (v.gale_cone_shape === 'cone-crimson') {
    ctx.fillStyle = '#c94c38';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 18);
    ctx.lineTo(-18, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#e6b245';
    ctx.fillRect(-16, -18, 32, 36);
    ctx.strokeRect(-16, -18, 32, 36);
  }
  ctx.restore();

  // Diff: gale_pennant_count (1 or 3 at 144, 234)
  const flagCount = v.gale_pennant_count;
  for (let f = 0; f < flagCount; f++) {
    const fy = 210 + f * 22;
    ctx.fillStyle = f % 2 === 0 ? '#326f96' : '#f2c14e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(144, fy);
    ctx.lineTo(174, fy + 8);
    ctx.lineTo(144, fy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Watch room instruments (y=248..262)
  // Diff: gale_barometer_needle (-55 or 50 at 224, 262)
  drawDial(ctx, 224, 262, 20, v.gale_barometer_needle);

  // Diff: gale_clock_gauge ('10:10' or '04:50' at 298, 248)
  ctx.save();
  ctx.translate(298, 248);
  ctx.fillStyle = '#d4a64a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8f2e2';
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (v.gale_clock_gauge === '10:10') {
    ctx.moveTo(0, 0);
    ctx.lineTo(-9, -7);
    ctx.moveTo(0, 0);
    ctx.lineTo(11, -7);
  } else {
    ctx.moveTo(0, 0);
    ctx.lineTo(6, 10);
    ctx.moveTo(0, 0);
    ctx.lineTo(-11, -7);
  }
  ctx.stroke();
  ctx.restore();

  // Diff: gale_portholes_count (2 or 3 dials at 368, 262)
  const dialXs = v.gale_portholes_count === 2 ? [354, 378] : [344, 366, 386];
  for (const dx of dialXs) {
    ctx.fillStyle = '#d4a64a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(dx, 262, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7ec8e3';
    ctx.beginPath();
    ctx.arc(dx, 262, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Watch desk at y=354
  ctx.fillStyle = '#8b5e38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(208, 352, 180, 14);
  ctx.strokeRect(208, 352, 180, 14);

  // Diff: gale_teacup_mirror ('left' or 'right' at 214, 346)
  ctx.save();
  ctx.translate(218, 342);
  if (v.gale_teacup_mirror === 'right') ctx.scale(-1, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-8, 0, 5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(-7, -8, 14, 17);
  ctx.strokeRect(-7, -8, 14, 17);
  ctx.restore();

  // Diff: gale_chart_pattern ('cyclone' or 'front' at 298, 332)
  ctx.fillStyle = '#f2e8cf';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(264, 312, 68, 38);
  ctx.strokeRect(264, 312, 68, 38);
  ctx.strokeStyle = '#326f96';
  ctx.lineWidth = 1.8;
  if (v.gale_chart_pattern === 'cyclone') {
    ctx.beginPath();
    ctx.arc(298, 331, 12, 0, Math.PI * 1.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(298, 331, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(272, 322);
    ctx.lineTo(324, 322);
    ctx.moveTo(272, 338);
    ctx.lineTo(324, 338);
    ctx.stroke();
  }

  // Diff: gale_lamp_shape ('ribbed-amber' or 'bell-emerald' at 378, 332)
  ctx.save();
  ctx.translate(376, 336);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  if (v.gale_lamp_shape === 'ribbed-amber') {
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3c9678';
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(13, 12);
    ctx.lineTo(-13, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Lower vault: crates & foghorn
  // Diff: gale_hawser_count (2 or 4 crates at 234, 452)
  const crateCoords =
    v.gale_hawser_count === 2
      ? [[214, 458], [248, 458]]
      : [[212, 462], [244, 462], [212, 434], [244, 434]];
  for (const [cx, cy] of crateCoords) {
    ctx.fillStyle = '#a47041';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.fillRect(cx - 12, cy - 12, 24, 24);
    ctx.strokeRect(cx - 12, cy - 12, 24, 24);
  }

  // Diff: gale_foghorn_mirror ('left' or 'right' at 368, 438)
  ctx.save();
  ctx.translate(362, 444);
  if (v.gale_foghorn_mirror === 'right') ctx.scale(-1, 1);
  ctx.fillStyle = '#d4a64a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(-18, -16);
  ctx.lineTo(-18, 16);
  ctx.lineTo(14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Diff: gale_buoy_shift ('left' vs 'right' at 102, 412)
  const buoyX = v.gale_buoy_shift === 'left' ? 84 : 118;
  ctx.save();
  ctx.translate(buoyX, 412);
  ctx.fillStyle = '#c94c38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(14, 10);
  ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Diff: gale_steps_shift ('high' vs 'low' at 492, 422)
  const postY = v.gale_steps_shift === 'high' ? 404 : 434;
  ctx.save();
  ctx.translate(492, postY);
  ctx.fillStyle = '#7c512c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(-8, -14, 16, 38);
  ctx.strokeRect(-8, -14, 16, 38);
  ctx.fillStyle = '#f2b84b';
  ctx.beginPath();
  ctx.arc(0, -16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawDiorama(ctx, scene, values) {
  ctx.save();
  switch (scene.id) {
    case 'cloudbreak-roof':
      drawRoofScene(ctx, scene, values);
      break;
    case 'sparrow-kite-loft':
      drawKiteLoftScene(ctx, scene, values);
      break;
    case 'moonwater-tide-clock':
      drawTideClockScene(ctx, scene, values);
      break;
    case 'frostmeasure-yard':
      drawFrostYardScene(ctx, scene, values);
      break;
    case 'galebeacon-tower':
      drawGaleBeaconScene(ctx, scene, values);
      break;
    default:
      drawRoofScene(ctx, scene, values);
  }
  ctx.restore();
}
