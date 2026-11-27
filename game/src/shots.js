// Gobble Dash — the frozen tableaux the screenshots are taken from.
// Each shot sets the game to one fixed, seeded moment and freezes it, so
// the same URL always renders the same frame. Nothing here plays the game;
// it only arranges the actors, the danger and the HUD for the camera.

import { GROUND_Y, TURKEY_X } from './config.js';
import { KIND } from './world.js';

// Items are placed by screen slot; their run coordinate is scroll + slot.
function place(game, items) {
  game.world.items = items.map((it) => game.world.makeItem(it.kind, game.scroll + it.x, it.y));
}

export function setupShot(game, shot, seed) {
  const rng = game.freshRng(seed);
  game.world.reset(rng);
  game.turkey.reset();
  game.farmer.reset();
  game.score = 0;
  game.cornEaten = 0;
  game.state = 'playing';
  game.frozen = true;
  game.time = 1.0; // fixed light, fixed leaf drift — and the chase warning blinks on

  if (shot === 'start') {
    game.state = 'title';
    game.scroll = 0;
    game.distance = 0;
    return;
  }

  if (shot === 'play') {
    game.scroll = 14800;
    game.world.distancePx = 14800;
    game.distance = game.world.meters();
    game.score = 2450;
    game.cornEaten = 17;
    game.turkey.y = GROUND_Y - 34 - 96;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    game.turkey.runCycle = 2.4;
    game.farmer.gap = 118;
    game.farmer.runCycle = 3.1;
    place(game, [
      { kind: KIND.fence, x: TURKEY_X + 150 },
      { kind: KIND.fire, x: TURKEY_X + 330 },
      { kind: KIND.corn, x: TURKEY_X + 90, y: GROUND_Y - 70 },
      { kind: KIND.corn, x: TURKEY_X + 210, y: GROUND_Y - 150 },
      { kind: KIND.corn, x: TURKEY_X + 256, y: GROUND_Y - 150 },
      { kind: KIND.hay, x: TURKEY_X + 480 },
      { kind: KIND.feather, x: TURKEY_X + 560, y: GROUND_Y - 150 },
    ]);
    const knife = game.world.makeItem(KIND.knife, game.scroll + TURKEY_X + 420);
    knife.state = 'falling';
    knife.y = 120;
    knife.vy = 300;
    game.world.items.push(knife);
    const warn = game.world.makeItem(KIND.knife, game.scroll + TURKEY_X + 620);
    warn.state = 'telegraph';
    game.world.items.push(warn);
    game.stageIndex = 1;
    game.world.showBanner('STAGE 2 · THE CORNFIELD');
    game.world.bannerT = 99; // keep the banner up for the camera
    return;
  }

  if (shot === 'chase') {
    game.scroll = 27000;
    game.world.distancePx = 27000;
    game.distance = game.world.meters();
    game.score = 5310;
    game.cornEaten = 34;
    game.turkey.hearts = 1;
    game.turkey.runCycle = 5.2;
    game.turkey.stumbleT = 0.3;
    game.farmer.gap = 26;
    game.farmer.angryT = 1.0;
    game.farmer.runCycle = 4.4;
    place(game, [
      { kind: KIND.fire, x: TURKEY_X + 180 },
      { kind: KIND.fence, x: TURKEY_X + 340 },
      { kind: KIND.corn, x: TURKEY_X + 120, y: GROUND_Y - 70 },
      { kind: KIND.corn, x: TURKEY_X + 420, y: GROUND_Y - 120 },
      { kind: KIND.hay, x: TURKEY_X + 560 },
    ]);
    const knife = game.world.makeItem(KIND.knife, game.scroll + TURKEY_X + 300);
    knife.state = 'falling';
    knife.y = 150;
    knife.vy = 420;
    game.world.items.push(knife);
    game.stageIndex = 2;
    game.world.showBanner('FINAL STAGE · THE KITCHEN YARD');
    game.world.bannerT = 99;
    return;
  }

  if (shot === 'escape') {
    game.state = 'escaped';
    game.scroll = 40000;
    game.world.distancePx = 40000;
    game.distance = 1000;
    game.score = 9840;
    game.cornEaten = 61;
    game.turkey.hearts = 2;
    game.stageIndex = 2;
    return;
  }

  if (shot === 'caught') {
    game.state = 'caught';
    game.scroll = 18200;
    game.world.distancePx = 18200;
    game.distance = game.world.meters();
    game.score = 3120;
    game.cornEaten = 22;
    game.turkey.hearts = 0;
    game.farmer.gap = 0;
    game.stageIndex = 1;
    return;
  }

  // Unknown shot name: fall back to the title screen.
  game.state = 'title';
}
