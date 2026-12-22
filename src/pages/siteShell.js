import { initGlyphBackground } from '../components/glyphBackground.js';
import { initRotaryMenu } from '../components/rotaryMenu.js';
import { mountHabitatFooter } from '../components/habitatFooter.js';

/**
 * Shared Shell for FLUIDIC Apple-Inspired Multi-Page Architecture:
 *  - Borderless top masthead (adds frosted blur separation once scrolled)
 *  - Right-Edge Horological Rotary Dial Menu (shared across all 7 pages)
 *  - Subtle Interactive GlyphBackground behind dark hero stages
 *  - Clean Apple-inspired luxury footer
 *  - Smooth IntersectionObserver reveal motion
 */
export function initSubpageShell(activeKey, glyphOptions = {}) {
  // 1. Mount Borderless Top Brand Masthead
  const headerSlot = document.getElementById('sp-header-slot');
  if (headerSlot) {
    headerSlot.innerHTML = `
      <header class="sp-header" id="sp-top-header">
        <a href="./index.html" class="sp-logo" aria-label="FLUIDIC Home">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 1l3 5-3 5-3-5zM12 13l3 5-3 5-3-5zM1 12l5-3 5 3-5 3zM13 12l5-3 5 3-5 3z" />
          </svg>
          <span>FLUIDIC</span>
        </a>
      </header>
    `;

    const hdr = document.getElementById('sp-top-header');
    const onScroll = () => {
      hdr?.classList.toggle('is--scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Mount Right-Edge Horological Rotary Dial Menu
  initRotaryMenu(activeKey);

  // 3. Mount Interactive GlyphBackground if present
  const heroGlyphCanvas = document.getElementById('sp-hero-glyph');
  const glyphController = heroGlyphCanvas
    ? initGlyphBackground(heroGlyphCanvas, {
        fontSize: 10,
        interactive: true,
        dark: true,
        glowColor: glyphOptions.glowColor || '#2997ff',
        shapeColor: glyphOptions.shapeColor || '#ffffff'
      })
    : null;

  // 4. Mount Interactive Habitat-Inspired FLUIDIC Footer (Shared across all 7 pages!)
  mountHabitatFooter(document.getElementById('sp-footer-slot'));

  // 5. Smooth Page-Load Entrance
  requestAnimationFrame(() => {
    document.body.classList.add('sp-ready');
  });

  // 6. Smooth Staggered Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.sp-reveal');
  if (revealEls.length) {
    revealEls.forEach((el, i) => {
      if (el.parentElement?.classList.contains('sp-bento')) {
        el.style.setProperty('--sp-delay', `${(i % 4) * 70}ms`);
      }
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is--visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  return { glyphController };
}
