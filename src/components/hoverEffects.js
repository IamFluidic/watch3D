import { soundEngine } from './soundEngine.js';

export function initHoverEffects() {
  init3DCardTilt();
  initMagneticButtons();
}

// Elegant Typographic Hover Interactions (No Cards, No 3D Card Tilt)
function init3DCardTilt() {
  const interactiveItems = document.querySelectorAll(
    '.edition-card, .layer-card, .spec-tile, .movement-visual-card, .reserve-card'
  );

  interactiveItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      soundEngine.playClick(440, 0.015);
    });
  });
}

// Magnetic Button Pull
function initMagneticButtons() {
  const magneticEls = document.querySelectorAll(
    '.btn-swiss-primary, .hud-pill-btn, .hud-angle-btn, .watch-nav-link'
  );

  magneticEls.forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      soundEngine.playClick(580, 0.02);
    });

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;

      const strength = 0.28;
      btn.style.transform = `translate3d(${relX * strength}px, ${relY * strength}px, 0)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}
