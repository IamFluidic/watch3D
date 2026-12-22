import {
  WATCH_EDITIONS,
  TECHNICAL_SPECIFICATIONS,
  COMPONENT_WEIGHTS,
  TOTAL_WEIGHT_GRAMS
} from './data/watchSpecs.js';
import { initWatchViewer } from './components/watchThreeViewer.js';
import { initHoverEffects } from './components/hoverEffects.js';
import { soundEngine } from './components/soundEngine.js';
import { attachLiquidNavbar } from './components/liquidNavbar.js';
import { initGlyphBackground } from './components/glyphBackground.js';
import { initTextPressure } from './components/textPressure.js';
import { initVectorWordmark } from './components/vectorWordmark.js';
import { initScrollHighlight } from './components/scrollHighlight.js';
import { initRotaryMenu } from './components/rotaryMenu.js';
import { mountHabitatFooter } from './components/habitatFooter.js';
import confetti from 'canvas-confetti';

// Exact choreography scroll progress coordinates for each narrative chapter
const CHAPTER_PROGRESS_TARGETS = [
  0.088, // 00: WATCH (A3016 Hero Launch — right after wrist match-cut lift-off!)
  0.238, // 01: FINISHES (Matte Ceramic Monobloc)
  0.308, // 02: DIAL (Open-Worked Calibre 4130)
  0.376, // 03: CASEBACK (Sapphire Exhibition & 22K Rotor)
  0.442, // 04: EXPLODED (Deconstructed Calibre)
  0.506, // 05: HEART (Mechanical Heart)
  0.575, // 06: MOVEMENT (72-Hour Precision)
  0.646, // 07: CONTOURS (Zero-Glare Contours)
  0.714, // 08: PROFILE (10.8 mm Silhouette)
  0.830  // 09: STUDIO (Interactive 3D Atelier)
];

document.addEventListener('DOMContentLoaded', () => {
  // 1. Digital Chronometer Countdown Loader (23:59 -> 00:00)
  const loader = document.getElementById('loader');
  const stopwatchMain = document.getElementById('stopwatch-main');
  const stopwatchMs = document.getElementById('stopwatch-ms');

  const COUNTDOWN_DURATION = 1100;
  let startTime = null;
  const startSec = 23 * 60 + 59;

  function updateStopwatch(now) {
    // Capture startTime on the FIRST rendered frame (after Three.js & textures finish compiling!)
    // so the countdown ticks smoothly from 23:59 -> 00:00 instead of jumping straight to 00:00.
    if (startTime === null) {
      startTime = now;
    }
    const elapsed = Math.max(0, now - startTime);
    const progress = Math.min(elapsed / COUNTDOWN_DURATION, 1);

    // Smooth ease-out deceleration so final moments tick gracefully into 00:00:00
    const eased = 1 - Math.pow(1 - progress, 1.35);
    const current = Math.max(0, (1 - eased) * startSec);
    const m = Math.floor(current / 60);
    const s = Math.floor(current % 60);
    const ms = progress >= 1 ? 0 : Math.floor(((current % 1) * 100));

    if (stopwatchMain) stopwatchMain.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    if (stopwatchMs) stopwatchMs.textContent = `:${String(ms).padStart(2, '0')}`;

    if (progress < 1) {
      requestAnimationFrame(updateStopwatch);
    } else {
      setTimeout(() => {
        if (loader) loader.classList.add('is--hidden');
        document.body.classList.add('hero-revealed');
        document.querySelectorAll('.hero-metrics-ribbon .counter-number').forEach(el => animateNumber(el));
        // Start 4K hero video cleanly AFTER loader lifts & shaders finish compiling (zero dropped frames!)
        if (typeof window.__fluidicStartHeroVideo === 'function') {
          window.__fluidicStartHeroVideo();
        }
      }, 120);
    }
  }
  // Defer first rAF past synchronous WebGL/texture init so frame 1 paints 23:59 smoothly
  requestAnimationFrame(() => requestAnimationFrame(updateStopwatch));

  // 2. Initialize 3D Watch WebGL Viewer with Hotspots
  let viewer = null;
  try {
    viewer = initWatchViewer('canvas-wrapper', 'watch-hotspots-overlay');
  } catch (err) {
    console.error('Three.js Watch Viewer failed to initialize:', err);
  }

  // 2B. Initialize Interactive Monospace Glyph Background (fontSize = 10, White-Silver light studio by default)
  const EDITION_GLYPH_GLOW = {
    'matte-black': '#2563eb',
    'rose-pink': '#e11d48',
    'matte-blue': '#2563eb',
    'matte-olive': '#059669'
  };

  const glyphBg = initGlyphBackground(document.getElementById('glyph-bg-canvas'), {
    fontSize: 10,
    interactive: true,
    dark: false,
    glowColor: '#2563eb',
    shapeColor: '#475569',
    // Pause Canvas2D glyph text draws while opaque hero video covers the screen or dossier is visible
    isPausedCheck: () =>
      document.body.classList.contains('dossier-revealed') ||
      window.__fluidicHeroVideoActive === true
  });

  function syncGlyphBackgroundTheme() {
    if (!glyphBg) return;
    const cl = document.body.classList;
    const isDarkStage = cl.contains('is--night-mode');
    const editionGlow = EDITION_GLYPH_GLOW[activeEdition?.id] || '#2563eb';
    glyphBg.setTheme({
      dark: isDarkStage,
      glowColor: isDarkStage ? '#3b9eff' : editionGlow,
      shapeColor: isDarkStage ? '#ffffff' : '#475569'
    });
    haloVectorWordmark?.setTheme({ dark: isDarkStage });
    kineticScrollHighlight?.setTheme({ dark: isDarkStage });
  }

  // 2B-3. Initialize Originkit ScrollHighlight Word-by-Word Scrub for Chapter 06 ("72 hours of precision.")
  const kineticScrollHighlight = initScrollHighlight(
    [document.getElementById('kinetic-sh-title'), document.getElementById('kinetic-sh-body')],
    {
      splitBy: 'words',
      stagger: 0.1,
      dimColor: 'rgba(15, 23, 42, 0.16)',
      highlightColor: '#0A0F1D'
    }
  );
  window.__fluidicScrollHighlightSync = (t) => {
    kineticScrollHighlight?.setProgress(t);
  };

  // 2B-2. Initialize Originkit Vector Wordmark WebGL Shader ("A3016") Behind 3D Watch
  const haloVectorWordmark = initVectorWordmark(document.getElementById('halo-vector-wordmark'), {
    text: 'A3016',
    fontFamily: '"Space Grotesk", "Inter", system-ui, sans-serif',
    fontWeight: 800,
    fontSize: 230,
    letterSpacing: '0.03em',
    textColor: '#0F172A',
    shade: '#94A3B8',
    accent: 'rgba(37, 99, 235, 0.55)',
    reach: 290,
    speed: 50,
    damping: 60,
    handles: {
      size: 109,
      spread: 27,
      labels: true
    },
    isVisibleCheck: () => {
      const op = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--launch-caption-opacity') || '0');
      return op > 0.02;
    }
  });

  // 2C. Initialize Variable-Font TextPressure Effect on Cinematic Curtain Title ("FLUIDIC A3016")
  const heroPressure = initTextPressure(document.getElementById('hero-brand-pressure'), {
    text: 'FLUIDIC A3016',
    flex: true,
    alpha: false,
    stroke: false,
    width: true,
    weight: true,
    italic: true,
    radius: 0.5,
    smoothing: 0.5,
    idle: 'none',
    idleSpeed: 1,
    clickRipple: true,
    strokeColor: '#ff0000',
    strokeWidth: 3,
    minFontSize: 36,
    isActiveCheck: () => document.body.classList.contains('curtain--active')
  });

  // 2D. Initialize Right-Edge Horological Rotary Dial Navigation Menu & Interactive FLUIDIC Footer
  initRotaryMenu('home');
  mountHabitatFooter(document.getElementById('home-footer-slot'));

  // 2E. Unified 4K Wrist Campaign Hero (Plays once to exact match-cut frame, holds cleanly, then dissolves into 3D!)
  const fchSlides = [...document.querySelectorAll('#fch-media-stage .fch-slide')];
  const fchTabs = [...document.querySelectorAll('.fch-reel-btn')];
  const heroVideo = document.getElementById('fch-hero-video');
  const videoToggleBtn = document.getElementById('fch-video-toggle');
  const prefersReducedMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let activeCampaignSlide = 0;
  let userPausedVideo = prefersReducedMotion;
  let hasReachedMatchFrame = prefersReducedMotion;
  let loaderReleased = false;
  let lastVideoScrollP = 0;

  window.__fluidicHeroVideoActive = activeCampaignSlide === 0 && !prefersReducedMotion;

  function getMatchFrameTime() {
    if (!heroVideo) return 5.45;
    const dur = Number.isFinite(heroVideo.duration) && heroVideo.duration > 1 ? heroVideo.duration : 6.0;
    return Math.min(5.45, Math.max(0, dur - 0.14));
  }

  function updateToggleButtonUI() {
    if (!videoToggleBtn) return;
    if (hasReachedMatchFrame) {
      videoToggleBtn.textContent = 'Replay';
      videoToggleBtn.setAttribute('aria-pressed', 'false');
      videoToggleBtn.setAttribute('aria-label', 'Replay campaign film');
    } else {
      videoToggleBtn.textContent = userPausedVideo ? 'Play' : 'Pause';
      videoToggleBtn.setAttribute('aria-pressed', userPausedVideo ? 'true' : 'false');
      videoToggleBtn.setAttribute('aria-label', userPausedVideo ? 'Play campaign film' : 'Pause campaign film');
    }
    videoToggleBtn.style.display = activeCampaignSlide === 0 ? '' : 'none';
  }

  function lockVideoAtMatchFrame() {
    if (!heroVideo) return;
    const matchT = getMatchFrameTime();
    if (!heroVideo.paused) heroVideo.pause();
    if (heroVideo.readyState >= 2 && Math.abs((heroVideo.currentTime || 0) - matchT) > 0.08) {
      heroVideo.currentTime = matchT;
    }
    hasReachedMatchFrame = true;
    updateToggleButtonUI();
  }

  function startPlaybackWhenReady() {
    if (!heroVideo || userPausedVideo || hasReachedMatchFrame || activeCampaignSlide !== 0) return;
    heroVideo.playbackRate = 1.0;
    const trigger = () => {
      if (userPausedVideo || hasReachedMatchFrame || lastVideoScrollP >= 0.068 || document.hidden) return;
      const playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
    };
    if (heroVideo.readyState >= 3) {
      trigger();
    } else {
      heroVideo.addEventListener('canplay', trigger, { once: true });
      // Fallback so slow connections still kick off once data arrives
      setTimeout(trigger, 350);
    }
  }

  window.__fluidicStartHeroVideo = () => {
    loaderReleased = true;
    if (heroVideo && !hasReachedMatchFrame && !userPausedVideo && lastVideoScrollP < 0.022) {
      startPlaybackWhenReady();
    }
  };

  function syncHeroVideoAtProgress(p) {
    lastVideoScrollP = p;
    // Flag tells Three.js & GlyphBackground to yield 100% of GPU while opaque hero video covers the screen
    window.__fluidicHeroVideoActive = activeCampaignSlide === 0 && p < 0.015;
    if (!heroVideo) return;

    // 1. Off-screen past match-cut (p >= 0.068) or viewing macro plinth slide -> pause cleanly
    if (p >= 0.068 || activeCampaignSlide !== 0 || document.hidden) {
      if (!heroVideo.paused) heroVideo.pause();
      return;
    }

    // 2. While loader is still visible -> wait until loader lifts so playback never stutters behind it!
    if (!loaderReleased) {
      if (!heroVideo.paused) heroVideo.pause();
      return;
    }

    // 3. Resting at top hero OR scrolling smoothly out (NO choppy non-keyframe currentTime seeking!)
    if (hasReachedMatchFrame) {
      if (!heroVideo.paused) heroVideo.pause();
      return;
    }

    if (userPausedVideo) {
      if (!heroVideo.paused) heroVideo.pause();
      return;
    }

    if (p >= 0.022) {
      // Smooth cross-fade is already revealing the 3D watch — hold steady or pause cleanly without seeking jitter
      if (!heroVideo.paused) heroVideo.pause();
      return;
    }

    const matchT = getMatchFrameTime();
    if (heroVideo.readyState >= 2 && (heroVideo.currentTime || 0) >= matchT - 0.05) {
      lockVideoAtMatchFrame();
      return;
    }

    if (heroVideo.paused) {
      startPlaybackWhenReady();
    }
  }

  window.__fluidicHeroVideoSync = syncHeroVideoAtProgress;

  function setCampaignSlide(idx) {
    if (!fchSlides.length) return;
    activeCampaignSlide = (idx + fchSlides.length) % fchSlides.length;
    fchSlides.forEach((sl, i) => sl.classList.toggle('is--active', i === activeCampaignSlide));
    fchTabs.forEach((btn, i) => {
      const on = i === activeCampaignSlide;
      btn.classList.toggle('is--active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    updateToggleButtonUI();
    syncHeroVideoAtProgress(lastVideoScrollP, 0.016);
  }

  fchTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-slide-target') || '0', 10);
      setCampaignSlide(idx);
    });
  });

  videoToggleBtn?.addEventListener('click', () => {
    if (hasReachedMatchFrame && heroVideo) {
      hasReachedMatchFrame = false;
      userPausedVideo = false;
      heroVideo.currentTime = 0;
      const playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
    } else {
      userPausedVideo = !userPausedVideo;
    }
    updateToggleButtonUI();
    syncHeroVideoAtProgress(lastVideoScrollP, 0.016);
  });

  if (heroVideo) {
    heroVideo.addEventListener('loadedmetadata', () => {
      if (prefersReducedMotion) {
        lockVideoAtMatchFrame();
      }
    });
    heroVideo.addEventListener('timeupdate', () => {
      if (!hasReachedMatchFrame && heroVideo.readyState >= 2) {
        const matchT = getMatchFrameTime();
        if (heroVideo.currentTime >= matchT - 0.04) {
          lockVideoAtMatchFrame();
        }
      }
    });
    heroVideo.addEventListener('ended', () => {
      lockVideoAtMatchFrame();
    });
    document.addEventListener('visibilitychange', () => syncHeroVideoAtProgress(lastVideoScrollP, 0.016));
    updateToggleButtonUI();
    syncHeroVideoAtProgress(0, 0.016);
  }

  // Clicking "Inspect in 3D" glides smoothly through the wrist-dissolve & 3D watch lift-off right into the A3016 hero frame!
  document.getElementById('campaign-explore-3d-btn')?.addEventListener('click', () => {
    if (viewer) {
      viewer.scrollToProgress(0.088);
    }
  });

  // 3. Connect Sound Toggle (Synthesized 28,800 vph Swiss Lever Escapement)
  const navSoundBtn = document.getElementById('nav-sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');

  function toggleSound() {
    const isSoundOn = soundEngine.toggleMute();
    if (navSoundBtn) navSoundBtn.classList.toggle('is--active', isSoundOn);
    if (soundIcon) soundIcon.textContent = isSoundOn ? '🔊' : '🔇';
    if (soundLabel) soundLabel.textContent = isSoundOn ? 'Escapement ON' : 'Sound OFF';
  }
  navSoundBtn?.addEventListener('click', toggleSound);

  // 4. Render Floating HUD Edition Buttons
  let activeEdition = WATCH_EDITIONS[0];
  let activeStrapType = 'metal';
  let activeTimeSpeed = 1;

  const hudEditionsContainer = document.getElementById('hud-editions-container');
  if (hudEditionsContainer) {
    hudEditionsContainer.innerHTML = WATCH_EDITIONS.map((ed, idx) => `
      <button class="hud-edition-pill ${idx === 0 ? 'is--active' : ''}" data-edition-id="${ed.id}" data-fx="pop" title="${ed.name} (${ed.price})">
        <span class="nv-ico edition-swatch-wrap" aria-hidden="true">
          <span class="edition-swatch" style="background-color: ${ed.caseColor}; border-color: ${ed.bezelTextColor || ed.caseColor}"></span>
        </span>
        <span class="nimbus-label">${(ed.shortLabel || ed.id).toUpperCase()}</span>
      </button>
    `).join('');

    hudEditionsContainer.querySelectorAll('.hud-edition-pill').forEach(btn => {
      const id = btn.getAttribute('data-edition-id');
      btn.addEventListener('click', () => {
        selectEdition(id);
      });
      btn.addEventListener('mouseenter', () => {
        if (viewer) viewer.previewEdition(id);
      });
      btn.addEventListener('mouseleave', () => {
        if (viewer) viewer.restoreEdition();
      });
    });
  }

  // 4B. Upgrade the Single Unified Studio HUD Bar into ONE Nimbus UI · Liquid "Waterline" WebGL Pill (Silent!)
  const unifiedPillEl = document.getElementById('hud-unified-pill');
  const unifiedLiquidBar = attachLiquidNavbar(unifiedPillEl, { tone: 'light', sound: false, defaultActive: 2 });

  function syncUnifiedLiquidTo(targetEl) {
    if (!unifiedPillEl || !unifiedLiquidBar || !targetEl) return;
    const allBtns = Array.from(unifiedPillEl.querySelectorAll('button'));
    const idx = allBtns.indexOf(targetEl);
    if (idx >= 0) {
      unifiedLiquidBar.setActive(idx, { silent: true });
    }
  }

  // Re-measure unified liquid pill & sync Glyph background theme smoothly on stage transitions
  let lastStoryCompleted = document.body.classList.contains('story-completed');
  const hudBodyObserver = new MutationObserver(() => {
    const nowCompleted = document.body.classList.contains('story-completed');
    if (nowCompleted && !lastStoryCompleted) {
      setTimeout(() => {
        unifiedLiquidBar?.measure(true);
      }, 60);
    }
    lastStoryCompleted = nowCompleted;
    syncGlyphBackgroundTheme();
    if (document.body.classList.contains('curtain--active')) {
      heroPressure?.refreshSize();
    }
  });
  hudBodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  syncGlyphBackgroundTheme();

  // 5. Connect Exploded View Toggle
  const explodeBtn = document.getElementById('hud-explode-btn');
  const explodeBtnText = document.getElementById('explode-btn-text');

  function toggleExplode() {
    if (!viewer) return;
    const isExploded = viewer.toggleExploded();
    explodeBtn?.classList.toggle('is--active', isExploded);
    document.body.classList.toggle('is--exploded', isExploded);
    if (explodeBtnText) {
      explodeBtnText.textContent = isExploded ? 'Assemble' : 'Explode';
    }
    syncUnifiedLiquidTo(explodeBtn);
    unifiedLiquidBar?.measure(false);
  }
  explodeBtn?.addEventListener('click', toggleExplode);

  // 5B. Exploded Labels Bar interactions
  document.querySelectorAll('.exploded-label-item').forEach(item => {
    const layerId = item.getAttribute('data-layer');
    item.addEventListener('click', () => {
      soundEngine.playClick(720, 0.03);
      if (viewer && viewer.focusExplodedLayer) {
        viewer.focusExplodedLayer(layerId);
      }
    });
  });

  // 6. Connect Night / Super-LumiNova® Grade X1 Toggle
  const hudLumeBtn = document.getElementById('hud-lume-btn');
  const navLumeBtn = document.getElementById('nav-lume-btn');

  function toggleLume() {
    if (!viewer) return;
    const isNight = viewer.toggleNightLume();
    document.body.classList.toggle('is--night-mode', isNight);
    unifiedLiquidBar?.setTone(isNight ? 'dark' : 'light');
    if (hudLumeBtn) hudLumeBtn.classList.toggle('is--active', isNight);
    if (navLumeBtn) {
      navLumeBtn.classList.toggle('is--active', isNight);
      const lbl = navLumeBtn.querySelector('.lume-label');
      if (lbl) lbl.textContent = isNight ? 'Studio Mode' : 'Lume Mode';
    }
    syncUnifiedLiquidTo(hudLumeBtn);
  }
  hudLumeBtn?.addEventListener('click', toggleLume);
  navLumeBtn?.addEventListener('click', toggleLume);

  // 6B. Connect Live Strap Switcher (316L Cold-Forged Steel Bracelet ↔ Hand-Stitched Artisanal Leather)
  const hudStrapBtn = document.getElementById('hud-strap-btn');
  const strapBtnText = document.getElementById('strap-btn-text');
  const telemetryStrapVal = document.getElementById('telemetry-strap-val');

  function toggleStrap() {
    if (!viewer) return;
    activeStrapType = activeStrapType === 'metal' ? 'leather' : 'metal';
    viewer.setStrapType(activeStrapType);
    hudStrapBtn?.classList.toggle('is--active', activeStrapType === 'leather');
    if (strapBtnText) {
      strapBtnText.textContent = activeStrapType === 'metal' ? '316L Bracelet' : 'French Leather';
    }
    if (telemetryStrapVal) {
      telemetryStrapVal.textContent = activeStrapType === 'metal' ? 'Matte Ceramic' : 'Calfskin';
    }
  }
  hudStrapBtn?.addEventListener('click', toggleStrap);

  // 6C. Connect Horological Time-Warp Speed Controls (1x Live / 60x Demo / 3600x Astro)
  const telemetryFreqVal = document.getElementById('telemetry-freq-val');
  document.querySelectorAll('.hud-speed-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const speed = parseInt(btn.getAttribute('data-speed') || '1', 10);
      activeTimeSpeed = speed;
      document.querySelectorAll('.hud-speed-btn').forEach(b => b.classList.remove('is--active'));
      btn.classList.add('is--active');
      if (viewer && viewer.setTimeSpeed) {
        viewer.setTimeSpeed(speed);
      }
      if (telemetryFreqVal) {
        telemetryFreqVal.textContent = speed === 1 ? '28,800 vph' : (speed === 60 ? '60× DEMO' : '3600× ASTRO');
      }
    });
  });

  // 6D. Live 3D Caseback Laser Engraving (Two-way sync between Studio HUD & Reserve Form)
  const hudEngravingInput = document.getElementById('hud-engraving-input');
  const reserveEngravingInput = document.getElementById('caseback-engraving');

  function syncEngraving(value, source) {
    const clean = (value || '').slice(0, 18);
    if (source !== 'hud' && hudEngravingInput && hudEngravingInput.value !== clean) {
      hudEngravingInput.value = clean;
    }
    if (source !== 'reserve' && reserveEngravingInput && reserveEngravingInput.value !== clean) {
      reserveEngravingInput.value = clean;
    }
    if (viewer && viewer.setCustomEngraving) {
      viewer.setCustomEngraving(clean);
    }
    soundEngine.playLaserEtch();
  }

  hudEngravingInput?.addEventListener('focus', () => {
    // Flip watch smoothly to flat engraved caseback so user watches their initials etch live!
    if (viewer && viewer.setPresetView) {
      viewer.setPresetView('back');
      document.querySelectorAll('.hud-angle-btn').forEach((b) => {
        const isBack = b.getAttribute('data-angle') === 'back';
        b.classList.toggle('is--active', isBack);
        if (isBack) syncUnifiedLiquidTo(b);
      });
    }
  });
  hudEngravingInput?.addEventListener('input', (e) => syncEngraving(e.target.value, 'hud'));
  reserveEngravingInput?.addEventListener('input', (e) => syncEngraving(e.target.value, 'reserve'));

  // 7. Connect Camera Preset Angle Buttons
  function setCameraPreset(angle) {
    document.querySelectorAll('.hud-angle-btn').forEach((b) => {
      const isMatch = b.getAttribute('data-angle') === angle;
      b.classList.toggle('is--active', isMatch);
      if (isMatch) syncUnifiedLiquidTo(b);
    });
    if (viewer && viewer.setPresetView) {
      viewer.setPresetView(angle);
    }
  }

  document.querySelectorAll('.hud-angle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const angle = btn.getAttribute('data-angle');
      if (angle) setCameraPreset(angle);
    });
  });

  window.addEventListener('watchUserRotated', () => {
    document.querySelectorAll('.hud-angle-btn').forEach(b => b.classList.remove('is--active'));
  });

  // 8. Populate Dossier Section 04: Four Distinct Metallurgy Editions (Sapheira Obsidian Jewel Cards)
  const editionsCardsContainer = document.getElementById('editions-cards-container');
  if (editionsCardsContainer) {
    editionsCardsContainer.innerHTML = WATCH_EDITIONS.map((ed, idx) => `
      <article class="edition-card sapheira-jewel-card ${idx === 0 ? 'is--selected' : ''} scroll-reveal stagger-${idx + 1}" data-edition-id="${ed.id}">
        <div class="sjc-header">
          <span class="sjc-ref">REF. A3016-0${idx + 1}</span>
          <div class="edition-swatch-cluster">
            <span class="edition-color-pip" style="background: ${ed.caseColor};" title="Case Alloy"></span>
            <span class="edition-color-pip" style="background: ${ed.dialColor}; border-color: ${ed.accentColor};" title="Dial Finish"></span>
          </div>
        </div>
        <div class="sjc-title-block">
          <h3 class="edition-title">${ed.name.replace(/^\d+\.\s*/, '')}</h3>
          <p class="edition-subtitle">${ed.dialName}</p>
        </div>
        <div class="sjc-orb-stage" aria-hidden="true">
          <div class="sjc-orb-glow" style="background: radial-gradient(closest-side, ${ed.accentColor}88, ${ed.caseColor}33 52%, transparent 100%);"></div>
          <div class="sjc-watch-medallion" style="border-color: ${ed.caseColor}; background: radial-gradient(circle at 35% 30%, ${ed.dialColor}, #020610 85%);">
            <span class="sjc-bezel-ring" style="border-color: ${ed.bezelColor};"></span>
            <span class="sjc-tourbillon-ring" style="border-color: ${ed.accentColor};"></span>
            <span class="sjc-hand-hour" style="background: ${ed.handsColor};"></span>
            <span class="sjc-hand-min" style="background: ${ed.handsColor};"></span>
          </div>
        </div>
        <p class="edition-desc">${ed.description}</p>
        <div class="edition-price-row">
          <span class="edition-price">${ed.price}</span>
          <div class="edition-card-actions">
            <button type="button" class="btn-inspect-3d" data-inspect-edition="${ed.id}">Inspect 3D</button>
            <button type="button" class="btn-select-edition">${idx === 0 ? 'Selected' : 'Select'}</button>
          </div>
        </div>
      </article>
    `).join('');

    editionsCardsContainer.querySelectorAll('.edition-card').forEach(card => {
      const id = card.getAttribute('data-edition-id');
      card.addEventListener('click', (e) => {
        const isInspect = e.target.closest('[data-inspect-edition]');
        soundEngine.playRatchet();
        selectEdition(id);
        if (isInspect && viewer) {
          viewer.scrollToProgress(0.82);
        }
      });
      card.addEventListener('mouseenter', () => {
        if (viewer) viewer.previewEdition(id);
      });
      card.addEventListener('mouseleave', () => {
        if (viewer) viewer.restoreEdition();
      });
    });
  }

  // 9. Populate Dossier Section 06: Complete Technical Specifications Table (#specs-table-container)
  const specsTableContainer = document.getElementById('specs-table-container');
  if (specsTableContainer) {
    specsTableContainer.innerHTML = TECHNICAL_SPECIFICATIONS.map((spec) => `
      <div class="specs-row">
        <span class="specs-label">${spec.label}</span>
        <span class="specs-value">${spec.value}</span>
      </div>
    `).join('');
  }

  // 10. Populate Interactive 146g Calibre Mass Architecture (#mass-breakdown-container)
  const massContainer = document.getElementById('mass-breakdown-container');
  if (massContainer) {
    const maxWeight = Math.max(...COMPONENT_WEIGHTS.map(c => c.weight));
    massContainer.innerHTML = COMPONENT_WEIGHTS.map((comp) => {
      const pctOfMax = Math.round((comp.weight / maxWeight) * 100);
      const pctOfTotal = ((comp.weight / TOTAL_WEIGHT_GRAMS) * 100).toFixed(1);
      return `
        <button type="button" class="mass-row-btn" data-component-id="${comp.id}" title="Click to inspect ${comp.name} in 3D Studio">
          <div class="mass-row-top">
            <div class="mass-row-title-wrap">
              <span class="mass-row-idx">${comp.index}</span>
              <span class="mass-row-name">${comp.name}</span>
              <span class="mass-row-cat">${comp.category}</span>
            </div>
            <div class="mass-row-weight-wrap">
              <span class="mass-row-pct">${pctOfTotal}%</span>
              <span class="mass-row-grams">${comp.weight}g</span>
            </div>
          </div>
          <div class="mass-bar-track">
            <span class="mass-bar-fill" style="width: ${pctOfMax}%"></span>
          </div>
          <p class="mass-row-desc">${comp.desc}</p>
        </button>
      `;
    }).join('');

    const componentFocusMap = {
      dial: 'dial',
      hands: 'hands',
      crystal: 'crystal',
      bezel: 'bezel',
      lugs: 'case',
      strap: 'strap',
      buckle: 'clasp',
      crown: 'crown',
      caseback: 'clasp',
      movement: 'movement'
    };

    massContainer.querySelectorAll('.mass-row-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const compId = btn.getAttribute('data-component-id');
        soundEngine.playClick(640, 0.03);
        if (viewer) {
          viewer.scrollToProgress(0.82);
          setTimeout(() => {
            if (compId === 'caseback') {
              viewer.setPresetView('back');
            } else {
              viewer.focusComponent(componentFocusMap[compId] || compId);
            }
          }, 420);
        }
      });
    });
  }

  // 11. Helper: Synchronize Edition Selection Across HUD, Dossier Cards, Header & Reserve Form
  function selectEdition(editionId) {
    const found = WATCH_EDITIONS.find(e => e.id === editionId);
    if (!found) return;
    activeEdition = found;

    if (viewer) viewer.setEdition(editionId);
    syncGlyphBackgroundTheme();

    // Update HUD Pills & Glide Unified Liquid Bar Water Drop
    document.querySelectorAll('.hud-edition-pill').forEach((btn) => {
      const isMatch = btn.getAttribute('data-edition-id') === editionId;
      btn.classList.toggle('is--active', isMatch);
      if (isMatch) syncUnifiedLiquidTo(btn);
    });

    // Update Dossier Edition Cards
    document.querySelectorAll('.edition-card').forEach(card => {
      const isMatch = card.getAttribute('data-edition-id') === editionId;
      card.classList.toggle('is--selected', isMatch);
      const selectBtn = card.querySelector('.btn-select-edition');
      if (selectBtn) selectBtn.textContent = isMatch ? 'Selected' : 'Select';
    });

    // Update Header & Reserve Drawer Price / Names
    const headerPrice = document.getElementById('header-price');
    const reservePriceDisplay = document.getElementById('reserve-price-display');
    const reserveActiveEdition = document.getElementById('reserve-active-edition');

    if (headerPrice) headerPrice.textContent = found.price;
    if (reservePriceDisplay) reservePriceDisplay.textContent = found.price;
    if (reserveActiveEdition) reserveActiveEdition.textContent = `${found.name} (${found.dialName})`;
  }

  // 12. Reserve / Commission Modal Interaction
  const reserveForm = document.getElementById('reserve-form');
  const orderModal = document.getElementById('order-modal');
  const modalClose = document.getElementById('modal-close');
  const modalDismissBtn = document.getElementById('modal-dismiss-btn');
  const modalSummaryText = document.getElementById('modal-summary-text');
  const modalSerialCode = document.getElementById('modal-serial-code');

  if (reserveForm) {
    reserveForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const engravingVal = reserveEngravingInput?.value.trim() || 'STANDARD';
      const wristVal = document.getElementById('wrist-size')?.value || '175';
      const strapLabel = activeStrapType === 'metal' ? '316L Surgical Bracelet' : 'French-Stitched Artisanal Leather';

      const randomSerial = `SN-A3016-NP-${Math.floor(1000 + Math.random() * 9000)}`;
      if (modalSerialCode) modalSerialCode.textContent = randomSerial;
      if (modalSummaryText) {
        modalSummaryText.innerHTML = `
          Your commission for <strong>FLUIDIC A3016 — ${activeEdition.name.replace(/^\d+\.\s*/, '')}</strong> (${activeEdition.price})
          with <strong>${strapLabel}</strong> (${wristVal} mm fit) has been prioritized in our atelier log.
          Caseback Engraving: <em>"${engravingVal}"</em>.
        `;
      }

      if (orderModal) orderModal.classList.add('is--open');
      soundEngine.playRatchet();

      try {
        confetti({
          particleCount: 65,
          spread: 72,
          origin: { y: 0.6 },
          colors: ['#0A0A0C', '#0284C7', '#E2E8F0', '#38BDF8', '#D4AF37']
        });
      } catch {}
    });
  }

  function closeModal() {
    if (orderModal) orderModal.classList.remove('is--open');
  }

  modalClose?.addEventListener('click', closeModal);
  modalDismissBtn?.addEventListener('click', closeModal);
  orderModal?.addEventListener('click', (e) => {
    if (e.target === orderModal) closeModal();
  });

  // 13. Synchronized Navigation: Top Navbar, Footer Chapters, Sapheira Scroll Button & Vertical Timeline Tracker
  const sapheiraScrollBtn = document.getElementById('sapheira-scrollbtn');
  sapheiraScrollBtn?.addEventListener('click', () => {
    soundEngine.playClick(540, 0.03);
    if (viewer) viewer.scrollToProgress(0.11);
  });

  document.querySelectorAll('[data-scroll-target]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetProgress = parseFloat(link.getAttribute('data-scroll-target'));
      if (!Number.isNaN(targetProgress) && viewer) {
        e.preventDefault();
        soundEngine.playClick(560, 0.025);
        viewer.scrollToProgress(targetProgress);
      }
    });
  });

  document.querySelectorAll('.timeline-step').forEach(step => {
    step.style.pointerEvents = 'auto';
    step.style.cursor = 'pointer';
    step.addEventListener('click', () => {
      const stepIdx = parseInt(step.getAttribute('data-step') || '0', 10);
      const targetProgress = CHAPTER_PROGRESS_TARGETS[stepIdx];
      if (typeof targetProgress === 'number' && viewer) {
        soundEngine.playClick(580 + stepIdx * 24, 0.025);
        viewer.scrollToProgress(targetProgress);
      }
    });
  });

  // 14. Studio Keyboard Shortcuts (Ignored while typing in inputs)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && orderModal?.classList.contains('is--open')) {
      closeModal();
      return;
    }

    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const key = e.key.toLowerCase();
    if (e.code === 'Space' && document.body.classList.contains('story-completed')) {
      e.preventDefault();
      viewer?.toggleChronograph?.();
    } else if (key === 'x') {
      viewer?.resetChronograph?.();
    } else if (key === 'e') {
      toggleExplode();
    } else if (key === 'l') {
      toggleLume();
    } else if (key === 'b') {
      toggleStrap();
    } else if (key === 's') {
      toggleSound();
    } else if (key === 'r') {
      setCameraPreset('angle');
    } else if (key >= '1' && key <= '4') {
      const ed = WATCH_EDITIONS[parseInt(key, 10) - 1];
      if (ed) {
        selectEdition(ed.id);
      }
    }
  });

  // 15. Live Swiss Chronometer Beat Oscilloscope (28,800 vph / 4 Hz Acoustic Waveform)
  initBeatOscilloscope(() => activeTimeSpeed);

  // 16. Intersection Observer for Scroll Reveals & Counters
  initScrollAnimations();

  // 17. Universal Hover Effects (Magnetic Buttons, Custom Cursor)
  initHoverEffects();

  // 18. Subtle Parallax for Hero Elements
  initHeroParallax();

  // 19. Synchronize UI visibility with story completion
  function handleScrollUI() {
    const narrativeEl = document.getElementById('scrolly-narrative');
    const narrativeOffsetTop = narrativeEl ? narrativeEl.offsetTop : 0;
    const containerHeight = narrativeEl ? narrativeEl.offsetHeight : document.documentElement.scrollHeight;
    const maxScroll = Math.max(containerHeight - window.innerHeight, 1);
    const scrollProgress = Math.min(Math.max((window.scrollY - narrativeOffsetTop) / maxScroll, 0), 1);
    const isCompleted = scrollProgress >= 0.76;
    document.body.classList.toggle('story-completed', isCompleted);
  }
  window.addEventListener('scroll', handleScrollUI, { passive: true });
  handleScrollUI();
});

// Live 60fps Timegrapher Oscilloscope Canvas (Visualizes 4Hz / 8 Beats/Sec Escapement Impulses)
function initBeatOscilloscope(getTimeSpeed) {
  const canvas = document.getElementById('beat-oscilloscope');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const midY = h / 2;

  function draw(now) {
    requestAnimationFrame(draw);

    // Only paint when Interactive Studio telemetry panel is actually visible (saves CPU/GPU during narrative)
    if (!document.body.classList.contains('story-completed')) return;

    const isNight = document.body.classList.contains('is--night-mode') || document.body.classList.contains('is--dark-void');
    const speed = getTimeSpeed ? getTimeSpeed() : 1;
    const beatHz = speed === 1 ? 8 : (speed <= 60 ? 16 : 24);
    const tSec = now * 0.001;

    ctx.clearRect(0, 0, w, h);

    // Subtle timegrapher baseline grid
    ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.14)' : 'rgba(10, 10, 12, 0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    // Flowing Swiss lever escapement impulse trace
    ctx.beginPath();
    ctx.strokeStyle = isNight ? '#38BDF8' : '#0284C7';
    ctx.lineWidth = 1.5;

    for (let x = 0; x < w; x++) {
      const sampleTime = tSec - ((w - x) / w) * 0.65;
      const cycle = ((sampleTime * beatHz) % 1 + 1) % 1;
      let amp = 0;

      // 3-transient Swiss lever impulse shape: unlock spike -> impulse strike -> damped pallet drop
      if (cycle < 0.08) {
        amp = Math.sin((cycle / 0.08) * Math.PI) * 0.42;
      } else if (cycle < 0.22) {
        const local = (cycle - 0.08) / 0.14;
        amp = Math.sin(local * Math.PI * 3.5) * Math.exp(-local * 3.6) * 0.95;
      } else if (cycle < 0.34) {
        const local = (cycle - 0.22) / 0.12;
        amp = -Math.sin(local * Math.PI * 2.0) * Math.exp(-local * 4.5) * 0.35;
      }

      const y = midY - amp * (h * 0.42);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Bright scanning head dot
    ctx.fillStyle = isNight ? '#7DD3FC' : '#0284C7';
    ctx.beginPath();
    ctx.arc(w - 2, midY, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(draw);
}

// Scroll Reveal & Story Step Active State Engine
function initScrollAnimations() {
  const revealElements = document.querySelectorAll('.scroll-reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is--revealed');

        const counters = entry.target.querySelectorAll('.counter-number');
        counters.forEach(counter => animateNumber(counter));
        if (entry.target.classList.contains('counter-number')) {
          animateNumber(entry.target);
        }

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => observer.observe(el));

  const storyStepClasses = {
    'story-identity': 'step-identity-active',
    'story-dial':     'step-dial-active',
    'story-movement': 'step-movement-active',
    'story-exploded': 'step-exploded-active',
    'story-heart':    'step-heart-active',
    'story-kinetic':  'step-kinetic-active',
    'story-contours': 'step-contours-active',
    'story-slim':     'step-slim-active',
    'story-studio':   'story-completed'
  };

  const stepObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const stepId = entry.target.id;
      const cls = storyStepClasses[stepId];
      if (cls) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is--active');
          document.body.classList.add(cls);
        } else {
          entry.target.classList.remove('is--active');
          document.body.classList.remove(cls);
        }
      }
    });
  }, {
    threshold: 0.45,
    rootMargin: '-60px 0px -60px 0px'
  });

  document.querySelectorAll('.story-step').forEach(step => stepObserver.observe(step));
}

// Smooth Easing Number Counter
function animateNumber(el) {
  if (el.dataset.animated === 'true') return;
  el.dataset.animated = 'true';

  const target = parseFloat(el.dataset.target) || 0;
  const format = el.dataset.format;
  const suffix = el.dataset.suffix || '';
  const duration = 1400;
  const startTime = performance.now();

  function updateCount(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const currentVal = Math.floor(target * ease);

    let displayStr = currentVal.toString();
    if (format === 'comma') displayStr = currentVal.toLocaleString();
    el.textContent = displayStr + suffix;

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    } else {
      let finalStr = target.toString();
      if (format === 'comma') finalStr = target.toLocaleString();
      el.textContent = finalStr + suffix;
    }
  }

  requestAnimationFrame(updateCount);
}

// Subtle Astrolabe, Left/Right Framing Typography & HUD Parallax
function initHeroParallax() {
  const editorial = document.querySelector('.hero-editorial-top');
  const hud = document.querySelector('.watch-hud-toolbar');
  const astrolabe = document.querySelector('.astrolabe-svg');
  const brandText = document.getElementById('giant-bg-text-brand');
  const modelText = document.getElementById('giant-bg-text-model');
  const halo3dWrap = document.getElementById('halo-arch-3d-wrap');

  window.addEventListener('mousemove', (e) => {
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;

    if (editorial) {
      editorial.style.transform = `translate3d(${normX * 6}px, ${normY * 4}px, 0)`;
    }
    if (hud) {
      hud.style.transform = `translate3d(calc(-50% + ${normX * 5}px), ${normY * 3}px, 0)`;
    }
    if (astrolabe) {
      astrolabe.style.transform = `translate3d(${normX * 14}px, ${normY * 10}px, 0) rotateX(${-normY * 4}deg) rotateY(${normX * 4}deg)`;
    }
    if (halo3dWrap) {
      // Opposite depth-plane 3D tilt behind the watch makes the extruded A3016 monolith feel genuinely physical!
      halo3dWrap.style.transform = `translate3d(${(-normX * 14).toFixed(1)}px, ${(-normY * 10).toFixed(1)}px, -40px) rotateX(${(normY * 6.5).toFixed(2)}deg) rotateY(${(-normX * 8.5).toFixed(2)}deg)`;
    }
    if (brandText) {
      brandText.style.transform = `translate3d(${normX * 8}px, calc(-50% + ${normY * 6}px), 0)`;
    }
    if (modelText) {
      modelText.style.transform = `translate3d(${normX * -8}px, calc(-50% + ${normY * 6}px), 0)`;
    }
  });
}
