/**
 * TechText (Vanilla JS High-FPS Canvas Port of React Bits `TechText`)
 * Blueprint dashed-outline interactive typography with:
 * - reveal="letter": per-letter solid fill reveal lifting off its anchored dashed outline
 * - dashLength / dashGap: crisp CAD blueprint dashed outline stroke
 * - specks: seed-based blinking pixel squares orbiting the active letter
 * - clickKick: spring-physics upward kick & neighbor wave ripple on click
 * - Zero overhead when hidden (pauses RAF automatically when container opacity ~ 0)
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function initTechText(containerEl, options = {}) {
  if (!containerEl) return null;

  const cfg = {
    text: options.text ?? 'A3016',
    fontFamily: options.fontFamily ?? '"Space Grotesk", "Inter", sans-serif',
    fontWeight: options.fontWeight ?? 600,
    fontSize: options.fontSize ?? 150,
    responsiveScale: options.responsiveScale !== false,
    letterSpacingEm: options.letterSpacingEm ?? 0.06,
    reveal: options.reveal ?? 'letter',
    dashLength: options.dashLength ?? 4,
    dashGap: options.dashGap ?? 2,
    specks: options.specks ?? 15,
    intro: options.intro ?? 'none',
    introDuration: options.introDuration ?? 2,
    clickKick: options.clickKick !== false,
    guides: options.guides === true,
    isVisibleCheck: options.isVisibleCheck || (() => true)
  };

  const canvas = document.createElement('canvas');
  canvas.className = 'tech-text-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  containerEl.innerHTML = '';
  containerEl.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let computedFontSize = cfg.fontSize;
  let isDark = false;

  const chars = [...cfg.text];
  const letters = chars.map((ch, idx) => {
    const rand = mulberry32(1337 + idx * 97);
    const speckPool = Array.from({ length: Math.max(0, cfg.specks) }, (_, sIdx) => ({
      rx: rand() * 1.16 - 0.08,
      ry: rand() * 1.16 - 0.08,
      size: rand() > 0.55 ? 3 : 2,
      phase: rand() * Math.PI * 2,
      speed: 2.8 + rand() * 4.2,
      cycle: Math.floor(rand() * 100),
      seed: sIdx + idx * 31
    }));

    return {
      ch,
      idx,
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      // Spring physics for lift & clickKick
      liftY: 0,
      velY: 0,
      revealAmt: 0,
      dashOffset: 0,
      hovered: false,
      specks: speckPool
    };
  });

  let hoveredIdx = -1;
  let pointerX = -9999;
  let pointerY = -9999;
  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let introProgress = cfg.intro === 'none' ? 1 : 0;

  function computeFont() {
    if (cfg.responsiveScale) {
      const vwSize = window.innerWidth * 0.215;
      computedFontSize = Math.round(Math.max(92, Math.min(315, Math.max(cfg.fontSize, vwSize))));
    } else {
      computedFontSize = cfg.fontSize;
    }
    return `${cfg.fontWeight} ${computedFontSize}px ${cfg.fontFamily}`;
  }

  function layoutLetters() {
    const rect = containerEl.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width || window.innerWidth));
    height = Math.max(1, Math.round(rect.height || 480));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = computeFont();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const tracking = computedFontSize * cfg.letterSpacingEm;
    const widths = letters.map((lt) => ctx.measureText(lt.ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, letters.length - 1);

    let cursorX = (width - totalW) * 0.5;
    const centerY = height * 0.5;
    const approxH = computedFontSize * 0.78;

    letters.forEach((lt, i) => {
      lt.x = cursorX;
      lt.y = centerY;
      lt.w = widths[i];
      lt.h = approxH;
      cursorX += widths[i] + tracking;
    });
  }

  function hitTestLetter(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    pointerX = lx;
    pointerY = ly;

    const padX = computedFontSize * 0.04;
    const padY = computedFontSize * 0.14;
    for (let i = 0; i < letters.length; i++) {
      const lt = letters[i];
      if (
        lx >= lt.x - padX &&
        lx <= lt.x + lt.w + padX &&
        ly >= lt.y - lt.h * 0.55 - padY &&
        ly <= lt.y + lt.h * 0.55 + padY
      ) {
        return i;
      }
    }
    return -1;
  }

  function triggerKick(centerIdx) {
    if (!cfg.clickKick || centerIdx < 0) return;
    letters.forEach((lt, i) => {
      const dist = Math.abs(i - centerIdx);
      const delayMs = dist * 55;
      const strength = Math.max(0.28, 1 - dist * 0.24);
      setTimeout(() => {
        lt.velY -= (560 + computedFontSize * 1.45) * strength;
        lt.revealAmt = Math.max(lt.revealAmt, 0.85 * strength);
      }, delayMs);
    });
  }

  function onPointerMove(e) {
    if (!cfg.isVisibleCheck()) {
      hoveredIdx = -1;
      return;
    }
    hoveredIdx = hitTestLetter(e.clientX, e.clientY);
  }

  function onPointerDown(e) {
    if (!cfg.clickKick || !cfg.isVisibleCheck()) return;
    // Ignore clicks on interactive buttons/links/inputs
    if (e.target && e.target.closest && e.target.closest('button, a, input, nav')) return;
    const idx = hitTestLetter(e.clientX, e.clientY);
    if (idx >= 0) {
      triggerKick(idx);
    }
  }

  function onPointerLeave() {
    hoveredIdx = -1;
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.documentElement.addEventListener('mouseleave', onPointerLeave);
  window.addEventListener('resize', layoutLetters);

  function drawFrame(now) {
    rafId = requestAnimationFrame(drawFrame);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!cfg.isVisibleCheck()) return;
    elapsed += dt;

    if (introProgress < 1 && cfg.intro !== 'none') {
      introProgress = Math.min(1, introProgress + dt / Math.max(0.2, cfg.introDuration));
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${cfg.fontWeight} ${computedFontSize}px ${cfg.fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    // Optional blueprint guides (guides={false} by default per user spec)
    if (cfg.guides) {
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.09)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      const topY = height * 0.5 - computedFontSize * 0.42;
      const botY = height * 0.5 + computedFontSize * 0.42;
      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.lineTo(width, topY);
      ctx.moveTo(0, botY);
      ctx.lineTo(width, botY);
      ctx.stroke();
      ctx.restore();
    }

    const outlineStroke = isDark ? 'rgba(148, 163, 184, 0.52)' : 'rgba(30, 58, 138, 0.36)';
    const outlineActive = isDark ? 'rgba(56, 189, 248, 0.88)' : 'rgba(37, 99, 235, 0.72)';
    const speckPrimary = isDark ? '#38BDF8' : '#2563EB';
    const speckSecondary = isDark ? '#F8FAFC' : '#0F172A';

    for (let i = 0; i < letters.length; i++) {
      const lt = letters[i];
      const isActive = cfg.reveal === 'letter' ? i === hoveredIdx : hoveredIdx >= 0;
      lt.hovered = isActive;

      // Target reveal & spring lift
      const targetReveal = isActive ? 1 : 0;
      lt.revealAmt += (targetReveal - lt.revealAmt) * Math.min(1, dt * (isActive ? 11 : 6.5));

      const targetLiftY = isActive ? -computedFontSize * 0.065 : 0;
      const stiffness = 220;
      const damping = 16;
      const accY = stiffness * (targetLiftY - lt.liftY) - damping * lt.velY;
      lt.velY += accY * dt;
      lt.liftY += lt.velY * dt;

      // Subtle continuous blueprint marching-dash animation (speeds up on active letter)
      lt.dashOffset -= dt * (isActive ? 26 : 6.5);

      const kickFactor = Math.min(1, Math.abs(lt.liftY) / (computedFontSize * 0.09));
      const solidOpacity = Math.max(lt.revealAmt, kickFactor * 0.92);

      // 1. Anchored Blueprint Dashed Outline (stays firmly on the baseline while solid letter lifts/kicks!)
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'butt';
      ctx.lineWidth = isActive ? 1.75 : 1.35;
      ctx.setLineDash([cfg.dashLength, cfg.dashGap]);
      ctx.lineDashOffset = lt.dashOffset;
      ctx.strokeStyle = isActive ? outlineActive : outlineStroke;
      ctx.strokeText(lt.ch, lt.x, lt.y);
      ctx.restore();

      // 2. Subtle Resting Translucent Frosted Ghost Fill (so A3016 has clean architectural volume behind the watch)
      ctx.save();
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.56)';
      ctx.fillText(lt.ch, lt.x, lt.y);
      ctx.restore();

      // 3. Lifted Solid 3D Metallic-Platinum Fill Revealed on Hover / ClickKick!
      if (solidOpacity > 0.015) {
        const drawY = lt.y + lt.liftY;
        ctx.save();
        ctx.globalAlpha = Math.min(1, solidOpacity);

        // Soft cast drop shadow beneath the lifted solid glyph
        ctx.shadowColor = isDark ? 'rgba(56, 189, 248, 0.32)' : 'rgba(15, 23, 42, 0.22)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = Math.max(6, -lt.liftY * 0.55);

        const grad = ctx.createLinearGradient(lt.x, drawY - lt.h * 0.55, lt.x, drawY + lt.h * 0.55);
        if (isDark) {
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.55, '#BAE6FD');
          grad.addColorStop(1, '#38BDF8');
        } else {
          grad.addColorStop(0, '#1E293B');
          grad.addColorStop(0.45, '#0F172A');
          grad.addColorStop(1, '#1D4ED8');
        }
        ctx.fillStyle = grad;
        ctx.fillText(lt.ch, lt.x, drawY);

        // Razor top-edge metallic glint stroke
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 1;
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.45)';
        ctx.strokeText(lt.ch, lt.x, drawY);
        ctx.restore();
      }

      // 4. Blinking Seed-Based Technical Pixel Specks around Active / Kicked Letter (`specks: 15`)
      if (cfg.specks > 0 && solidOpacity > 0.06) {
        const boxLeft = lt.x - lt.w * 0.08;
        const boxTop = lt.y + lt.liftY - lt.h * 0.58;
        const boxW = lt.w * 1.16;
        const boxH = lt.h * 1.16;

        ctx.save();
        for (let s = 0; s < lt.specks.length; s++) {
          const sp = lt.specks[s];
          const wave = Math.sin(elapsed * sp.speed + sp.phase);
          if (wave <= -0.15) continue;

          // Deterministic respawn jitter every blink cycle
          const cycleIdx = Math.floor((elapsed * sp.speed + sp.phase) / (Math.PI * 2));
          if (cycleIdx !== sp.cycle) {
            sp.cycle = cycleIdx;
            const r = mulberry32(sp.seed * 7919 + cycleIdx * 104729);
            sp.rx = r() * 1.08 - 0.04;
            sp.ry = r() * 1.08 - 0.04;
          }

          const alpha = Math.min(1, (wave + 0.15) * 0.9) * solidOpacity;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s % 3 === 0 ? speckPrimary : speckSecondary;
          const px = Math.round(boxLeft + sp.rx * boxW);
          const py = Math.round(boxTop + sp.ry * boxH);
          ctx.fillRect(px, py, sp.size, sp.size);
        }
        ctx.restore();
      }
    }
  }

  layoutLetters();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(layoutLetters);
  }
  rafId = requestAnimationFrame(drawFrame);

  return {
    setTheme({ dark }) {
      isDark = !!dark;
    },
    resize: layoutLetters,
    kick(idx = 2) {
      triggerKick(idx);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', layoutLetters);
      containerEl.innerHTML = '';
    }
  };
}
