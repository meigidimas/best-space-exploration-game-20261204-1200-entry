'use strict';
/* Starlight Chart — the main loop: start, pause, restart, input wiring,
   screenshot staging (?shot=1|2|3) and the end-of-expedition card. */

var Canvas, Ctx, Mini;
var lastT = 0;
var shotMode = 0;

function $(id) { return document.getElementById(id); }

function fitStage() {
  var stage = $('stage');
  var scale = Math.min(window.innerWidth / SC.VIEW_W, window.innerHeight / SC.VIEW_H, 1);
  stage.style.transform = 'scale(' + scale + ')';
  stage.style.transformOrigin = 'top left';
  stage.style.marginLeft = Math.max(0, (window.innerWidth - SC.VIEW_W * scale) / 2) + 'px';
}

function startExpedition() {
  resetWorld();
  resetShip();
  World.status = 'playing';
  $('overlay').hidden = true;
  $('endcard').hidden = true;
  addLog('Expedition launched from Waystation Halcyon. Nine sites to chart.');
  addLog('Window: 12 hours. Watch your fuel — the Reach is wide.');
  AudioSys.ensure();
}

function showEndcard() {
  var title = $('endTitle');
  var stats = $('endStats');
  var note = $('endNote');
  var score = computeScore();
  if (World.overReason === 'complete') {
    title.textContent = 'EXPEDITION COMPLETE';
    note.textContent = 'Every site in the Vermilion Reach now carries the Kestrel’s mark. The chart is yours.';
  } else {
    title.textContent = 'WINDOW CLOSED';
    note.textContent = 'The twelve hours ran out with the Reach still unfinished. The chart keeps what you found.';
  }
  stats.innerHTML =
    'Sites charted: <b>' + World.surveyed + ' / ' + World.sites.length + '</b><br>' +
    'Ore <b>' + World.ore + '</b> &nbsp;·&nbsp; Water <b>' + World.water + '</b> &nbsp;·&nbsp; Data <b>' + World.data + '</b><br>' +
    'Final score: <b>' + score + '</b>';
  $('endcard').hidden = false;
}

function handleInput(dt) {
  if (consumePressed('KeyP')) {
    if (World.status === 'playing') World.status = 'paused';
    else if (World.status === 'paused') World.status = 'playing';
  }
  if (consumePressed('KeyR')) { startExpedition(); return; }
  if (consumePressed('KeyM')) { AudioSys.muted = !AudioSys.muted; }
  if (World.status !== 'playing') return;
  if (consumePressed('Space') || Input.clickQueued) {
    fireScan(Ship.x, Ship.y);
  }
  if (consumePressed('KeyE') && !World.survey && !World.tug) {
    var target = dockTarget();
    if (target && shipSpeed() < SC.DOCK_SPEED_MAX) {
      if (target.kind === 'station') refuelAtStation();
      else startSurvey(target);
    }
  }
  if (consumePressed('KeyT')) callTug(Ship);
}

/* Screenshot staging: deterministic mid-game scenes, built with the game's own
   survey and scan code paths, so the shots are real renders of the game. */
function seedShot(n) {
  startExpedition();
  if (n === 1) {
    /* Cover: the Kestrel closing on volcanic Ember Cauldron, scan pulse out. */
    Ship.x = 760; Ship.y = 700; Ship.angle = -2.4;
    World.sites[0].revealed = true; World.sites[0].revealT = 60;
    World.sites[1].revealed = true; World.sites[1].revealT = 60;
    World.scan = { x: Ship.x, y: Ship.y, t: 0.7 };
  } else if (n === 2) {
    ['ember', 'tideglass', 'rust', 'night'].forEach(function (id) {
      var site = World.sites.find(function (s) { return s.id === id; });
      if (site) completeSurvey(site);
    });
    World.banner = null;
    World.fuel = 62;
    Ship.x = 2620; Ship.y = 1650; Ship.vx = 60; Ship.vy = -30; Ship.angle = -2.2;
    World.sites.forEach(function (s) { if (!s.surveyed) { s.revealed = true; s.revealT = 60; } });
    World.scan = { x: Ship.x, y: Ship.y, t: 0.55 };
    addLog('Thornvault on the scope — ringed world, green canopy below.');
  } else if (n === 3) {
    ['ember', 'tideglass', 'rust', 'night', 'mawar', 'sari'].forEach(function (id) {
      var site = World.sites.find(function (s) { return s.id === id; });
      if (site) completeSurvey(site);
    });
    World.banner = null;
    var choir = World.sites.find(function (s) { return s.id === 'choir'; });
    choir.revealed = true; choir.revealT = 60;
    Ship.x = choir.x + choir.r + 26; Ship.y = choir.y + 10; Ship.vx = 0; Ship.vy = 0;
    Ship.angle = Math.PI;
    World.survey = { site: choir, t: 1.4 };
    addLog('Docked at Pale Choir. Survey running — the crystals are humming.');
  }
}

function loop(t) {
  requestAnimationFrame(loop);
  var dt = Math.min(0.05, (t - lastT) / 1000 || 0);
  lastT = t;
  var time = t / 1000;
  handleInput(dt);
  if (World.status === 'playing') {
    stepShip(dt);
    updateWorld(dt);
  }
  drawGame(Ctx, time);
  drawMinimap(Mini);
  updateHud();
  updateBanner();
  endFrameInput();
}

function init() {
  Canvas = $('game');
  Ctx = Canvas.getContext('2d');
  Mini = $('minimap');
  resetWorld();
  resetShip();
  buildBackground();
  setupInput(Canvas);
  renderLog(false);
  $('launchBtn').addEventListener('click', function () { startExpedition(); });
  $('againBtn').addEventListener('click', function () { startExpedition(); });
  window.addEventListener('resize', fitStage);
  fitStage();
  var params = new URLSearchParams(window.location.search);
  shotMode = parseInt(params.get('shot') || '0', 10);
  if (shotMode >= 1 && shotMode <= 3) seedShot(shotMode);
  requestAnimationFrame(loop);
}

document.addEventListener('DOMContentLoaded', init);
