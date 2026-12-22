import { WATCH_COLLECTION } from '../data/catalogData.js';
import { initSubpageShell } from './siteShell.js';

document.addEventListener('DOMContentLoaded', () => {
  const { glyphController } = initSubpageShell('watches', { glowColor: '#2997ff' });

  const gridEl = document.getElementById('watches-collection-grid');
  const tabsEl = document.getElementById('watches-filter-tabs');

  function renderCards(category) {
    if (!gridEl) return;
    const filtered = category === 'all'
      ? WATCH_COLLECTION
      : WATCH_COLLECTION.filter((w) => w.category === category);

    gridEl.innerHTML = filtered.map((watch, index) => {
      const f0 = watch.finishes[0];
      const isHeroCard = category === 'all' && index === 0;
      return `
        <article class="sp-bento-card ${isHeroCard ? 'sp-bento-card--wide' : ''}" data-watch-id="${watch.id}">
          <div class="sp-bento-media">
            <img src="${f0.image}" alt="${watch.name} in ${f0.label}" data-watch-img />
          </div>
          <div class="sp-bento-body">
            <div class="sp-meta">${watch.ref} · ${watch.diameter} · ${watch.powerReserve}</div>
            <h3 class="${isHeroCard ? 'sp-h2 sp-h2--serif' : 'sp-h3'}" style="color:#ffffff;">${watch.name}</h3>
            <p class="sp-body">${watch.summary}</p>

            <div class="sp-dots" role="group" aria-label="Choose finish for ${watch.name}">
              ${watch.finishes.map((fin, idx) => `
                <button
                  type="button"
                  class="sp-dot-btn"
                  aria-label="${fin.label}"
                  aria-pressed="${idx === 0 ? 'true' : 'false'}"
                  title="${fin.label}"
                  data-finish-idx="${idx}"
                >
                  <span style="background:${fin.caseColor};"></span>
                </button>
              `).join('')}
              <span class="sp-meta" data-finish-name style="margin-left:6px;">${f0.label}</span>
            </div>

            <div class="sp-card-foot">
              <span class="sp-price" data-price-slot>${f0.price}</span>
              <div style="display:flex;align-items:center;gap:18px;">
                ${watch.has3D ? `<a href="./index.html" class="sp-text-link">View 3D</a>` : ''}
                <a href="./buy.html?model=${watch.id}&finish=${f0.id}" class="sp-cta-primary" style="padding:10px 20px;" data-buy-link>Buy</a>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    gridEl.querySelectorAll('.sp-bento-card').forEach((card) => {
      const watchId = card.getAttribute('data-watch-id');
      const watch = WATCH_COLLECTION.find((w) => w.id === watchId);
      if (!watch) return;

      const imgEl = card.querySelector('[data-watch-img]');
      const nameEl = card.querySelector('[data-finish-name]');
      const priceEl = card.querySelector('[data-price-slot]');
      const buyLink = card.querySelector('[data-buy-link]');

      card.querySelectorAll('.sp-dot-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-finish-idx'));
          const fin = watch.finishes[idx];
          if (!fin) return;

          card.querySelectorAll('.sp-dot-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
          btn.setAttribute('aria-pressed', 'true');

          if (imgEl && imgEl.getAttribute('src') !== fin.image) {
            imgEl.style.opacity = '0.25';
            setTimeout(() => {
              imgEl.src = fin.image;
              imgEl.alt = `${watch.name} in ${fin.label}`;
              imgEl.style.opacity = '1';
            }, 120);
          }
          if (nameEl) nameEl.textContent = fin.label;
          if (priceEl) priceEl.textContent = fin.price;
          if (buyLink) buyLink.setAttribute('href', `./buy.html?model=${watch.id}&finish=${fin.id}`);
          glyphController?.setTheme({ glowColor: fin.bezelTextColor });
        });
      });
    });
  }

  renderCards('all');

  tabsEl?.querySelectorAll('[role="tab"]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-cat') || 'all';
      tabsEl.querySelectorAll('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', 'false'));
      tab.setAttribute('aria-selected', 'true');
      renderCards(cat);
    });
  });
});
