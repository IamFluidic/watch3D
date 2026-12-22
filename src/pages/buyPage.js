import confetti from 'canvas-confetti';
import { WATCH_COLLECTION } from '../data/catalogData.js';
import { initSubpageShell } from './siteShell.js';

document.addEventListener('DOMContentLoaded', () => {
  const { glyphController } = initSubpageShell('buy', { glowColor: '#c5a669' });

  const params = new URLSearchParams(window.location.search);
  const initialModelId = params.get('model') || 'a3016';
  const initialFinishId = params.get('finish') || '';

  const modelListEl = document.getElementById('buy-model-radios');
  const finishGridEl = document.getElementById('buy-finish-radios');
  const photoEl = document.getElementById('buy-preview-photo');
  const subtitleEl = document.getElementById('buy-preview-subtitle');
  const topPriceEl = document.getElementById('buy-top-price');
  const summaryPriceEl = document.getElementById('buy-summary-price');
  const engraveInput = document.getElementById('buy-engraving-input');
  const engravePreview = document.getElementById('buy-engrave-preview');
  const form = document.getElementById('buy-commission-form');
  const modal = document.getElementById('buy-confirm-modal');
  const modalSummary = document.getElementById('buy-modal-summary');
  const modalSerial = document.getElementById('buy-modal-serial');

  let currentWatch = WATCH_COLLECTION.find((w) => w.id === initialModelId) || WATCH_COLLECTION[0];
  let currentFinish = currentWatch.finishes.find((f) => f.id === initialFinishId) || currentWatch.finishes[0];

  function updateEngraving() {
    const val = (engraveInput?.value || '').trim().toUpperCase();
    if (engravePreview) {
      engravePreview.textContent = val
        ? `${val} · LIMITED EDITION`
        : `FLUIDIC ${currentWatch.id.toUpperCase()} · LIMITED EDITION`;
    }
  }

  function updatePreview() {
    if (photoEl && photoEl.getAttribute('src') !== currentFinish.image) {
      photoEl.style.opacity = '0.25';
      setTimeout(() => {
        photoEl.src = currentFinish.image;
        photoEl.alt = `${currentWatch.name} in ${currentFinish.label}`;
        photoEl.style.opacity = '1';
      }, 120);
    }
    if (subtitleEl) subtitleEl.textContent = `${currentWatch.name} · ${currentFinish.label} · ${currentWatch.diameter}`;
    if (topPriceEl) topPriceEl.textContent = currentFinish.price;
    if (summaryPriceEl) summaryPriceEl.textContent = currentFinish.price;
    glyphController?.setTheme({ glowColor: currentFinish.bezelTextColor });
    updateEngraving();
  }

  function renderModels() {
    if (!modelListEl) return;
    modelListEl.innerHTML = WATCH_COLLECTION.map((w) => `
      <label class="sp-radio-option ${w.id === currentWatch.id ? 'is--selected' : ''}">
        <input type="radio" name="watch-model" value="${w.id}" ${w.id === currentWatch.id ? 'checked' : ''} />
        <div>
          <div class="sp-h3" style="color:#ffffff;">${w.name}</div>
          <div class="sp-meta">${w.diameter} · ${w.calibre}</div>
        </div>
        <span class="sp-meta" style="color:#f5f5f7;">From ${w.price}</span>
      </label>
    `).join('');

    modelListEl.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.addEventListener('change', (e) => {
        const found = WATCH_COLLECTION.find((w) => w.id === e.target.value);
        if (!found) return;
        currentWatch = found;
        currentFinish = found.finishes[0];
        renderModels();
        renderFinishes();
        updatePreview();
      });
    });
  }

  function renderFinishes() {
    if (!finishGridEl) return;
    finishGridEl.innerHTML = currentWatch.finishes.map((fin) => `
      <label class="sp-radio-option ${fin.id === currentFinish.id ? 'is--selected' : ''}">
        <input type="radio" name="watch-finish" value="${fin.id}" ${fin.id === currentFinish.id ? 'checked' : ''} />
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="width:20px;height:20px;border-radius:50%;background:${fin.caseColor};border:1px solid rgba(255,255,255,0.35);flex:none;"></span>
          <div>
            <div class="sp-h3" style="color:#ffffff;">${fin.label}</div>
            <div class="sp-meta">${fin.price}</div>
          </div>
        </div>
      </label>
    `).join('');

    finishGridEl.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.addEventListener('change', (e) => {
        const found = currentWatch.finishes.find((f) => f.id === e.target.value);
        if (!found) return;
        currentFinish = found;
        renderFinishes();
        updatePreview();
      });
    });
  }

  engraveInput?.addEventListener('input', updateEngraving);

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const clientName = document.getElementById('buy-client-name')?.value.trim() || 'Collector';
    const wrist = document.getElementById('buy-wrist-size')?.value || '175';
    const delivery = document.getElementById('buy-delivery-mode')?.value || 'Insured global courier';
    const engrave = (engraveInput?.value || '').trim() || 'Standard factory inscription';
    const serial = `SN-${currentWatch.id.toUpperCase()}-NP-${Math.floor(1000 + Math.random() * 9000)}`;

    if (modalSerial) modalSerial.textContent = serial;
    if (modalSummary) {
      modalSummary.innerHTML = `
        Thank you, <strong>${clientName}</strong>. Your allocation for the <strong>${currentWatch.name}</strong>
        in <strong>${currentFinish.label}</strong> (${currentFinish.price}, ${wrist} mm bracelet fit) via
        <strong>${delivery}</strong> has been logged. Caseback engraving: <em>${engrave}</em>.
      `;
    }
    modal?.classList.add('is--open');
    try {
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#c5a669', '#2997ff', '#ffffff', '#fb7185']
      });
    } catch {}
  });

  const closeModal = () => modal?.classList.remove('is--open');
  document.getElementById('buy-modal-close')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  renderModels();
  renderFinishes();
  updatePreview();
});
