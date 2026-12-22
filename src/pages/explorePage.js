import { MATERIAL_LAB_ITEMS, ATELIER_STEPS } from '../data/catalogData.js';
import { TECHNICAL_SPECIFICATIONS } from '../data/watchSpecs.js';
import { initSubpageShell } from './siteShell.js';

document.addEventListener('DOMContentLoaded', () => {
  initSubpageShell('explore');

  const tabsEl = document.getElementById('material-lab-tabs');
  const stageEl = document.getElementById('material-lab-stage');
  const stepsEl = document.getElementById('atelier-steps-grid');
  const specsEl = document.getElementById('explore-specs-list');

  function renderMaterial(item) {
    if (!stageEl || !item) return;

    stageEl.innerHTML = `
      <div class="sp-bento-card sp-bento-card--wide">
        <div class="sp-bento-media">
          <img src="${item.image}" alt="${item.title}" />
        </div>
        <div class="sp-bento-body" style="gap:20px;">
          <h3 class="sp-h2 sp-h2--serif" style="color:#ffffff;">${item.title}</h3>
          <p class="sp-body">${item.notes}</p>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding-block:18px;border-top:1px solid var(--hairline-dark);border-bottom:1px solid var(--hairline-dark);">
            <div>
              <div class="sp-h3" style="color:#ffffff;">${item.hardness}</div>
              <div class="sp-meta">Hardness</div>
            </div>
            <div>
              <div class="sp-h3" style="color:#ffffff;">${item.density}</div>
              <div class="sp-meta">Density</div>
            </div>
            <div>
              <div class="sp-h3" style="color:#ffffff;">${item.finish}</div>
              <div class="sp-meta">Texture</div>
            </div>
          </div>

          <div>
            <a href="./buy.html?model=a3016&finish=${item.id}" class="sp-cta-primary">Configure in ${item.label}</a>
          </div>
        </div>
      </div>
    `;
  }

  if (tabsEl) {
    tabsEl.innerHTML = MATERIAL_LAB_ITEMS.map((m, idx) => `
      <button type="button" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-mat-idx="${idx}">
        ${m.label}
      </button>
    `).join('');

    tabsEl.querySelectorAll('[role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.getAttribute('data-mat-idx'));
        tabsEl.querySelectorAll('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', 'false'));
        tab.setAttribute('aria-selected', 'true');
        renderMaterial(MATERIAL_LAB_ITEMS[idx]);
      });
    });
  }

  renderMaterial(MATERIAL_LAB_ITEMS[0]);

  if (stepsEl) {
    stepsEl.innerHTML = ATELIER_STEPS.map((st, idx) => `
      <article class="sp-bento-card ${idx < 2 ? '' : 'sp-bento-card--third'} sp-bento-card--light sp-reveal">
        <div class="sp-bento-body">
          <div class="sp-meta">${st.step} · ${st.duration}</div>
          <h3 class="sp-h3" style="color:#1d1d1f;">${st.title}</h3>
          <p class="sp-body">${st.detail}</p>
        </div>
      </article>
    `).join('');
  }

  if (specsEl) {
    specsEl.innerHTML = TECHNICAL_SPECIFICATIONS.map((spec) => `
      <div class="sp-spec-row">
        <span class="sp-meta">${spec.label}</span>
        <span class="sp-h3" style="color:#f5f5f7;">${spec.value}</span>
      </div>
    `).join('');
  }
});
