'use strict';
/* Starlight Chart — world state: resources, the mission clock, the discovery log,
   surveys, refuels and rescues. No drawing here; render.js reads this state. */

var World = {
  status: 'title', /* title | playing | paused | over */
  overReason: '',
  fuel: SC.FUEL_MAX,
  ore: 0,
  water: 0,
  data: 0,
  clockLeft: SC.CLOCK_MINUTES, /* minutes left in the expedition window */
  elapsed: 0,                  /* mission minutes elapsed */
  surveyed: 0,
  log: [],
  scan: null,      /* { x, y, t } — expanding scan pulse, t seconds since fired */
  scanCooldown: 0,
  survey: null,    /* { site, t } — survey in progress, t seconds elapsed */
  banner: null,    /* { title, sub, t } — centre-screen announcement */
  tug: null,       /* { t } — rescue tow in progress */
  sites: []
};

function resetWorld() {
  World.status = 'title';
  World.overReason = '';
  World.fuel = SC.FUEL_MAX;
  World.ore = 0;
  World.water = 0;
  World.data = 0;
  World.clockLeft = SC.CLOCK_MINUTES;
  World.elapsed = 0;
  World.surveyed = 0;
  World.log = [];
  World.scan = null;
  World.scanCooldown = 0;
  World.survey = null;
  World.banner = null;
  World.tug = null;
  World.sites = SC.SITES.map(function (s) {
    return { id: s.id, name: s.name, kind: s.kind, x: s.x, y: s.y, r: s.r,
      color: s.color, ring: s.ring, resource: s.resource, blurb: s.blurb,
      surveyed: false, revealed: false, revealT: 0 };
  });
}

function missionStamp() {
  var m = Math.floor(World.elapsed);
  var hh = String(Math.floor(m / 60)).padStart(2, '0');
  var mm = String(m % 60).padStart(2, '0');
  return 'T+' + hh + ':' + mm;
}

function addLog(text, fresh) {
  World.log.push({ stamp: missionStamp(), text: text });
  if (World.log.length > 40) World.log.shift();
  renderLog(fresh !== false);
}

function spendClock(minutes) {
  World.elapsed += minutes;
  World.clockLeft -= minutes;
  if (World.clockLeft <= 0) {
    World.clockLeft = 0;
    endExpedition('window');
  }
}

function showBanner(title, sub, seconds) {
  World.banner = { title: title, sub: sub || '', t: 0, life: seconds || 3.2 };
}

function computeScore() {
  return World.surveyed * 100 + World.data * 5 + World.ore * 2 + World.water * 2;
}

/* Fire a scan pulse from the ship. Reveals nearby sites for a while. */
function fireScan(x, y) {
  if (World.status !== 'playing' || World.scanCooldown > 0) return false;
  if (World.fuel < SC.SCAN_FUEL) {
    showBanner('NOT ENOUGH FUEL', 'Dock at Waystation Halcyon to refuel.', 2.5);
    return false;
  }
  World.fuel -= SC.SCAN_FUEL;
  spendClock(SC.SCAN_MINUTES);
  World.scan = { x: x, y: y, t: 0 };
  World.scanCooldown = SC.SCAN_COOLDOWN;
  var found = 0;
  World.sites.forEach(function (site) {
    var d = Math.hypot(site.x - x, site.y - y);
    if (d < SC.SCAN_RADIUS + site.r) {
      if (!site.revealed) found++;
      site.revealed = true;
      site.revealT = SC.SCAN_REVEAL_SECONDS;
    }
  });
  AudioSys.ping();
  if (found > 0) addLog('Scan pulse: ' + found + ' new contact' + (found > 1 ? 's' : '') + ' on the scope.');
  return true;
}

/* Begin a survey of a site the ship is docked at. Completes in surveyStep.
   Docking at a site reveals it: a pilot close enough to survey can see it. */
function startSurvey(site) {
  if (World.survey) return;
  site.revealed = true;
  site.revealT = SC.SCAN_REVEAL_SECONDS;
  World.survey = { site: site, t: 0 };
  AudioSys.surveyStart();
}

/* Finish a survey: resources in, log entry, banner, maybe expedition complete. */
function completeSurvey(site) {
  var res = site.resource;
  World.ore += res.ore;
  World.water += res.water;
  World.data += res.data;
  site.surveyed = true;
  site.revealed = true;
  World.surveyed++;
  spendClock(SC.SURVEY_MINUTES);
  var gains = [];
  if (res.ore) gains.push('+' + res.ore + ' ore');
  if (res.water) gains.push('+' + res.water + ' water');
  if (res.data) gains.push('+' + res.data + ' data');
  addLog('Surveyed ' + site.name + ': ' + gains.join(', ') + '.');
  addLog('“' + site.blurb + '”');
  showBanner(site.name.toUpperCase(), gains.join('  ·  ') + '  —  ' + site.blurb, 3.6);
  AudioSys.discovery();
  if (World.surveyed >= World.sites.length) endExpedition('complete');
}

/* Dock at the waystation: full refuel, costs mission time. */
function refuelAtStation() {
  World.fuel = SC.FUEL_MAX;
  spendClock(SC.REFUEL_MINUTES);
  addLog('Docked at Waystation Halcyon: tanks full, hull checked.');
  showBanner('WAYSTATION HALCYON', 'Tanks full — the Reach waits.', 2.8);
  AudioSys.dock();
}

/* Rescue tow: the tug drags a stranded ship back to the station. */
function callTug(ship) {
  if (World.status !== 'playing' || World.tug) return;
  if (World.fuel > 0) return;
  var cost = Math.min(SC.TUG_ORE_COST, World.ore);
  World.ore -= cost;
  World.tug = { t: 0 };
  addLog('Tug dispatched from Halcyon' + (cost > 0 ? ' (' + cost + ' ore)' : ' — first rescue is on the house') + '.');
  showBanner('TUG INBOUND', 'Hold position. Halcyon is coming to get you.', 3);
  AudioSys.tug();
}

function endExpedition(reason) {
  if (World.status === 'over') return;
  World.status = 'over';
  World.overReason = reason;
  AudioSys.end(reason === 'complete');
  showEndcard();
}

/* Per-frame world update: clock, scan pulse, survey progress, tug, reveals. */
function updateWorld(dt) {
  if (World.status !== 'playing') return;
  World.elapsed += dt / 60;
  World.clockLeft -= dt / 60;
  if (World.clockLeft <= 0) {
    World.clockLeft = 0;
    endExpedition('window');
    return;
  }
  if (World.scanCooldown > 0) World.scanCooldown -= dt;
  if (World.scan) {
    World.scan.t += dt;
    if (World.scan.t > 1.4) World.scan = null;
  }
  World.sites.forEach(function (site) {
    if (site.revealT > 0) site.revealT -= dt;
  });
  if (World.banner) {
    World.banner.t += dt;
    if (World.banner.t > World.banner.life) World.banner = null;
  }
  if (World.survey) {
    World.survey.t += dt;
    if (World.survey.t >= SC.SURVEY_SECONDS) {
      var site = World.survey.site;
      World.survey = null;
      completeSurvey(site);
    }
  }
  if (World.tug) {
    World.tug.t += dt;
    var station = World.sites[0];
    Ship.x += (station.x - Ship.x) * Math.min(1, dt * 0.9);
    Ship.y += (station.y - Ship.y + 150) * Math.min(1, dt * 0.9);
    Ship.vx = 0; Ship.vy = 0;
    if (World.tug.t >= 2.2) {
      World.tug = null;
      World.fuel = SC.FUEL_MAX;
      spendClock(SC.TUG_MINUTES);
      addLog('Tug delivered the Kestrel to Halcyon. Tanks full.');
      showBanner('BACK AT HALCYON', 'Tanks full — the Reach waits.', 2.8);
    }
  }
}
