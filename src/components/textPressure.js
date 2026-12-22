/**
 * TextPressure — Vanilla JS Port of React Bits `TextPressure` (Juan Fuentes / Compressa VF)
 * Supports variable font axes (`wght`, `wdth`, `ital` / `slnt`), responsive flex scaling,
 * smooth cursor proximity pressure (`radius`, `smoothing`), continuous `idle: "wave"` motion,
 * and expanding `clickRipple` pressure shockwaves across every glyph.
 */

export function initTextPressure(containerEl, options = {}) {
  if (!containerEl) return null;

  const {
    text = containerEl.textContent?.trim() || 'FLUIDIC A3016',
    flex = true,
    alpha = false,
    stroke = false,
    width = true,
    weight = true,
    italic = true,
    radius = 0.5,
    smoothing = 0.5,
    idle = 'wave',
    idleSpeed = 1,
    clickRipple = true,
    strokeColor = '#ff0000',
    strokeWidth = 3,
    minFontSize = 36,
    isActiveCheck = null
  } = options;

  const reduceMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Build clean per-character DOM inside container
  containerEl.innerHTML = '';
  containerEl.classList.add('text-pressure-root');
  if (flex) containerEl.classList.add('is--flex');
  if (stroke) {
    containerEl.classList.add('is--stroke');
    containerEl.style.setProperty('--tp-stroke-color', strokeColor);
    containerEl.style.setProperty('--tp-stroke-width', `${strokeWidth}px`);
  }
  containerEl.setAttribute('aria-label', text);

  const chars = Array.from(text);
  const spaceIdx = chars.indexOf(' ');
  const spans = chars.map((ch, idx) => {
    const span = document.createElement('span');
    const isModelPart = spaceIdx > 0 && idx > spaceIdx;
    span.className = ch === ' '
      ? 'tp-char tp-space'
      : `tp-char ${isModelPart ? 'tp-model-char' : 'tp-brand-char'}`;
    span.dataset.char = ch;
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.setAttribute('aria-hidden', 'true');
    containerEl.appendChild(span);

    // Original resting typography matches the static editorial design:
    // Left word ("FLUIDIC"): tall condensed bold upright | Right word ("A3016"): sleek light italic
    const restWdth = isModelPart ? 82 : 52;
    const restWght = isModelPart ? 240 : 740;
    const restItal = isModelPart ? 1 : 0;

    return {
      el: span,
      isSpace: ch === ' ',
      isModelPart,
      restWdth,
      restWght,
      restItal,
      wdth: restWdth,
      wght: restWght,
      ital: restItal,
      alpha: 1
    };
  });

  // Apply static original resting design immediately on first paint
  spans.forEach((item) => {
    if (item.isSpace) return;
    const slnt = (-item.restItal * 10).toFixed(1);
    item.el.style.fontVariationSettings = `'wght' ${item.restWght}, 'wdth' ${item.restWdth}, 'ital' ${item.restItal.toFixed(2)}, 'slnt' ${slnt}`;
  });

  // Pointer & ripple state (strictly active ONLY while cursor is above the text!)
  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const smoothPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let pointerOverText = false;
  const ripples = [];

  let rafId = 0;
  let lastNow = performance.now();
  let time = 0;
  let containerWidth = containerEl.getBoundingClientRect().width || window.innerWidth * 0.85;

  function setSize() {
    const rect = containerEl.getBoundingClientRect();
    const w = rect.width || window.innerWidth * 0.88;
    containerWidth = w;
    const isNarrow = window.innerWidth <= 768;
    const effectiveMin = isNarrow ? Math.min(minFontSize, 24) : minFontSize;
    const divisor = isNarrow ? chars.length * 0.82 : chars.length * 0.62;
    const computed = Math.max(w / divisor, effectiveMin);
    const clamped = Math.min(computed, isNarrow ? 54 : 200);
    containerEl.style.fontSize = `${clamped.toFixed(1)}px`;
  }

  function isPointOverText(clientX, clientY) {
    const rect = containerEl.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const pad = 20;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  }

  function onPointerMove(e) {
    const pt = e.touches ? e.touches[0] : e;
    if (!pt) return;
    pointer.x = pt.clientX;
    pointer.y = pt.clientY;
    const over = (!isActiveCheck || isActiveCheck()) && isPointOverText(pt.clientX, pt.clientY);
    if (over && !pointerOverText) {
      // Snap smoothPointer on entry so hover feels immediate and responsive
      smoothPointer.x = pt.clientX;
      smoothPointer.y = pt.clientY;
    }
    pointerOverText = over;
  }

  function onPointerLeave() {
    pointerOverText = false;
  }

  function onPointerDown(e) {
    if (!clickRipple || reduceMotion) return;
    if (isActiveCheck && !isActiveCheck()) return;
    const pt = e.touches ? e.touches[0] : e;
    if (!pt || !isPointOverText(pt.clientX, pt.clientY)) return;
    ripples.push({
      x: pt.clientX,
      y: pt.clientY,
      radius: 0,
      maxRadius: Math.max(containerWidth * 1.15, 680),
      strength: 1.0
    });
    if (ripples.length > 4) ripples.shift();
  }

  // Easing factor derived from `smoothing` prop
  const easeSpeed = Math.max(2.5, 16 * (1 - Math.min(Math.max(smoothing, 0.05), 0.95)));

  function tick(now) {
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;

    // Pause DOM writes when curtain is completely off-screen
    if (isActiveCheck && !isActiveCheck()) {
      pointerOverText = false;
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (!reduceMotion) {
      time += dt * idleSpeed;
    }

    const follow = Math.min(1, dt * easeSpeed);
    smoothPointer.x += (pointer.x - smoothPointer.x) * follow;
    smoothPointer.y += (pointer.y - smoothPointer.y) * follow;

    // Advance expanding click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.radius += dt * 920;
      rp.strength = Math.max(0, 1 - rp.radius / rp.maxRadius);
      if (rp.strength <= 0.01) ripples.splice(i, 1);
    }

    const activeSpanCount = spans.length;
    const maxDist = Math.max(containerWidth * radius, 180);

    for (let i = 0; i < activeSpanCount; i++) {
      const item = spans[i];
      if (item.isSpace) continue;

      let pressure = 0;

      // Only compute interactive pressure while cursor is directly above the text OR a click ripple is active!
      if (pointerOverText || ripples.length > 0) {
        const rect = item.el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;

        if (!reduceMotion && pointerOverText && idle === 'wave') {
          const wave = Math.sin(time * 2.4 - i * 0.52) * 0.5 + 0.5;
          pressure = wave * 0.22;
        }

        if (pointerOverText) {
          const dist = Math.hypot(smoothPointer.x - cx, smoothPointer.y - cy);
          const proximity = Math.max(0, 1 - dist / maxDist);
          const shaped = proximity * proximity * (3 - 2 * proximity);
          pressure = Math.max(pressure, shaped);
        }

        for (let ri = 0; ri < ripples.length; ri++) {
          const rp = ripples[ri];
          const d = Math.hypot(cx - rp.x, cy - rp.y);
          const band = Math.abs(d - rp.radius);
          const ringWidth = 140;
          if (band < ringWidth) {
            const crest = (1 - band / ringWidth) * rp.strength;
            pressure = Math.min(1, pressure + crest * 0.95);
          }
        }
      }

      const p = Math.min(Math.max(pressure, 0), 1);

      // At p = 0 (cursor NOT over text): returns smoothly to 100% static original resting design!
      const targetWdth = width ? (item.restWdth + p * (200 - item.restWdth)) : item.restWdth;
      const targetWght = weight ? (item.restWght + p * (900 - item.restWght)) : item.restWght;
      const targetItal = italic
        ? (item.isModelPart ? item.restItal * (1 - p * 0.65) : item.restItal + p)
        : item.restItal;
      const targetAlpha = alpha ? (0.25 + p * 0.75) : 1;

      item.wdth += (targetWdth - item.wdth) * follow;
      item.wght += (targetWght - item.wght) * follow;
      item.ital += (targetItal - item.ital) * follow;
      item.alpha += (targetAlpha - item.alpha) * follow;

      const wdthVal = Math.round(item.wdth);
      const wghtVal = Math.round(item.wght);
      const italVal = item.ital.toFixed(2);
      const slntVal = (-item.ital * 10).toFixed(1);

      item.el.style.fontVariationSettings = `'wght' ${wghtVal}, 'wdth' ${wdthVal}, 'ital' ${italVal}, 'slnt' ${slntVal}`;
      if (alpha) {
        item.el.style.opacity = item.alpha.toFixed(2);
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  setSize();
  document.fonts?.ready?.then(() => setSize());

  const ro = new ResizeObserver(() => setSize());
  ro.observe(containerEl);

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });
  window.addEventListener('touchend', onPointerLeave, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });

  rafId = requestAnimationFrame(tick);

  return {
    refreshSize: setSize,
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    }
  };
}
