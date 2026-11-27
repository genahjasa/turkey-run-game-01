// Gobble Dash: The Great Turkey Escape — the game itself.
// A 1,000 m dash: Tom the turkey flees Farmer Hank through the farmyard,
// the cornfield and the kitchen yard, jumping fences, dodging falling
// carving knives and oven fire, eating corn to keep Hank behind him.
// States: title -> playing -> paused -> caught | escaped, then restart.

import { GROUND_Y, PALETTE, PHYSICS, TURKEY_X, VIEW_H, VIEW_W, stageFor, stageIndexFor } from './config.js';
import { makeRng } from './random.js';
import { SoundBank } from './audio.js';
import { World, KIND } from './world.js';
import { Turkey, Farmer } from './actors.js';
import { Input } from './input.js';
import { setupShot } from './shots.js';
import {
  drawBackground,
  drawBanner,
  drawEnd,
  drawFarmer,
  drawHud,
  drawItem,
  drawPaused,
  drawSpotted,
  drawTitle,
  drawTurkey,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW_H * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.round(VIEW_H * scale)}px`;
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
}

class Game {
  constructor() {
    this.rng = makeRng((Date.now() % 2147483647) || 1);
    this.world = new World(this.rng);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.sounds = new SoundBank();
    this.state = 'title';
    this.score = 0;
    this.cornEaten = 0;
    this.distance = 0;
    this.scroll = 0;
    this.speed = PHYSICS.baseSpeed;
    this.stageIndex = 0;
    this.time = 0;
    this.frozen = false;
    this.announced = '';
    try {
      this.best = Number(localStorage.getItem('gobble-dash-best') ?? 0) || 0;
    } catch {
      this.best = 0; // storage unavailable: the best score just is not kept
    }
  }

  get stage() {
    return stageFor(this.distance);
  }

  freshRng(seed) {
    return makeRng(seed >>> 0 || 1);
  }

  announce(msg) {
    if (msg !== this.announced) {
      this.announced = msg;
      statusEl.textContent = msg;
    }
  }

  startRun() {
    this.rng = makeRng((Date.now() % 2147483647) || 1);
    this.world.reset(this.rng);
    this.turkey.reset();
    this.farmer.reset();
    this.score = 0;
    this.cornEaten = 0;
    this.distance = 0;
    this.scroll = 0;
    this.speed = PHYSICS.baseSpeed;
    this.stageIndex = 0;
    this.state = 'playing';
    this.frozen = false;
    this.world.showBanner('STAGE 1 · THE FARMYARD');
    this.sounds.wake();
    this.sounds.gobble();
    this.announce('Run! Dodge the knives and the oven. Eat corn to keep the farmer behind you.');
  }

  speedFor() {
    const ramp = Math.min(1, this.distance / 1000);
    const base = PHYSICS.baseSpeed + (PHYSICS.maxSpeed - PHYSICS.baseSpeed) * ramp;
    return this.turkey.turbo ? base * PHYSICS.turboMultiplier : base;
  }

  update(dt) {
    this.time += dt;
    this.speed = this.speedFor();
    const scrollDelta = this.speed * dt;
    this.scroll += scrollDelta;
    this.world.update(dt, this.speed, this.scroll - 120);
    this.world.spawnAhead(this.scroll + VIEW_W);
    this.turkey.update(dt, this.speed);
    this.distance = this.world.meters();

    const nextStage = stageIndexFor(this.distance);
    if (nextStage !== this.stageIndex) {
      this.stageIndex = nextStage;
      this.world.showBanner(this.stage.banner);
      this.sounds.alarm();
      this.announce(this.stage.banner);
    }

    // Collisions, in absolute run coordinates: the turkey's world x is the
    // scroll plus its fixed screen slot; every item keeps its run x.
    const turkeyAt = { x: this.scroll + TURKEY_X, y: this.turkey.y };
    for (const it of this.world.items) {
      if (it.taken) continue;
      if (!World.overlaps(turkeyAt, it)) continue;
      if (it.kind === KIND.corn) {
        it.taken = true;
        this.cornEaten += 1;
        this.score += 100;
        this.farmer.onCorn();
        this.sounds.pickup();
      } else if (it.kind === KIND.feather) {
        it.taken = true;
        this.score += 250;
        this.turkey.turboT = PHYSICS.turboSeconds;
        this.farmer.onFeather();
        this.sounds.feather();
        this.announce('Turbo gobble! Fast and unstoppable for a few seconds.');
      } else if (it.kind === KIND.pie) {
        it.taken = true;
        this.score += 150;
        this.turkey.heal();
        this.sounds.pickup();
      } else if (it.kind === KIND.hay) {
        // Hiding is a choice: press S near the stack, never automatic.
        continue;
      } else if (this.turkey.hidden) {
        continue;
      } else if (this.turkey.hurt()) {
        this.farmer.onStumble();
        this.sounds.hit();
        this.announce('Ouch! The farmer is closing in.');
        if (this.turkey.dead) return this.endRun(false);
      } else {
        it.taken = true; // hit while invincible: the knife still shatters
        if (it.kind === KIND.knife) it.taken = true;
      }
    }
    this.world.items = this.world.items.filter((it) => !it.taken || it.kind === KIND.hay);

    const chase = this.farmer.update(dt, this.turkey, this.world);
    if (chase === 'caught') return this.endRun(false);
    if (this.distance >= 1000) return this.endRun(true);

    this.score += scrollDelta * 0.25;
    if (this.farmer.gap < 55) this.announce('The farmer is right behind you! Eat corn to pull away!');
    return null;
  }

  endRun(won) {
    this.state = won ? 'escaped' : 'caught';
    if (won) {
      this.sounds.win();
      this.announce(`Escaped! Final score ${this.score}.`);
    } else {
      this.sounds.lose();
      this.announce(`Caught after ${Math.floor(this.distance)} metres. Press R to run again.`);
    }
    if (this.score > this.best) {
      this.best = this.score;
      try {
        localStorage.setItem('gobble-dash-best', String(this.best));
      } catch {
        /* storage unavailable: best score just is not kept */
      }
    }
  }

  onJump() {
    this.sounds.wake();
    if (this.state === 'title' || this.state === 'caught' || this.state === 'escaped') {
      this.startRun();
      return;
    }
    if (this.state !== 'playing') return;
    const result = this.turkey.jump();
    if (result === 'jump' || result === 'flap') this.sounds.flap();
  }

  onHide() {
    if (this.state !== 'playing') return;
    // Hide only when a haystack is close ahead of the turkey.
    const near = this.world.items.some(
      (it) => it.kind === KIND.hay && !it.taken && Math.abs(it.x - this.scroll - TURKEY_X) < 130,
    );
    if (near && this.turkey.hide()) {
      this.sounds.gobble();
      this.announce('Hidden in the hay. The farmer is searching.');
    }
  }

  onPause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  onRestart() {
    if (this.state === 'playing' || this.state === 'paused') return;
    this.startRun();
  }

  onMute() {
    const muted = this.sounds.toggleMute();
    this.announce(muted ? 'Sound off.' : 'Sound on.');
  }

  onTap(point) {
    this.sounds.wake();
    if (this.state === 'title' || this.state === 'caught' || this.state === 'escaped') {
      this.startRun();
      return;
    }
    if (this.state === 'playing') this.onJump();
  }

  render() {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    if (this.state === 'title') {
      drawTitle(ctx, this, this.time);
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      drawEnd(ctx, this, this.state === 'escaped', this.time);
      return;
    }
    drawBackground(ctx, this.stage, this.scroll, this.time);
    // The farmer runs behind the turkey; draw him first so the turkey reads.
    drawFarmer(ctx, this.farmer, this.time);
    for (const it of this.world.items) {
      if (it.taken) continue;
      drawItem(ctx, { ...it, x: it.x - this.scroll }, this.time);
    }
    drawTurkey(ctx, this.turkey, this.time);
    drawHud(ctx, this);
    drawBanner(ctx, this);
    drawSpotted(ctx, this, this.time);
    if (this.state === 'paused') drawPaused(ctx);
  }
}

const game = new Game();
new Input(canvas, {
  onJump: () => game.onJump(),
  onHide: () => game.onHide(),
  onPause: () => game.onPause(),
  onRestart: () => game.onRestart(),
  onMute: () => game.onMute(),
  onTap: (p) => game.onTap(p),
});

fitCanvas();
window.addEventListener('resize', fitCanvas);

// Screenshot mode: ?shot=start|play|chase|escape|caught&seed=N renders one
// fixed frame and freezes it, so a screenshot is always the same picture.
// It re-renders every animation frame: resizing the window clears a
// canvas, and a single render would go blank if the browser resized after
// load.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') ?? 1);
  setupShot(game, shot, seed);
  const frozenLoop = () => {
    game.render();
    requestAnimationFrame(frozenLoop);
  };
  requestAnimationFrame(frozenLoop);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (game.state === 'playing' && !game.frozen) game.update(dt);
    else game.time += dt;
    game.render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
