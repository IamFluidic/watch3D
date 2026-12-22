/**
 * FLUIDIC Rotary Horological Dial Menu (Right-Edge Precision Bezel Wheel)
 * - Clean circular top-right toggle button
 * - Frosted full-screen backdrop blur
 * - Half-exposed mechanical watch bezel wheel sliding from the right edge
 * - Radial menu items fan out around the wheel; hovering, scrolling, or arrow keys
 *   rotate the wheel smoothly with spring physics so the focused page locks into 9 o'clock!
 */

import './rotaryMenu.css';
import { SITE_NAV_ITEMS } from '../data/catalogData.js';

function buildBezelTicksSvg() {
  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const deg = i * 6;
    const isMajor = i % 5 === 0;
    const isQuarter = i % 15 === 0;
    const rOuter = 232;
    const rInner = isQuarter ? 206 : (isMajor ? 214 : 222);
    const stroke = isQuarter
      ? 'rgba(56, 189, 248, 0.85)'
      : (isMajor ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.2)');
    const w = isQuarter ? 2.2 : (isMajor ? 1.5 : 1);
    const rad = (deg * Math.PI) / 180;
    const x1 = (240 + Math.cos(rad) * rInner).toFixed(1);
    const y1 = (240 + Math.sin(rad) * rInner).toFixed(1);
    const x2 = (240 + Math.cos(rad) * rOuter).toFixed(1);
    const y2 = (240 + Math.sin(rad) * rOuter).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
  }

  return `
    <svg class="rm-dial-svg" id="rm-dial-svg" viewBox="0 0 480 480" aria-hidden="true">
      <circle cx="240" cy="240" r="236" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
      <circle cx="240" cy="240" r="238" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="6" stroke-dasharray="2.5 5.5"/>
      <circle cx="240" cy="240" r="196" fill="none" stroke="rgba(255,255,255,0.09)" stroke-width="1" stroke-dasharray="3 5"/>
      <circle cx="240" cy="240" r="172" fill="none" stroke="rgba(56,189,248,0.22)" stroke-width="1.2"/>
      ${ticks}
      <path d="M 52 240 A 188 188 0 0 1 112 102" fill="none" stroke="rgba(184,155,94,0.65)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 112 378 A 188 188 0 0 1 52 240" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="2" stroke-linecap="round"/>
    </svg>
    <svg class="rm-inner-svg" id="rm-inner-svg" viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="138" fill="rgba(5,9,20,0.65)" stroke="rgba(255,255,255,0.12)" stroke-width="1.2"/>
      <circle cx="150" cy="150" r="112" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-dasharray="2 6"/>
      <circle cx="150" cy="150" r="76" fill="none" stroke="rgba(56,189,248,0.35)" stroke-width="1.5"/>
      <path d="M 150 28 L 150 62 M 150 238 L 150 272 M 28 150 L 62 150 M 238 150 L 272 150" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
      <circle cx="150" cy="150" r="34" fill="rgba(15,23,42,0.9)" stroke="rgba(184,155,94,0.65)" stroke-width="1.8"/>
      <path d="M 150 130 L 155 144 L 169 150 L 155 156 L 150 170 L 145 156 L 131 150 L 145 144 Z" fill="#38bdf8" opacity="0.88"/>
    </svg>
  `;
}

export function initRotaryMenu(activeKey = 'home') {
  if (typeof document === 'undefined') return null;
  if (document.getElementById('rm-trigger-btn')) return null;

  const items = SITE_NAV_ITEMS;
  const currentIdx = Math.max(0, items.findIndex((i) => i.key === activeKey));

  // 1. Mount Circular Top-Right Trigger Button
  const triggerBtn = document.createElement('button');
  triggerBtn.id = 'rm-trigger-btn';
  triggerBtn.type = 'button';
  triggerBtn.className = 'rm-trigger';
  triggerBtn.setAttribute('aria-label', 'Open navigation dial');
  triggerBtn.setAttribute('aria-expanded', 'false');
  triggerBtn.innerHTML = `<span class="rm-trigger-bars"><i></i><i></i><i></i></span>`;
  document.body.appendChild(triggerBtn);

  // 2. Mount Full-Screen Frosted Blur Overlay & Right-Edge Rotary Dial
  const overlay = document.createElement('div');
  overlay.id = 'rm-overlay';
  overlay.className = 'rm-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <a href="./index.html" class="rm-overlay-brand">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 1l3 5-3 5-3-5zM12 13l3 5-3 5-3-5zM1 12l5-3 5 3-5 3zM13 12l5-3 5 3-5 3z" />
      </svg>
      <span>FLUIDIC</span>
    </a>

    <div class="rm-wheel-stage" id="rm-wheel-stage">
      <div class="rm-dial-disc"></div>
      <div class="rm-dial-knurl" aria-hidden="true"></div>
      <div class="rm-active-arc"></div>
      ${buildBezelTicksSvg()}
      <div class="rm-fixed-pointer" aria-hidden="true">
        <span class="rm-pointer-tri"></span>
        <span class="rm-pointer-bar"></span>
      </div>
      <div class="rm-dial-step-btns" aria-hidden="false">
        <button type="button" class="rm-step-btn rm-step-up" id="rm-step-up" aria-label="Previous menu item">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>
        </button>
        <button type="button" class="rm-step-btn rm-step-down" id="rm-step-down" aria-label="Next menu item">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
        </button>
      </div>
      <nav class="rm-items-ring" id="rm-items-ring" aria-label="Site Navigation"></nav>
    </div>

    <div class="rm-mobile-dial-bar" id="rm-mobile-dial-bar" aria-label="Rotate menu dial">
      <button type="button" class="rm-mob-arrow" id="rm-mob-prev" aria-label="Previous page">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
      </button>
      <div class="rm-mob-track" id="rm-mob-track">
        <span class="rm-mob-knob" id="rm-mob-knob"></span>
        <span class="rm-mob-label" id="rm-mob-label">SPIN DIAL</span>
      </div>
      <button type="button" class="rm-mob-arrow" id="rm-mob-next" aria-label="Next page">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
      </button>
      <button type="button" class="rm-mob-go" id="rm-mob-go">Open</button>
    </div>

    <div class="rm-hint">DRAG OR SCROLL DIAL · CLICK TO ENTER · ESC TO CLOSE</div>
  `;
  document.body.appendChild(overlay);

  const wheelStage = overlay.querySelector('#rm-wheel-stage');
  const itemsRing = overlay.querySelector('#rm-items-ring');
  const dialSvg = overlay.querySelector('#rm-dial-svg');
  const innerSvg = overlay.querySelector('#rm-inner-svg');
  const mobLabel = overlay.querySelector('#rm-mob-label');
  const mobKnob = overlay.querySelector('#rm-mob-knob');
  const mobTrack = overlay.querySelector('#rm-mob-track');

  const STEP_DEG = 17.5; // Angular spacing between items around the left arc of the dial
  let isOpen = false;
  let focusedIdx = currentIdx;
  let displayIdx = currentIdx; // Smoothly interpolated float index for silky rotation!
  let dragVelocity = 0;
  let isDraggingDial = false;
  let dragMovedDist = 0;
  let lastDragAngle = 0;
  let lastDragY = 0;
  let rafId = 0;

  function stepBy(dir) {
    focusedIdx = (focusedIdx + dir + items.length) % items.length;
    dragVelocity = 0;
    updateFocusedClass();
    startLoop();
  }

  // Build radial menu links
  const linkEls = items.map((item, idx) => {
    const a = document.createElement('a');
    a.href = item.href;
    a.className = `rm-item-link ${idx === currentIdx ? 'is--current' : ''}`;
    a.dataset.idx = String(idx);
    a.innerHTML = `
      <span class="rm-item-index">0${idx + 1}</span>
      <span class="rm-item-label">${item.label}</span>
      <span class="rm-item-tick"></span>
    `;

    a.addEventListener('mouseenter', () => {
      if (isDraggingDial) return;
      focusedIdx = idx;
      updateFocusedClass();
    });

    a.addEventListener('focus', () => {
      focusedIdx = idx;
      updateFocusedClass();
    });

    a.addEventListener('click', (e) => {
      if (dragMovedDist > 10) {
        e.preventDefault();
        return;
      }
      if (item.key === activeKey) {
        e.preventDefault();
        closeMenu();
        return;
      }
      focusedIdx = idx;
      updateFocusedClass();
    });

    itemsRing.appendChild(a);
    return a;
  });

  function updateFocusedClass() {
    linkEls.forEach((el, idx) => {
      el.classList.toggle('is--focused', idx === focusedIdx);
    });
    if (mobLabel && items[focusedIdx]) {
      mobLabel.textContent = items[focusedIdx].label;
    }
    if (mobKnob && items.length > 1) {
      const pct = (focusedIdx / (items.length - 1)) * 100;
      mobKnob.style.setProperty('--knob-pct', `${pct.toFixed(1)}%`);
    }
  }

  function layoutRadialItems() {
    const isMobile = window.innerWidth <= 720;
    const radius = isMobile ? 196 : 272;

    // Rotate outer SVG bezel & counter-rotate inner rotor hub dynamically!
    const wheelAngle = -displayIdx * STEP_DEG * 1.45;
    if (dialSvg) dialSvg.style.transform = `rotate(${wheelAngle.toFixed(2)}deg)`;
    if (innerSvg) innerSvg.style.transform = `rotate(${(-wheelAngle * 0.72).toFixed(2)}deg)`;

    linkEls.forEach((el, idx) => {
      const rel = idx - displayIdx; // 0 = dead center at 9 o'clock!
      const angleDeg = rel * STEP_DEG;
      const angleRad = (angleDeg * Math.PI) / 180;

      // Left semicircle centered at 9 o'clock (180°): x = -cos(a)*R, y = sin(a)*R
      const x = -Math.cos(angleRad) * radius;
      const y = Math.sin(angleRad) * radius;

      // Distance fade & gentle radial tilt (active item is perfectly level 0deg!)
      const absRel = Math.abs(rel);
      const tilt = Math.max(-28, Math.min(28, -angleDeg * 0.42));
      const opacity = Math.max(0.16, 1 - absRel * 0.24);
      const scale = Math.max(0.84, 1 - absRel * 0.045);

      // Anchor right edge of label toward the dial perimeter (`translateX(-100%)`)
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-100%, -50%) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(Math.round(20 - absRel * 3));
    });
  }

  function animate() {
    if (!isDraggingDial) {
      if (Math.abs(dragVelocity) > 0.002) {
        displayIdx += dragVelocity;
        dragVelocity *= 0.88;
        // Clamp softly within menu bounds while coasting
        if (displayIdx < -0.35) { displayIdx = -0.35; dragVelocity = 0; }
        if (displayIdx > items.length - 0.65) { displayIdx = items.length - 0.65; dragVelocity = 0; }
        const snapped = Math.max(0, Math.min(items.length - 1, Math.round(displayIdx)));
        if (snapped !== focusedIdx) {
          focusedIdx = snapped;
          updateFocusedClass();
        }
      } else {
        const diff = focusedIdx - displayIdx;
        displayIdx += diff * 0.16;
      }
    }
    layoutRadialItems();

    if (isOpen || isDraggingDial || Math.abs(focusedIdx - displayIdx) > 0.002 || Math.abs(dragVelocity) > 0.002) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = 0;
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(animate);
  }

  function openMenu() {
    if (isOpen) return;
    isOpen = true;
    focusedIdx = currentIdx;
    updateFocusedClass();
    triggerBtn.classList.add('is--open');
    triggerBtn.setAttribute('aria-expanded', 'true');
    overlay.classList.add('is--open');
    overlay.setAttribute('aria-hidden', 'false');
    startLoop();
  }

  function closeMenu() {
    if (!isOpen) return;
    isOpen = false;
    triggerBtn.classList.remove('is--open');
    triggerBtn.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('is--open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  function toggleMenu() {
    if (isOpen) closeMenu();
    else openMenu();
  }

  triggerBtn.addEventListener('click', toggleMenu);

  // Clicking empty frosted backdrop closes menu (only if not dragging to spin!)
  overlay.addEventListener('click', (e) => {
    if (dragMovedDist > 10) return;
    if (e.target === overlay) closeMenu();
  });

  // Step buttons directly on the dial & mobile rotary bar
  overlay.querySelector('#rm-step-up')?.addEventListener('click', (e) => { e.stopPropagation(); stepBy(-1); });
  overlay.querySelector('#rm-step-down')?.addEventListener('click', (e) => { e.stopPropagation(); stepBy(1); });
  overlay.querySelector('#rm-mob-prev')?.addEventListener('click', (e) => { e.stopPropagation(); stepBy(-1); });
  overlay.querySelector('#rm-mob-next')?.addEventListener('click', (e) => { e.stopPropagation(); stepBy(1); });
  overlay.querySelector('#rm-mob-go')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const target = linkEls[focusedIdx];
    if (target) target.click();
  });

  // Direct Grab-and-Spin Mouse & Touch Drag on the Rotary Watch Dial!
  function getWheelAngle(clientX, clientY) {
    const r = wheelStage.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  }

  function beginDialDrag(clientX, clientY) {
    isDraggingDial = true;
    dragMovedDist = 0;
    dragVelocity = 0;
    lastDragAngle = getWheelAngle(clientX, clientY);
    lastDragY = clientY;
    wheelStage.classList.add('is--dragging');
    startLoop();
  }

  function moveDialDrag(clientX, clientY) {
    if (!isDraggingDial) return;
    const angle = getWheelAngle(clientX, clientY);
    let dAngle = angle - lastDragAngle;
    if (dAngle > Math.PI) dAngle -= Math.PI * 2;
    if (dAngle < -Math.PI) dAngle += Math.PI * 2;
    const dY = clientY - lastDragY;
    dragMovedDist += Math.abs(dY) + Math.abs(dAngle * 140);

    // Combine angular wheel spin + vertical drag smoothly so turning clockwise/counter-clockwise always feels natural!
    const deltaIdx = (-dY / 68) * 0.65 + (-(dAngle * (180 / Math.PI)) / (STEP_DEG * 1.45)) * 0.35;
    displayIdx = Math.max(-0.4, Math.min(items.length - 0.6, displayIdx + deltaIdx));
    dragVelocity = deltaIdx * 0.72;

    const nearest = Math.max(0, Math.min(items.length - 1, Math.round(displayIdx)));
    if (nearest !== focusedIdx) {
      focusedIdx = nearest;
      updateFocusedClass();
    }

    lastDragAngle = angle;
    lastDragY = clientY;
  }

  function endDialDrag() {
    if (!isDraggingDial) return;
    isDraggingDial = false;
    wheelStage.classList.remove('is--dragging');
    setTimeout(() => { dragMovedDist = 0; }, 40);
  }

  overlay.addEventListener('pointerdown', (e) => {
    if (!isOpen) return;
    if (e.target.closest('button, .rm-overlay-brand')) return;
    beginDialDrag(e.clientX, e.clientY);
  });
  window.addEventListener('pointermove', (e) => moveDialDrag(e.clientX, e.clientY));
  window.addEventListener('pointerup', endDialDrag);
  window.addEventListener('pointercancel', endDialDrag);

  // Scrubbable bottom horizontal dial track on mobile
  let scrubbingTrack = false;
  const scrubToClientX = (clientX) => {
    if (!mobTrack) return;
    const r = mobTrack.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(r.width, 1)));
    displayIdx = t * (items.length - 1);
    const nearest = Math.round(displayIdx);
    if (nearest !== focusedIdx) {
      focusedIdx = nearest;
      updateFocusedClass();
    }
    startLoop();
  };
  mobTrack?.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    scrubbingTrack = true;
    mobTrack.setPointerCapture?.(e.pointerId);
    scrubToClientX(e.clientX);
  });
  mobTrack?.addEventListener('pointermove', (e) => {
    if (scrubbingTrack) scrubToClientX(e.clientX);
  });
  mobTrack?.addEventListener('pointerup', () => { scrubbingTrack = false; });
  mobTrack?.addEventListener('pointercancel', () => { scrubbingTrack = false; });

  // Wheel rotation while menu is open steps through items like turning a watch bezel!
  let wheelLock = 0;
  overlay.addEventListener('wheel', (e) => {
    if (!isOpen) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLock < 95) return;
    if (Math.abs(e.deltaY) < 6) return;
    wheelLock = now;
    stepBy(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  // Keyboard navigation while menu is open
  window.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      focusedIdx = (focusedIdx + 1) % items.length;
      updateFocusedClass();
      startLoop();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      focusedIdx = (focusedIdx - 1 + items.length) % items.length;
      updateFocusedClass();
      startLoop();
    } else if (e.key === 'Enter') {
      const target = linkEls[focusedIdx];
      if (target) target.click();
    }
  });

  window.addEventListener('resize', () => {
    if (isOpen) layoutRadialItems();
  }, { passive: true });

  // Sync light/dark trigger contrast automatically with body stage classes on Home
  const syncTriggerTone = () => {
    const cl = document.body.classList;
    const isLightHome = !cl.contains('subpage-body') &&
      !cl.contains('is--hero-obsidian') &&
      !cl.contains('is--studio-obsidian') &&
      !cl.contains('is--dark-void') &&
      !cl.contains('is--night-mode');
    document.body.classList.toggle('rm-light-stage', isLightHome);
  };
  const bodyObs = new MutationObserver(syncTriggerTone);
  bodyObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  syncTriggerTone();

  updateFocusedClass();
  layoutRadialItems();

  return { openMenu, closeMenu, toggleMenu };
}
