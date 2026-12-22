/**
 * Interactive Glyph Background (Vanilla JS High-FPS Port of Animate UI `GlyphBackground`)
 * - Dense monospace character grid (fontSize = 10px default) barely visible until lit
 * - Slowly drifting, organically morphing shape-glow fields
 * - Interactive cursor trail that wakes glyphs smoothly under the pointer
 * - Click-triggered expanding radial ripple waves across the glyph field
 * - Pre-baked offscreen base grid so runtime cost stays < 1ms/frame alongside Three.js!
 */

const GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.:-+*=/<>';

function hexToRgb(hex, fallback = [59, 158, 255]) {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16)
    ];
  }
  if (clean.length === 6) {
    const n = parseInt(clean, 16);
    if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return fallback;
}

export function initGlyphBackground(canvasEl, options = {}) {
  if (!canvasEl) return null;

  const ctx = canvasEl.getContext('2d', { alpha: true });
  if (!ctx) return null;

  let fontSize = Number(options.fontSize) || 10;
  const interactive = options.interactive !== false;
  const isPausedCheck = typeof options.isPausedCheck === 'function' ? options.isPausedCheck : null;
  const reduceMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Dynamic theme colors (updated smoothly when scrolling light/dark or switching watch color!)
  let isDark = options.dark !== false;
  let glowRgb = hexToRgb(options.glowColor || '#3b9eff');
  let shapeRgb = hexToRgb(options.shapeColor || '#ffffff');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let cellW = 11;
  let cellH = 14;
  let gridChars = new Uint8Array(0);
  let gridPhase = new Float32Array(0);

  // Offscreen static dim grid cache (rebuilt only on resize or dark/light flip)
  const baseCanvas = document.createElement('canvas');
  const baseCtx = baseCanvas.getContext('2d', { alpha: true });

  // Drifting organic glowing shapes (morphing metaball blobs)
  const blobs = [
    { x: 0.24, y: 0.32, vx: 0.018, vy: 0.012, rx: 240, ry: 185, phase: 0.0, speed: 0.55 },
    { x: 0.76, y: 0.64, vx: -0.015, vy: 0.016, rx: 270, ry: 210, phase: 2.1, speed: 0.45 },
    { x: 0.52, y: 0.22, vx: 0.013, vy: -0.014, rx: 210, ry: 165, phase: 4.3, speed: 0.62 },
    { x: 0.38, y: 0.78, vx: -0.016, vy: -0.011, rx: 230, ry: 175, phase: 1.4, speed: 0.50 }
  ];

  // Interactive cursor glow trail & click ripple waves
  const trail = [];
  const ripples = [];
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerActive = false;

  let rafId = 0;
  let visible = true;
  let lastTime = performance.now();
  let elapsed = 0;

  function buildStaticBaseGrid() {
    if (!baseCtx || width <= 0 || height <= 0) return;
    baseCanvas.width = Math.round(width * dpr);
    baseCanvas.height = Math.round(height * dpr);
    baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseCtx.clearRect(0, 0, width, height);
    baseCtx.font = `500 ${fontSize}px "Space Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    baseCtx.textAlign = 'center';
    baseCtx.textBaseline = 'middle';

    // Barely-visible resting matrix grid (signature Animate UI Glyph look)
    baseCtx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.048)' : 'rgba(15, 23, 42, 0.055)';
    for (let r = 0; r < rows; r++) {
      const y = r * cellH + cellH * 0.5;
      const rowOffset = r * cols;
      for (let c = 0; c < cols; c++) {
        const x = c * cellW + cellW * 0.5;
        baseCtx.fillText(GLYPHS[gridChars[rowOffset + c]], x, y);
      }
    }
  }

  function resize() {
    const parent = canvasEl.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    width = Math.max(1, Math.round(rect.width || window.innerWidth));
    height = Math.max(1, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    canvasEl.style.width = `${width}px`;
    canvasEl.style.height = `${height}px`;

    cellW = Math.max(10, Math.round(fontSize * 1.25));
    cellH = Math.max(12, Math.round(fontSize * 1.50));
    cols = Math.ceil(width / cellW);
    rows = Math.ceil(height / cellH);

    const total = cols * rows;
    gridChars = new Uint8Array(total);
    gridPhase = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      gridChars[i] = Math.floor(Math.random() * GLYPHS.length);
      gridPhase[i] = Math.random() * Math.PI * 2;
    }

    buildStaticBaseGrid();
  }

  function onPointerMove(e) {
    if (!interactive) return;
    const rect = canvasEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < -40 || y < -40 || x > width + 40 || y > height + 40) {
      pointerActive = false;
      return;
    }
    pointerX = x;
    pointerY = y;
    pointerActive = true;

    const last = trail[trail.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) > 14) {
      trail.push({ x, y, life: 1.0, radius: 98 });
      if (trail.length > 26) trail.shift();
    }
  }

  function onPointerLeave() {
    pointerActive = false;
  }

  function onPointerDown(e) {
    if (!interactive || reduceMotion) return;
    const rect = canvasEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < 0 || y < 0 || x > width || y > height) return;
    ripples.push({ x, y, radius: 12, maxRadius: Math.max(width, height) * 0.48, life: 1.0 });
    if (ripples.length > 5) ripples.shift();
  }

  function render(now) {
    if (!visible) {
      rafId = 0;
      return;
    }

    // Skip expensive Canvas2D glyph loop while hidden behind opaque 4K hero video or footer dossier
    if (isPausedCheck && isPausedCheck()) {
      lastTime = now;
      rafId = requestAnimationFrame(render);
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (!reduceMotion) elapsed += dt;

    // 1. Update drifting organic morphing shapes
    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      if (!reduceMotion) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < 0.08 || b.x > 0.92) b.vx *= -1;
        if (b.y < 0.08 || b.y > 0.92) b.vy *= -1;
      }
    }

    // 2. Decay cursor trail & expand click ripples
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt * 1.45;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.radius += dt * 420;
      rp.life = Math.max(0, 1 - rp.radius / rp.maxRadius);
      if (rp.life <= 0) ripples.splice(i, 1);
    }

    // 3. Draw static cached base grid in one ultra-fast blit
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(baseCanvas, 0, 0, width, height);

    ctx.font = `600 ${fontSize}px "Space Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Precompute world-space blob parameters for tight inner loop
    const bData = blobs.map((b) => {
      const morph = Math.sin(elapsed * b.speed + b.phase);
      const rx = b.rx * (1 + morph * 0.18);
      const ry = b.ry * (1 - morph * 0.14);
      return {
        cx: b.x * width,
        cy: b.y * height,
        invRx2: 1 / (rx * rx),
        invRy2: 1 / (ry * ry)
      };
    });

    const sR = shapeRgb[0], sG = shapeRgb[1], sB = shapeRgb[2];
    const gR = glowRgb[0],  gG = glowRgb[1],  gB = glowRgb[2];
    const maxShapeAlpha = isDark ? 0.34 : 0.28;
    const maxGlowAlpha  = isDark ? 0.88 : 0.72;

    // 4. Illuminate cells touched by drifting shapes, pointer glow trail, or click ripples
    for (let r = 0; r < rows; r++) {
      const y = r * cellH + cellH * 0.5;
      const rowOffset = r * cols;

      for (let c = 0; c < cols; c++) {
        const x = c * cellW + cellW * 0.5;

        // A. Drifting shape-glow field
        let shapeEnergy = 0;
        for (let bi = 0; bi < bData.length; bi++) {
          const bd = bData[bi];
          const dx = x - bd.cx;
          const dy = y - bd.cy;
          const d2 = dx * dx * bd.invRx2 + dy * dy * bd.invRy2;
          if (d2 < 1.0) {
            const w = (1 - d2) * (1 - d2);
            if (w > shapeEnergy) shapeEnergy = w;
          }
        }

        // B. Cursor trail + live pointer halo
        let glowEnergy = 0;
        if (pointerActive) {
          const pdx = x - pointerX;
          const pdy = y - pointerY;
          const pd2 = pdx * pdx + pdy * pdy;
          if (pd2 < 15625) { // 125px radius
            const f = 1 - Math.sqrt(pd2) / 125;
            glowEnergy = Math.max(glowEnergy, f * f);
          }
        }
        for (let ti = 0; ti < trail.length; ti++) {
          const pt = trail[ti];
          const tdx = x - pt.x;
          const tdy = y - pt.y;
          const td2 = tdx * tdx + tdy * tdy;
          const rMax = pt.radius;
          if (td2 < rMax * rMax) {
            const f = (1 - Math.sqrt(td2) / rMax) * pt.life * 0.85;
            if (f > glowEnergy) glowEnergy = f;
          }
        }

        // C. Expanding click ripple ring waves
        for (let ri = 0; ri < ripples.length; ri++) {
          const rp = ripples[ri];
          const dist = Math.hypot(x - rp.x, y - rp.y);
          const band = Math.abs(dist - rp.radius);
          if (band < 46) {
            const ring = (1 - band / 46) * rp.life * 0.95;
            if (ring > glowEnergy) glowEnergy = ring;
          }
        }

        if (shapeEnergy < 0.035 && glowEnergy < 0.035) continue;

        const idx = rowOffset + c;
        let chIdx = gridChars[idx];

        // Subtle glyph flicker inside strongly illuminated zones
        if (!reduceMotion && (glowEnergy > 0.35 || shapeEnergy > 0.55)) {
          const tick = Math.floor(elapsed * (glowEnergy > 0.35 ? 9 : 3) + gridPhase[idx] * 5);
          chIdx = (chIdx + tick) % GLYPHS.length;
        }

        const totalGlow = Math.min(1, glowEnergy);
        const totalShape = Math.min(1, shapeEnergy);
        const blend = totalGlow / (totalGlow + totalShape + 0.001);

        const cr = Math.round(sR + (gR - sR) * blend);
        const cg = Math.round(sG + (gG - sG) * blend);
        const cb = Math.round(sB + (gB - sB) * blend);
        const alpha = Math.min(1, totalShape * maxShapeAlpha + totalGlow * maxGlowAlpha);

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
        ctx.fillText(GLYPHS[chIdx], x, y);
      }
    }

    rafId = requestAnimationFrame(render);
  }

  resize();

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  const onVis = () => {
    visible = document.visibilityState === 'visible';
    if (visible && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    }
  };
  document.addEventListener('visibilitychange', onVis);

  rafId = requestAnimationFrame(render);

  return {
    setTheme({ dark, glowColor, shapeColor } = {}) {
      let dirtyBase = false;
      if (typeof dark === 'boolean' && dark !== isDark) {
        isDark = dark;
        dirtyBase = true;
      }
      if (glowColor) glowRgb = hexToRgb(glowColor, glowRgb);
      if (shapeColor) shapeRgb = hexToRgb(shapeColor, shapeRgb);
      if (dirtyBase) buildStaticBaseGrid();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVis);
    }
  };
}
