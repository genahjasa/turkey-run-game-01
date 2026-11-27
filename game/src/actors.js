// Gobble Dash — the two actors: Tom the turkey and Hank the farmer.
// The turkey runs, flaps and hides; the farmer gains ground whenever Tom
// stumbles and loses it whenever Tom eats, so the chase is the timer.

import { FARMER, GROUND_Y, PHYSICS, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y - 34;
    this.vy = 0;
    this.onGround = true;
    this.flapsLeft = 1;
    this.hearts = 3;
    this.invincibleT = 0;
    this.turboT = 0;
    this.hiddenT = 0;
    this.hidden = false;
    this.runCycle = 0;
    this.stumbleT = 0;
    this.dead = false;
  }

  get turbo() {
    return this.turboT > 0;
  }

  get invincible() {
    return this.invincibleT > 0 || this.turboT > 0;
  }

  jump() {
    if (this.onGround) {
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.flapsLeft = 1;
      return 'jump';
    }
    if (this.flapsLeft > 0) {
      this.flapsLeft -= 1;
      this.vy = PHYSICS.flapVelocity;
      return 'flap';
    }
    return null;
  }

  hide() {
    if (this.onGround && this.hiddenT <= 0) {
      this.hidden = true;
      this.hiddenT = 1.3;
      return true;
    }
    return false;
  }

  hurt() {
    if (this.invincible || this.hidden) return false;
    this.hearts -= 1;
    this.invincibleT = PHYSICS.invincibleSeconds;
    this.stumbleT = 0.45;
    if (this.hearts <= 0) this.dead = true;
    return true;
  }

  heal() {
    this.hearts = Math.min(3, this.hearts + 1);
  }

  update(dt, speed) {
    this.runCycle += dt * (this.onGround ? speed / 26 : 6);
    if (this.invincibleT > 0) this.invincibleT -= dt;
    if (this.turboT > 0) this.turboT -= dt;
    if (this.stumbleT > 0) this.stumbleT -= dt;
    if (this.hiddenT > 0) {
      this.hiddenT -= dt;
      if (this.hiddenT <= 0) this.hidden = false;
    }
    this.vy = Math.min(PHYSICS.maxFall, this.vy + PHYSICS.gravity * dt);
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y - 34) {
      this.y = GROUND_Y - 34;
      this.vy = 0;
      this.onGround = true;
      this.flapsLeft = 1;
    }
  }
}

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.startGap;
    this.runCycle = 0;
    this.angryT = 0;
    this.searchingT = 0;
  }

  // The gap is the chase timer: corn and hiding push Hank back, hits and
  // plain dawdling let him close in. Returns 'caught' when he arrives.
  update(dt, turkey, world) {
    this.runCycle += dt * 11;
    if (this.angryT > 0) this.angryT -= dt;
    if (turkey.hidden) {
      this.searchingT = 1.2;
      this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.hideBonus * dt * 2);
    } else if (this.searchingT > 0) {
      this.searchingT -= dt;
    }
    this.gap += FARMER.driftPerSecond * dt;
    if (this.gap <= FARMER.caughtAt) return 'caught';
    return 'running';
  }

  onStumble() {
    this.gap = Math.max(0, this.gap - FARMER.hitPenalty);
    this.angryT = 1.1;
  }

  onCorn() {
    this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.cornBonus);
  }

  onFeather() {
    this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.featherBonus);
  }

  // Screen x of the farmer: he trails the turkey by `gap` world pixels.
  screenX() {
    return TURKEY_X - this.gap - 46;
  }
}
