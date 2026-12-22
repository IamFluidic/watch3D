/**
 * FLUIDIC Interactive Habitat-Inspired Monumental Footer
 * Each giant condensed letter in "F L U I D I C" pops into a studio horology
 * photograph card when hovered, with a smooth lingering trail when sweeping
 * rapidly across the wordmark (matching the Agency Habitat footer interaction).
 */

import './habitatFooter.css';

const FOOTER_LETTERS = [
  { char: 'F', img: './images/watch-matte-black.jpg', label: 'A3016 3D', href: './index.html', tilt: '-3deg' },
  { char: 'L', img: './images/watch-rose-pink.jpg', label: 'Rose Pink', href: './watches.html', tilt: '2.5deg' },
  { char: 'U', img: './images/movement-macro.jpg', label: 'Calibre 4130', href: './watches.html#commission', tilt: '-2deg' },
  { char: 'I', img: './images/watch-matte-blue.jpg', label: 'Matte Blue', href: './watches.html?finish=matte-blue#commission', tilt: '3deg' },
  { char: 'D', img: './images/atelier-salon.jpg', label: 'Kathmandu Salon', href: './about.html', tilt: '-2.5deg' },
  { char: 'I', img: './images/watch-matte-olive.jpg', label: 'Matte Olive', href: './news.html', tilt: '2deg' },
  { char: 'C', img: './images/movement-macro.jpg', label: 'Concierge', href: './contact.html', tilt: '-2deg' }
];

export function mountHabitatFooter(targetEl) {
  if (!targetEl) return null;

  targetEl.innerHTML = `
    <footer class="fh-footer">
      <div class="fh-inner">
        <div class="fh-top-bar">
          <div class="fh-tagline">Crafted so precision and artistry could coexist</div>
          <nav class="fh-top-links" aria-label="Footer navigation">
            <a href="./watches.html">Watches</a>
            <a href="./watches.html#commission">Commission</a>
            <a href="./about.html">About</a>
            <a href="./news.html">News</a>
            <a href="./contact.html">Contact</a>
          </nav>
        </div>

        <div class="fh-word-stage" id="fh-word-stage" aria-label="FLUIDIC interactive showcase">
          ${FOOTER_LETTERS.map((item, idx) => `
            <a href="${item.href}" class="fh-letter-slot" data-slot="${idx}" style="--fh-tilt:${item.tilt};" aria-label="${item.label}">
              <span class="fh-glyph" aria-hidden="true">${item.char}</span>
              <span class="fh-photo-card" aria-hidden="true">
                <img src="${item.img}" alt="${item.label}" loading="lazy" />
                <span class="fh-photo-caption">
                  <span>${item.label}</span>
                  <span>→</span>
                </span>
              </span>
            </a>
          `).join('')}
        </div>

        <div class="fh-mid-bar">
          <div class="fh-mid-group">
            <a href="./watches.html?finish=matte-black#commission">Matte Black</a>
            <a href="./watches.html?finish=rose-pink#commission">Rose Pink</a>
            <a href="./watches.html?finish=matte-blue#commission">Matte Blue</a>
            <a href="./watches.html?finish=matte-olive#commission">Matte Olive</a>
          </div>
          <div class="fh-mid-group">
            <a href="./index.html">3D Studio</a>
            <a href="./news.html">Journal</a>
            <a href="./contact.html">Kathmandu</a>
            <a href="./contact.html">Geneva</a>
          </div>
        </div>

        <div class="fh-legal-bar">
          <div class="fh-legal-links">
            <a href="./watches.html#commission">Commission A3016</a>
            <a href="./contact.html#faq">5-Year Warranty</a>
            <a href="./about.html">The Maison</a>
            <a href="./contact.html">Private Viewing</a>
          </div>
          <span>© 2026 FLUIDIC Horology. All rights reserved.</span>
        </div>
      </div>
    </footer>
  `;

  const slots = Array.from(targetEl.querySelectorAll('.fh-letter-slot'));
  const timers = new WeakMap();

  slots.forEach((slot) => {
    const clearTimers = () => {
      const pair = timers.get(slot);
      if (pair) {
        clearTimeout(pair.t1);
        clearTimeout(pair.t2);
      }
    };

    slot.addEventListener('pointerenter', () => {
      clearTimers();
      slot.classList.remove('is--trail');
      slot.classList.add('is--active');
    });

    slot.addEventListener('pointerleave', () => {
      clearTimers();
      // Smooth 2-stage Habitat trailing collapse: full card -> mid-sized lingering peek -> letter!
      const t1 = setTimeout(() => {
        slot.classList.remove('is--active');
        slot.classList.add('is--trail');
      }, 90);
      const t2 = setTimeout(() => {
        slot.classList.remove('is--trail');
      }, 360);
      timers.set(slot, { t1, t2 });
    });
  });

  // Subtle ripple wave preview across letters when hovering top links (exact video 00:04.5-00:05.5 flourish!)
  const topLinks = targetEl.querySelectorAll('.fh-top-links a');
  topLinks.forEach((link, i) => {
    link.addEventListener('pointerenter', () => {
      const targetSlot = slots[i % slots.length];
      if (!targetSlot) return;
      targetSlot.classList.add('is--trail');
      setTimeout(() => targetSlot.classList.remove('is--trail'), 420);
    });
  });

  return targetEl;
}
