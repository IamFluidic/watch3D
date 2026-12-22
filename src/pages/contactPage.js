import { SALON_LOCATIONS, CONTACT_FAQS } from '../data/catalogData.js';
import { initSubpageShell } from './siteShell.js';

document.addEventListener('DOMContentLoaded', () => {
  initSubpageShell('contact', { glowColor: '#34d399' });

  const salonsEl = document.getElementById('contact-salons-list');
  if (salonsEl) {
    salonsEl.innerHTML = SALON_LOCATIONS.map((s, idx) => `
      <div style="${idx > 0 ? 'padding-top:20px;border-top:1px solid var(--hairline-dark);' : ''}">
        <div class="sp-meta" style="color:#2997ff;margin-bottom:4px;">${s.region}</div>
        <h2 class="sp-h3" style="color:#ffffff;margin-bottom:6px;">${s.city}</h2>
        <p class="sp-meta" style="line-height:1.6;">${s.address}</p>
        <p class="sp-meta" style="margin-top:4px;opacity:0.75;">${s.hours}</p>
      </div>
    `).join('');
  }

  const faqEl = document.getElementById('contact-faq-list');
  if (faqEl) {
    faqEl.innerHTML = CONTACT_FAQS.map((item, idx) => `
      <details class="sp-faq-item" ${idx === 0 ? 'open' : ''}>
        <summary>${item.q}</summary>
        <p>${item.a}</p>
      </details>
    `).join('');
  }

  const form = document.getElementById('contact-inquiry-form');
  const banner = document.getElementById('contact-success-banner');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('c-name')?.value.trim() || 'Collector';
    const topic = document.getElementById('c-topic')?.value || 'Inquiry';
    if (banner) {
      banner.style.display = 'block';
      banner.innerHTML = `<strong>Inquiry received.</strong> Thank you, ${name}. Our atelier desk has logged your ${topic.toLowerCase()} request and will respond within 24 hours.`;
    }
    form.reset();
  });
});
