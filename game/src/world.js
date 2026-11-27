// Gobble Dash — the scrolling world: what spawns ahead of the turkey, how
// the three stages lay out their danger, and how each thing collides.
// Everything lives in world coordinates; the camera follows the turkey.

import { GROUND_Y, stageFor } from './config.js';

// Kinds the world spawns. `solid` things hurt or block; `pickup` things help.
export const KIND = {
  fence: 'fence',
  fire: 'fire',
  knife: 'knife',
  hay: 'hay',
  corn: 'corn',
  feather: 'feather',
  pie: 'pie',
};

export class World {
  constructor(rng) {
    this.rng = rng;
    this.items = [];
    this.nextSpawnX = 900;
    this.knifeId = 0;
    this.distancePx = 0;
    this.banner = null;
    this.bannerT = 0;
  }

  meters() {
    return this.distancePx / 40;
  }

  reset(seedRng) {
    this.rng = seedRng;
    this.items = [];
    this.nextSpawnX = 900;
    this.distancePx = 0;
    this.banner = null;
    this.bannerT = 0;
  }

  showBanner(text) {
    this.banner = text;
    this.bannerT = 2.6;
  }

  spawnAhead(cameraRight) {
    const stage = stageFor(this.meters());
    while (this.nextSpawnX < cameraRight + 500) {
      const x = this.nextSpawnX;
      const roll = this.rng.next();
      let kind;
      if (roll < stage.fences) kind = KIND.fence;
      else if (roll < stage.fences + stage.fires) kind = KIND.fire;
      else if (roll < stage.fences + stage.fires + stage.knives) kind = KIND.knife;
      else if (roll < stage.fences + stage.fires + stage.knives + stage.hay) kind = KIND.hay;
      else kind = KIND.corn;
      this.items.push(this.makeItem(kind, x));
      // Corn often comes in a little arc of three above the ground.
      if (kind === KIND.corn && this.rng.chance(0.5)) {
        this.items.push(this.makeItem(KIND.corn, x + 46, GROUND_Y - 120));
        this.items.push(this.makeItem(KIND.corn, x + 92, GROUND_Y - 120));
      }
      if (this.rng.chance(0.06)) this.items.push(this.makeItem(KIND.feather, x + 150, GROUND_Y - 150));
      if (this.rng.chance(0.05)) this.items.push(this.makeItem(KIND.pie, x + 210, GROUND_Y - 110));
      const gap = this.rng.range(stage.spawnEvery[0], stage.spawnEvery[1]);
      this.nextSpawnX += gap;
    }
  }

  makeItem(kind, x, y) {
    const base = { kind, x, taken: false, t: 0, seed: this.rng.next() * 10 };
    if (kind === KIND.fence) return { ...base, y: GROUND_Y, w: 26, h: 52 };
    if (kind === KIND.fire) return { ...base, y: GROUND_Y, w: 78, h: 30 };
    if (kind === KIND.knife) {
      return { ...base, y: -40, w: 16, h: 64, state: 'telegraph', stateT: 0.7, id: this.knifeId++ };
    }
    if (kind === KIND.hay) return { ...base, y: GROUND_Y, w: 86, h: 62 };
    if (kind === KIND.feather) return { ...base, y: y ?? GROUND_Y - 150, w: 34, h: 34 };
    if (kind === KIND.pie) return { ...base, y: y ?? GROUND_Y - 110, w: 36, h: 30 };
    return { ...base, y: y ?? GROUND_Y - 70, w: 30, h: 44 }; // corn
  }

  update(dt, speed, cameraLeft) {
    this.distancePx += speed * dt;
    if (this.bannerT > 0) this.bannerT -= dt;
    for (const it of this.items) {
      it.t += dt;
      if (it.kind === KIND.knife) {
        if (it.state === 'telegraph') {
          it.stateT -= dt;
          if (it.stateT <= 0) {
            it.state = 'falling';
            it.vy = 0;
          }
        } else if (it.state === 'falling') {
          it.vy = (it.vy ?? 0) + 5200 * dt;
          it.y += it.vy * dt;
          if (it.y >= GROUND_Y - 58) {
            it.y = GROUND_Y - 58;
            it.state = 'stuck';
            it.stateT = 0.9;
          }
        } else if (it.state === 'stuck') {
          it.stateT -= dt;
          if (it.stateT <= 0) it.taken = true;
        }
      }
    }
    // Drop what is far behind the camera.
    this.items = this.items.filter((it) => it.x > cameraLeft - 220);
  }

  // Axis-aligned hit test of the turkey against one item. The turkey's
  // hitbox is a little smaller than its drawing: a fair dodge should count.
  static overlaps(turkey, it) {
    const t = { x: turkey.x - 23, y: turkey.y - 30, w: 46, h: 60 };
    let box;
    if (it.kind === KIND.fence) box = { x: it.x - 13, y: it.y - 52, w: 26, h: 52 };
    else if (it.kind === KIND.fire) box = { x: it.x - 34, y: it.y - 26, w: 68, h: 26 };
    else if (it.kind === KIND.knife) {
      if (it.state !== 'falling' && it.state !== 'stuck') return false;
      box = { x: it.x - 8, y: it.y, w: 16, h: 64 };
    } else if (it.kind === KIND.hay) box = { x: it.x - 43, y: it.y - 62, w: 86, h: 62 };
    else box = { x: it.x - it.w / 2, y: it.y - it.h / 2, w: it.w, h: it.h };
    return (
      t.x < box.x + box.w && t.x + t.w > box.x && t.y < box.y + box.h && t.y + t.h > box.y
    );
  }
}
