'use strict';
/* Starlight Chart — the survey vessel Kestrel: thrust, drift and steering.
   Pure physics: position, velocity, angle. World state lives in world.js. */

var Ship = { x: 1700, y: 1450, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false, braking: false };

function resetShip() {
  Ship.x = 1700;
  Ship.y = 1450;
  Ship.vx = 0;
  Ship.vy = 0;
  Ship.angle = -Math.PI / 2;
  Ship.thrusting = false;
  Ship.braking = false;
}

function shipSpeed() {
  return Math.hypot(Ship.vx, Ship.vy);
}

/* The nearest site the ship could dock at, or null. */
function dockTarget() {
  var best = null, bestD = SC.DOCK_RADIUS;
  World.sites.forEach(function (site) {
    var d = Math.hypot(site.x - Ship.x, site.y - Ship.y) - site.r;
    if (d < bestD) { bestD = d; best = site; }
  });
  return best;
}

function stepShip(dt) {
  var left = Input.keys['KeyA'] || Input.keys['ArrowLeft'];
  var right = Input.keys['KeyD'] || Input.keys['ArrowRight'];
  var thrust = Input.keys['KeyW'] || Input.keys['ArrowUp'];
  var brake = Input.keys['KeyS'] || Input.keys['ArrowDown'];

  if (left) Ship.angle -= SC.TURN_RATE * dt;
  if (right) Ship.angle += SC.TURN_RATE * dt;

  Ship.thrusting = false;
  Ship.braking = false;
  if (World.status === 'playing' && World.fuel > 0) {
    if (thrust) {
      Ship.vx += Math.cos(Ship.angle) * SC.THRUST_ACCEL * dt;
      Ship.vy += Math.sin(Ship.angle) * SC.THRUST_ACCEL * dt;
      World.fuel = Math.max(0, World.fuel - SC.THRUST_FUEL * dt);
      Ship.thrusting = true;
      spawnThrust(Ship.x - Math.cos(Ship.angle) * 16, Ship.y - Math.sin(Ship.angle) * 16, Ship.angle);
    }
    if (brake) {
      Ship.vx *= Math.max(0, 1 - 2.2 * dt);
      Ship.vy *= Math.max(0, 1 - 2.2 * dt);
      World.fuel = Math.max(0, World.fuel - SC.BRAKE_FUEL * dt);
      Ship.braking = true;
    }
  }
  var damp = Math.max(0, 1 - SC.DRAG * dt);
  Ship.vx *= damp;
  Ship.vy *= damp;
  var sp = shipSpeed();
  if (sp > SC.MAX_SPEED) {
    Ship.vx *= SC.MAX_SPEED / sp;
    Ship.vy *= SC.MAX_SPEED / sp;
  }
  Ship.x += Ship.vx * dt;
  Ship.y += Ship.vy * dt;
  if (Ship.x < 30) { Ship.x = 30; Ship.vx = Math.abs(Ship.vx) * 0.4; }
  if (Ship.x > SC.WORLD_W - 30) { Ship.x = SC.WORLD_W - 30; Ship.vx = -Math.abs(Ship.vx) * 0.4; }
  if (Ship.y < 30) { Ship.y = 30; Ship.vy = Math.abs(Ship.vy) * 0.4; }
  if (Ship.y > SC.WORLD_H - 30) { Ship.y = SC.WORLD_H - 30; Ship.vy = -Math.abs(Ship.vy) * 0.4; }
}
