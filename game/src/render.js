'use strict';
/* Starlight Chart — all drawing: the nebula backdrop, planets, the Kestrel,
   scan and survey effects, the minimap, and the DOM HUD and log.
   Drawing reads World and Ship; it never changes game state. */

var bgCanvas = null;
var particles = [];

function buildBackground() {
  bgCanvas = document.createElement('canvas');
  bgCanvas.width = SC.WORLD_W;
  bgCanvas.height = SC.WORLD_H;
  var b = bgCanvas.getContext('2d');
  var g = b.createLinearGradient(0, 0, SC.WORLD_W, SC.WORLD_H);
  g.addColorStop(0, '#070b1d');
  g.addColorStop(0.5, '#0a1030');
  g.addColorStop(1, '#050914');
  b.fillStyle = g;
  b.fillRect(0, 0, SC.WORLD_W, SC.WORLD_H);
  var nebulae = [
    [700, 600, 900, '88, 60, 160', 0.20], [2600, 500, 800, '20, 120, 140', 0.16],
    [2400, 2000, 1000, '160, 90, 40', 0.14], [900, 2100, 850, '40, 90, 160', 0.16],
    [1700, 1300, 1100, '120, 60, 120', 0.12], [3100, 1300, 700, '30, 110, 90', 0.14]
  ];
  nebulae.forEach(function (n) {
    var rg = b.createRadialGradient(n[0], n[1], 0, n[0], n[1], n[2]);
    rg.addColorStop(0, 'rgba(' + n[3] + ',' + n[4] + ')');
    rg.addColorStop(1, 'rgba(' + n[3] + ',0)');
    b.fillStyle = rg;
    b.fillRect(n[0] - n[2], n[1] - n[2], n[2] * 2, n[2] * 2);
  });
  var rnd = mulberry32(20261204);
  for (var i = 0; i < 900; i++) {
    var x = rnd() * SC.WORLD_W, y = rnd() * SC.WORLD_H;
    var r = rnd() * 1.6 + 0.3;
    var a = 0.25 + rnd() * 0.65;
    b.fillStyle = rnd() > 0.85 ? 'rgba(255, 214, 140,' + a + ')' : 'rgba(220, 232, 255,' + a + ')';
    b.beginPath();
    b.arc(x, y, r, 0, Math.PI * 2);
    b.fill();
  }
  for (var j = 0; j < 26; j++) {
    var sx = rnd() * SC.WORLD_W, sy = rnd() * SC.WORLD_H;
    b.strokeStyle = 'rgba(255,255,255,0.5)';
    b.lineWidth = 1;
    b.beginPath();
    b.moveTo(sx - 5, sy); b.lineTo(sx + 5, sy);
    b.moveTo(sx, sy - 5); b.lineTo(sx, sy + 5);
    b.stroke();
  }
}

/* Deterministic tiny PRNG so the backdrop is the same every run. */
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function spawnThrust(x, y, angle) {
  if (particles.length > 220) return;
  particles.push({ x: x, y: y, vx: -Math.cos(angle) * 90 + (Math.random() - 0.5) * 40,
    vy: -Math.sin(angle) * 90 + (Math.random() - 0.5) * 40, life: 0.45, max: 0.45,
    size: 2 + Math.random() * 2.5, color: Math.random() > 0.5 ? '255,180,80' : '255,220,140' });
}

function spawnBurst(x, y, color, n) {
  for (var i = 0; i < (n || 14); i++) {
    var a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
    particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.7, max: 0.7, size: 1.5 + Math.random() * 2.5, color: color || '127,212,255' });
  }
}

function camera() {
  var cx = Math.max(0, Math.min(SC.WORLD_W - SC.VIEW_W, Ship.x - SC.VIEW_W / 2));
  var cy = Math.max(0, Math.min(SC.WORLD_H - SC.VIEW_H, Ship.y - SC.VIEW_H / 2));
  return { x: cx, y: cy };
}

function drawSite(ctx, site, cam, time) {
  var x = site.x - cam.x, y = site.y - cam.y;
  if (x < -160 || x > SC.VIEW_W + 160 || y < -160 || y > SC.VIEW_H + 160) return;
  var revealed = site.revealed || site.surveyed;
  if (site.kind === 'anomaly') {
    ctx.save();
    ctx.strokeStyle = revealed ? site.color : 'rgba(160,170,200,0.55)';
    ctx.setLineDash([6, 7]);
    ctx.lineDashOffset = -time * 12;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, site.r + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    var ag = ctx.createRadialGradient(x, y, 0, x, y, site.r);
    ag.addColorStop(0, site.color + 'cc');
    ag.addColorStop(0.6, site.color + '44');
    ag.addColorStop(1, site.color + '00');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(x, y, site.r, 0, Math.PI * 2);
    ctx.fill();
    if (site.id === 'sari') {
      var tg = ctx.createLinearGradient(x, y, x - 150, y - 90);
      tg.addColorStop(0, site.color + 'aa');
      tg.addColorStop(1, site.color + '00');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(x, y - 8); ctx.lineTo(x - 150, y - 90); ctx.lineTo(x, y + 8);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (site.kind === 'station') {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(255,217,138,0.14)';
    ctx.beginPath(); ctx.arc(0, 0, site.r + 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3;
    ctx.strokeRect(-14, -46, 28, 92);
    ctx.strokeRect(-46, -14, 92, 28);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#081020';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = (Math.floor(time * 2) % 2 === 0) ? '#ff5d5d' : '#ffd98a';
    ctx.beginPath(); ctx.arc(0, -52, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else {
    if (site.ring) {
      ctx.save();
      ctx.strokeStyle = 'rgba(220,200,160,0.75)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(x, y, site.r + 26, (site.r + 26) * 0.28, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    var halo = ctx.createRadialGradient(x, y, site.r * 0.7, x, y, site.r * 1.6);
    halo.addColorStop(0, site.color + '00');
    halo.addColorStop(0.75, site.color + '30');
    halo.addColorStop(1, site.color + '00');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x, y, site.r * 1.6, 0, Math.PI * 2); ctx.fill();
    var body = ctx.createRadialGradient(x - site.r * 0.35, y - site.r * 0.4, site.r * 0.1, x, y, site.r);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(0.25, site.color);
    body.addColorStop(1, '#0a0d18');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(x, y, site.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(5,8,18,0.35)';
    ctx.beginPath();
    ctx.arc(x + site.r * 0.28, y + site.r * 0.2, site.r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(x, y, site.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(5,8,18,0.45)';
    ctx.beginPath();
    ctx.arc(x + site.r * 0.55, y + site.r * 0.35, site.r * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  /* Label under the site. */
  ctx.font = '600 13px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  if (site.surveyed) {
    ctx.fillStyle = '#58d68a';
    ctx.fillText('✓ ' + site.name.toUpperCase() + ' — CHARTED', x, y + site.r + 34);
  } else if (revealed) {
    ctx.fillStyle = '#dfe8ff';
    ctx.fillText(site.name, x, y + site.r + 22);
    ctx.fillStyle = '#8fa3c8';
    ctx.font = '12px "Segoe UI", sans-serif';
    var res = site.resource;
    var parts = [];
    if (res.ore) parts.push(res.ore + ' ore');
    if (res.water) parts.push(res.water + ' water');
    if (res.data) parts.push(res.data + ' data');
    ctx.fillText(parts.join('  ·  '), x, y + site.r + 40);
  } else {
    ctx.fillStyle = 'rgba(160,170,200,0.8)';
    ctx.fillText('??? — unscanned', x, y + site.r + 22);
  }
  /* Survey progress ring. */
  if (World.survey && World.survey.site === site) {
    var frac = World.survey.t / SC.SURVEY_SECONDS;
    ctx.strokeStyle = 'rgba(127,212,255,0.25)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, site.r + 10, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#7fd4ff';
    ctx.beginPath(); ctx.arc(x, y, site.r + 10, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#7fd4ff';
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.fillText('SURVEYING… ' + Math.round(frac * 100) + '%', x, y - site.r - 18);
  }
}

function drawShip(ctx, cam, time) {
  var x = Ship.x - cam.x, y = Ship.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Ship.angle);
  if (Ship.thrusting) {
    var fl = 16 + Math.random() * 12;
    var fg = ctx.createLinearGradient(-14, 0, -14 - fl, 0);
    fg.addColorStop(0, 'rgba(255,220,140,0.95)');
    fg.addColorStop(0.5, 'rgba(255,140,60,0.75)');
    fg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-12, -5); ctx.lineTo(-14 - fl, 0); ctx.lineTo(-12, 5);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#eef4ff';
  ctx.strokeStyle = '#7fd4ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb454';
  ctx.beginPath(); ctx.arc(6, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawGame(ctx, time) {
  var cam = camera();
  ctx.clearRect(0, 0, SC.VIEW_W, SC.VIEW_H);
  if (bgCanvas) ctx.drawImage(bgCanvas, cam.x, cam.y, SC.VIEW_W, SC.VIEW_H, 0, 0, SC.VIEW_W, SC.VIEW_H);
  World.sites.forEach(function (site) { drawSite(ctx, site, cam, time); });
  if (World.scan) {
    var frac = World.scan.t / 1.4;
    var rr = 30 + frac * SC.SCAN_RADIUS;
    ctx.strokeStyle = 'rgba(127,212,255,' + (0.85 * (1 - frac)) + ')';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(World.scan.x - cam.x, World.scan.y - cam.y, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(127,212,255,0.12)';
    ctx.beginPath(); ctx.arc(World.scan.x - cam.x, World.scan.y - cam.y, SC.SCAN_RADIUS, 0, Math.PI * 2); ctx.stroke();
  }
  for (var i = particles.length - 1; i >= 0; i--) {
    var p = particles[i];
    p.life -= 1 / 60;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx / 60; p.y += p.vy / 60;
    ctx.fillStyle = 'rgba(' + p.color + ',' + (p.life / p.max) + ')';
    ctx.beginPath(); ctx.arc(p.x - cam.x, p.y - cam.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  drawShip(ctx, cam, time);
  /* Dock prompt. */
  if (World.status === 'playing' && !World.survey && !World.tug) {
    var target = dockTarget();
    if (target && shipSpeed() < SC.DOCK_SPEED_MAX) {
      ctx.font = '600 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd98a';
      var label = target.kind === 'station'
        ? 'Press E — dock at Waystation Halcyon to refuel'
        : 'Press E — dock and survey ' + target.name;
      ctx.fillText(label, SC.VIEW_W / 2, SC.VIEW_H - 64);
    } else if (target) {
      ctx.font = '600 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8fa3c8';
      ctx.fillText('Slow down to dock — speed ' + Math.round(shipSpeed()), SC.VIEW_W / 2, SC.VIEW_H - 64);
    }
  }
  if (World.status === 'playing' && World.fuel <= 0 && !World.tug) {
    ctx.font = '700 16px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9a5d';
    ctx.fillText('OUT OF FUEL — press T to call the tug from Halcyon', SC.VIEW_W / 2, SC.VIEW_H - 96);
  }
  if (World.status === 'paused') {
    ctx.fillStyle = 'rgba(3,5,12,0.55)';
    ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
    ctx.font = '700 34px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#dfe8ff';
    ctx.fillText('PAUSED — press P to resume', SC.VIEW_W / 2, SC.VIEW_H / 2);
  }
}

function drawMinimap(canvas) {
  var m = canvas.getContext('2d');
  m.clearRect(0, 0, canvas.width, canvas.height);
  m.fillStyle = 'rgba(8,14,32,0.9)';
  m.fillRect(0, 0, canvas.width, canvas.height);
  var sx = canvas.width / SC.WORLD_W, sy = canvas.height / SC.WORLD_H;
  m.strokeStyle = 'rgba(127,212,255,0.3)';
  m.strokeRect(4.5, 4.5, canvas.width - 9, canvas.height - 9);
  World.sites.forEach(function (site) {
    m.fillStyle = site.surveyed ? '#58d68a' : (site.revealed ? site.color : 'rgba(160,170,200,0.7)');
    m.beginPath();
    m.arc(site.x * sx, site.y * sy, site.kind === 'station' ? 4 : 3, 0, Math.PI * 2);
    m.fill();
  });
  m.save();
  m.translate(Ship.x * sx, Ship.y * sy);
  m.rotate(Ship.angle);
  m.fillStyle = '#ffffff';
  m.beginPath(); m.moveTo(6, 0); m.lineTo(-4, -3.5); m.lineTo(-4, 3.5); m.closePath(); m.fill();
  m.restore();
  m.fillStyle = '#8fa3c8';
  m.font = '9px "Segoe UI", sans-serif';
  m.textAlign = 'left';
  m.fillText('VERMILION REACH', 8, 14);
}

function updateHud() {
  var fuelFill = document.getElementById('fuelFill');
  var fuelText = document.getElementById('fuelText');
  var pct = Math.round(World.fuel);
  fuelFill.style.width = pct + '%';
  fuelFill.className = pct < 25 ? 'low' : '';
  fuelText.textContent = pct;
  document.getElementById('oreText').textContent = World.ore;
  document.getElementById('waterText').textContent = World.water;
  document.getElementById('dataText').textContent = World.data;
  var left = Math.max(0, Math.ceil(World.clockLeft));
  document.getElementById('clockText').textContent =
    String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
  document.getElementById('clockStat').className = 'stat' + (left < 60 ? ' warn' : '');
  document.getElementById('surveyText').textContent = World.surveyed + ' / ' + World.sites.length + ' sites charted';
}

function renderLog(fresh) {
  var list = document.getElementById('logList');
  var items = World.log.slice(-7);
  list.innerHTML = items.map(function (e, i) {
    var cls = (fresh && i === items.length - 1) ? ' class="fresh"' : '';
    return '<li' + cls + '><span class="t">' + e.stamp + '</span> ' + escapeHtml(e.text) + '</li>';
  }).join('');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function updateBanner() {
  var el = document.getElementById('banner');
  if (World.banner) {
    document.getElementById('bannerTitle').textContent = World.banner.title;
    document.getElementById('bannerSub').textContent = World.banner.sub;
    el.classList.add('show');
  } else {
    el.classList.remove('show');
  }
}
