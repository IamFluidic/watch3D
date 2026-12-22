import * as THREE from 'three';
import confetti from 'canvas-confetti';
import { create3DWatch } from '../components/watchModelBuilder.js';
import { WATCH_SHOWCASE_ITEMS } from '../data/watchesShowcaseData.js';
import { initRotaryMenu } from '../components/rotaryMenu.js';
import { mountHabitatFooter } from '../components/habitatFooter.js';

/**
 * Generates an instant (<0.1ms), ultra-crisp vector SVG medallion of any FLUIDIC A3016 colourway.
 * Eliminates the old 9x synchronous WebGL render + PNG readback bottleneck on page load!
 */
function buildWatchMedallionUrl(item) {
  const ed = item.edition;
  const cCase = ed.caseColor || '#1A1D24';
  const cBezel = ed.bezelColor || '#0D0F14';
  const cRim = ed.bezelRimColor || '#14171D';
  const cDial = ed.dialColor || '#0B0D12';
  const cTxt = ed.bezelTextColor || '#38BDF8';
  const cHands = ed.handsColor || '#F8FAFC';
  const cAccent = ed.accentColor || '#2563EB';
  const cBridge = '#' + ((ed.bridgeHex ?? 0x3b4454).toString(16).padStart(6, '0'));

  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const isMajor = i % 5 === 0;
    const r1 = isMajor ? 65.5 : 68;
    const r2 = 71;
    const x1 = (110 + Math.cos(a) * r1).toFixed(1);
    const y1 = (110 + Math.sin(a) * r1).toFixed(1);
    const x2 = (110 + Math.cos(a) * r2).toFixed(1);
    const y2 = (110 + Math.sin(a) * r2).toFixed(1);
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${cTxt}" stroke-width="${isMajor ? 1.4 : 0.65}" stroke-linecap="round" opacity="${isMajor ? 0.85 : 0.38}"/>`;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
      <defs>
        <linearGradient id="caseGrad" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
          <stop offset="45%" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.34"/>
        </linearGradient>
        <linearGradient id="strapGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${cRim}"/>
          <stop offset="28%" stop-color="${cCase}"/>
          <stop offset="50%" stop-color="#ffffff" stop-opacity="0.16"/>
          <stop offset="72%" stop-color="${cCase}"/>
          <stop offset="100%" stop-color="${cRim}"/>
        </linearGradient>
        <radialGradient id="bezelShade" cx="35%" cy="25%" r="80%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
          <stop offset="60%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.4"/>
        </radialGradient>
        <radialGradient id="dialDepth" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stop-color="${cBridge}" stop-opacity="0.55"/>
          <stop offset="70%" stop-color="${cDial}" stop-opacity="1"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.92"/>
        </radialGradient>
        <linearGradient id="sapphireSheen" x1="0.1" y1="0" x2="0.8" y2="0.9">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
          <stop offset="38%" stop-color="#ffffff" stop-opacity="0.03"/>
          <stop offset="40%" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>
        </linearGradient>
      </defs>
      <!-- Tapered Brushed Ceramic Oyster Links -->
      <path d="M80 14 L140 14 L144 50 L76 50 Z" fill="${cCase}"/>
      <path d="M80 14 L140 14 L144 50 L76 50 Z" fill="url(#strapGrad)" opacity="0.72"/>
      <line x1="78" y1="30" x2="142" y2="30" stroke="${cRim}" stroke-width="0.9" opacity="0.55"/>
      <line x1="99" y1="14" x2="98" y2="50" stroke="${cRim}" stroke-width="0.8" opacity="0.45"/>
      <line x1="121" y1="14" x2="122" y2="50" stroke="${cRim}" stroke-width="0.8" opacity="0.45"/>

      <path d="M76 170 L144 170 L140 206 L80 206 Z" fill="${cCase}"/>
      <path d="M76 170 L144 170 L140 206 L80 206 Z" fill="url(#strapGrad)" opacity="0.72"/>
      <line x1="78" y1="190" x2="142" y2="190" stroke="${cRim}" stroke-width="0.9" opacity="0.55"/>
      <line x1="98" y1="170" x2="99" y2="206" stroke="${cRim}" stroke-width="0.8" opacity="0.45"/>
      <line x1="122" y1="170" x2="121" y2="206" stroke="${cRim}" stroke-width="0.8" opacity="0.45"/>

      <!-- Precision Fluted Crown & Screw-Down Chronograph Pushers -->
      <rect x="186" y="100" width="9" height="20" rx="2.5" fill="${cCase}"/>
      <rect x="186" y="100" width="9" height="20" rx="2.5" fill="url(#caseGrad)"/>
      <line x1="191" y1="100" x2="191" y2="120" stroke="${cRim}" stroke-width="0.8" opacity="0.5"/>
      <rect x="176" y="66" width="11" height="10" rx="2" transform="rotate(-28 181 71)" fill="${cCase}"/>
      <rect x="176" y="144" width="11" height="10" rx="2" transform="rotate(28 181 149)" fill="${cCase}"/>

      <!-- CNC-Chamfered Monobloc Case & Sintered Ceramic Tachymeter Bezel -->
      <circle cx="110" cy="110" r="80" fill="${cCase}"/>
      <circle cx="110" cy="110" r="80" fill="url(#caseGrad)"/>
      <circle cx="110" cy="110" r="79.2" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="0.9"/>
      <circle cx="110" cy="110" r="74" fill="${cBezel}"/>
      <circle cx="110" cy="110" r="74" fill="url(#bezelShade)"/>
      <circle cx="110" cy="110" r="73.5" fill="none" stroke="${cRim}" stroke-width="1"/>
      ${ticks}

      <!-- Deep Open-Worked Skeleton Dial & Tone-on-Tone Chronograph Registers -->
      <circle cx="110" cy="110" r="61" fill="url(#dialDepth)"/>
      <circle cx="110" cy="110" r="60.4" fill="none" stroke="${cTxt}" stroke-opacity="0.28" stroke-width="0.8"/>

      <!-- Brushed Skeleton Bridges -->
      <path d="M64 100 L156 100 M68 124 L152 124" stroke="${cBridge}" stroke-width="3.5" stroke-opacity="0.45"/>
      <path d="M110 56 L110 162" stroke="${cBridge}" stroke-width="2.5" stroke-opacity="0.4"/>

      <!-- Refined Minimal Subdials (Zero Cartoon Rings) -->
      <circle cx="110" cy="76" r="10.5" fill="none" stroke="${cHands}" stroke-width="1.1" stroke-dasharray="2.5 2" opacity="0.5"/>
      <circle cx="84" cy="112" r="13.5" fill="#000000" fill-opacity="0.38" stroke="${cHands}" stroke-width="1" stroke-opacity="0.45"/>
      <circle cx="136" cy="112" r="13.5" fill="#000000" fill-opacity="0.38" stroke="${cHands}" stroke-width="1" stroke-opacity="0.45"/>
      <circle cx="110" cy="138" r="13.5" fill="#000000" fill-opacity="0.38" stroke="${cHands}" stroke-width="1" stroke-opacity="0.45"/>
      <line x1="84" y1="112" x2="84" y2="103" stroke="${cHands}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
      <line x1="136" y1="112" x2="143" y2="107" stroke="${cHands}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
      <line x1="110" y1="138" x2="110" y2="129" stroke="${cAccent}" stroke-width="1" stroke-linecap="round" opacity="0.9"/>

      <!-- Faceted Baton Hour & Minute Hands + Slender Chronograph Sweep -->
      <line x1="110" y1="110" x2="88" y2="90" stroke="${cHands}" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="110" y1="110" x2="144" y2="82" stroke="${cHands}" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="110" y1="126" x2="110" y2="56" stroke="${cAccent}" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="110" cy="110" r="3.4" fill="${cHands}" stroke="${cDial}" stroke-width="1"/>
      <circle cx="110" cy="110" r="61" fill="url(#sapphireSheen)"/>
    </svg>
  `.trim().replace(/\s+/g, ' ');

  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function createShowcaseStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x111520);

  const addPanel = (w, h, r, g, b, pos, rot) => {
    const col = new THREE.Color().setRGB(r, g, b);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  addPanel(12, 10, 3.0, 2.95, 2.85, [-3.5, 13, 3], [Math.PI / 2, 0, 0.25]);
  addPanel(2.8, 22, 5.4, 5.1, 4.7, [-10.0, 3.0, 5.0], [0, Math.PI / 2.7, 0]);
  addPanel(3.0, 22, 3.6, 4.3, 5.8, [10.0, 2.0, -4.5], [0, -Math.PI / 2.7, 0]);
  addPanel(14, 18, 0.01, 0.01, 0.015, [0, 0, 13], [0, Math.PI, 0]);
  addPanel(12, 0.9, 5.8, 5.6, 5.4, [-2, 8.2, 9.5], [0.65, 0, 0]);
  addPanel(14, 14, 1.1, 1.15, 1.25, [0, -11, 4], [-Math.PI / 2, 0, 0]);

  const tex = pmrem.fromScene(envScene, 0.035).texture;
  pmrem.dispose();
  return tex;
}

function resolveInitialIndex() {
  const params = new URLSearchParams(window.location.search);
  const req = (params.get('key') || params.get('finish') || '').toLowerCase();
  if (req) {
    const exact = WATCH_SHOWCASE_ITEMS.findIndex((item) => item.key === req);
    if (exact >= 0) return exact;
    const byBuy = WATCH_SHOWCASE_ITEMS.findIndex((item) => item.buyFinishId === req);
    if (byBuy >= 0) return byBuy;
  }
  return 4; // Glacier Silver (center of the 9-slot rail)
}

document.addEventListener('DOMContentLoaded', () => {
  initRotaryMenu('watches');
  mountHabitatFooter(document.getElementById('sp-footer-slot'));

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const giant = $('giant');
  const track = $('track');
  const pill = $('pill');
  const rail = $('rail');
  const watchFloat = $('watchFloat');
  const watchStageInner = $('watchStageInner');
  const watchPlaceholderImg = $('watchPlaceholderImg');
  const shadowEl = $('shadow');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const softOut = 'cubic-bezier(.22,1,.36,1)';

  // Instant <1ms vector thumbnails for all 9 colourways (zero WebGL blocking!)
  const thumbUrls = WATCH_SHOWCASE_ITEMS.map(buildWatchMedallionUrl);

  const START = resolveInitialIndex();
  let cur = START;
  let target = START;
  let busy = false;
  let queued = null;

  if (watchPlaceholderImg) {
    watchPlaceholderImg.src = thumbUrls[START];
  }

  /* ---------------- 1. CSS @property Theme Morphing ---------------- */
  function applyTheme(i, instant) {
    const t = WATCH_SHOWCASE_ITEMS[i]?.theme;
    if (!t) return;
    const r = document.documentElement;
    if (instant) r.classList.add('notr');
    for (const k in t) r.style.setProperty('--' + k, t[k]);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t.bgA;
    if (instant) {
      void r.offsetWidth;
      r.classList.remove('notr');
    }
  }

  /* ---------------- 2. Deferred Non-Blocking 3D Three.js Watch ---------------- */
  let renderer = null;
  let scene = null;
  let camera = null;
  let keyLight = null;
  let watchAnchor = null;
  let watchInstance = null;
  let stageInView = true;

  function resize3D() {
    if (!renderer || !camera || !watchStageInner) return;
    const w = Math.max(watchStageInner.clientWidth || 440, 220);
    const h = Math.max(watchStageInner.clientHeight || 440, 220);
    camera.aspect = w / h;
    camera.position.set(0, 0, 8.6);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function mountLive3DWatch() {
    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0, 8.6);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.16;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);

      scene.environment = createShowcaseStudioEnv(renderer);

      scene.add(new THREE.AmbientLight(0xeef6ff, 0.34));
      keyLight = new THREE.DirectionalLight(0xfff6ea, 2.75);
      keyLight.position.set(7.2, 6.8, 4.2);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xa5c8ff, 0.85);
      fillLight.position.set(-7.5, -3.5, 4.5);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffffff, 3.0);
      rimLight.position.set(0.5, 9.0, -6.5);
      scene.add(rimLight);

      watchAnchor = new THREE.Group();
      watchAnchor.scale.set(0.76, 0.76, 0.76);
      watchAnchor.rotation.set(0.18, -0.32, 0);
      scene.add(watchAnchor);

      watchInstance = create3DWatch(WATCH_SHOWCASE_ITEMS[cur].edition);
      watchAnchor.add(watchInstance.root);

      watchStageInner.appendChild(renderer.domElement);
      resize3D();
      renderer.render(scene, camera);

      // Smoothly cross-fade live 3D canvas in over the instant vector placeholder
      requestAnimationFrame(() => {
        watchStageInner.classList.add('is--3d-ready');
      });
    } catch (err) {
      console.warn('3D Watch showcase fallback active:', err);
    }
  }

  // Pause WebGL rendering automatically whenever the user scrolls down to the Buy Configurator or Footer!
  if ('IntersectionObserver' in window && stage) {
    const io = new IntersectionObserver(
      (entries) => {
        stageInView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(stage);
  }

  // Smooth staggered scroll-reveal for the #commission configurator section below the 3D stage
  const wsRevealTargets = document.querySelectorAll('.ws-comm-header, .ws-comm-visual-card, .ws-atelier-stats, .ws-step-block');
  if (wsRevealTargets.length && !reduce && 'IntersectionObserver' in window) {
    wsRevealTargets.forEach((el, idx) => {
      el.classList.add('ws-reveal');
      el.style.setProperty('--ws-delay', `${Math.min(idx % 4, 3) * 65}ms`);
    });
    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is--visible');
            revealIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -28px 0px' }
    );
    wsRevealTargets.forEach((el) => revealIO.observe(el));
  }

  window.addEventListener('resize', resize3D);

  /* ---------------- 3. Giant Letter-Masked Model Name ---------------- */
  let chars = [];
  let refEm = 0;

  function wordsEm(el) {
    return el.offsetWidth / (parseFloat(getComputedStyle(el).fontSize) || 1);
  }

  function measureRef() {
    const k = giant.cloneNode(false);
    k.removeAttribute('id');
    k.style.cssText = 'visibility:hidden;--gk:1';
    'Glacier Silver'.split(' ').forEach((w, wi) => {
      if (wi) {
        const sp = document.createElement('span');
        sp.className = 'sp';
        k.appendChild(sp);
      }
      const e = document.createElement('span');
      e.className = 'w';
      e.textContent = w;
      k.appendChild(e);
    });
    giant.parentNode.appendChild(k);
    refEm = wordsEm(k);
    k.remove();
  }

  function fitGiant() {
    if (!refEm) return;
    giant.style.setProperty('--gk', 1);
    const ratio = refEm / Math.max(wordsEm(giant), 0.1);
    giant.style.setProperty('--gk', Math.min(1, ratio).toFixed(4));
  }

  function buildGiant(name) {
    giant.textContent = '';
    giant.setAttribute('aria-label', name);
    name.split(' ').forEach((word, wi) => {
      if (wi) {
        const s = document.createElement('span');
        s.className = 'sp';
        giant.appendChild(s);
      }
      const w = document.createElement('span');
      w.className = 'w';
      [...word].forEach((ch) => {
        const c = document.createElement('span');
        c.className = 'ch';
        c.textContent = ch;
        w.appendChild(c);
      });
      giant.appendChild(w);
    });
    chars = [...giant.querySelectorAll('.ch')];
    fitGiant();
  }

  let giantTok = 0;
  function swapGiant(name) {
    const tok = ++giantTok;
    const old = chars;
    const outStep = 14;
    const outDur = 300;
    old.forEach((c, k) => {
      const y = getComputedStyle(c).transform;
      c.getAnimations().forEach((a) => a.cancel());
      c.animate(
        [{ transform: y === 'none' ? 'translateY(0)' : y }, { transform: 'translateY(105%)' }],
        { duration: outDur, delay: k * outStep, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }
      );
    });
    setTimeout(() => {
      if (tok !== giantTok) return;
      buildGiant(name);
      chars.forEach((c, k) => {
        c.animate(
          [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
          { duration: 780, delay: k * 30, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
        );
      });
    }, outDur + old.length * outStep);
  }

  function slideText(el, text) {
    if (!el) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }],
      { duration: 240, easing: 'ease-in', fill: 'forwards' }
    ).onfinish = (e) => {
      el.textContent = text;
      e.target.cancel();
      el.animate(
        [{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: 400, easing: softOut }
      );
    };
  }

  function setAvatar() {
    // Top-left identity now uses the refined FLUIDIC star emblem permanently
  }

  /* ---------------- 4. Unified Buy & Commission Configurator Sync ---------------- */
  const finishPickerEl = $('commFinishPicker');
  const engraveInput = $('commEngraveInput');
  const engravePreview = $('commEngravePreview');
  const wristSelect = $('commWristSize');
  const deliverySelect = $('commDeliveryMode');
  const commissionForm = $('wsCommissionForm');
  const confirmModal = $('confirmModal');

  const finishButtons = WATCH_SHOWCASE_ITEMS.map((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ws-finish-chip';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', i === START ? 'true' : 'false');
    btn.innerHTML = `
      <span class="ws-finish-swatch" style="background:${item.edition.caseColor};"></span>
      <span>
        <span class="ws-finish-name">${item.modelName}</span>
        <span class="ws-finish-price">${item.price}</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      stopAuto();
      go(i);
    });
    finishPickerEl?.appendChild(btn);
    return btn;
  });

  function syncEngravingPreview() {
    const item = WATCH_SHOWCASE_ITEMS[cur];
    const val = (engraveInput?.value || '').trim().toUpperCase();
    if (engravePreview) {
      engravePreview.textContent = val
        ? `${val} · ${item.ref}`
        : `FLUIDIC ${item.ref.replace('REF. ', '')} · LIMITED EDITION`;
    }
  }

  function syncCommissionPanel(i) {
    const item = WATCH_SHOWCASE_ITEMS[i];
    if (!item) return;

    finishButtons.forEach((btn, idx) => {
      const selected = idx === i;
      btn.classList.toggle('is--selected', selected);
      btn.setAttribute('aria-checked', selected ? 'true' : 'false');
    });

    if ($('commTopPrice')) $('commTopPrice').textContent = item.price;
    if ($('commSummaryPrice')) $('commSummaryPrice').textContent = item.price;
    if ($('commRef')) $('commRef').textContent = item.ref;
    if ($('commCw')) $('commCw').textContent = item.cwName;
    if ($('commModelTitle')) $('commModelTitle').textContent = item.modelName;
    if ($('commModelDesc')) $('commModelDesc').textContent = `${item.descLine1} ${item.descLine2}`;
    if ($('commMedallionImg')) {
      $('commMedallionImg').src = thumbUrls[i];
      $('commMedallionImg').alt = `${item.modelName} (${item.cwName})`;
    }
    if ($('commSummaryLine')) {
      const wrist = wristSelect?.value || '175';
      $('commSummaryLine').textContent = `${item.modelName} · ${wrist} mm fit`;
    }
    syncEngravingPreview();
  }

  engraveInput?.addEventListener('input', syncEngravingPreview);
  wristSelect?.addEventListener('change', () => syncCommissionPanel(cur));

  $('jumpToStageBtn')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function scrollToCommission() {
    const el = $('commission');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  commissionForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const item = WATCH_SHOWCASE_ITEMS[cur];
    const clientName = $('commClientName')?.value.trim() || 'Collector';
    const wrist = wristSelect?.value || '175';
    const delivery = deliverySelect?.value || 'Insured global vault courier';
    const engrave = (engraveInput?.value || '').trim() || 'Standard atelier inscription';
    const serial = `SN-${item.ref.replace('REF. ', '')}-NP-${Math.floor(1000 + Math.random() * 9000)}`;

    if ($('confirmModalSerial')) $('confirmModalSerial').textContent = serial;
    if ($('confirmModalSummary')) {
      $('confirmModalSummary').innerHTML = `
        Thank you, <strong>${clientName}</strong>. Your allocation for the <strong>${item.modelName}</strong>
        (${item.cwName}, ${item.price}, ${wrist} mm bracelet fit) via <strong>${delivery}</strong> has been logged.
        Caseback engraving: <em>${engrave}</em>.
      `;
    }
    confirmModal?.classList.add('is--open');

    try {
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { y: 0.6 },
        colors: [item.edition.accentColor || '#2563eb', '#c5a669', '#ffffff', item.edition.caseColor || '#1e293b']
      });
    } catch {}
  });

  const closeConfirmModal = () => confirmModal?.classList.remove('is--open');
  $('confirmModalClose')?.addEventListener('click', closeConfirmModal);
  $('confirmContinueBtn')?.addEventListener('click', closeConfirmModal);
  confirmModal?.addEventListener('click', (e) => {
    if (e.target === confirmModal) closeConfirmModal();
  });

  function updateLinksAndMeta(i, animateText) {
    const item = WATCH_SHOWCASE_ITEMS[i];
    if (!item) return;

    if ($('bagPrice')) $('bagPrice').textContent = item.price;
    if ($('refBadge')) $('refBadge').textContent = item.ref;
    document.title = `${item.modelName} — FLUIDIC Watches`;

    const descEl = $('desc');
    if (descEl) {
      descEl.innerHTML = `${item.descLine1}<br />${item.descLine2}`;
    }

    if (watchPlaceholderImg) {
      watchPlaceholderImg.src = thumbUrls[i];
    }

    if (animateText && !reduce) {
      slideText($('modelName'), item.modelName);
      slideText($('modelNum'), String(i + 1).padStart(2, '0'));
      slideText($('cwName'), item.cwName);
      slideText($('spec1Title'), item.specs.c1Title);
      slideText($('spec1Sub'), item.specs.c1Sub);
      slideText($('spec2Title'), item.specs.c2Title);
      slideText($('spec2Sub'), item.specs.c2Sub);
      slideText($('spec3Title'), item.specs.c3Title);
      slideText($('spec3Sub'), item.specs.c3Sub);
    } else {
      if ($('modelName')) $('modelName').textContent = item.modelName;
      if ($('modelNum')) $('modelNum').textContent = String(i + 1).padStart(2, '0');
      if ($('cwName')) $('cwName').textContent = item.cwName;
      if ($('spec1Title')) $('spec1Title').textContent = item.specs.c1Title;
      if ($('spec1Sub')) $('spec1Sub').textContent = item.specs.c1Sub;
      if ($('spec2Title')) $('spec2Title').textContent = item.specs.c2Title;
      if ($('spec2Sub')) $('spec2Sub').textContent = item.specs.c2Sub;
      if ($('spec3Title')) $('spec3Title').textContent = item.specs.c3Title;
      if ($('spec3Sub')) $('spec3Sub').textContent = item.specs.c3Sub;
    }

    syncWishlistUI();
    syncCommissionPanel(i);
  }

  buildGiant(WATCH_SHOWCASE_ITEMS[START].modelName);
  measureRef();
  fitGiant();
  document.fonts.ready.then(() => {
    measureRef();
    fitGiant();
  });

  /* ---------------- 5. Floating Circular Thumbnail Rail & White Capsule Pill ---------------- */
  const thumbs = WATCH_SHOWCASE_ITEMS.map((item, i) => {
    const b = document.createElement('button');
    b.className = 'th';
    b.type = 'button';
    b.setAttribute('aria-label', `${item.modelName} (${item.cwName})`);
    b.title = `${item.modelName} · ${item.price}`;

    const disc = document.createElement('span');
    disc.className = 'disc';
    const mini = document.createElement('span');
    mini.className = 'mini';
    const img = document.createElement('img');
    img.src = thumbUrls[i];
    img.alt = '';
    img.decoding = 'async';
    mini.appendChild(img);
    disc.appendChild(mini);
    b.appendChild(disc);

    if (item.isNew) {
      const dot = document.createElement('span');
      dot.className = 'dot';
      b.appendChild(dot);
    }

    b.addEventListener('click', () => {
      stopAuto();
      go(i);
    });
    track.appendChild(b);
    return b;
  });

  setAvatar(START);

  function placeRail(i, animate) {
    const t = thumbs[i];
    if (!t) return;
    const cs = getComputedStyle(rail);
    const view = rail.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const max = Math.max(0, track.scrollWidth - view);
    const off = Math.min(max, Math.max(0, t.offsetLeft + t.offsetWidth / 2 - view / 2));
    if (!animate) {
      track.style.transition = 'none';
      track.style.transform = `translateX(${-off}px)`;
      void track.offsetWidth;
      track.style.transition = '';
    } else {
      track.style.transform = `translateX(${-off}px)`;
    }
  }

  function placePill(i, animate) {
    const t = thumbs[i];
    if (!t) return;
    placeRail(i, animate);
    const x = t.offsetLeft + t.offsetWidth / 2 - pill.offsetWidth / 2;
    if (animate && !reduce) {
      pill.animate(
        [{ transform: getComputedStyle(pill).transform }, { transform: `translateX(${x}px)` }],
        { duration: 750, easing: softOut, fill: 'forwards' }
      );
    }
    pill.style.transform = `translateX(${x}px)`;
  }

  function setOn(i) {
    thumbs.forEach((t, k) => t.classList.toggle('on', k === i));
  }

  /* ---------------- 6. Signature Colourway Switch Transition ---------------- */
  const OUT_MS = 280;
  const IN_MS = 720;

  function go(i) {
    i = (i + WATCH_SHOWCASE_ITEMS.length) % WATCH_SHOWCASE_ITEMS.length;
    target = i;
    if (i === cur && !busy) return;
    if (i === cur) {
      queued = null;
      return;
    }
    if (busy) {
      queued = i;
      return;
    }

    busy = true;
    const dir = i > cur ? 1 : -1;
    cur = i;
    const nextItem = WATCH_SHOWCASE_ITEMS[i];

    setOn(i);
    placePill(i, true);
    applyTheme(i, false);
    setAvatar(i);
    updateLinksAndMeta(i, true);

    if (reduce) {
      watchInstance?.updateEdition(nextItem.edition, { frontOnly: true });
      buildGiant(nextItem.modelName);
      busy = false;
      return;
    }

    watchStageInner.getAnimations().forEach((a) => a.cancel());
    const outAnim = watchStageInner.animate(
      [
        { transform: 'translateX(0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translateX(${-dir * 32}%) rotate(${-dir * 7}deg) scale(0.92)`, opacity: 0 }
      ],
      { duration: OUT_MS, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }
    );

    outAnim.onfinish = () => {
      watchInstance?.updateEdition(nextItem.edition, { frontOnly: true });
      outAnim.cancel();
      const inAnim = watchStageInner.animate(
        [
          { transform: `translateX(${dir * 32}%) rotate(${dir * 7}deg) scale(0.92)`, opacity: 0 },
          { transform: 'translateX(0) rotate(0deg) scale(1)', opacity: 1 }
        ],
        { duration: IN_MS, easing: softOut, fill: 'both' }
      );
      inAnim.onfinish = () => {
        inAnim.cancel();
        busy = false;
        if (queued !== null) {
          const q = queued;
          queued = null;
          go(q);
        }
      };
    };

    swapGiant(nextItem.modelName);
    shadowEl.animate(
      [{ opacity: 1 }, { opacity: 0.3, offset: 0.45 }, { opacity: 1 }],
      { duration: 980, easing: 'ease-in-out' }
    );
  }

  function nudge(d) {
    const n = (target + d + WATCH_SHOWCASE_ITEMS.length) % WATCH_SHOWCASE_ITEMS.length;
    go(n);
  }

  $('prev')?.addEventListener('click', () => { stopAuto(); nudge(-1); });
  $('next')?.addEventListener('click', () => { stopAuto(); nudge(1); });

  /* ---------------- 7. Wishlist, Size Guide Modal & Parabolic Commission Action ---------------- */
  const wishlist = new Set(JSON.parse(localStorage.getItem('fluidic_wishlist') || '[]'));

  function syncWishlistUI() {
    const key = WATCH_SHOWCASE_ITEMS[cur]?.key;
    const saved = wishlist.has(key);
    $('wishBtn')?.classList.toggle('is--saved', saved);
    if ($('wishTxt')) $('wishTxt').textContent = saved ? 'Wishlisted' : 'Wishlist';
  }

  function toggleWishlist() {
    stopAuto();
    const key = WATCH_SHOWCASE_ITEMS[cur]?.key;
    if (!key) return;
    if (wishlist.has(key)) wishlist.delete(key);
    else wishlist.add(key);
    localStorage.setItem('fluidic_wishlist', JSON.stringify([...wishlist]));
    syncWishlistUI();
    $('wishBtn')?.querySelector('.ws-act-ico')?.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
      { duration: 360, easing: softOut }
    );
  }
  $('wishBtn')?.addEventListener('click', toggleWishlist);

  const sizeModal = $('sizeModal');
  function toggleSizeModal(open) {
    stopAuto();
    sizeModal?.classList.toggle('is--open', open);
  }
  $('sizeBtn')?.addEventListener('click', () => toggleSizeModal(true));
  $('sizeModalClose')?.addEventListener('click', () => toggleSizeModal(false));
  $('modalCommissionBtn')?.addEventListener('click', () => {
    toggleSizeModal(false);
    scrollToCommission();
  });
  sizeModal?.addEventListener('click', (e) => {
    if (e.target === sizeModal) toggleSizeModal(false);
  });

  let bagTotal = 2950;
  let bagCount = 0;

  function addToBagAndConfigure() {
    stopAuto();
    const item = WATCH_SHOWCASE_ITEMS[cur];
    const src = $('watchWrap').getBoundingClientRect();
    const key = $('bagKey').getBoundingClientRect();

    if (!reduce) {
      const fl = document.createElement('div');
      fl.className = 'flyer';
      fl.style.width = `${src.width * 0.72}px`;
      fl.style.height = `${src.height * 0.72}px`;
      fl.innerHTML = `<img src="${thumbUrls[cur]}" alt="" />`;
      document.body.appendChild(fl);

      const x0 = src.left + src.width * 0.14;
      const y0 = src.top + src.height * 0.14;
      const x1 = key.left + key.width / 2 - (src.width * 0.72) / 2;
      const y1 = key.top + key.height / 2 - (src.height * 0.72) / 2;
      const cx = (x0 + x1) / 2 + (x1 - x0) * 0.1;
      const cy = Math.min(y0, y1) - 150;
      const kf = [];
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const mt = 1 - t;
        const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
        const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
        kf.push({
          transform: `translate(${x}px,${y}px) scale(${1 - 0.88 * t}) rotate(${-18 * t}deg)`,
          opacity: t > 0.92 ? 0 : 1
        });
      }
      fl.animate(kf, { duration: 760, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' }).onfinish = () => {
        fl.remove();
        landed(item);
        setTimeout(scrollToCommission, 260);
      };
    } else {
      landed(item);
      scrollToCommission();
    }
  }

  function landed(item) {
    bagCount++;
    const badge = $('badge');
    badge.textContent = bagCount;
    $('bagBtn')?.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
      { duration: 380, easing: softOut }
    );
    badge.animate(
      [{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }],
      { duration: 400, easing: softOut, fill: 'forwards' }
    );

    const before = bagTotal;
    bagTotal = Math.min(3500, bagTotal + (item?.priceNum || 2950));
    $('fill').style.setProperty('--p', bagTotal >= 3500 ? '100%' : `${45 + 55 * (bagTotal / 3500)}%`);
    const t0 = performance.now();
    (function tick(now) {
      const t = Math.min(1, (now - t0) / 800);
      const val = Math.round(before + (bagTotal - before) * (1 - Math.pow(1 - t, 3)));
      $('sub').textContent = '$' + val.toLocaleString();
      if (t < 1) requestAnimationFrame(tick);
    })(t0);

    if (bagTotal >= 3500 && $('freeTxt')) {
      $('freeTxt').textContent = 'Complimentary courier unlocked';
    }
  }

  $('bagBtn')?.addEventListener('click', addToBagAndConfigure);

  /* ---------------- 8. Keyboard & Horizontal Swipe Controls ---------------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleSizeModal(false);
      closeConfirmModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowRight') { stopAuto(); nudge(1); }
    else if (e.key === 'ArrowLeft') { stopAuto(); nudge(-1); }
    else if (e.key.toLowerCase() === 'b') addToBagAndConfigure();
    else if (e.key.toLowerCase() === 'y') toggleWishlist();
    else if (e.key.toLowerCase() === 'x') toggleSizeModal(!sizeModal?.classList.contains('is--open'));
  });

  let sx = null;
  let sy = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') {
      sx = e.clientX;
      sy = e.clientY;
    }
  });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stopAuto();
      nudge(dx < 0 ? 1 : -1);
    }
  });

  let hLast = 0;
  stage.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.3 && Math.abs(e.deltaX) > 22) {
      const now = performance.now();
      if (now - hLast > 650) {
        hLast = now;
        stopAuto();
        nudge(e.deltaX > 0 ? 1 : -1);
      }
    }
  }, { passive: true });

  /* ---------------- 9. Gentle Autoplay Until First Interaction ---------------- */
  let auto = null;
  function startAuto() {
    if (reduce) return;
    auto = setInterval(() => {
      if (!document.hidden && stageInView) go(target + 1);
    }, 5400);
  }
  function stopAuto() {
    if (auto) {
      clearInterval(auto);
      auto = null;
    }
  }

  /* ---------------- 10. Visibility-Gated 60fps Loop ---------------- */
  const pxEls = [...document.querySelectorAll('.px')].map((el) => ({ el, d: +el.dataset.d || 6 }));
  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduce) {
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }
  document.documentElement.addEventListener('mouseleave', () => { tx = 0; ty = 0; });

  const unit = () => Math.min(window.innerWidth / 1440, window.innerHeight / 900);
  const smallMQ = matchMedia('(max-width:820px), (max-aspect-ratio:1/1)');
  let floatOn = false;
  let ft0 = 0;
  const clock = new THREE.Clock();

  function tickLoop(now) {
    requestAnimationFrame(tickLoop);
    if (!stageInView || document.hidden) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    mx += (tx - mx) * 0.07;
    my += (ty - my) * 0.07;

    const u = unit();
    const small = smallMQ.matches;
    if (!small) {
      pxEls.forEach(({ el, d }) => {
        el.style.translate = `${(-mx * d * u).toFixed(2)}px ${(-my * d * 0.6 * u).toFixed(2)}px`;
      });
    } else {
      pxEls.forEach(({ el }) => { el.style.translate = ''; });
    }

    const t = floatOn ? (now - ft0) / 1000 : 0;
    const bob = floatOn && !reduce ? Math.sin((t * Math.PI * 2) / 4.4) : 0;

    watchFloat.style.transform = `translate3d(${(mx * 8 * u).toFixed(2)}px, ${(bob * -7 * u).toFixed(2)}px, 0)`;
    shadowEl.style.scale = `${(1 + bob * 0.05).toFixed(3)} 1`;

    if (renderer && scene && camera && watchAnchor && watchInstance) {
      watchAnchor.rotation.x = 0.16 - my * 0.16;
      watchAnchor.rotation.y = -0.30 + mx * 0.28 + Math.sin(t * 0.55) * 0.04;
      if (keyLight) {
        keyLight.position.x = 7.2 + mx * 2.4;
        keyLight.position.y = 6.8 - my * 1.8;
      }

      const dNow = new Date();
      const sec = dNow.getSeconds() + Math.floor((dNow.getMilliseconds() / 1000) * 8) / 8;
      const min = dNow.getMinutes() + sec / 60;
      const hr = (dNow.getHours() % 12) + min / 60;
      if (watchInstance.hands) {
        watchInstance.hands.second.rotation.z = -(sec / 60) * Math.PI * 2;
        watchInstance.hands.minute.rotation.z = -(min / 60) * Math.PI * 2;
        watchInstance.hands.hour.rotation.z = -(hr / 12) * Math.PI * 2;
      }
      if (watchInstance.daytona) {
        const dt = watchInstance.daytona;
        if (dt.barrelWheel) dt.barrelWheel.rotation.z += delta * 0.12;
        if (dt.gearEastBrass) dt.gearEastBrass.rotation.z -= delta * 0.20;
        if (dt.gearWestBrass) dt.gearWestBrass.rotation.z += delta * 0.22;
        if (dt.gearCenterBrass) dt.gearCenterBrass.rotation.z += delta * 0.14;
      }

      renderer.render(scene, camera);
    }
  }
  requestAnimationFrame(tickLoop);

  /* ---------------- 11. Instant Non-Blocking Entrance Timeline ---------------- */
  function intro() {
    applyTheme(START, true);
    updateLinksAndMeta(START, false);
    setOn(START);
    placePill(START, false);

    if (reduce) {
      stage.classList.remove('pre');
      floatOn = false;
      requestAnimationFrame(mountLive3DWatch);
      return;
    }

    const A = [];
    const fade = (el, delay, dy = 14, dur = 680) => {
      if (!el) return;
      A.push(
        el.animate(
          [{ opacity: 0, transform: `translateY(${dy * unit()}px)` }, { opacity: 1, transform: 'none' }],
          { duration: dur, delay, easing: softOut, fill: 'backwards' }
        )
      );
    };

    chars.forEach((c, k) => {
      A.push(
        c.animate(
          [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
          { duration: 840, delay: 60 + k * 32, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
        )
      );
    });

    A.push(
      $('watchWrap').animate(
        [
          { opacity: 0, transform: 'translate(-50%,-50%) translateY(-12%) scale(.94) rotate(-3deg)' },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, transform: 'translate(-50%,-50%) translateY(1%) scale(1.004) rotate(.3deg)', offset: 0.72 },
          { opacity: 1, transform: 'translate(-50%,-50%)' }
        ],
        { duration: 1180, delay: 180, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' }
      )
    );
    A.push(
      shadowEl.animate(
        [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5,.6)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }],
        { duration: 960, delay: 280, easing: softOut, fill: 'backwards' }
      )
    );

    fade(document.querySelector('.acct'), 340);
    fade(document.querySelector('.cat'), 390);
    [...document.querySelectorAll('.row')].forEach((r, k) => fade(r, 440 + k * 65, 12));
    fade(document.querySelector('.desc'), 620);
    fade(document.querySelector('.ship'), 680);
    fade(document.querySelector('.acts'), 720, 10);

    const onY = smallMQ.matches ? -17 : -31;
    [$('prev'), ...thumbs, $('next')].forEach((t, k) => {
      if (!t) return;
      const lift = t.classList.contains('on') ? `translateY(${onY * unit()}px) ` : '';
      A.push(
        t.animate(
          [{ opacity: 0, transform: `${lift}scale(.55)` }, { opacity: 1, transform: `${lift}scale(1)` }],
          { duration: 580, delay: 460 + k * 40, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }
        )
      );
    });

    A.push(
      pill.animate(
        [{ opacity: 0, clipPath: 'inset(60% 0 0 0 round 999px)' }, { opacity: 1, clipPath: 'inset(0 0 0 0 round 999px)' }],
        { duration: 580, delay: 600, easing: softOut, fill: 'backwards' }
      )
    );

    stage.classList.remove('pre');

    // Mount single Three.js watch right after first paint so page opens instantaneously!
    requestAnimationFrame(() => {
      setTimeout(mountLive3DWatch, 16);
    });

    Promise.all(A.map((a) => a.finished)).then(() => {
      floatOn = true;
      ft0 = performance.now();
      startAuto();
      if (window.location.hash === '#commission') {
        scrollToCommission();
      }
    });
  }

  window.addEventListener('resize', () => {
    fitGiant();
    placePill(cur, false);
  });

  // Start immediately without blocking on remote Google Fonts download
  requestAnimationFrame(intro);
});
