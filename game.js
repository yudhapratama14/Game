/* =============================================
   PEENES Z — GAME ENGINE v2
   Fixed: chain spawn, Kataka shooter, bright colors
   ============================================= */

'use strict';

// ── CONSTANTS ──────────────────────────────────
const BALL_RADIUS = 18;

const COLORS = [
  { id: 0, fill: '#ff3cac', glow: '#ff3cac', name: 'pink'   },
  { id: 1, fill: '#00f5ff', glow: '#00f5ff', name: 'cyan'   },
  { id: 2, fill: '#ffdd00', glow: '#ffdd00', name: 'yellow' },
  { id: 3, fill: '#39ff14', glow: '#39ff14', name: 'lime'   },
  { id: 4, fill: '#ff6b00', glow: '#ff6b00', name: 'orange' },
  { id: 5, fill: '#cc44ff', glow: '#cc44ff', name: 'purple' },
];

const MESSAGES_COMBO = [
  'AYOOO 🔥', 'GILA NIH 💀', 'NO CAP 🧢', 'SLAY! 💅',
  'BESTIE! ✨', 'FRFR 💯', 'EZ CLAP 🫰', 'UNREAL 🤯',
  'W BANGET 🏆', 'BUSETT 😤'
];
const MESSAGES_GAMEOVER = [
  'better luck next time 💅',
  'skill issue bestie 😭',
  'try again lah cmon',
  'almost! jangan nyerah',
  'touch grass dulu? 🌿',
];

// ── UTILS ──────────────────────────────────────
const $ = id => document.getElementById(id);
const rand    = (a, b) => Math.random() * (b - a) + a;
const randInt = (a, b) => Math.floor(rand(a, b + 1));

// ── PATH BUILDER ───────────────────────────────
// index 0 = END (skull, left side), index last = ENTRY (right side)
// Marbles enter from the right (high index) and march toward index 0
function buildPath(W, H) {
  const path  = [];
  const steps = 500;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);               // 0 = skull, 1 = entry
    const x = W * 0.08 + t * W * 0.84;       // skull-left → entry-right
    const y = H * 0.35 + Math.sin(t * Math.PI * 2.8) * H * 0.26;
    path.push({ x, y });
  }
  return path;
}

// Walk backward (toward skull, decreasing index) by `dist` pixels
function walkBack(path, fromIdx, dist) {
  let rem = dist, idx = fromIdx;
  while (rem > 0 && idx > 0) {
    const dx = path[idx].x - path[idx-1].x;
    const dy = path[idx].y - path[idx-1].y;
    rem -= Math.sqrt(dx*dx + dy*dy);
    idx--;
  }
  return Math.max(0, idx);
}

// ── GAME CLASS ─────────────────────────────────
class Game {
  constructor() {
    this.canvas     = $('game-canvas');
    this.ctx        = this.canvas.getContext('2d');
    this.nextCanvas = $('next-canvas');
    this.nextCtx    = this.nextCanvas.getContext('2d');

    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('mousemove', e => this.onMouseMove(e));
    this.canvas.addEventListener('click',     e => this.onShoot(e));
    this.canvas.addEventListener('touchmove', e => { e.preventDefault(); this.onMouseMove(e.touches[0]); }, { passive:false });
    this.canvas.addEventListener('touchend',  e => { e.preventDefault(); this.onShoot(e.changedTouches[0]); });

    $('btn-pause').addEventListener('click',  () => this.pause());
    $('btn-resume').addEventListener('click', () => this.resume());
    $('btn-quit').addEventListener('click',   () => { this.stop(); showScreen('menu'); });
    $('btn-retry').addEventListener('click',  () => this.start());
    $('btn-menu').addEventListener('click',   () => { this.stop(); showScreen('menu'); });

    this.raf   = null;
    this.state = 'idle';
    this.angle = -Math.PI / 2;
  }

  resize() {
    const W = window.innerWidth;
    const H = window.innerHeight - 60;
    this.canvas.width  = W;
    this.canvas.height = H;
    this.W = W; this.H = H;
    // Kataka sits at center
    this.shooterX = W / 2;
    this.shooterY = H / 2;
    this.path = buildPath(W, H);
  }

  // ── LIFECYCLE ────────────────────────────────
  start() {
    this.stop();
    showScreen('game');

    this.score      = 0;
    this.level      = 1;
    this.combo      = 1;
    this.comboTimer = 0;
    this.highScore  = parseInt(localStorage.getItem('pz_hs') || '0');

    this.chain       = [];
    this.projectiles = [];
    // leadIdx: path index of front (head) marble. Decreases over time toward 0 (skull)
    this.leadIdx     = this.path.length - 1;
    this.speed       = 0.18;

    this.currentColor = this.randColor();
    this.nextColor    = this.randColor();

    this.spawnChain(14);
    this.updateHUD();
    this.drawNextBall();

    this.state    = 'playing';
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(ts => this.loop(ts));
  }

  stop() {
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    this.state = 'idle';
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    showScreen('pause');
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state    = 'playing';
    this.lastTime = performance.now();
    hideScreen('pause');
    this.raf = requestAnimationFrame(ts => this.loop(ts));
  }

  // ── LOOP ─────────────────────────────────────
  loop(ts) {
    if (this.state !== 'playing') return;
    const dt = Math.min(ts - this.lastTime, 50);
    this.lastTime = ts;
    this.update(dt);
    this.draw();
    this.raf = requestAnimationFrame(t => this.loop(t));
  }

  // ── UPDATE ───────────────────────────────────
  update(dt) {
    // Combo decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) { this.combo = 1; this.updateHUD(); }
    }

    // Advance chain (leadIdx walks toward 0)
    if (this.chain.length > 0) {
      this.leadIdx = Math.max(0, this.leadIdx - this.speed);
      this.syncChain();

      // Game over when front marble reaches skull
      if (this.chain[0].pathIdx <= 3) {
        this.triggerGameOver(); return;
      }
    }

    // Move projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt * 0.06;
      p.y += p.vy * dt * 0.06;

      if (p.x < -50 || p.x > this.W + 50 || p.y < -50 || p.y > this.H + 50) {
        this.projectiles.splice(i, 1); continue;
      }

      let hit = false;
      for (let j = 0; j < this.chain.length; j++) {
        const m = this.chain[j];
        const dx = p.x - m.x, dy = p.y - m.y;
        if (dx*dx + dy*dy < (BALL_RADIUS * 1.95) ** 2) {
          const at = this.resolveInsert(p, j);
          this.insertBall(at, p.colorId);
          this.projectiles.splice(i, 1);
          this.checkMatches(at);
          hit = true; break;
        }
      }
      if (hit) continue;
    }

    // Chain cleared → level up
    if (this.chain.length === 0 && this.projectiles.length === 0) {
      this.levelUp();
    }

    // Speed ramp
    this.speed = 0.18 + (this.level - 1) * 0.04;
  }

  // ── CHAIN MANAGEMENT ─────────────────────────
  spawnChain(count) {
    const numColors = Math.min(2 + this.level, COLORS.length);
    this.chain      = [];

    // Place marbles starting from the entry (end of path array) and
    // spacing them physically along the path (higher index = closer to entry)
    const SPACING = BALL_RADIUS * 2.3;
    const startIdx = this.path.length - 1;
    this.leadIdx   = startIdx;

    let curIdx = startIdx;
    for (let i = 0; i < count; i++) {
      const colorId = randInt(0, numColors - 1);
      const pt = this.path[curIdx];
      this.chain.push({ pathIdx: curIdx, colorId, x: pt.x, y: pt.y });

      // Walk even further back along path (toward higher indices) for next marble
      // But we're already at max; marbles trail BEHIND (toward skull = lower index)
      // So next marble is at lower pathIdx
      curIdx = walkBack(this.path, curIdx, SPACING);
    }

    // chain[0] = front (head), chain[last] = tail
    // leadIdx is the pathIdx of chain[0]
    this.leadIdx = this.chain[0].pathIdx;
  }

  syncChain() {
    if (this.chain.length === 0) return;

    // Front marble
    const frontIdx        = Math.max(0, Math.round(this.leadIdx));
    this.chain[0].pathIdx = frontIdx;
    const fp              = this.path[frontIdx];
    this.chain[0].x = fp.x; this.chain[0].y = fp.y;

    // Trailing marbles spaced behind
    const SPACING = BALL_RADIUS * 2.3;
    for (let i = 1; i < this.chain.length; i++) {
      const tIdx            = walkBack(this.path, this.chain[i-1].pathIdx, SPACING);
      this.chain[i].pathIdx = tIdx;
      const tp              = this.path[tIdx];
      this.chain[i].x = tp.x; this.chain[i].y = tp.y;
    }
  }

  resolveInsert(proj, hitIdx) {
    if (hitIdx === 0) return 0;
    if (hitIdx >= this.chain.length - 1) return this.chain.length;
    // Insert before or after based on which side the projectile came from
    const prev = this.chain[hitIdx - 1];
    const dp   = (proj.x - prev.x)**2 + (proj.y - prev.y)**2;
    const dh   = (proj.x - this.chain[hitIdx].x)**2 + (proj.y - this.chain[hitIdx].y)**2;
    return dp < dh ? hitIdx : hitIdx + 1;
  }

  insertBall(at, colorId) {
    const refIdx = this.chain[Math.min(at, this.chain.length - 1)]?.pathIdx
                ?? Math.round(this.leadIdx);
    const pt = this.path[Math.max(0, refIdx)];
    this.chain.splice(at, 0, { pathIdx: refIdx, colorId, x: pt.x, y: pt.y });
  }

  checkMatches(insertedIdx) {
    if (!this.chain.length) return;
    const colorId = this.chain[insertedIdx]?.colorId;
    if (colorId === undefined) return;

    let start = insertedIdx, end = insertedIdx;
    while (start > 0 && this.chain[start - 1].colorId === colorId) start--;
    while (end < this.chain.length - 1 && this.chain[end + 1].colorId === colorId) end++;

    if (end - start + 1 >= 3) {
      const mid = Math.floor((start + end) / 2);
      const mx  = this.chain[mid]?.x ?? this.W / 2;
      const my  = this.chain[mid]?.y ?? this.H / 2;
      this.chain.splice(start, end - start + 1);

      const pts       = (end - start + 1) * 50 * this.combo;
      this.score     += pts;
      this.combo      = Math.min(this.combo + 1, 10);
      this.comboTimer = 3000;
      this.updateHUD();
      this.showPopup(mx, my - 20, '+' + pts, '#ffdd00');
      if (this.combo >= 3) {
        const msg = MESSAGES_COMBO[Math.min(this.combo - 3, MESSAGES_COMBO.length - 1)];
        this.showPopup(mx, my - 62, msg, '#ff3cac');
      }
      if (this.chain.length > 0) {
        const ni = Math.min(start, this.chain.length - 1);
        setTimeout(() => this.checkMatches(ni), 80);
      }
    }
  }

  // ── SHOOT ────────────────────────────────────
  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mx = (e.clientX ?? e.pageX) - rect.left;
    const my = (e.clientY ?? e.pageY) - rect.top;
    this.angle = Math.atan2(my - this.shooterY, mx - this.shooterX);
  }

  onShoot(e) {
    if (this.state !== 'playing') return;
    const spd = 14;
    this.projectiles.push({
      x: this.shooterX, y: this.shooterY,
      vx: Math.cos(this.angle) * spd,
      vy: Math.sin(this.angle) * spd,
      colorId: this.currentColor,
    });
    this.currentColor = this.nextColor;
    this.nextColor    = this.randColor();
    this.drawNextBall();
  }

  // ── LEVEL UP ─────────────────────────────────
  levelUp() {
    this.level++;
    this.updateHUD();
    $('levelup-num').textContent = this.level;
    showScreen('levelup');
    setTimeout(() => {
      hideScreen('levelup');
      this.spawnChain(12 + this.level * 2);
    }, 1800);
  }

  // ── GAME OVER ────────────────────────────────
  triggerGameOver() {
    this.state = 'gameover';
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('pz_hs', this.highScore);
    }
    $('go-score').textContent       = this.score;
    $('go-level').textContent       = this.level;
    $('go-highscore').textContent   = this.highScore;
    $('menu-highscore').textContent = this.highScore;
    $('go-message').textContent     = MESSAGES_GAMEOVER[randInt(0, MESSAGES_GAMEOVER.length - 1)];
    showScreen('gameover');
  }

  // ── HUD ──────────────────────────────────────
  updateHUD() {
    $('hud-score').textContent = this.score;
    $('hud-combo').textContent = 'x' + this.combo;
    $('hud-level').textContent = this.level;
  }

  showPopup(x, y, text, color) {
    const el       = document.createElement('div');
    el.className   = 'popup';
    el.textContent = text;
    el.style.left  = x + 'px';
    el.style.top   = (y + 60) + 'px';
    el.style.color = color || '#fff';
    $('popups').appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }

  // ── DRAW ─────────────────────────────────────
  draw() {
    const { ctx, W, H } = this;
    ctx.clearRect(0, 0, W, H);

    // Background
    const bg = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W,H)*0.8);
    bg.addColorStop(0, '#1a0e2e');
    bg.addColorStop(1, '#080612');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    this.drawTrack(ctx);
    // Chain back to front
    for (let i = this.chain.length - 1; i >= 0; i--) {
      const m = this.chain[i];
      this.drawBall(ctx, m.x, m.y, m.colorId);
    }
    // Projectiles
    for (const p of this.projectiles) this.drawBall(ctx, p.x, p.y, p.colorId);
    // Kataka + aim
    this.drawAim(ctx);
    this.drawKataka(ctx);
  }

  drawTrack(ctx) {
    if (this.path.length < 2) return;
    ctx.save();

    const drawLine = (width, style) => {
      ctx.beginPath();
      ctx.moveTo(this.path[0].x, this.path[0].y);
      for (let i = 1; i < this.path.length; i++) ctx.lineTo(this.path[i].x, this.path[i].y);
      ctx.strokeStyle = style;
      ctx.lineWidth   = width;
      ctx.lineCap     = 'round';
      ctx.lineJoin    = 'round';
      ctx.stroke();
    };

    drawLine(BALL_RADIUS * 2 + 10, 'rgba(255,255,255,0.025)');  // outer glow
    drawLine(BALL_RADIUS * 2,      'rgba(140,80,255,0.12)');    // groove fill
    drawLine(2,                    'rgba(255,255,255,0.10)');    // center line

    ctx.restore();

    // Skull at start (index 0 = left)
    const ep = this.path[0];
    ctx.save();
    ctx.font         = '30px serif';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor  = '#ff0044';
    ctx.shadowBlur   = 18;
    ctx.fillText('💀', ep.x, ep.y);
    ctx.restore();
  }

  // ── KATAKA FROG ──────────────────────────────
  drawKataka(ctx) {
    const x = this.shooterX;
    const y = this.shooterY;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.angle + Math.PI / 2);

    const R = 26;

    // Shadow/glow ring
    ctx.shadowColor = '#22cc66';
    ctx.shadowBlur  = 28;
    ctx.beginPath();
    ctx.arc(0, 0, R + 12, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(34,204,102,0.25)';
    ctx.lineWidth   = 3;
    ctx.stroke();

    // Body
    const bGrad = ctx.createRadialGradient(-5, -5, 2, 0, 0, R);
    bGrad.addColorStop(0, '#a0ffbb');
    bGrad.addColorStop(0.5, '#1ecc55');
    bGrad.addColorStop(1,   '#0a6628');
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = bGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    // Eyes
    ctx.shadowBlur  = 10;
    ctx.shadowColor = '#ffffff';
    [[-10, -14], [10, -14]].forEach(([ex, ey]) => {
      ctx.beginPath();
      ctx.arc(ex, ey, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 1.5, ey + 1.5, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#111';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex, ey - 1, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    });

    // Smile
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(0, -2, 9, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = '#0a5520';
    ctx.lineWidth   = 2;
    ctx.stroke();

    // Ball held in mouth
    const col  = COLORS[this.currentColor] || COLORS[0];
    const ballY = 18;
    ctx.shadowColor = col.glow;
    ctx.shadowBlur  = 22;
    const ballGrad = ctx.createRadialGradient(-4, ballY - 4, 1, 0, ballY, BALL_RADIUS);
    ballGrad.addColorStop(0, lighten(col.fill, 0.5));
    ballGrad.addColorStop(0.6, col.fill);
    ballGrad.addColorStop(1,   darken(col.fill, 0.4));
    ctx.beginPath();
    ctx.arc(0, ballY, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = ballGrad;
    ctx.fill();

    ctx.shadowBlur = 0;
    const sGrad = ctx.createRadialGradient(-5, ballY - 5, 0, -5, ballY - 5, BALL_RADIUS * 0.6);
    sGrad.addColorStop(0, 'rgba(255,255,255,0.5)');
    sGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sGrad;
    ctx.fill();

    ctx.restore();
  }

  drawAim(ctx) {
    const { shooterX: x, shooterY: y, angle: a } = this;
    ctx.save();
    ctx.setLineDash([8, 14]);
    ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    ctx.lineWidth   = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 55, y + Math.sin(a) * 55);
    ctx.lineTo(x + Math.cos(a) * 240, y + Math.sin(a) * 240);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  drawBall(ctx, x, y, colorId) {
    const col = COLORS[colorId] || COLORS[0];
    ctx.save();
    ctx.shadowColor = col.glow;
    ctx.shadowBlur  = 22;

    const g = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, BALL_RADIUS);
    g.addColorStop(0, lighten(col.fill, 0.5));
    g.addColorStop(0.55, col.fill);
    g.addColorStop(1,    darken(col.fill, 0.4));
    ctx.beginPath();
    ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.shadowBlur = 0;
    const sg = ctx.createRadialGradient(x - 6, y - 6, 0, x - 6, y - 6, BALL_RADIUS * 0.65);
    sg.addColorStop(0, 'rgba(255,255,255,0.55)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  drawNextBall() {
    const ctx = this.nextCtx;
    ctx.clearRect(0, 0, 60, 60);
    this.drawBall(ctx, 30, 30, this.nextColor);
  }

  randColor() {
    return randInt(0, Math.min(2 + this.level, COLORS.length) - 1);
  }
}

// ── COLOR HELPERS ──────────────────────────────
function hexToRgb(hex) {
  hex = hex.replace('#','');
  if (hex.length === 3) hex = hex.split('').map(c=>c+c).join('');
  const n = parseInt(hex, 16);
  return [(n>>16)&255, (n>>8)&255, n&255];
}
function rgbToHex(r,g,b) {
  return '#' + [r,g,b].map(v => Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
}
function lighten(hex, amt) {
  if (hex.length < 4) return hex;
  const [r,g,b] = hexToRgb(hex);
  return rgbToHex(r+(255-r)*amt, g+(255-g)*amt, b+(255-b)*amt);
}
function darken(hex, amt) {
  if (hex.length < 4) return hex;
  const [r,g,b] = hexToRgb(hex);
  return rgbToHex(r*(1-amt), g*(1-amt), b*(1-amt));
}

// ── SCREEN MANAGEMENT ──────────────────────────
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => {
    if (!s.classList.contains('overlay-screen')) s.classList.remove('active');
  });
  const el = $('screen-' + name);
  if (el) el.classList.add('active');
}
function hideScreen(name) {
  const el = $('screen-' + name);
  if (el) el.classList.remove('active');
}

// ── BOOT ───────────────────────────────────────
const game = new Game();
$('btn-play').addEventListener('click', () => game.start());
$('btn-how').addEventListener('click',  () => showScreen('how'));
$('btn-back').addEventListener('click', () => showScreen('menu'));
$('menu-highscore').textContent = localStorage.getItem('pz_hs') || '0';
showScreen('menu');
