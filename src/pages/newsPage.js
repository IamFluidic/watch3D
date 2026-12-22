import { NEWS_ARTICLES } from '../data/catalogData.js';
import { initSubpageShell } from './siteShell.js';

document.addEventListener('DOMContentLoaded', () => {
  const { glyphController } = initSubpageShell('news', { glowColor: '#2997ff' });

  const gridEl = document.getElementById('news-articles-grid');
  const tabsEl = document.getElementById('news-filter-tabs');
  const modal = document.getElementById('news-reader-modal');
  const readerMeta = document.getElementById('reader-meta');
  const readerTitle = document.getElementById('reader-title');
  const readerImg = document.getElementById('reader-img');
  const readerBody = document.getElementById('reader-body');

  function openArticle(id) {
    const art = NEWS_ARTICLES.find((a) => a.id === id);
    if (!art || !modal) return;
    if (readerMeta) readerMeta.textContent = `${art.category} · ${art.date} · ${art.readTime}`;
    if (readerTitle) readerTitle.textContent = art.title;
    if (readerImg) {
      readerImg.src = art.image;
      readerImg.alt = art.title;
    }
    if (readerBody) {
      readerBody.innerHTML = art.body.map((p) => `<p class="sp-body" style="color:rgba(245,245,247,0.85);max-width:none;">${p}</p>`).join('');
    }
    glyphController?.setTheme({ glowColor: art.accent });
    modal.classList.add('is--open');
  }

  function renderArticles(category) {
    if (!gridEl) return;
    const list = category === 'All'
      ? NEWS_ARTICLES
      : NEWS_ARTICLES.filter((a) => a.category === category);

    gridEl.innerHTML = list.map((art, idx) => {
      const isLead = category === 'All' && idx === 0;
      const colClass = isLead ? 'sp-bento-card--wide' : (idx < 3 ? '' : 'sp-bento-card--third');
      return `
        <article class="sp-bento-card ${colClass}" data-open-article="${art.id}" style="cursor:pointer;">
          <div class="sp-bento-media">
            <img src="${art.image}" alt="${art.title}" />
          </div>
          <div class="sp-bento-body">
            <div class="sp-meta">${art.category} · ${art.date}</div>
            <h2 class="${isLead ? 'sp-h2 sp-h2--serif' : 'sp-h3'}" style="color:#ffffff;">${art.title}</h2>
            <p class="sp-body">${art.excerpt}</p>
            <div class="sp-card-foot">
              <span class="sp-meta">${art.readTime}</span>
              <span class="sp-text-link">Read story →</span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    gridEl.querySelectorAll('[data-open-article]').forEach((card) => {
      card.addEventListener('click', () => openArticle(card.getAttribute('data-open-article')));
    });
  }

  renderArticles('All');

  tabsEl?.querySelectorAll('[role="tab"]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-cat') || 'All';
      tabsEl.querySelectorAll('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', 'false'));
      tab.setAttribute('aria-selected', 'true');
      renderArticles(cat);
    });
  });

  const closeModal = () => modal?.classList.remove('is--open');
  document.getElementById('news-modal-close')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
});
