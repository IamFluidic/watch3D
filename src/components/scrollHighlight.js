/**
 * Scroll Text Highlight — Originkit (Vanilla JS 120fps Scroll-Scrubbed Port)
 * Splits text across one or more elements into sequential words (or characters)
 * and smoothly interpolates each word from dimColor -> highlightColor as the
 * section's scroll progress scrubs from 0 -> 1.
 */

function parseRgba(str, fallback = [15, 23, 42, 1]) {
  if (!str) return fallback;
  const s = String(str).trim();
  if (s.startsWith('#')) {
    let h = s.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length === 6) h += 'ff';
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      parseInt(h.slice(6, 8), 16) / 255
    ];
  }
  const m = s.match(/rgba?\(([^)]+)\)/i);
  if (!m) return fallback;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return [p[0] || 0, p[1] || 0, p[2] || 0, p.length > 3 && !Number.isNaN(p[3]) ? p[3] : 1];
}

function lerpColor(a, b, t) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  const al = +(a[3] + (b[3] - a[3]) * t).toFixed(3);
  return `rgba(${r}, ${g}, ${bl}, ${al})`;
}

export function initScrollHighlight(elements, options = {}) {
  const els = (Array.isArray(elements) ? elements : [elements]).filter(Boolean);
  if (!els.length) return null;

  const splitBy = options.splitBy || 'words';
  const wordStagger = options.stagger ?? (splitBy === 'characters' ? 0.03 : 0.1);
  let dimRgba = parseRgba(options.dimColor || 'rgba(15, 23, 42, 0.16)', [15, 23, 42, 0.16]);
  let hiRgba = parseRgba(options.highlightColor || '#0A0F1D', [10, 15, 29, 1]);

  const spans = [];

  els.forEach((el) => {
    const rawText = (el.textContent || '').replace(/\s+/g, ' ').trim();
    el.textContent = '';

    if (splitBy === 'characters') {
      [...rawText].forEach((ch) => {
        const sp = document.createElement('span');
        sp.className = 'sh-char';
        sp.textContent = ch === ' ' ? '\u00A0' : ch;
        el.appendChild(sp);
        spans.push(sp);
      });
    } else {
      const words = rawText.split(' ').filter(Boolean);
      words.forEach((word, idx) => {
        const sp = document.createElement('span');
        sp.className = 'sh-word';
        sp.textContent = word;
        el.appendChild(sp);
        spans.push(sp);
        if (idx < words.length - 1) {
          el.appendChild(document.createTextNode(' '));
        }
      });
    }
  });

  let lastProgress = 0;

  function render(progress) {
    const p = Math.min(Math.max(progress, 0), 1);
    lastProgress = p;
    const total = spans.length;
    if (!total) return;

    // Exact GSAP stagger timeline normalization:
    // Each word has duration D=0.35 and starts at idx * wordStagger; total timeline = (total - 1) * wordStagger + D
    const dur = 0.36;
    const totalTimeline = Math.max(dur, (total - 1) * wordStagger + dur);
    const playhead = p * totalTimeline;

    for (let i = 0; i < total; i++) {
      const start = i * wordStagger;
      const localT = Math.min(Math.max((playhead - start) / dur, 0), 1);
      // Smooth ease-out curve per word
      const eased = 1 - Math.pow(1 - localT, 2);
      spans[i].style.color = lerpColor(dimRgba, hiRgba, eased);
    }
  }

  render(0);

  return {
    setProgress: render,
    setTheme({ dark }) {
      if (dark) {
        dimRgba = parseRgba('rgba(255, 255, 255, 0.16)', [255, 255, 255, 0.16]);
        hiRgba = parseRgba('#FFFFFF', [255, 255, 255, 1]);
      } else {
        dimRgba = parseRgba('rgba(15, 23, 42, 0.16)', [15, 23, 42, 0.16]);
        hiRgba = parseRgba('#0A0F1D', [10, 15, 29, 1]);
      }
      render(lastProgress);
    }
  };
}
