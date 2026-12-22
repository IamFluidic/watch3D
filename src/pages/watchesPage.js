import * as THREE from 'three';
import { create3DWatch } from '../components/watchModelBuilder.js';
import { WATCH_SHOWCASE_ITEMS } from '../data/watchesShowcaseData.js';
import { initRotaryMenu } from '../components/rotaryMenu.js';
import { mountHabitatFooter } from '../components/habitatFooter.js';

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

document.addEventListener('DOMContentLoaded', () => {
  // Mount universal Right-Edge Rotary Watch-Dial Menu & Interactive FLUIDIC Habitat Footer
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
  const shadowEl = $('shadow');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const softOut = 'cubic-bezier(.22,1,.36,1)';

  // Start right in the middle of the 9 colourways (Glacier Silver) so the 7-slot rail is symmetrical
  const START = 4;
  let cur = START;
  let target = START;
  let busy = false;
  let queued = null;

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

  /* ---------------- 2. Live Transparent 3D Three.js Watch + Offscreen Thumb Snapshots ---------------- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 8.6);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const studioEnv = createShowcaseStudioEnv(renderer);
  scene.environment = studioEnv;

  // Sculptural Raking Studio Lights
  const ambientLight = new THREE.AmbientLight(0xeef6ff, 0.34);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.75);
  keyLight.position.set(7.2, 6.8, 4.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xa5c8ff, 0.85);
  fillLight.position.set(-7.5, -3.5, 4.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 3.0);
  rimLight.position.set(0.5, 9.0, -6.5);
  scene.add(rimLight);

  const watchAnchor = new THREE.Group();
  watchAnchor.scale.set(0.76, 0.76, 0.76);
  watchAnchor.rotation.set(0.18, -0.32, 0);
  scene.add(watchAnchor);

  const watchInstance = create3DWatch(WATCH_SHOWCASE_ITEMS[START].edition);
  watchAnchor.add(watchInstance.root);

  // Snap crisp 220x220 alpha-transparent 3D PNG thumbnails of all 9 colourways for the circular selector discs, hex avatar & flying bag animation!
  renderer.setSize(220, 220, false);
  camera.aspect = 1;
  camera.position.set(0, 0, 8.4);
  camera.updateProjectionMatrix();
  watchAnchor.rotation.set(0.16, -0.30, 0);

  const thumbUrls = WATCH_SHOWCASE_ITEMS.map((item) => {
    watchInstance.updateEdition(item.edition);
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  });

  // Restore initial edition and mount live WebGL canvas into the hero centerpiece
  watchInstance.updateEdition(WATCH_SHOWCASE_ITEMS[START].edition);
  watchStageInner.innerHTML = '';
  watchStageInner.appendChild(renderer.domElement);

  function resize3D() {
    const w = Math.max(watchStageInner.clientWidth || 440, 220);
    const h = Math.max(watchStageInner.clientHeight || 440, 220);
    camera.aspect = w / h;
    camera.position.set(0, 0, 8.6);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize3D();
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

  function setAvatar(i) {
    const av = $('avatar');
    if (!av) return;
    av.innerHTML = `<img src="${thumbUrls[i]}" alt="${WATCH_SHOWCASE_ITEMS[i].modelName}" />`;
  }

  function updateLinksAndMeta(i, animateText) {
    const item = WATCH_SHOWCASE_ITEMS[i];
    if (!item) return;

    const buyHref = `./buy.html?finish=${item.buyFinishId}`;
    const cfgLink = $('configureBuyLink');
    const modalLink = $('modalBuyLink');
    if (cfgLink) cfgLink.setAttribute('href', buyHref);
    if (modalLink) modalLink.setAttribute('href', buyHref);

    if ($('bagPrice')) $('bagPrice').textContent = item.price;
    if ($('refBadge')) $('refBadge').textContent = item.ref.replace('REF. ', '');
    document.title = `${item.modelName} — FLUIDIC Timepieces`;

    const descEl = $('desc');
    if (descEl) {
      descEl.innerHTML = `${item.descLine1}<br />${item.descLine2}`;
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
  }

  buildGiant(WATCH_SHOWCASE_ITEMS[START].modelName);
  measureRef();
  fitGiant();
  document.fonts.ready.then(() => {
    measureRef();
    fitGiant();
  });

  /* ---------------- 4. Floating Circular Thumbnail Rail & White Capsule Pill ---------------- */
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

  /* ---------------- 5. Signature Colourway Switch Transition ---------------- */
  const OUT_MS = 320;
  const IN_MS = 760;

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
      watchInstance.updateEdition(nextItem.edition);
      buildGiant(nextItem.modelName);
      busy = false;
      return;
    }

    // Swooshing 3D watch out -> swap PBR ceramic finish cleanly -> glide in from opposite side!
    watchStageInner.getAnimations().forEach((a) => a.cancel());
    const outAnim = watchStageInner.animate(
      [
        { transform: 'translateX(0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translateX(${-dir * 32}%) rotate(${-dir * 7}deg) scale(0.92)`, opacity: 0 }
      ],
      { duration: OUT_MS, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }
    );

    outAnim.onfinish = () => {
      watchInstance.updateEdition(nextItem.edition);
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
      { duration: 1050, easing: 'ease-in-out' }
    );
  }

  function nudge(d) {
    const n = (target + d + WATCH_SHOWCASE_ITEMS.length) % WATCH_SHOWCASE_ITEMS.length;
    go(n);
  }

  $('prev')?.addEventListener('click', () => { stopAuto(); nudge(-1); });
  $('next')?.addEventListener('click', () => { stopAuto(); nudge(1); });

  /* ---------------- 6. Wishlist, Size Guide Modal & Parabolic Add-to-Bag Flyer ---------------- */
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
    $('wishBtn')?.querySelector('.key')?.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }],
      { duration: 380, easing: softOut }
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
  sizeModal?.addEventListener('click', (e) => {
    if (e.target === sizeModal) toggleSizeModal(false);
  });

  let bagTotal = 2950;
  let bagCount = 0;

  function addToBag() {
    stopAuto();
    const item = WATCH_SHOWCASE_ITEMS[cur];
    const src = $('watchWrap').getBoundingClientRect();
    const key = $('bagKey').getBoundingClientRect();

    if (!reduce) {
      const fl = document.createElement('div');
      fl.className = 'flyer';
      fl.style.width = `${src.width}px`;
      fl.style.height = `${src.height}px`;
      fl.innerHTML = `<img src="${thumbUrls[cur]}" alt="" />`;
      document.body.appendChild(fl);

      const x0 = src.left;
      const y0 = src.top;
      const x1 = key.left + key.width / 2 - src.width / 2;
      const y1 = key.top + key.height / 2 - src.height / 2;
      const cx = (x0 + x1) / 2 + (x1 - x0) * 0.1;
      const cy = Math.min(y0, y1) - 160;
      const kf = [];
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const mt = 1 - t;
        const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
        const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
        kf.push({
          transform: `translate(${x}px,${y}px) scale(${1 - 0.9 * t}) rotate(${-18 * t}deg)`,
          opacity: t > 0.92 ? 0 : 1
        });
      }
      fl.animate(kf, { duration: 920, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' }).onfinish = () => {
        fl.remove();
        landed(item);
      };
    } else {
      landed(item);
    }
  }

  function landed(item) {
    bagCount++;
    const badge = $('badge');
    badge.textContent = bagCount;
    $('bagKey').animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.28,.8)' }, { transform: 'scale(.9,1.1)' }, { transform: 'scale(1)' }],
      { duration: 500, easing: 'ease-out' }
    );
    badge.animate(
      [{ transform: 'scale(0)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }],
      { duration: 460, easing: softOut, fill: 'forwards' }
    );

    const before = bagTotal;
    bagTotal = Math.min(3500, bagTotal + (item?.priceNum || 2950));
    $('fill').style.setProperty('--p', bagTotal >= 3500 ? '100%' : `${45 + 55 * (bagTotal / 3500)}%`);
    const t0 = performance.now();
    (function tick(now) {
      const t = Math.min(1, (now - t0) / 850);
      const val = Math.round(before + (bagTotal - before) * (1 - Math.pow(1 - t, 3)));
      $('sub').textContent = '$' + val.toLocaleString();
      if (t < 1) requestAnimationFrame(tick);
    })(t0);

    if (bagTotal >= 3500 && $('freeTxt')) {
      $('freeTxt').textContent = 'complimentary vault courier unlocked';
    }
  }

  $('bagBtn')?.addEventListener('click', addToBag);

  /* ---------------- 7. Keyboard & Horizontal Swipe Controls ---------------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleSizeModal(false);
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'ArrowRight') { stopAuto(); nudge(1); }
    else if (e.key === 'ArrowLeft') { stopAuto(); nudge(-1); }
    else if (e.key.toLowerCase() === 'b') addToBag();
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

  // Horizontal trackpad flick switches colourways without blocking vertical page scroll to the footer!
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

  /* ---------------- 8. Gentle Autoplay Until First Interaction ---------------- */
  let auto = null;
  function startAuto() {
    if (reduce) return;
    auto = setInterval(() => {
      if (!document.hidden) go(target + 1);
    }, 5200);
  }
  function stopAuto() {
    if (auto) {
      clearInterval(auto);
      auto = null;
    }
  }

  /* ---------------- 9. Unified 60fps Loop: Live 3D Watch + Hover Parallax + Weightless Bob ---------------- */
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
    });
  }
  document.documentElement.addEventListener('mouseleave', () => { tx = 0; ty = 0; });

  const unit = () => Math.min(window.innerWidth / 1440, window.innerHeight / 900);
  const smallMQ = matchMedia('(max-width:820px), (max-aspect-ratio:1/1)');
  let floatOn = false;
  let ft0 = 0;
  const clock = new THREE.Clock();

  function tickLoop(now) {
    requestAnimationFrame(tickLoop);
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

    // Real-time 3D watch parallax + stately ticking hands + exposed skeleton gears!
    watchAnchor.rotation.x = 0.16 - my * 0.16;
    watchAnchor.rotation.y = -0.30 + mx * 0.28 + Math.sin(t * 0.55) * 0.04;
    keyLight.position.x = 7.2 + mx * 2.4;
    keyLight.position.y = 6.8 - my * 1.8;

    const dNow = new Date();
    const sec = dNow.getSeconds() + Math.floor((dNow.getMilliseconds() / 1000) * 8) / 8;
    const min = dNow.getMinutes() + sec / 60;
    const hr = (dNow.getHours() % 12) + min / 60;
    if (watchInstance.hands) {
      watchInstance.hands.second.rotation.z = -(sec / 60) * Math.PI * 2;
      watchInstance.hands.minute.rotation.z = -(min / 60) * Math.PI * 2;
      watchInstance.hands.hour.rotation.z = -(hr / 12) * Math.PI * 2;
    }
    if (watchInstance.showcaseGears) {
      if (watchInstance.showcaseGears.gear1) watchInstance.showcaseGears.gear1.rotation.z += delta * 0.22;
      if (watchInstance.showcaseGears.gear2) watchInstance.showcaseGears.gear2.rotation.z -= delta * 0.24;
      if (watchInstance.showcaseGears.gear3) watchInstance.showcaseGears.gear3.rotation.z += delta * 0.30;
    }
    if (watchInstance.minuteGears?.center) {
      watchInstance.minuteGears.center.rotation.z += delta * 0.07;
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(tickLoop);

  /* ---------------- 10. Signature WAAPI Entrance Timeline ---------------- */
  function intro() {
    applyTheme(START, true);
    updateLinksAndMeta(START, false);
    setOn(START);
    placePill(START, false);

    if (reduce) {
      stage.classList.remove('pre');
      floatOn = false;
      return;
    }

    const A = [];
    const fade = (el, delay, dy = 14, dur = 760) => {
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
          { duration: 960, delay: 100 + k * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
        )
      );
    });

    A.push(
      $('watchWrap').animate(
        [
          { opacity: 0, transform: 'translate(-50%,-50%) translateY(-14%) scale(.93) rotate(-4deg)' },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, transform: 'translate(-50%,-50%) translateY(1.2%) scale(1.005) rotate(.4deg)', offset: 0.72 },
          { opacity: 1, transform: 'translate(-50%,-50%)' }
        ],
        { duration: 1400, delay: 320, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' }
      )
    );
    A.push(
      shadowEl.animate(
        [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5,.6)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }],
        { duration: 1200, delay: 460, easing: softOut, fill: 'backwards' }
      )
    );

    fade(document.querySelector('.acct'), 580);
    fade(document.querySelector('.cat'), 640);
    [...document.querySelectorAll('.row')].forEach((r, k) => fade(r, 720 + k * 80, 12));
    fade(document.querySelector('.desc'), 920);
    fade(document.querySelector('.ship'), 980);
    [...document.querySelectorAll('.act')].forEach((r, k) => fade(r, 1020 + k * 65, 10));

    const onY = smallMQ.matches ? -17 : -31;
    [$('prev'), ...thumbs, $('next')].forEach((t, k) => {
      if (!t) return;
      const lift = t.classList.contains('on') ? `translateY(${onY * unit()}px) ` : '';
      A.push(
        t.animate(
          [{ opacity: 0, transform: `${lift}scale(.55)` }, { opacity: 1, transform: `${lift}scale(1)` }],
          { duration: 680, delay: 700 + k * 50, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }
        )
      );
    });

    A.push(
      pill.animate(
        [{ opacity: 0, clipPath: 'inset(60% 0 0 0 round 999px)' }, { opacity: 1, clipPath: 'inset(0 0 0 0 round 999px)' }],
        { duration: 680, delay: 900, easing: softOut, fill: 'backwards' }
      )
    );

    stage.classList.remove('pre');
    Promise.all(A.map((a) => a.finished)).then(() => {
      floatOn = true;
      ft0 = performance.now();
      startAuto();
    });
  }

  window.addEventListener('resize', () => {
    fitGiant();
    placePill(cur, false);
  });

  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(intro);
});
