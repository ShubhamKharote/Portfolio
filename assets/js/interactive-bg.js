/**
 * Dual-Mode Interactive Background Canvas (Sketch Artist & Gamer HUD)
 * Palette: #2C3531, #116466, #D9B08C, #FFCB9A, #D1E8E2
 * Modes: 'artist' (Calligraphic Ink Trail & Drafting Grid) | 'gamer' (Low-Poly Aim Shards & Tactical HUD)
 */
(function () {
  'use strict';

  const canvas = document.getElementById('interactive-bg');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MODE_KEY = 'sk_interactive_mode';

  let currentMode = localStorage.getItem(MODE_KEY) || 'artist';
  if (currentMode !== 'artist' && currentMode !== 'gamer') currentMode = 'artist';

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const mouse = {
    x: width * 0.5,
    y: height * 0.42,
    smoothX: width * 0.5,
    smoothY: height * 0.42,
    prevX: width * 0.5,
    prevY: height * 0.42,
    active: false,
    speed: 0
  };

  // Mode 1: Artist Sketch state
  const brushPoints = [];
  const inkFlecks = [];
  const sketchRings = [];

  // Mode 2: Gamer HUD state
  let shards = [];
  const hudWaves = [];
  const pixelSparks = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initShards();
  }

  function initShards() {
    const count = Math.max(24, Math.min(52, Math.floor((width * height) / 26000)));
    const colors = [
      'rgba(64, 224, 208, 0.58)',
      'rgba(0, 166, 147, 0.55)',
      'rgba(72, 209, 204, 0.5)',
      'rgba(130, 203, 178, 0.35)'
    ];
    shards = [];
    for (let i = 0; i < count; i++) {
      const baseSpeed = 0.25 + Math.random() * 0.45;
      const angle = Math.random() * Math.PI * 2;
      shards.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * baseSpeed,
        vy: Math.sin(angle) * baseSpeed,
        baseVx: Math.cos(angle) * baseSpeed,
        baseVy: Math.sin(angle) * baseSpeed,
        size: 8 + Math.random() * 14,
        sides: Math.random() > 0.45 ? 3 : 4,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        color: colors[i % colors.length]
      });
    }
  }

  function spawnArtistBurst(x, y) {
    sketchRings.push({
      x,
      y,
      radius: 10,
      maxRadius: 145,
      alpha: 0.72,
      sides: 6 + Math.floor(Math.random() * 3),
      rot: Math.random() * Math.PI
    });

    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.2 + Math.random() * 3.4;
      inkFlecks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 1.5 + Math.random() * 2.8,
        alpha: 0.9,
        warm: Math.random() > 0.35
      });
    }
  }

  function spawnGamerBurst(x, y) {
    hudWaves.push({
      x,
      y,
      radius: 8,
      maxRadius: 210,
      alpha: 0.8
    });

    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.2;
      const sp = 2.0 + Math.random() * 3.8;
      pixelSparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 3 + Math.random() * 3,
        alpha: 1
      });
    }

    for (let i = 0; i < shards.length; i++) {
      const s = shards[i];
      const dx = s.x - x;
      const dy = s.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 240) {
        const push = (1 - dist / 240) * 5.2;
        s.vx += (dx / dist) * push;
        s.vy += (dy / dist) * push;
      }
    }
  }

  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;

    if (!reducedMotion && currentMode === 'artist') {
      const dist = Math.hypot(mouse.x - mouse.prevX, mouse.y - mouse.prevY);
      if (dist > 3) {
        const thickness = Math.max(1.2, Math.min(5.2, 16 / (dist + 2.5)));
        brushPoints.push({
          x: mouse.x,
          y: mouse.y,
          px: mouse.prevX,
          py: mouse.prevY,
          width: thickness,
          alpha: 0.68,
          warm: Math.random() > 0.25
        });
        if (brushPoints.length > 90) brushPoints.shift();
        mouse.prevX = mouse.x;
        mouse.prevY = mouse.y;
      }
    }
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    mouse.active = false;
  });

  window.addEventListener('pointerdown', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.prevX = e.clientX;
    mouse.prevY = e.clientY;
    mouse.active = true;
    if (reducedMotion) return;

    if (currentMode === 'artist') {
      spawnArtistBurst(e.clientX, e.clientY);
    } else {
      spawnGamerBurst(e.clientX, e.clientY);
    }
  }, { passive: true });

  window.addEventListener('resize', resize);

  /* ------------------------------------------------------------------------
     Render Helpers
     ------------------------------------------------------------------------ */
  function drawWarmSpotlight() {
    const gx = mouse.smoothX;
    const gy = mouse.smoothY;
    const r = Math.max(width, height) * 0.34;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);

    if (currentMode === 'artist') {
      grad.addColorStop(0, mouse.active ? 'rgba(255, 203, 154, 0.11)' : 'rgba(217, 176, 140, 0.05)');
      grad.addColorStop(0.5, 'rgba(17, 100, 102, 0.09)');
      grad.addColorStop(1, 'rgba(16, 23, 22, 0)');
    } else {
      grad.addColorStop(0, mouse.active ? 'rgba(64, 224, 208, 0.18)' : 'rgba(0, 166, 147, 0.09)');
      grad.addColorStop(0.45, 'rgba(10, 126, 140, 0.16)');
      grad.addColorStop(1, 'rgba(4, 16, 18, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  function renderArtistMode(time) {
    // 1. Studio Sketchbook Drafting Grid (subtle crosshairs near mouse)
    const step = 56;
    const radius = 190;
    for (let x = step * 0.5; x < width; x += step) {
      for (let y = step * 0.5; y < height; y += step) {
        const dx = x - mouse.smoothX;
        const dy = y - mouse.smoothY;
        const dist = Math.hypot(dx, dy);

        if (mouse.active && dist < radius) {
          const p = 1 - dist / radius;
          ctx.strokeStyle = `rgba(255, 203, 154, ${(0.14 + p * 0.38).toFixed(3)})`;
          ctx.lineWidth = 1;
          const arm = 2.5 + p * 4;
          ctx.beginPath();
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(209, 232, 226, 0.09)';
          ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
        }
      }
    }

    // 2. Calligraphic Ink Brush Trail
    for (let i = brushPoints.length - 1; i >= 0; i--) {
      const pt = brushPoints[i];
      pt.alpha *= 0.955;
      if (pt.alpha < 0.02) {
        brushPoints.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = pt.warm
        ? `rgba(255, 203, 154, ${pt.alpha.toFixed(3)})`
        : `rgba(209, 232, 226, ${(pt.alpha * 0.7).toFixed(3)})`;
      ctx.lineWidth = pt.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.px, pt.py);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }

    // 3. Geometric Compass Sketch Rings on Click
    for (let i = sketchRings.length - 1; i >= 0; i--) {
      const ring = sketchRings[i];
      ring.radius += 3.2;
      ring.rot += 0.012;
      ring.alpha *= 0.95;
      if (ring.alpha < 0.02 || ring.radius > ring.maxRadius) {
        sketchRings.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = `rgba(217, 176, 140, ${ring.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let s = 0; s <= ring.sides; s++) {
        const a = ring.rot + (Math.PI * 2 * s) / ring.sides;
        const px = ring.x + Math.cos(a) * ring.radius;
        const py = ring.y + Math.sin(a) * ring.radius;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // 4. Ink Flecks
    for (let i = inkFlecks.length - 1; i >= 0; i--) {
      const f = inkFlecks[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vx *= 0.96;
      f.vy *= 0.96;
      f.alpha *= 0.94;
      if (f.alpha < 0.02) {
        inkFlecks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = f.warm
        ? `rgba(255, 203, 154, ${f.alpha.toFixed(3)})`
        : `rgba(17, 100, 102, ${f.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle floating pencil/brush orbit near cursor
    if (mouse.active && !reducedMotion) {
      const orbitR = 16 + Math.sin(time * 0.004) * 2;
      ctx.strokeStyle = 'rgba(255, 203, 154, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(mouse.smoothX, mouse.smoothY, orbitR, 0, Math.PI * 1.4);
      ctx.stroke();
    }
  }

  function renderGamerMode(time) {
    // 1. Subtle Tactical Grid Lines
    const gridStep = 84;
    ctx.strokeStyle = 'rgba(72, 209, 204, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 2. Low-Poly Interactive Aim Shards
    for (let i = 0; i < shards.length; i++) {
      const s = shards[i];
      if (!reducedMotion) {
        s.vx += (s.baseVx - s.vx) * 0.03;
        s.vy += (s.baseVy - s.vy) * 0.03;
        s.x += s.vx;
        s.y += s.vy;

        if (s.x < -30) s.x = width + 30;
        if (s.x > width + 30) s.x = -30;
        if (s.y < -30) s.y = height + 30;
        if (s.y > height + 30) s.y = -30;
      }

      const dx = mouse.smoothX - s.x;
      const dy = mouse.smoothY - s.y;
      const dist = Math.hypot(dx, dy);
      const locked = mouse.active && dist < 175;

      if (locked) {
        const targetAngle = Math.atan2(dy, dx);
        s.rot += (targetAngle - s.rot) * 0.14;

        const alpha = ((1 - dist / 175) * 0.5).toFixed(3);
        ctx.strokeStyle = `rgba(64, 224, 208, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(mouse.smoothX, mouse.smoothY);
        ctx.stroke();
      } else if (!reducedMotion) {
        s.rot += s.rotSpeed;
      }

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.strokeStyle = locked ? 'rgba(64, 224, 208, 0.92)' : s.color;
      ctx.fillStyle = locked ? 'rgba(0, 166, 147, 0.28)' : 'rgba(10, 32, 36, 0.42)';
      ctx.lineWidth = locked ? 1.6 : 1.1;

      ctx.beginPath();
      for (let k = 0; k < s.sides; k++) {
        const a = (Math.PI * 2 * k) / s.sides;
        const px = Math.cos(a) * s.size;
        const py = Math.sin(a) * s.size;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. Tactical Cursor Reticle
    if (mouse.active && !reducedMotion) {
      const r = 20;
      const spin = time * 0.0018;
      ctx.save();
      ctx.translate(mouse.smoothX, mouse.smoothY);
      ctx.strokeStyle = 'rgba(64, 224, 208, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, r, spin, spin + Math.PI * 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r, spin + Math.PI, spin + Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Hexagonal Pulse Shockwaves
    for (let i = hudWaves.length - 1; i >= 0; i--) {
      const w = hudWaves[i];
      w.radius += 5.2;
      w.alpha *= 0.94;
      if (w.alpha < 0.02 || w.radius > w.maxRadius) {
        hudWaves.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(72, 209, 204, ${w.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (Math.PI * 2 * k) / 6;
        const px = w.x + Math.cos(a) * w.radius;
        const py = w.y + Math.sin(a) * w.radius;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // 5. Pixel Sparks
    for (let i = pixelSparks.length - 1; i >= 0; i--) {
      const sp = pixelSparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.alpha *= 0.93;
      if (sp.alpha < 0.03) {
        pixelSparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(130, 203, 178, ${sp.alpha.toFixed(3)})`;
      ctx.fillRect(sp.x - sp.size * 0.5, sp.y - sp.size * 0.5, sp.size, sp.size);
    }
  }

  let rafId = null;

  function render(time) {
    mouse.smoothX += (mouse.x - mouse.smoothX) * 0.14;
    mouse.smoothY += (mouse.y - mouse.smoothY) * 0.14;

    ctx.clearRect(0, 0, width, height);
    drawWarmSpotlight();

    if (currentMode === 'artist') {
      renderArtistMode(time || 0);
    } else {
      renderGamerMode(time || 0);
    }

    rafId = window.requestAnimationFrame(render);
  }

  // Public Mode Switcher API
  window.setInteractiveMode = function (mode) {
    if (mode !== 'artist' && mode !== 'gamer') return;
    currentMode = mode;
    localStorage.setItem(MODE_KEY, mode);
    document.body.classList.toggle('theme-gamer', mode === 'gamer');

    const gamerTab = document.getElementById('nav-gamer-cave');
    if (gamerTab) {
      gamerTab.style.display = mode === 'gamer' ? 'flex' : 'none';
    }

    document.querySelectorAll('[data-bg-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-bg-mode') === mode);
    });

    window.dispatchEvent(new CustomEvent('sk:modechange', { detail: mode }));

    if (mode === 'artist' && document.body.getAttribute('data-page') === 'gamer') {
      window.location.href = 'index.html';
    }
  };

  window.getInteractiveMode = function () {
    return currentMode;
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(render);
    }
  });

  resize();
  rafId = requestAnimationFrame(render);
})();
