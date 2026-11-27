// Gobble Dash — every pixel the player sees, drawn with canvas paths.
// No image files: the turkey, the farmer, the farm and the kitchen are all
// vector art in an autumn palette, so the game loads with zero assets.

import { GROUND_Y, PALETTE, TURKEY_X, VIEW_H, VIEW_W } from './config.js';
import { KIND } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function drawBackground(ctx, stage, scroll, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(0.55, stage.sky[1]);
  sky.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);

  // Low autumn sun and slow clouds.
  ctx.fillStyle = PALETTE.sun;
  circle(ctx, 800, 84, 34);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
  circle(ctx, 800, 84, 48);
  ctx.fillStyle = PALETTE.cloud;
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 360 + 120 - scroll * 0.08) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
    const cy = 56 + i * 42;
    ellipse(ctx, cx, cy, 52, 15);
    ellipse(ctx, cx + 34, cy + 6, 38, 12);
    ellipse(ctx, cx - 36, cy + 7, 30, 10);
  }

  // Far hills, then the near hill with the stage's landmark.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 60) {
    ctx.lineTo(x, GROUND_Y - 66 - Math.sin((x + scroll * 0.15) * 0.006) * 26);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 60) {
    ctx.lineTo(x, GROUND_Y - 26 - Math.sin((x + scroll * 0.3) * 0.008 + 2) * 14);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  drawLandmark(ctx, stage.name, scroll);
  drawGround(ctx, scroll, time, stage.name);
}

function drawLandmark(ctx, stageName, scroll) {
  if (stageName === 'Farmyard') {
    // Red barn with a white X door, drifting past on the far hill.
    const bx = 620 - ((scroll * 0.25) % 1400);
    if (bx > -220 && bx < VIEW_W + 40) {
      ctx.fillStyle = PALETTE.barnRed;
      ctx.fillRect(bx, GROUND_Y - 128, 150, 96);
      ctx.fillStyle = PALETTE.barnRoof;
      ctx.beginPath();
      ctx.moveTo(bx - 12, GROUND_Y - 126);
      ctx.lineTo(bx + 75, GROUND_Y - 178);
      ctx.lineTo(bx + 162, GROUND_Y - 126);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fff3e0';
      ctx.lineWidth = 5;
      ctx.strokeRect(bx + 52, GROUND_Y - 74, 46, 42);
      ctx.beginPath();
      ctx.moveTo(bx + 52, GROUND_Y - 74);
      ctx.lineTo(bx + 98, GROUND_Y - 32);
      ctx.moveTo(bx + 98, GROUND_Y - 74);
      ctx.lineTo(bx + 52, GROUND_Y - 32);
      ctx.stroke();
    }
  } else if (stageName === 'Cornfield') {
    // Corn rows: tall stalks with golden cobs.
    for (let i = 0; i < 9; i++) {
      const cx = ((i * 130 + 40 - scroll * 0.45) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
      ctx.strokeStyle = PALETTE.cornGreen;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, GROUND_Y - 8);
      ctx.lineTo(cx + 6, GROUND_Y - 108);
      ctx.stroke();
      ctx.fillStyle = PALETTE.cornGold;
      ellipse(ctx, cx + 12, GROUND_Y - 72, 9, 18);
      ctx.fillStyle = PALETTE.cornGreen;
      ellipse(ctx, cx - 12, GROUND_Y - 60, 16, 6);
      ellipse(ctx, cx + 16, GROUND_Y - 92, 16, 6);
    }
  } else {
    // Kitchen Yard: the farmhouse with a glowing oven window.
    const hx = 640 - ((scroll * 0.25) % 1500);
    if (hx > -260 && hx < VIEW_W + 60) {
      ctx.fillStyle = '#e8dcc3';
      ctx.fillRect(hx, GROUND_Y - 150, 190, 118);
      ctx.fillStyle = '#5d3a24';
      ctx.beginPath();
      ctx.moveTo(hx - 14, GROUND_Y - 148);
      ctx.lineTo(hx + 95, GROUND_Y - 200);
      ctx.lineTo(hx + 204, GROUND_Y - 148);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.fireMid;
      rr(ctx, hx + 24, GROUND_Y - 104, 52, 58, 6);
      ctx.fill();
      ctx.fillStyle = '#3a1c10';
      rr(ctx, hx + 32, GROUND_Y - 96, 36, 42, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.fireCore;
      ellipse(ctx, hx + 50, GROUND_Y - 62, 12, 8);
    }
  }
}

function drawGround(ctx, scroll, time, stageName) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = PALETTE.grass;
  for (let x = 0; x < VIEW_W; x += 46) {
    const gx = x - (scroll % 46);
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y);
    ctx.lineTo(gx + 5, GROUND_Y - 9);
    ctx.lineTo(gx + 10, GROUND_Y);
    ctx.fill();
  }
  // Drifting leaves, faster in the kitchen wind.
  ctx.fillStyle = stageName === 'Kitchen Yard' ? '#e07b39' : '#e9b44c';
  for (let i = 0; i < 12; i++) {
    const lx = (i * 173 + 60 - scroll * (0.9 + (i % 3) * 0.25)) % (VIEW_W + 80);
    const ly = 120 + ((i * 67) % 300) + Math.sin(time * 1.4 + i) * 10;
    ellipse(ctx, (lx + VIEW_W + 80) % (VIEW_W + 80) - 40, ly, 7, 4);
  }
}

export function drawTurkey(ctx, turkey, time) {
  if (turkey.hidden) return; // tucked inside the haystack
  const x = turkey.x;
  const y = turkey.y;
  const blink = turkey.invincible && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const legSwing = turkey.onGround ? Math.sin(turkey.runCycle) * 10 : 6;
  const flapAngle = turkey.onGround ? Math.sin(turkey.runCycle) * 0.5 : -0.9;

  // Legs stay attached to the body: short and tucked while airborne, so a
  // mid-flap turkey never grows stilts down to the ground.
  const legLen = turkey.onGround ? 14 : 9;
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 24);
  ctx.lineTo(x - 6 + legSwing, y + 24 + legLen);
  ctx.moveTo(x + 8, y + 24);
  ctx.lineTo(x + 8 - legSwing, y + 24 + legLen);
  ctx.stroke();

  // Fanned tail feathers.
  ctx.fillStyle = PALETTE.turkeyDark;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(x - 24, y + 2);
    ctx.rotate(i * 0.42);
    ellipse(ctx, -16, 0, 7, 22);
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.turkeyBrown;
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(x - 24, y + 2);
    ctx.rotate(i * 0.42);
    ellipse(ctx, -16, 0, 5, 19);
    ctx.restore();
  }

  // Body and wing.
  ctx.fillStyle = PALETTE.turkeyBrown;
  ellipse(ctx, x, y, 30, 26);
  ctx.fillStyle = PALETTE.turkeyCream;
  ellipse(ctx, x + 8, y + 12, 16, 12);
  ctx.save();
  ctx.translate(x - 4, y - 2);
  ctx.rotate(flapAngle);
  ctx.fillStyle = PALETTE.turkeyDark;
  ellipse(ctx, -8, 0, 18, 9);
  ctx.restore();

  // Head, beak, wattle and bright eye.
  ctx.fillStyle = PALETTE.turkeyBrown;
  circle(ctx, x + 26, y - 26, 13);
  ctx.fillStyle = PALETTE.turkeyRed;
  ellipse(ctx, x + 36, y - 18, 4, 8);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(x + 36, y - 30);
  ctx.lineTo(x + 50, y - 25);
  ctx.lineTo(x + 36, y - 21);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  circle(ctx, x + 30, y - 30, 2.6);
  ctx.fillStyle = '#fff';
  circle(ctx, x + 31, y - 31, 1);
  // A little red head feather.
  ctx.strokeStyle = PALETTE.turkeyRed;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 38);
  ctx.lineTo(x + 26, y - 46);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function drawFarmer(ctx, farmer, time) {
  const x = farmer.screenX();
  if (x < -90) return;
  const y = GROUND_Y - 40;
  const swing = Math.sin(farmer.runCycle) * 11;
  const angry = farmer.angryT > 0;

  // Legs in overalls, arms pumping, one hand gripping a net.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 22);
  ctx.lineTo(x - 4 + swing, GROUND_Y + 2);
  ctx.moveTo(x + 8, y + 22);
  ctx.lineTo(x + 8 - swing, GROUND_Y + 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerOveralls;
  rr(ctx, x - 14, y + 2, 30, 24, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  rr(ctx, x - 16, y - 22, 34, 28, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 16);
  ctx.lineTo(x + 30, y - 2 - swing * 0.5);
  ctx.moveTo(x - 12, y - 16);
  ctx.lineTo(x - 26, y - 2 + swing * 0.5);
  ctx.stroke();
  // The net, held high.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 32, y - 16, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 32, y - 3);
  ctx.lineTo(x + 32, y - 29);
  ctx.moveTo(x + 19, y - 16);
  ctx.lineTo(x + 45, y - 16);
  ctx.stroke();

  // Head: straw hat, moustache, and an angry (or searching) face.
  ctx.fillStyle = PALETTE.farmerSkin;
  circle(ctx, x + 2, y - 34, 14);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, x + 2, y - 44, 20, 6);
  ctx.fillRect(x - 9, y - 58, 22, 15);
  ctx.fillStyle = '#5d3a24';
  ctx.fillRect(x - 12, y - 30, 26, 4);
  ctx.fillStyle = '#fff';
  circle(ctx, x + 7, y - 37, angry ? 2.4 : 2);
  ctx.fillStyle = '#1d1d1d';
  circle(ctx, x + 8, y - 37, 1.2);
  if (angry) {
    ctx.strokeStyle = '#1d1d1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 42);
    ctx.lineTo(x + 12, y - 40);
    ctx.stroke();
    text(ctx, '!', x + 26, y - 52, 22, PALETTE.danger, 'center', 900);
  }
}

export function drawItem(ctx, it, time) {
  const x = it.x;
  if (it.kind === KIND.fence) {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x - 13, GROUND_Y - 52, 6, 52);
    ctx.fillRect(x + 7, GROUND_Y - 52, 6, 52);
    ctx.fillStyle = '#9c6b3f';
    ctx.fillRect(x - 18, GROUND_Y - 48, 36, 7);
    ctx.fillRect(x - 18, GROUND_Y - 28, 36, 7);
  } else if (it.kind === KIND.fire) {
    // The oven's spill: hot coals on the ground, flames licking up.
    ctx.fillStyle = '#3a1c10';
    ellipse(ctx, x, GROUND_Y - 4, 40, 8);
    const f = 1 + Math.sin(time * 9 + it.seed) * 0.12;
    ctx.fillStyle = PALETTE.fireEdge;
    ellipse(ctx, x, GROUND_Y - 16, 26 * f, 16 * f);
    ctx.fillStyle = PALETTE.fireMid;
    ellipse(ctx, x, GROUND_Y - 14, 18 * f, 12 * f);
    ctx.fillStyle = PALETTE.fireCore;
    ellipse(ctx, x, GROUND_Y - 11, 10 * f, 7 * f);
  } else if (it.kind === KIND.knife) {
    if (it.state === 'telegraph') {
      // A flashing warning patch on the ground where the knife will land.
      ctx.fillStyle = Math.floor(time * 8) % 2 === 0 ? 'rgba(255,82,82,0.55)' : 'rgba(255,82,82,0.2)';
      ellipse(ctx, x, GROUND_Y - 2, 26, 7);
      text(ctx, '!', x, GROUND_Y - 84, 26, PALETTE.danger, 'center', 900);
    } else {
      ctx.save();
      ctx.translate(x, it.y + 32);
      ctx.fillStyle = PALETTE.knifeHandle;
      rr(ctx, -6, -32, 12, 16, 3);
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeSteel;
      ctx.beginPath();
      ctx.moveTo(-8, -16);
      ctx.lineTo(8, -16);
      ctx.lineTo(0, 32);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (it.kind === KIND.hay) {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(x - 43, GROUND_Y);
    ctx.quadraticCurveTo(x - 40, GROUND_Y - 62, x, GROUND_Y - 66);
    ctx.quadraticCurveTo(x + 40, GROUND_Y - 62, x + 43, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b98a04';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 14, GROUND_Y - 6);
      ctx.quadraticCurveTo(x + i * 14 + 6, GROUND_Y - 34, x + i * 10, GROUND_Y - 58);
      ctx.stroke();
    }
    text(ctx, 'HIDE', x, GROUND_Y - 72, 13, '#fff6e5', 'center', 800);
  } else if (it.kind === KIND.corn) {
    const bob = Math.sin(time * 3 + it.seed) * 4;
    ctx.fillStyle = PALETTE.cornGold;
    ellipse(ctx, x, it.y + bob, 10, 17);
    ctx.fillStyle = '#f7d774';
    ellipse(ctx, x, it.y + bob, 5, 12);
    ctx.fillStyle = PALETTE.cornGreen;
    ellipse(ctx, x - 9, it.y + 8 + bob, 10, 4);
    ellipse(ctx, x + 9, it.y + 8 + bob, 10, 4);
  } else if (it.kind === KIND.feather) {
    const bob = Math.sin(time * 4 + it.seed) * 5;
    ctx.fillStyle = '#ffd166';
    ctx.save();
    ctx.translate(x, it.y + bob);
    ctx.rotate(-0.5 + Math.sin(time * 2 + it.seed) * 0.2);
    ellipse(ctx, 0, 0, 7, 16);
    ctx.restore();
    ctx.fillStyle = '#fff6e5';
    ellipse(ctx, x, it.y + bob, 3, 8);
  } else if (it.kind === KIND.pie) {
    const bob = Math.sin(time * 3 + it.seed) * 4;
    ctx.fillStyle = '#c65a4a';
    ctx.beginPath();
    ctx.moveTo(x - 16, it.y + 8 + bob);
    ctx.lineTo(x + 16, it.y + 8 + bob);
    ctx.lineTo(x, it.y - 14 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e2c7';
    ellipse(ctx, x, it.y + 8 + bob, 16, 4);
  }
}

export function drawHud(ctx, game) {
  const { score, distance, turkey, farmer, stage } = game;
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, 12, 10, 560, 56, 12);
  ctx.fill();
  text(ctx, `SCORE ${Math.floor(score)}`, 28, 32, 19, PALETTE.hudText);
  text(ctx, `${Math.floor(distance)} m / ${1000} m`, 28, 56, 15, PALETTE.accent);
  text(ctx, stage.name.toUpperCase(), 300, 32, 16, PALETTE.hudText);
  text(ctx, `STAGE ${game.stageIndex + 1} OF 3`, 300, 56, 13, PALETTE.accent);
  // Hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 500 + i * 26;
    ctx.fillStyle = i < turkey.hearts ? '#ff5252' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 40);
    ctx.bezierCurveTo(hx - 10, 28, hx - 20, 38, hx, 50);
    ctx.bezierCurveTo(hx + 20, 38, hx + 10, 28, hx, 40);
    ctx.fill();
  }
  // The farmer-gap bar: how close Hank is behind Tom.
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, VIEW_W - 268, 10, 256, 56, 12);
  ctx.fill();
  text(ctx, 'FARMER', VIEW_W - 252, 32, 14, PALETTE.hudText);
  const frac = Math.max(0, Math.min(1, farmer.gap / 170));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, VIEW_W - 252, 40, 224, 12, 6);
  ctx.fill();
  ctx.fillStyle = frac > 0.45 ? '#7fae4c' : frac > 0.2 ? '#ffd166' : '#ff5252';
  rr(ctx, VIEW_W - 252, 40, 224 * frac, 12, 6);
  ctx.fill();
  if (frac <= 0.2) text(ctx, 'RUN!', VIEW_W - 60, 32, 14, PALETTE.danger, 'right', 900);
  if (turkey.turbo) text(ctx, 'TURBO GOBBLE!', VIEW_W / 2, 96, 20, PALETTE.accent, 'center', 900);
}

export function drawTitle(ctx, game, time) {
  drawBackground(ctx, game.stage, game.scroll, time);
  drawTurkey(ctx, { ...game.turkey, x: TURKEY_X - 40, y: GROUND_Y - 34, onGround: true, runCycle: 0, hidden: false, invincible: false, turbo: false }, time);
  ctx.fillStyle = 'rgba(43, 24, 12, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'GOBBLE DASH', VIEW_W / 2, 128, 64, '#ffd166', 'center', 900);
  text(ctx, 'The Great Turkey Escape', VIEW_W / 2, 168, 26, '#fff6e5', 'center', 700);
  text(ctx, 'Thanksgiving is coming. Farmer Hank has the oven hot', VIEW_W / 2, 214, 18, '#fff6e5', 'center');
  text(ctx, 'and the carving knife ready. Run, Tom — run!', VIEW_W / 2, 240, 18, '#fff6e5', 'center');
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, VIEW_W / 2 - 280, 268, 560, 92, 12);
  ctx.fill();
  text(ctx, 'SPACE / CLICK — flap & jump      S / ↓ — hide in hay', VIEW_W / 2, 300, 16, '#fff6e5', 'center');
  text(ctx, 'Corn pushes Hank back · Knives & ovens hurt · Reach the forest!', VIEW_W / 2, 330, 15, '#ffd166', 'center');
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 412, 22, '#ffd166', 'center', 900);
  ctx.globalAlpha = 1;
  text(ctx, 'A 1,000 m dash through the farmyard, the cornfield and the kitchen yard', VIEW_W / 2, 452, 14, '#fff6e5', 'center');
  text(ctx, 'An original game · keyboard + mouse · M mutes the sound', VIEW_W / 2, 516, 13, 'rgba(255,246,229,0.75)', 'center');
}

export function drawEnd(ctx, game, won, time) {
  drawBackground(ctx, game.stage, game.scroll, time);
  ctx.fillStyle = won ? 'rgba(46, 90, 40, 0.55)' : 'rgba(60, 16, 10, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (won) {
    text(ctx, 'ESCAPED!', VIEW_W / 2, 140, 64, '#ffd166', 'center', 900);
    text(ctx, 'Tom burst through the forest gate — no Thanksgiving dinner today.', VIEW_W / 2, 182, 20, '#fff6e5', 'center');
    text(ctx, 'The whole farm is still looking for him. He is already gobbling elsewhere.', VIEW_W / 2, 210, 16, '#fff6e5', 'center');
  } else {
    text(ctx, 'CAUGHT!', VIEW_W / 2, 140, 64, '#ff8a80', 'center', 900);
    text(ctx, 'Farmer Hank caught up with Tom at the oven door.', VIEW_W / 2, 182, 20, '#fff6e5', 'center');
    text(ctx, 'But a turkey that ran 1,000 metres once can run it again.', VIEW_W / 2, 210, 16, '#fff6e5', 'center');
  }
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, VIEW_W / 2 - 210, 250, 420, 110, 12);
  ctx.fill();
  text(ctx, `FINAL SCORE  ${Math.floor(game.score)}`, VIEW_W / 2, 292, 22, '#fff6e5', 'center', 800);
  text(ctx, `DISTANCE  ${Math.floor(game.distance)} m  ·  CORN  ${game.cornEaten}`, VIEW_W / 2, 326, 16, '#ffd166', 'center');
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  text(ctx, '↻  PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 420, 20, '#ffd166', 'center', 900);
  ctx.globalAlpha = 1;
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 10, 5, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PAUSED', VIEW_W / 2, 250, 52, '#ffd166', 'center', 900);
  text(ctx, 'Press P to keep running', VIEW_W / 2, 292, 18, '#fff6e5', 'center');
}

export function drawBanner(ctx, game) {
  if (!game.world.banner || game.world.bannerT <= 0) return;
  ctx.globalAlpha = Math.min(1, game.world.bannerT);
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, VIEW_W / 2 - 230, 84, 460, 44, 10);
  ctx.fill();
  text(ctx, game.world.banner, VIEW_W / 2, 114, 20, '#ffd166', 'center', 900);
  ctx.globalAlpha = 1;
}

export function drawSpotted(ctx, game, time) {
  if (game.farmer.gap > 55) return;
  const blink = Math.floor(time * 6) % 2 === 0;
  if (!blink) return;
  text(ctx, '⚠ HANK IS RIGHT BEHIND YOU!', VIEW_W / 2, 150, 22, '#ff5252', 'center', 900);
}
