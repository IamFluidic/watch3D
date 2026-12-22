import * as THREE from 'three';
import { create3DWatch } from './watchModelBuilder.js';
import { WatchExplodedController } from './watchExplodedController.js';
import { WATCH_EDITIONS } from '../data/watchSpecs.js';
import { WatchHotspotsManager } from './watchHotspots.js';
import { soundEngine } from './soundEngine.js';

// =========================================================================
// 🔍 3D WATCH SIZE & SCALE CONFIGURATION
// Adjust this single number to make the watch larger or smaller across the entire site:
// - 1.00 = 100% (Original default size)
// - 0.85 = 85%  (Refined, a bit smaller — gives more breathing room)
// - 0.78 = 78%  (Compact sizing)
// =========================================================================
export const WATCH_GLOBAL_SCALE = 0.70;

function createStudioEnvironment(renderer, mode = 'day') {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const isNight = mode === 'night';
  envScene.background = new THREE.Color(isNight ? 0x03050a : 0x0e1118);

  // Helper to create HDR emissive softbox planes (values > 1.0 produce crisp watch-catalog specular glints)
  function addLightPanel(w, h, r, g, b, pos, rot) {
    const col = new THREE.Color();
    col.setRGB(r, g, b);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  }

  if (isNight) {
    // Midnight Observatory Rig: deep cobalt rim strips + cool moonlight apex so Super-LumiNova pops
    addLightPanel(14, 14, 0.35, 0.55, 0.95, [0, 12, 2], [Math.PI / 2, 0, 0]);
    addLightPanel(2.6, 22, 0.7, 1.35, 2.4, [-10, 2, 6], [0, Math.PI / 3, 0]);
    addLightPanel(2.6, 22, 0.45, 0.9, 1.8, [10, 2, -4], [0, -Math.PI / 3, 0]);
    addLightPanel(12, 3, 0.25, 0.45, 0.85, [0, -10, 6], [-Math.PI / 3, 0, 0]);
  } else {
    // Haute-Horlogerie HDR Lightbox (Sculptural Side Strips + Dark Negative Fill -> Deep 3D Contrast, Zero Milky Glare!)
    // 1. Angled overhead key diffuser (warm-neutral daylight, offset to create directional bevel relief)
    addLightPanel(12, 10, 2.8, 2.75, 2.65, [-3.5, 13, 3], [Math.PI / 2, 0, 0.25]);

    // 2. Left architectural key strip (bright warm-white metallic sweep along brushed steel/gold bevels)
    addLightPanel(2.8, 22, 5.6, 5.2, 4.7, [-10.0, 3.0, 5.0], [0, Math.PI / 2.7, 0]);

    // 3. Right cool cerulean rim strip (creates signature warm/cool watch-catalog contrast)
    addLightPanel(3.0, 22, 3.4, 4.2, 5.8, [10.0, 2.0, -4.5], [0, -Math.PI / 2.7, 0]);

    // 4. Deep matte-black negative-fill flags (crucial so black bezel & metal bevels stay rich & razor-sharp!)
    addLightPanel(14, 18, 0.005, 0.005, 0.008, [0, 0, 13], [0, Math.PI, 0]);
    addLightPanel(7, 18, 0.005, 0.005, 0.008, [-6, 0, -9], [0, 0.45, 0]);
    addLightPanel(7, 18, 0.005, 0.005, 0.008, [6, 0, 9.5], [0, -2.7, 0]);

    // 5. High-intensity hairline accent strip (catches sapphire bevel & diamond-cut baton hands)
    addLightPanel(12, 0.85, 5.8, 5.6, 5.4, [-2, 8.2, 9.5], [0.65, 0, 0]);

    // 6. Subtle bottom bounce card (lifts underside of Oyster lugs & deployant clasp)
    addLightPanel(14, 14, 0.85, 0.90, 1.0, [0, -11, 4], [-Math.PI / 2, 0, 0]);
  }

  const envTexture = pmremGenerator.fromScene(envScene, 0.035).texture;
  pmremGenerator.dispose();
  return envTexture;
}

const NAV_STEP_MAP = [
  '#story-launch',
  '#story-identity',
  '#story-dial',
  '#story-movement',
  '#story-exploded',
  '#story-heart',
  '#story-kinetic',
  '#story-contours',
  '#story-slim',
  '#story-studio'
];

const WATERMARK_CHAPTERS = {
  'story-identity': {
    num: '01',
    eyebrow: 'METALLURGIC FORGING',
    title: 'BRONZE',
    subtitle: 'ANTIQUE SCULPTED FLANKS',
    telemetry: 'DAMASCUS STEEL BEZEL • HAND-ENGRAVED CONSTELLATIONS'
  },
  'story-dial': {
    num: '02',
    eyebrow: 'QUAD COMPLICATIONS SKELETON',
    title: 'QUAD-DIAL',
    subtitle: 'FOUR ASTRONOMICAL CIRCLES',
    telemetry: 'LAPIS HOURS • MINUTE RING • SUN & MOON • 60s TOURBILLON'
  },
  'story-movement': {
    num: '03',
    eyebrow: 'PLANE BACKPLATE ARCHITECTURE',
    title: 'CASEBACK',
    subtitle: 'SOLID HERMETIC SHIELD',
    telemetry: '10 ATM / 100M WATER RESISTANT • THREADED CASEBACK'
  },
  'story-exploded': {
    num: '04',
    eyebrow: 'DECONSTRUCTED CALIBRE A3016',
    title: 'CALIBRE',
    subtitle: '7 MODULAR ASSEMBLIES',
    telemetry: 'EXPANDED SUSPENSION • CASCADING SKELETONIZED GEAR TRAIN'
  },
  'story-engine': {
    num: '05',
    eyebrow: 'CALIBRE A3016 ISOLATION',
    title: 'ENGINE',
    subtitle: 'FLYING TOURBILLON HEART',
    telemetry: 'SAPPHIRE MAINPLATE • 26 SYNTHETIC RUBIES • 4 HZ ESCAPEMENT'
  },
  'story-rotor': {
    num: '06',
    eyebrow: 'ERGONOMIC COLD-FORGED DRAPE',
    title: 'BRACELET',
    subtitle: '3-LINK ARTICULATED STEEL',
    telemetry: '20MM TAPERED • BUTTERFLY DEPLOYANT MICRO-ADJUST'
  }
};

export function initWatchViewer(containerId, hotspotsContainerId = 'watch-hotspots-overlay') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  // Scene & Camera (42° architectural macro perspective amplifies true 3D depth even from straight-on top view!)
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0, 9.2);

  // WebGL Renderer with High-Precision Shadow & Tone Mapping
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    logarithmicDepthBuffer: true
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.20; // Balanced exposure — reveals warm antique bronze, deep lapis, and rich dark slate

  // Set Dual HDR Studio Environment Maps (Daylight Atelier + Midnight Observatory)
  const studioEnvDay = createStudioEnvironment(renderer, 'day');
  const studioEnvNight = createStudioEnvironment(renderer, 'night');
  scene.environment = studioEnvDay;

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Lighting System: Sculptural Raking Studio Photography Rig with 2048x2048 Macro Self-Shadows!
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.24);
  scene.add(ambientLight);

  // Subtle side-angled dial relief light (low intensity so it NEVER flattens 3D shadows!)
  const dialFaceLight = new THREE.DirectionalLight(0xfff7ed, 0.26);
  dialFaceLight.position.set(-3.5, 4.5, 7.5);
  scene.add(dialFaceLight);

  // Sculptural Low-Raking Key Light casting razor-sharp offset 2048x2048 shadows across dial & gears!
  // Low Z=3.4 throws visible diagonal 3D shadows under hands, subdials, bridges & gears even from top view!
  const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.85);
  keyLight.position.set(7.6, 7.2, 3.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 2.0;
  keyLight.shadow.camera.far = 22.0;
  keyLight.shadow.camera.left = -2.9;
  keyLight.shadow.camera.right = 2.9;
  keyLight.shadow.camera.top = 2.9;
  keyLight.shadow.camera.bottom = -2.9;
  keyLight.shadow.bias = -0.00025;
  keyLight.shadow.normalBias = 0.004;
  keyLight.shadow.radius = 2.6;
  scene.add(keyLight);

  // Cool directional fill light from opposite flank to carve deep 3D metallic separation
  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
  fillLight.position.set(-8.5, -4.0, 4.2);
  scene.add(fillLight);

  // Strong Studio Rim Light — punches out the Oyster lugs, crown, pushers & bezel chamfers
  const rimLight = new THREE.DirectionalLight(0xffffff, 3.2);
  rimLight.position.set(0.5, 9.5, -6.5);
  scene.add(rimLight);

  // Secondary low-angle rim to catch case flank & fluted caseback
  const rimLight2 = new THREE.DirectionalLight(0x93c5fd, 1.55);
  rimLight2.position.set(-6.5, -7.5, -4.5);
  scene.add(rimLight2);

  // Root Watch Anchor
  let currentEdition = WATCH_EDITIONS[0];
  let previewActive = false;
  const watchAnchor = new THREE.Group();
  watchAnchor.scale.set(WATCH_GLOBAL_SCALE, WATCH_GLOBAL_SCALE, WATCH_GLOBAL_SCALE);
  scene.add(watchAnchor);

  // Live scale tester in browser console: run `setWatchScale(0.8)` in DevTools to preview any scale instantly!
  if (typeof window !== 'undefined') {
    window.setWatchScale = (scale) => {
      watchAnchor.scale.set(scale, scale, scale);
      console.log(`[Watch Scale] Updated to: ${scale} (e.g., 0.85 = 85%, 1.0 = 100%)`);
    };
  }

  // Build Initial 3D Watch (Steel Edition default)
  const watchInstance = create3DWatch(currentEdition);
  watchAnchor.add(watchInstance.root);

  // Flowing Celestial Stardust Particle Ribbons
  const particleCount = 280;
  const particleGeom = new THREE.BufferGeometry();
  const particlePos = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 6;
    const radius = 1.4 + (i / particleCount) * 1.8;
    const z = (Math.random() - 0.5) * 1.6;
    particlePos[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.4;
    particlePos[i * 3 + 1] = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.4;
    particlePos[i * 3 + 2] = z;

    const isGold = Math.random() > 0.4;
    particleColors[i * 3] = isGold ? 0.96 : 0.22;
    particleColors[i * 3 + 1] = isGold ? 0.72 : 0.74;
    particleColors[i * 3 + 2] = isGold ? 0.25 : 0.98;
  }
  particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
  particleGeom.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.042,
    vertexColors: true,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending
  });
  const stardustParticles = new THREE.Points(particleGeom, particleMat);
  watchAnchor.add(stardustParticles);

  // Initialize Exploded View Controller — passes layers + all individual explodable items
  // (4 clock circle subdials + every gear in all sub-layers with full 3D X,Y,Z offsets)
  const explodedController = new WatchExplodedController(
    watchInstance.layers,
    watchInstance.explodableItems,
    (stage) => {
      soundEngine.playClick(380 + stage * 70, 0.025);
    }
  );
  let manualExplode = false;

  // Helper: compute closest equivalent target angle to current angle for smooth transition without 360 spin
  function getShortestAngle(current, target) {
    const diff = (target - current) % (Math.PI * 2);
    const normalizedDiff = ((diff + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return current + normalizedDiff;
  }

  // Initialize 3D Hotspot Manager
  // Hotspots are HIDDEN during scrollytelling; shown only in free-rotate finale
  const hotspotsManager = new WatchHotspotsManager(hotspotsContainerId, (pinData) => {
    if (scrollProgress >= 0.76) {
      // Only respond to pin clicks during free-rotate zone
      targetRotX = pinData.targetRotX;
      targetRotY = getShortestAngle(rotY, pinData.targetRotY);
      targetZoom = pinData.zoom;
      targetPosX = 0;
      hasUserRotatedInFinale = true;
      activeCameraPreset = null;
    }
  });
  hotspotsManager.setVisible(false); // start hidden

  // Interactive Drag, Rigid-Body Spring-Damper & Angular Momentum Physics
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let currentZoom = 9.15;
  let targetZoom = 9.15;
  let rotX = 0.14;
  let rotY = -0.18;
  let rotZ = -0.21;
  let targetRotX = 0.14;
  let targetRotY = -0.18;
  let targetRotZ = -0.21;
  let posX = -0.04;
  let posY = 0.08;
  let targetPosX = -0.04;
  let targetPosY = 0.08;

  // Second-order physical velocities (gives the 146g watch authentic weight, momentum & spring inertia!)
  let velRotX = 0;
  let velRotY = 0;
  let velRotZ = 0;
  let velPosX = 0;
  let velPosY = 0;
  let velZoom = 0;
  let dragVelX = 0;
  let dragVelY = 0;
  let coastVelX = 0;
  let coastVelY = 0;

  // Interactive Chronograph Mechanical State (Space = Start/Stop, X = Flyback Reset)
  let chronoRunning = true;
  let chronoElapsedSec = 0;
  let pusherStartDepth = 0;
  let pusherResetDepth = 0;

  let isNightMode = false;
  let scrollProgress = 0;
  let rotorAngle = 0;
  let rotorVelocity = 0;
  let hasUserRotatedInHero = false;
  let hasUserRotatedInExploded = false;
  let hasUserRotatedInFinale = false;
  let activeCameraPreset = null;
  let activeWatermarkChapter = null;

  // Allow free 360° drag-orbit in:
  //  - 00 WATCH ("A3016") hero showcase (0.050..0.115)
  //  - 04 EXPLODED deconstructed calibre view (0.405..0.485)
  //  - 09 Interactive Studio (>= 0.76)
  const isHeroFreeOrbit = (p) => p >= 0.050 && p < 0.115;
  const isExplodedFreeOrbit = (p) => p >= 0.405 && p < 0.485;
  const isFreeOrbitZone = (p) => isHeroFreeOrbit(p) || isExplodedFreeOrbit(p) || p >= 0.76;

  // Pre-cache exploded label DOM items for zero-allocation real-time 3D -> 2D projection!
  const explodedLabelDefs = [
    { key: 'dial',      layer: watchInstance.layers.dial },
    { key: 'tourbillon',layer: watchInstance.layers.gears },
    { key: 'monobloc',  layer: watchInstance.layers.case },
    { key: 'baseplate', layer: watchInstance.layers.movement },
    { key: 'weight',    layer: watchInstance.layers.rotor || watchInstance.layers.caseback }
  ].map((d) => ({
    ...d,
    el: document.querySelector(`.exploded-label-item[data-layer="${d.key}"]`),
    x: 0
  })).filter((d) => d.el && d.layer);
  const projVec = new THREE.Vector3();

  function syncExplodedPartLabels() {
    if (!explodedLabelDefs.length || !isExplodedFreeOrbit(scrollProgress)) return;
    if (window.innerWidth <= 900) return; // Mobile uses clean horizontal scroll pill
    const rect = container.getBoundingClientRect();
    const w = rect.width || window.innerWidth;

    // 1. Project exact 3D world position of each exploded sub-assembly to screen X
    explodedLabelDefs.forEach((d) => {
      d.layer.getWorldPosition(projVec);
      projVec.project(camera);
      d.x = Math.min(w - 72, Math.max(72, (projVec.x * 0.5 + 0.5) * w));
    });

    // 2. Sort left-to-right and relax any overlapping pairs symmetrically (minGap = 112px)
    const sorted = [...explodedLabelDefs].sort((a, b) => a.x - b.x);
    const minGap = 112;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < sorted.length - 1; i++) {
        const diff = sorted[i + 1].x - sorted[i].x;
        if (diff < minGap) {
          const push = (minGap - diff) * 0.5;
          sorted[i].x -= push;
          sorted[i + 1].x += push;
        }
      }
      for (let i = 0; i < sorted.length; i++) {
        sorted[i].x = Math.min(w - 64, Math.max(64, sorted[i].x));
      }
    }

    // 3. Apply GPU transform directly under each 3D part
    sorted.forEach((d) => {
      d.el.style.transform = `translate3d(${d.x.toFixed(1)}px, 0, 0) translateX(-50%)`;
    });
  }

  // Live Horological Time-Warp & Subtle Mouse Specular Parallax
  let timeSpeed = 1; // 1 = Live Real Time, 60 = 60x Mechanical Demo, 3600 = Astronomical Cycle
  let virtualClockOffsetMs = 0;
  let pointerNormX = 0;
  let pointerNormY = 0;

  container.style.cursor = 'default';

  // Double-click in free-orbit zones smoothly resets camera framing
  container.addEventListener('dblclick', () => {
    if (scrollProgress >= 0.76) {
      hasUserRotatedInFinale = true;
      activeCameraPreset = 'angle';
      targetRotX = 0.20;
      targetRotY = getShortestAngle(rotY, -0.35);
      targetZoom = 8.8;
      targetPosX = 0;
      soundEngine.playClick(680, 0.03);
    } else if (isHeroFreeOrbit(scrollProgress)) {
      hasUserRotatedInHero = false;
      coastVelX = 0;
      coastVelY = 0;
      const cam = sampleCinemaCamera(scrollProgress);
      targetRotX = cam.rotX;
      targetRotY = getShortestAngle(rotY, cam.rotY);
      targetRotZ = cam.rotZ || 0;
      soundEngine.playClick(680, 0.03);
    } else if (isExplodedFreeOrbit(scrollProgress)) {
      hasUserRotatedInExploded = false;
      coastVelX = 0;
      coastVelY = 0;
      const cam = sampleCinemaCamera(scrollProgress);
      targetRotX = cam.rotX;
      targetRotY = getShortestAngle(rotY, cam.rotY);
      targetRotZ = cam.rotZ || 0;
      soundEngine.playClick(680, 0.03);
    }
  });

  container.addEventListener('mousedown', (e) => {
    // Allow free 360° orbit in 00 WATCH showcase (0.050..0.115) & Interactive Studio (>= 0.76)
    if (!isFreeOrbitZone(scrollProgress)) return;
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    dragVelX = 0;
    dragVelY = 0;
    coastVelX = 0;
    coastVelY = 0;
    container.style.cursor = 'grabbing';
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      // Impart realistic 146g metallic rotational coast momentum upon release!
      coastVelY = Math.max(-4.5, Math.min(4.5, dragVelY * 0.55));
      coastVelX = Math.max(-2.5, Math.min(2.5, dragVelX * 0.45));
    }
    isDragging = false;
    container.style.cursor = isFreeOrbitZone(scrollProgress) ? 'grab' : 'default';
  });

  window.addEventListener('mousemove', (e) => {
    pointerNormX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerNormY = (e.clientY / window.innerHeight - 0.5) * 2;

    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;

      const stepY = dx * 0.0085;
      const stepX = dy * 0.0085;
      targetRotY += stepY;
      targetRotX = Math.max(-1.4, Math.min(1.4, targetRotX + stepX));

      // Track instantaneous angular velocity for release momentum
      dragVelY = dragVelY * 0.5 + (stepY * 60) * 0.5;
      dragVelX = dragVelX * 0.5 + (stepX * 60) * 0.5;

      if (scrollProgress >= 0.76) {
        hasUserRotatedInFinale = true;
        activeCameraPreset = null;
        window.dispatchEvent(new CustomEvent('watchUserRotated'));
      } else if (isHeroFreeOrbit(scrollProgress)) {
        hasUserRotatedInHero = true;
      } else if (isExplodedFreeOrbit(scrollProgress)) {
        hasUserRotatedInExploded = true;
      }

      prevX = e.clientX;
      prevY = e.clientY;
    }
  });

  // Wheel zoom in completed studio
  container.addEventListener('wheel', (e) => {
    if (scrollProgress >= 0.76) {
      hasUserRotatedInFinale = true;
      targetZoom = Math.min(Math.max(targetZoom + e.deltaY * 0.004, 5.0), 15);
    }
  }, { passive: true });

  // Touch Support (free 360° orbit in 00 WATCH, 04 EXPLODED & 09 STUDIO)
  container.addEventListener('touchstart', (e) => {
    if (!isFreeOrbitZone(scrollProgress)) return;
    if (e.touches.length === 1) {
      isDragging = true;
      prevX = e.touches[0].clientX;
      prevY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches.length === 1) {
      const dx = e.touches[0].clientX - prevX;
      const dy = e.touches[0].clientY - prevY;

      targetRotY += dx * 0.008;
      targetRotX = Math.max(-1.4, Math.min(1.4, targetRotX + dy * 0.008));

      if (scrollProgress >= 0.76) {
        hasUserRotatedInFinale = true;
        activeCameraPreset = null;
        window.dispatchEvent(new CustomEvent('watchUserRotated'));
      } else if (isHeroFreeOrbit(scrollProgress)) {
        hasUserRotatedInHero = true;
      } else if (isExplodedFreeOrbit(scrollProgress)) {
        hasUserRotatedInExploded = true;
      }

      prevX = e.touches[0].clientX;
      prevY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Global Scroll Listener — captures raw target scroll cleanly with ZERO layout thrash!
  // All 3D camera curves, exploded choreography, curtain wipe & floating typography are
  // driven inside animate() by an exponentially-damped 120fps `smoothProgress` interpolator.
  const narrativeContainer = document.getElementById('scrolly-narrative');
  let rawScrollProgress = 0;
  let isStageOffscreen = false;

  // Dirty-check caches eliminate ~40 full-DOM style recalcs & classList writes per frame!
  const lastCssVars = Object.create(null);
  const lastBodyClasses = Object.create(null);
  const rootStyle = document.documentElement.style;
  const setCssVar = (name, val) => {
    if (lastCssVars[name] === val) return;
    lastCssVars[name] = val;
    rootStyle.setProperty(name, val);
  };
  const setBodyClass = (name, active) => {
    if (lastBodyClasses[name] === active) return;
    lastBodyClasses[name] = active;
    document.body.classList.toggle(name, active);
  };
  const setElActive = (el, active) => {
    if (!el) return;
    if (el.classList.contains('is--active') !== active) {
      el.classList.toggle('is--active', active);
    }
  };

  // Cache narrative chapter step nodes once (zero getElementById calls inside scroll rAF!)
  const storyEls = {
    launch: document.getElementById('story-launch'),
    title: document.getElementById('story-title'),
    identity: document.getElementById('story-identity'),
    dial: document.getElementById('story-dial'),
    movement: document.getElementById('story-movement'),
    exploded: document.getElementById('story-exploded'),
    engine: document.getElementById('story-engine'),
    rotor: document.getElementById('story-rotor'),
    studio: document.getElementById('story-studio')
  };

  let cachedNarrativeTop = 0;
  let cachedNarrativeBottom = 0;
  function measureNarrativeBounds() {
    cachedNarrativeTop = narrativeContainer ? narrativeContainer.offsetTop : 0;
    const h = narrativeContainer ? narrativeContainer.offsetHeight : document.documentElement.scrollHeight;
    cachedNarrativeBottom = cachedNarrativeTop + h;
  }
  measureNarrativeBounds();
  window.addEventListener('resize', measureNarrativeBounds, { passive: true });

  function sampleRawScroll() {
    const h = Math.max(cachedNarrativeBottom - cachedNarrativeTop, window.innerHeight);
    const maxScroll = Math.max(h - window.innerHeight, 1);
    const localScrollY = window.scrollY - cachedNarrativeTop;
    rawScrollProgress = Math.min(Math.max(localScrollY / maxScroll, 0), 1);
    isStageOffscreen = window.scrollY > cachedNarrativeBottom + 120;
  }

  function applyScrollChoreography(p) {
    const smoothstep = (edge0, edge1, x) => {
      const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
      return t * t * (3 - 2 * t);
    };

    const isLaunch = p < 0.115;
    const isTitlePhase = p >= 0.115 && p < 0.205;
    const isIdentity = p >= 0.205 && p < 0.285;
    const isDial = p >= 0.285 && p < 0.355;
    const isMovement = p >= 0.355 && p < 0.425;
    const isExploded = p >= 0.395 && p < 0.485;
    const isEngine = p >= 0.485 && p < 0.615;
    const isBracelet = p >= 0.615 && p < 0.76;
    const isCompleted = p >= 0.76;

    setElActive(storyEls.launch, isLaunch);
    setElActive(storyEls.title, isTitlePhase);
    setElActive(storyEls.identity, isIdentity);
    setElActive(storyEls.dial, isDial);
    setElActive(storyEls.movement, isMovement);
    setElActive(storyEls.exploded, isExploded);
    setElActive(storyEls.engine, isEngine);
    setElActive(storyEls.rotor, isBracelet);
    setElActive(storyEls.studio, isCompleted);

    // Unified White-Silver Platinum studio stage across entire 3D scrollytelling
    const isDossierInView = window.scrollY + window.innerHeight >= cachedNarrativeBottom - 40;

    setBodyClass('is--hero-obsidian', false);
    setBodyClass('is--studio-obsidian', false);
    setBodyClass('dossier-revealed', isDossierInView);
    setBodyClass('hero-handoff-done', p >= 0.020);
    setBodyClass('in-3d-stage', p >= 0.055 && !isDossierInView);
    setBodyClass('step-identity-active', isIdentity);
    setBodyClass('step-dial-active', isDial);
    setBodyClass('step-movement-active', isMovement);
    setBodyClass('step-exploded-active', isExploded);
    setBodyClass('step-engine-active', isEngine);
    setBodyClass('step-bracelet-active', isBracelet);
    setBodyClass('story-completed', isCompleted);

    if (!isHeroFreeOrbit(p) && hasUserRotatedInHero) {
      // Shortest-path angle normalization so scrolling out of 00 WATCH never unwinds multiple turns
      const cam = sampleCinemaCamera(p);
      const diff = ((((rotY - cam.rotY) + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      rotY = cam.rotY + diff;
      hasUserRotatedInHero = false;
    }

    if (!isExplodedFreeOrbit(p) && hasUserRotatedInExploded) {
      // Shortest-path angle normalization so scrolling out of 04 EXPLODED never unwinds multiple turns
      const cam = sampleCinemaCamera(p);
      const diff = ((((rotY - cam.rotY) + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      rotY = cam.rotY + diff;
      hasUserRotatedInExploded = false;
    }

    if (p < 0.72) {
      hasUserRotatedInFinale = false;
      activeCameraPreset = null;
    }

    // ─── ACT 0 -> ACT 1: SEAMLESS MATCH-CUT WRIST DISSOLVE & 3D WATCH LIFT-OFF ───
    const uiFade = 1 - smoothstep(0.000, 0.022, p);
    const uiShiftY = (1 - uiFade) * -28;
    const handVeil = smoothstep(0.020, 0.056, p);
    const vidFadeOut = smoothstep(0.032, 0.064, p);
    const vidOpacity = 1 - vidFadeOut;
    const vidScale = 1.0 - smoothstep(0.024, 0.064, p) * 0.065;
    const vidTx = -smoothstep(0.024, 0.064, p) * 2.2;
    const vidTy = smoothstep(0.024, 0.064, p) * 2.4;
    const watch3dOp = smoothstep(0.022, 0.050, p);
    const haloIn = smoothstep(0.052, 0.074, p);
    const haloOut = 1 - smoothstep(0.106, 0.128, p);
    const launchCaptionOp = haloIn * haloOut;

    setCssVar('--fch-ui-opacity', uiFade.toFixed(3));
    setCssVar('--fch-ui-y', `${uiShiftY.toFixed(1)}px`);
    setCssVar('--fch-hand-veil', handVeil.toFixed(3));
    setCssVar('--fch-video-opacity', vidOpacity.toFixed(3));
    setCssVar('--fch-video-scale', vidScale.toFixed(4));
    setCssVar('--fch-video-tx', `${vidTx.toFixed(2)}%`);
    setCssVar('--fch-video-ty', `${vidTy.toFixed(2)}%`);
    setCssVar('--watch-3d-opacity', watch3dOp.toFixed(3));
    setCssVar('--launch-caption-opacity', launchCaptionOp.toFixed(3));

    // Living chapter studio softbox highlight & horizontal drift (follows watch smoothly!)
    let auraColor = isNightMode ? 'rgba(37, 99, 235, 0.34)' : 'rgba(148, 163, 184, 0.24)';
    let auraX = '50%';
    if (p >= 0.19 && p < 0.34) {
      auraColor = isNightMode ? 'rgba(41, 151, 255, 0.28)' : 'rgba(59, 130, 246, 0.14)';
      auraX = '64%';
    } else if (p >= 0.34 && p < 0.42) {
      auraColor = isNightMode ? 'rgba(197, 166, 105, 0.26)' : 'rgba(197, 166, 105, 0.18)';
      auraX = '64%';
    } else if (p >= 0.42 && p < 0.60) {
      auraColor = isNightMode ? 'rgba(79, 70, 229, 0.30)' : 'rgba(99, 102, 241, 0.13)';
      auraX = '50%';
    } else if (p >= 0.60 && p < 0.76) {
      auraColor = isNightMode ? 'rgba(96, 165, 250, 0.26)' : 'rgba(148, 163, 184, 0.22)';
      auraX = '65%';
    } else if (p >= 0.76) {
      auraColor = isNightMode ? 'rgba(37, 99, 235, 0.32)' : 'rgba(59, 130, 246, 0.14)';
      auraX = '50%';
    }
    setCssVar('--stage-aura-color', auraColor);
    setCssVar('--stage-aura-x', auraX);

    // ─── SILKY CINEMATIC CURTAIN (Driven by smoothProgress) ────────────────
    let curtainX = 100;
    let isCurtainActive = false;

    if (p < 0.112) {
      curtainX = 100;
    } else if (p >= 0.112 && p < 0.145) {
      const ease = smoothstep(0.112, 0.145, p);
      curtainX = (1 - ease) * 100;
      isCurtainActive = ease > 0.12;
    } else if (p >= 0.145 && p < 0.182) {
      curtainX = 0;
      isCurtainActive = true;
    } else if (p >= 0.182 && p < 0.212) {
      const ease = smoothstep(0.182, 0.212, p);
      curtainX = -ease * 100;
      isCurtainActive = ease < 0.88;
    } else {
      curtainX = -100;
    }

    setCssVar('--curtain-x', `${curtainX.toFixed(2)}%`);
    setBodyClass('curtain--active', isCurtainActive);

    // ─── BORDERLESS KEYNOTE TYPOGRAPHY MOTION (Pure GPU transform + opacity!) ─
    function calcFeatureMotion(progress, enterStart, enterEnd, exitStart, exitEnd) {
      if (progress < enterStart) {
        return { y: 10, opacity: 0 };
      } else if (progress >= enterStart && progress < enterEnd) {
        const ease = smoothstep(enterStart, enterEnd, progress);
        return { y: (1 - ease) * 10, opacity: ease };
      } else if (progress >= enterEnd && progress < exitStart) {
        return { y: 0, opacity: 1 };
      } else if (progress >= exitStart && progress < exitEnd) {
        const ease = smoothstep(exitStart, exitEnd, progress);
        return { y: -ease * 10, opacity: Math.max(1 - ease, 0) };
      } else {
        return { y: -10, opacity: 0 };
      }
    }

    const setFeat = (prefix, m) => {
      setCssVar(`--${prefix}-y`, `${m.y.toFixed(2)}vh`);
      setCssVar(`--${prefix}-opacity`, m.opacity.toFixed(3));
    };

    setFeat('feat1', calcFeatureMotion(p, 0.198, 0.222, 0.256, 0.278));
    setFeat('feat2', calcFeatureMotion(p, 0.270, 0.294, 0.326, 0.348));
    setFeat('feat3', calcFeatureMotion(p, 0.340, 0.362, 0.394, 0.415));
    setFeat('feat4', calcFeatureMotion(p, 0.408, 0.428, 0.458, 0.478));
    setFeat('feat-heart', calcFeatureMotion(p, 0.472, 0.494, 0.522, 0.542));
    setFeat('feat-kinetic', calcFeatureMotion(p, 0.536, 0.560, 0.594, 0.614));
    setFeat('feat-contours', calcFeatureMotion(p, 0.608, 0.630, 0.664, 0.684));
    setFeat('feat-slim', calcFeatureMotion(p, 0.678, 0.698, 0.728, 0.748));

    hotspotsManager.setVisible(isCompleted && !isDossierInView);
    const canOrbitNow = isFreeOrbitZone(p);
    setBodyClass('is--free-rotate', canOrbitNow);

    if (!canOrbitNow) {
      isDragging = false;
      coastVelX = 0;
      coastVelY = 0;
      if (container.style.cursor !== 'default') container.style.cursor = 'default';
    } else if (!isDragging && container.style.cursor !== 'grab') {
      container.style.cursor = 'grab';
    }

    // Drive Chapter 06 Originkit ScrollHighlight word-by-word progress smoothly (0.540 -> 0.596)
    if (typeof window.__fluidicScrollHighlightSync === 'function') {
      const shT = Math.min(Math.max((p - 0.540) / 0.056, 0), 1);
      window.__fluidicScrollHighlightSync(shT);
    }

    updateScrollTimeline(p);
  }

  window.addEventListener('scroll', sampleRawScroll, { passive: true });
  sampleRawScroll();
  scrollProgress = rawScrollProgress;
  applyScrollChoreography(scrollProgress);

  // Continuous C1 Hermite Smoothstep Camera Keyframe Spline (Wrist Match-Cut -> Floating A3016 -> All 3D Chapters!)
  function sampleCinemaCamera(p) {
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const aspect = w / h;
    const isWide = w > 900;
    const shift = isWide ? 1.48 : 0;
    // On narrow portrait phones, pull camera back & lift watch into the upper 52% cleanly above the bottom story card!
    const portraitZoomBoost = aspect < 1.0 ? Math.min(2.25, Math.max(1.0, 1.06 / Math.max(aspect, 0.43))) : 1.0;
    const portraitLiftY = isWide ? 0 : 1.58;
    const keys = [
      // Match-cut pose aligned to the 4K wrist video's centered macro watch frame (~00:05.5s)
      { at: 0.000, rotX: 0.14, rotY: -0.18,               rotZ: -0.21, zoom: 9.15, posX: -0.04, posY: 0.08 },
      { at: 0.028, rotX: 0.14, rotY: -0.18,               rotZ: -0.21, zoom: 9.10, posX: -0.03, posY: 0.07 },
      // Lift-off off the dissolving wrist & level upright into the iconic A3016 floating pose!
      { at: 0.068, rotX: 0.24, rotY: -0.34,               rotZ:  0.00, zoom: 8.30 * portraitZoomBoost, posX:  0.00, posY: isWide ? 0.00 : 0.28 },
      { at: 0.112, rotX: 0.24, rotY: -0.34,               rotZ:  0.00, zoom: 8.30 * portraitZoomBoost, posX:  0.00, posY: isWide ? 0.00 : 0.28 },
      // 3D Engineering Chapters
      { at: 0.238, rotX: 0.20, rotY: -0.74,               rotZ:  0.00, zoom: 8.70 * portraitZoomBoost, posX: shift, posY: portraitLiftY },
      { at: 0.308, rotX: 0.03, rotY:  0.04,               rotZ:  0.00, zoom: 7.10 * portraitZoomBoost, posX: shift, posY: portraitLiftY },
      { at: 0.376, rotX: 0.04, rotY:  Math.PI,            rotZ:  0.00, zoom: 7.70 * portraitZoomBoost, posX: shift, posY: portraitLiftY },
      { at: 0.442, rotX: 0.27, rotY:  Math.PI * 2 - 0.54, rotZ:  0.00, zoom: 13.5 * Math.min(portraitZoomBoost, 1.55), posX:  0.00, posY: isWide ? 0.00 : 0.65 },
      { at: 0.506, rotX: 0.20, rotY:  Math.PI * 2 + 0.44, rotZ:  0.00, zoom: 7.30 * portraitZoomBoost, posX: isWide ? 0.35 : 0, posY: portraitLiftY },
      { at: 0.575, rotX: 0.08, rotY:  Math.PI * 2 - 0.16, rotZ:  0.00, zoom: 8.40 * portraitZoomBoost, posX: shift, posY: portraitLiftY },
      { at: 0.646, rotX: 0.14, rotY:  Math.PI * 2 + 0.26, rotZ:  0.00, zoom: 7.40 * portraitZoomBoost, posX: shift, posY: portraitLiftY },
      { at: 0.714, rotX: 0.00, rotY:  Math.PI * 2 - Math.PI / 2, rotZ: 0.00, zoom: 7.80 * portraitZoomBoost, posX: shift * 0.92, posY: portraitLiftY },
      { at: 0.800, rotX: 0.16, rotY:  Math.PI * 2 - 0.28, rotZ:  0.00, zoom: 8.50 * portraitZoomBoost, posX:  0.00, posY: isWide ? 0.00 : 0.32 }
    ];

    if (p <= keys[0].at) return keys[0];
    const lastKey = keys[keys.length - 1];
    if (p >= lastKey.at) return lastKey;

    for (let i = 0; i < keys.length - 1; i++) {
      const k0 = keys[i];
      const k1 = keys[i + 1];
      if (p >= k0.at && p <= k1.at) {
        const rawT = (p - k0.at) / (k1.at - k0.at);
        const s = rawT * rawT * (3 - 2 * rawT); // Hermite smoothstep easing!
        return {
          rotX: k0.rotX + (k1.rotX - k0.rotX) * s,
          rotY: k0.rotY + (k1.rotY - k0.rotY) * s,
          rotZ: k0.rotZ + (k1.rotZ - k0.rotZ) * s,
          zoom: k0.zoom + (k1.zoom - k0.zoom) * s,
          posX: k0.posX + (k1.posX - k0.posX) * s,
          posY: k0.posY + (k1.posY - k0.posY) * s
        };
      }
    }
    return lastKey;
  }

  // Resize handler
  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  let hasRenderedWarmupFrame = false;

  // Animation Loop
  let clock = new THREE.Clock();
  let running = true;

  function animate() {
    if (!running) return;
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const realNow = Date.now();

    // Silky 120fps Critically-Damped Virtual Scroll Smoothing (eliminates mouse-wheel notch stepping!)
    const scrollDiff = rawScrollProgress - scrollProgress;
    if (Math.abs(scrollDiff) > 0.00004) {
      scrollProgress += scrollDiff * (1 - Math.exp(-6.6 * delta));
      applyScrollChoreography(scrollProgress);
    } else if (scrollProgress !== rawScrollProgress) {
      scrollProgress = rawScrollProgress;
      applyScrollChoreography(scrollProgress);
    }

    // Notify hero video match-frame sync hook smoothly on every frame
    if (typeof window.__fluidicHeroVideoSync === 'function') {
      window.__fluidicHeroVideoSync(scrollProgress, delta);
    }

    // Skip expensive 2048x2048 shadow map & 3D render when:
    //  1) Tab is hidden or scrolled completely below the 3D stage
    //  2) Opaque 4K hero video completely covers the 3D canvas (after 1 warm-up frame compiles shaders!)
    const coveredByHeroVideo = scrollProgress < 0.014 && window.__fluidicHeroVideoActive === true;
    if (document.hidden || isStageOffscreen || (coveredByHeroVideo && hasRenderedWarmupFrame)) {
      return;
    }

    // Advance virtual horological clock smoothly when Time-Warp is active (> 1x)
    if (timeSpeed > 1) {
      virtualClockOffsetMs += delta * 1000 * (timeSpeed - 1);
    } else if (Math.abs(virtualClockOffsetMs) > 10) {
      // Gently reset virtual offset when returning to 1x live time
      virtualClockOffsetMs = 0;
    }

    const now = realNow + virtualClockOffsetMs;

    // 1. Automatic Movement Ticking Mechanics (28,800 vph = 8Hz crisp mechanical beat!)
    if (chronoRunning) {
      chronoElapsedSec += delta * timeSpeed;
    }
    const secondsFraction = (now % 60000) / 1000;
    const chronoSecMod = chronoElapsedSec % 60;
    const quantizedChronoSec = timeSpeed === 1
      ? Math.floor(chronoSecMod * 8) / 8
      : chronoSecMod;
    const quantizedLiveSec = timeSpeed === 1
      ? Math.floor(secondsFraction * 8) / 8
      : secondsFraction;

    const chronoSecondAngle = -(quantizedChronoSec / 60) * Math.PI * 2;
    const secondAngle = -(quantizedLiveSec / 60) * Math.PI * 2;
    // Central red-tipped chronograph needle responds to live Start/Stop/Reset pushers!
    watchInstance.hands.second.rotation.z = chronoSecondAngle;

    const date = new Date(now);
    const minutes = date.getMinutes() + secondsFraction / 60;
    const minuteAngle = -(minutes / 60) * Math.PI * 2;
    if (watchInstance.hands && watchInstance.hands.minute) {
      watchInstance.hands.minute.rotation.z = minuteAngle;
    }

    const hours = (date.getHours() % 12) + minutes / 60;
    const hourAngle = -(hours / 12) * Math.PI * 2;
    if (watchInstance.hands && watchInstance.hands.hour) {
      watchInstance.hands.hour.rotation.z = hourAngle;
    }

    // =========================================================
    // CALM, AUTHENTIC HAUTE-HORLOGERIE GEAR TRAIN SPEEDS (~8x-10x slower & majestic!)
    // Real mechanical gears turn with stately precision, never frantic spinning.
    // =========================================================
    const gearWarpBoost = timeSpeed === 1 ? 1 : (timeSpeed <= 60 ? 3.2 : 7.0);
    const secVelocity = 0.22 * gearWarpBoost;       // Stately real-world mechanical pace
    const minVelocity = secVelocity * 0.28;         // ~0.062 rad/sec
    const hourVelocity = minVelocity * 0.35;        // ~0.022 rad/sec
    const dayNightVelocity = hourVelocity * 0.5;    // ~0.011 rad/sec

    // 1. SECONDS / SHOWCASE GEAR TRAIN (Fastest - Bottom 6 o'clock)
    if (watchInstance.showcaseGears) {
      if (watchInstance.showcaseGears.gear1) {
        watchInstance.showcaseGears.gear1.rotation.z += delta * secVelocity;
      }
      if (watchInstance.showcaseGears.gear2) {
        watchInstance.showcaseGears.gear2.rotation.z -= delta * secVelocity * (20 / 18);
      }
      if (watchInstance.showcaseGears.gear3) {
        watchInstance.showcaseGears.gear3.rotation.z += delta * secVelocity * (20 / 14);
      }
    }

    // 2. MINUTES GEAR TRAIN (Driven by Seconds - Top 12 o'clock)
    if (watchInstance.minuteRubyIndicator) {
      watchInstance.minuteRubyIndicator.rotation.z = minuteAngle;
    }
    if (watchInstance.minuteGears) {
      if (watchInstance.minuteGears.center) {
        watchInstance.minuteGears.center.rotation.z += delta * minVelocity;
      }
      if (watchInstance.minuteGears.left) {
        watchInstance.minuteGears.left.rotation.z -= delta * minVelocity * (22 / 18);
      }
      if (watchInstance.minuteGears.right) {
        watchInstance.minuteGears.right.rotation.z -= delta * minVelocity * (22 / 18);
      }
      if (watchInstance.minuteGears.intermediate) {
        watchInstance.minuteGears.intermediate.rotation.z += delta * minVelocity * (22 / 16);
      }
    }

    // 3. HOURS GEAR TRAIN (Driven by Minutes - Left 9 o'clock)
    if (watchInstance.lapisHourHand) {
      watchInstance.lapisHourHand.rotation.z = hourAngle;
    }
    if (watchInstance.hourGears) {
      if (watchInstance.hourGears.drive) {
        watchInstance.hourGears.drive.rotation.z += delta * hourVelocity;
      }
      if (watchInstance.hourGears.intermediate) {
        watchInstance.hourGears.intermediate.rotation.z -= delta * hourVelocity * (20 / 18);
      }
      if (watchInstance.hourGears.pinion) {
        watchInstance.hourGears.pinion.rotation.z += delta * hourVelocity * (20 / 14);
      }
    }

    // 4. DAY AND NIGHT GEAR TRAIN (Driven by Hours - Right 3 o'clock)
    const daySeconds = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
    const dayAngle = -(daySeconds / 86400) * Math.PI * 2;
    if (watchInstance.sunMoonDisc) {
      watchInstance.sunMoonDisc.rotation.z = dayAngle;
    }
    if (watchInstance.dayNightGears) {
      if (watchInstance.dayNightGears.drive) {
        watchInstance.dayNightGears.drive.rotation.z += delta * dayNightVelocity;
      }
      if (watchInstance.dayNightGears.planetary) {
        watchInstance.dayNightGears.planetary.rotation.z -= delta * dayNightVelocity * (20 / 18);
      }
      if (watchInstance.dayNightGears.pinion) {
        watchInstance.dayNightGears.pinion.rotation.z += delta * dayNightVelocity * (20 / 14);
      }
    }

    // Central movement synchronization hub gear (meshing between minute and hour trains)
    if (watchInstance.centerHubGear) {
      watchInstance.centerHubGear.rotation.z -= delta * minVelocity * 0.75;
    }

    // Connecting Arbors (vertical shafts linking front complication gears to the back gear layer at respective speeds)
    if (watchInstance.connectingArbors) {
      watchInstance.connectingArbors.forEach((arbor, idx) => {
        let speed = minVelocity;
        if (idx <= 3) speed = hourVelocity;           // Hours arbors (0-3)
        else if (idx <= 7) speed = minVelocity;       // Minutes arbors (4-7)
        else if (idx <= 11) speed = dayNightVelocity; // Day/Night arbors (8-11)
        else if (idx <= 14) speed = secVelocity;      // Seconds/Showcase arbors (12-14)
        else speed = minVelocity * 0.6;               // Center hub arbor (15)

        const dir = (idx % 2 === 0) ? 1 : -1;
        arbor.rotation.z += delta * speed * dir;
      });
    }

    // =========================================================
    // DAYTONA COSMOGRAPH SKELETON CHRONOGRAPH KINEMATICS
    // - 6h Red Subdial: Continuous 60s running seconds (28,800 vph)
    // - 3h Blue Subdial: 30-Minute chronograph register
    // - 9h Yellow Subdial: 12-Hour chronograph register
    // - Exposed 12h Mainspring Barrel, Brass/Steel Gear Train & 7:30 Balance Wheel
    // =========================================================
    const daytona = watchInstance.daytona;
    if (daytona) {
      // 30-minute chronograph subdial (3 o'clock Blue) & 12h (9 o'clock Yellow) & continuous 60s (6 o'clock Red)
      const thirtyMinAngle = -(((chronoElapsedSec / 60) % 30) / 30) * Math.PI * 2;
      if (daytona.subdialSecondHand) daytona.subdialSecondHand.rotation.z = secondAngle;
      if (daytona.subdialMinuteHand) daytona.subdialMinuteHand.rotation.z = thirtyMinAngle;
      if (daytona.subdialHourHand)   daytona.subdialHourHand.rotation.z = hourAngle;

      // Physically spring-damped 3D chronograph pusher plunger return animation
      pusherStartDepth *= Math.exp(-14 * delta);
      pusherResetDepth *= Math.exp(-14 * delta);
      if (daytona.pusherStartStop) daytona.pusherStartStop.position.x = -pusherStartDepth;
      if (daytona.pusherReset)     daytona.pusherReset.position.x = -pusherResetDepth;

      // Visible Calibre 4130 skeleton gear train meshing smoothly at stately horological speeds
      if (daytona.barrelWheel)       daytona.barrelWheel.rotation.z       -= delta * hourVelocity * 0.6;
      if (daytona.barrelDrumTeeth)   daytona.barrelDrumTeeth.rotation.z   -= delta * hourVelocity * 0.6;
      if (daytona.redReversingGroup) daytona.redReversingGroup.rotation.z += delta * minVelocity * 0.9;
      if (daytona.gearEastBrass)     daytona.gearEastBrass.rotation.z     += delta * minVelocity * 1.1;
      if (daytona.gearWestBrass)     daytona.gearWestBrass.rotation.z     -= delta * hourVelocity * 1.6;
      if (daytona.gearSouthSteel)    daytona.gearSouthSteel.rotation.z    += delta * secVelocity * 0.55;
      if (daytona.gearCenterBrass)   daytona.gearCenterBrass.rotation.z   -= delta * minVelocity * 1.3;
      if (daytona.gearColumnWheel)   daytona.gearColumnWheel.rotation.z   += delta * hourVelocity * 0.5;
      if (daytona.localEscapeWheel)  daytona.localEscapeWheel.rotation.z  += delta * secVelocity * 1.35;
      if (daytona.palletForkGroup)   daytona.palletForkGroup.rotation.z    = Math.sin(realNow * 0.014) * 0.18;
    }

    // Smooth, hypnotic mechanical balance wheel oscillation & breathing Parachrom hairspring
    const beatPhase = realNow * 0.014 * (timeSpeed > 1 ? 1.45 : 1);
    if (watchInstance.balanceWheel) {
      const balanceBeat = Math.sin(beatPhase) * 0.44;
      watchInstance.balanceWheel.rotation.z = balanceBeat;
    }
    if (watchInstance.hairspring) {
      const pulse = 1.0 + Math.sin(beatPhase) * 0.036;
      watchInstance.hairspring.scale.set(pulse, pulse, 1.0);
    }

    // 5. Back Gear Layer & Motion Works Wheel Synchronization
    if (watchInstance.gears) {
      if (watchInstance.gears.fourthWheel) {
        watchInstance.gears.fourthWheel.rotation.z += delta * secVelocity;
      }
      if (watchInstance.gears.escapeWheel) {
        watchInstance.gears.escapeWheel.rotation.z += delta * secVelocity * 5.0;
      }
      if (watchInstance.gears.palletFork) {
        watchInstance.gears.palletFork.rotation.z = Math.sin(now * 0.025) * 0.35;
      }
      if (watchInstance.gears.thirdWheel) {
        watchInstance.gears.thirdWheel.rotation.z -= delta * secVelocity * 0.70;
      }
      if (watchInstance.gears.minuteWheel) {
        watchInstance.gears.minuteWheel.rotation.z -= delta * minVelocity * (26 / 12);
      }
      if (watchInstance.gears.cannonPinion) {
        watchInstance.gears.cannonPinion.rotation.z += delta * minVelocity;
      }
      if (watchInstance.gears.hourWheel) {
        watchInstance.gears.hourWheel.rotation.z += delta * hourVelocity;
      }
      if (watchInstance.gears.dayNightWheel) {
        watchInstance.gears.dayNightWheel.rotation.z += delta * dayNightVelocity;
      }
      if (watchInstance.gears.grandCenterWheel) {
        watchInstance.gears.grandCenterWheel.rotation.z -= delta * minVelocity * 0.75;
      }
      if (watchInstance.gears.crownGear) {
        watchInstance.gears.crownGear.rotation.z += delta * hourVelocity * 1.5;
      }
      if (watchInstance.gears.transGear) {
        watchInstance.gears.transGear.rotation.z -= delta * hourVelocity * 1.2;
      }
    }

    // 3. Oscillating Rotor (held at clean display orientation — no runaway scroll spinning)
    rotorVelocity *= 0.90;
    rotorAngle += rotorVelocity;
    watchInstance.rotor.rotation.z = rotorAngle;

    // 4. Scroll-Driven 3D Choreography (Synchronized single-pass Exploded -> Heart -> Re-Assembly)
    const isHeartScene = scrollProgress >= 0.492 && scrollProgress < 0.532;
    const isDarkVoid = scrollProgress >= 0.46 && scrollProgress < 0.58;

    // Toggle dark void theme classes on document.body
    document.body.classList.toggle('is--dark-void', isDarkVoid);
    document.body.classList.toggle('is--mechanical-heart', isHeartScene);
    soundEngine.setHeartbeatMode(isHeartScene);

    // Update Arc Angle / Degree ticker (30', 31', 32', 33') during Mechanical Heart scene
    if (isHeartScene) {
      const pHeart = (scrollProgress - 0.492) / 0.04;
      const tickerEl = document.getElementById('heart-ticker-num');
      if (tickerEl) {
        const arcMin = Math.floor(30 + Math.min(Math.max(pHeart, 0), 1) * 3.9);
        tickerEl.textContent = `${arcMin}'`;
      }
    }

    if (!isDragging) {
      const inUserHeroOrbit = isHeroFreeOrbit(scrollProgress) && hasUserRotatedInHero;
      const inUserExplodedOrbit = isExplodedFreeOrbit(scrollProgress) && hasUserRotatedInExploded;
      const inUserStudioOrbit = scrollProgress >= 0.76 && hasUserRotatedInFinale;
      if (!inUserHeroOrbit && !inUserExplodedOrbit && !inUserStudioOrbit) {
        const camPose = sampleCinemaCamera(scrollProgress);
        targetRotX = camPose.rotX;
        targetRotY = camPose.rotY + (scrollProgress >= 0.79 ? Math.sin(realNow * 0.0007) * 0.06 : 0);
        targetRotZ = camPose.rotZ || 0;
        targetZoom = camPose.zoom;
        targetPosX = camPose.posX;
        targetPosY = camPose.posY || 0;
      } else if (inUserHeroOrbit || inUserExplodedOrbit) {
        // Keep watch/exploded calibre framed while preserving the user's custom 360° orbit angle
        const camPose = sampleCinemaCamera(scrollProgress);
        targetRotZ = camPose.rotZ || 0;
        targetZoom = camPose.zoom;
        targetPosX = camPose.posX;
        targetPosY = camPose.posY || 0;
      }

      // Strictly scope manualExplode to Interactive Studio (>= 0.76) so narrative never double-explodes!
      if (scrollProgress >= 0.76) {
        explodedController.targetProgress = manualExplode ? 1 : 0;
      } else {
        if (manualExplode) {
          manualExplode = false;
          explodedController.setExploded(false);
        }
        explodedController.targetProgress = 0;
      }

      // Smooth atmospheric stardust fade during Mechanical Heart chapter
      if (particleMat) {
        let pOp = 0;
        if (scrollProgress >= 0.48 && scrollProgress < 0.51) {
          pOp = ((scrollProgress - 0.48) / 0.03) * 0.85;
        } else if (scrollProgress >= 0.51 && scrollProgress < 0.55) {
          pOp = 0.85 * (1 - (scrollProgress - 0.51) / 0.04);
        }
        particleMat.opacity = pOp;
      }
    }

    // Notify hero video match-frame sync hook smoothly on every frame
    if (typeof window.__fluidicHeroVideoSync === 'function') {
      window.__fluidicHeroVideoSync(scrollProgress, delta);
    }

    // Animate Celestial Stardust Particles
    if (stardustParticles) {
      stardustParticles.rotation.z += delta * 0.18;
      stardustParticles.rotation.y += delta * 0.08;
    }

    // Toggle Launch Scroll Cue visibility based on scroll
    const launchCue = document.getElementById('launch-scroll-cue');
    if (launchCue) {
      if (scrollProgress > 0.04) {
        launchCue.classList.add('is--hidden');
      } else {
        launchCue.classList.remove('is--hidden');
      }
    }

    // Update Exploded Layers with scrollProgress choreography
    explodedController.update(delta, scrollProgress);

    // =========================================================================
    // TRUE SECOND-ORDER RIGID-BODY SPRING-DAMPER & ANGULAR MOMENTUM PHYSICS
    // Gives the 146g metallic timepiece realistic weight, coasting inertia & micro-gravity suspension!
    // =========================================================================
    if (!isDragging && (Math.abs(coastVelX) > 0.001 || Math.abs(coastVelY) > 0.001)) {
      targetRotY += coastVelY * delta;
      targetRotX = Math.max(-1.4, Math.min(1.4, targetRotX + coastVelX * delta));
      const coastDecay = Math.exp(-3.4 * delta);
      coastVelY *= coastDecay;
      coastVelX *= coastDecay;
    }

    // Responsive 3D tilt parallax (damped down while still locked onto wrist at p < 0.05 so match-cut aligns pixel-perfect!)
    const freeHoverFactor = Math.min(Math.max((scrollProgress - 0.032) / 0.035, 0), 1);
    const hoverTiltX = isDragging ? 0 : -pointerNormY * 0.13 * freeHoverFactor;
    const hoverTiltY = isDragging ? 0 : pointerNormX * 0.18 * freeHoverFactor;
    const floatBreathY = Math.sin(realNow * 0.0014) * 0.045 * freeHoverFactor; // Subtle weightless micro-suspension once off wrist

    const stiffness = isDragging ? 140.0 : 28.0;
    const damping   = isDragging ? 19.5  : 9.2;

    const accRotX = stiffness * ((targetRotX + hoverTiltX) - rotX) - damping * velRotX;
    const accRotY = stiffness * ((targetRotY + hoverTiltY) - rotY) - damping * velRotY;
    const accRotZ = 28.0 * (targetRotZ - rotZ) - 9.4 * velRotZ;
    const accPosX = 26.0 * (targetPosX - posX) - 9.0 * velPosX;
    const accPosY = 26.0 * (targetPosY - posY) - 9.0 * velPosY;
    const accZoom = 28.0 * (targetZoom - currentZoom) - 9.4 * velZoom;

    velRotX += accRotX * delta;
    velRotY += accRotY * delta;
    velRotZ += accRotZ * delta;
    velPosX += accPosX * delta;
    velPosY += accPosY * delta;
    velZoom += accZoom * delta;

    rotX += velRotX * delta;
    rotY += velRotY * delta;
    rotZ += velRotZ * delta;
    posX += velPosX * delta;
    posY += velPosY * delta;
    currentZoom += velZoom * delta;

    watchAnchor.rotation.x = rotX;
    watchAnchor.rotation.y = rotY;
    watchAnchor.rotation.z = rotZ;
    watchAnchor.position.x = posX;
    watchAnchor.position.y = posY + floatBreathY;
    camera.position.z = currentZoom;

    // Raking light responds gently to pointer so diagonal 3D dial shadows & blue carved bezel facets shift dynamically!
    keyLight.position.x = 7.6 + pointerNormX * 2.6;
    keyLight.position.y = 7.2 - pointerNormY * 2.0;

    // Calibrated Raking Studio Shadow Rig vs Midnight Super-LumiNova® Observatory Rig
    const targetAmbient  = isNightMode ? 0.04 : 0.20;
    const targetKey      = isNightMode ? 0.25 : 2.85;
    const targetDialFace = isNightMode ? 0.05 : 0.18;
    const targetFill     = isNightMode ? 0.18 : 0.55;
    const targetRim      = isNightMode ? 2.60 : 3.30;
    const targetExposure = isNightMode ? 1.06 : 1.14;

    ambientLight.intensity += (targetAmbient - ambientLight.intensity) * 0.08;
    keyLight.intensity += (targetKey - keyLight.intensity) * 0.08;
    dialFaceLight.intensity += (targetDialFace - dialFaceLight.intensity) * 0.08;
    fillLight.intensity += (targetFill - fillLight.intensity) * 0.08;
    rimLight.intensity += (targetRim - rimLight.intensity) * 0.08;
    renderer.toneMappingExposure += (targetExposure - renderer.toneMappingExposure) * 0.08;

    // Update 3D interactive hotspots & real-time exploded part labels
    hotspotsManager.update(camera, watchAnchor);

    renderer.render(scene, camera);
    syncExplodedPartLabels();
    hasRenderedWarmupFrame = true;
  }

  animate();

  // Helper for Chapter Timeline Indicator & Top Nav Sync (10 synchronized stages)
  function updateScrollTimeline(progress) {
    const chapters = document.querySelectorAll('.vertical-timeline-tracker .timeline-step');
    let activeIdx = 0;
    if (progress < 0.195) activeIdx = 0;
    else if (progress < 0.272) activeIdx = 1;
    else if (progress < 0.342) activeIdx = 2;
    else if (progress < 0.410) activeIdx = 3;
    else if (progress < 0.474) activeIdx = 4;
    else if (progress < 0.538) activeIdx = 5;
    else if (progress < 0.610) activeIdx = 6;
    else if (progress < 0.680) activeIdx = 7;
    else if (progress < 0.760) activeIdx = 8;
    else activeIdx = 9;

    chapters.forEach((ch, idx) => {
      ch.classList.toggle('is--active', idx === activeIdx);
    });

    const activeHref = NAV_STEP_MAP[activeIdx];
    document.querySelectorAll('.watch-nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href === '#specs-dossier') {
        link.classList.toggle('is--active', document.body.classList.contains('dossier-revealed'));
      } else {
        link.classList.toggle('is--active', !document.body.classList.contains('dossier-revealed') && href === activeHref);
      }
    });

    const progressBar = document.getElementById('scroll-progress-bar');
    if (progressBar) {
      progressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    }
  }

  // Public API methods for UI binds
  return {
    toggleExploded() {
      manualExplode = !manualExplode;
      explodedController.setExploded(manualExplode);
      if (manualExplode) {
        targetZoom = 13.0;
        targetRotX = 0.32;
        targetRotY = getShortestAngle(rotY, -0.55);
      } else {
        targetZoom = 8.8;
        targetRotX = 0.18;
        targetRotY = getShortestAngle(rotY, -0.25);
      }
      return manualExplode;
    },
    isExploded() {
      return manualExplode || explodedController.progress > 0.5;
    },
    setEdition(editionId) {
      const found = WATCH_EDITIONS.find(e => e.id === editionId);
      if (found) {
        currentEdition = found;
        watchInstance.updateEdition(found);
      }
      return found;
    },
    // Hover material preview (temporary swap on mouseenter)
    previewEdition(editionId) {
      const found = WATCH_EDITIONS.find(e => e.id === editionId);
      if (found) {
        previewActive = true;
        watchInstance.updateEdition(found);
      }
    },
    restoreEdition() {
      if (previewActive) {
        previewActive = false;
        watchInstance.updateEdition(currentEdition);
      }
    },
    toggleNightLume() {
      isNightMode = !isNightMode;
      watchInstance.setNightLume(isNightMode);
      scene.environment = isNightMode ? studioEnvNight : studioEnvDay;
      return isNightMode;
    },
    isNightMode() {
      return isNightMode;
    },
    setStrapType(type) {
      return watchInstance.setStrapType(type);
    },
    getStrapType() {
      return watchInstance.getStrapType();
    },
    setCustomEngraving(text) {
      watchInstance.setCustomEngraving(text);
    },
    setTimeSpeed(mult) {
      timeSpeed = mult;
      soundEngine.setTimeSpeed(mult);
      return timeSpeed;
    },
    getTimeSpeed() {
      return timeSpeed;
    },
    toggleChronograph() {
      chronoRunning = !chronoRunning;
      pusherStartDepth = 0.095; // Physically depresses 2 o'clock pusher!
      soundEngine.playRatchet();
      return chronoRunning;
    },
    resetChronograph() {
      chronoElapsedSec = 0;
      pusherResetDepth = 0.095; // Physically depresses 4 o'clock pusher!
      soundEngine.playRatchet();
      return true;
    },
    scrollToProgress(fraction) {
      const narrativeOffsetTop = narrativeContainer ? narrativeContainer.offsetTop : 0;
      const containerHeight = narrativeContainer ? narrativeContainer.offsetHeight : document.documentElement.scrollHeight;
      const maxScroll = Math.max(containerHeight - window.innerHeight, 1);
      window.scrollTo({ top: Math.round(narrativeOffsetTop + maxScroll * fraction), behavior: 'smooth' });
    },
    getTelemetry() {
      return {
        edition: currentEdition,
        strapType: watchInstance.getStrapType(),
        timeSpeed,
        isNightMode,
        isExploded: manualExplode || explodedController.progress > 0.5,
        scrollProgress
      };
    },
    setPresetView(preset) {
      hasUserRotatedInFinale = true;
      activeCameraPreset = preset;
      targetPosX = 0;
      if (preset === 'front') {
        targetRotX = 0;
        targetRotY = getShortestAngle(rotY, 0);
        targetZoom = 9.2;
      } else if (preset === 'side') {
        targetRotX = 0;
        targetRotY = getShortestAngle(rotY, -Math.PI / 2);
        targetZoom = 8.5;
      } else if (preset === 'back') {
        targetRotX = 0;
        targetRotY = getShortestAngle(rotY, Math.PI);
        targetZoom = 7.8;
      } else if (preset === 'angle') {
        targetRotX = 0.22;
        targetRotY = getShortestAngle(rotY, -0.38);
        targetZoom = 8.8;
      }
    },
    focusOn(targetX, targetY, zoom) {
      hasUserRotatedInFinale = true;
      targetRotX = targetX;
      targetRotY = getShortestAngle(rotY, targetY);
      targetZoom = zoom;
    },
    focusComplication(complicationId) {
      hasUserRotatedInFinale = true;
      activeCameraPreset = null;
      if (complicationId === 'hours') {
        targetRotX = 0.05;
        targetRotY = getShortestAngle(rotY, 0.32);
        targetZoom = 5.4;
        targetPosX = 0.85;
      } else if (complicationId === 'minutes') {
        targetRotX = -0.32;
        targetRotY = getShortestAngle(rotY, 0.0);
        targetZoom = 5.2;
        targetPosX = 0.0;
      } else if (complicationId === 'daynight') {
        targetRotX = 0.05;
        targetRotY = getShortestAngle(rotY, -0.32);
        targetZoom = 5.4;
        targetPosX = -0.85;
      } else if (complicationId === 'tourbillon') {
        targetRotX = 0.32;
        targetRotY = getShortestAngle(rotY, 0.0);
        targetZoom = 5.2;
        targetPosX = 0.0;
      } else {
        // 'reset'
        targetRotX = 0.15;
        targetRotY = getShortestAngle(rotY, -0.25);
        targetZoom = 9.2;
        targetPosX = 0.0;
      }
    },
    focusExplodedLayer(layerId) {
      hasUserRotatedInFinale = true;
      activeCameraPreset = null;
      if (!explodedController.isExploded) {
        explodedController.setExploded(true);
        manualExplode = true;
      }
      targetRotX = 0.18;
      targetRotY = getShortestAngle(rotY, 0.82);
      targetZoom = 12.0;
      targetPosX = 0.5;

      const group = watchInstance.layers[layerId];
      if (group) {
        const origScale = group.scale.clone();
        group.scale.multiplyScalar(1.08);
        setTimeout(() => {
          group.scale.copy(origScale);
        }, 350);
      }
    },
    focusComponent(componentId) {
      hasUserRotatedInFinale = true;
      activeCameraPreset = null;
      if (componentId === 'dial') {
        targetRotX = 0; targetRotY = getShortestAngle(rotY, 0); targetZoom = 6.2; targetPosX = 0;
      } else if (componentId === 'hands') {
        targetRotX = 0.12; targetRotY = getShortestAngle(rotY, 0.15); targetZoom = 5.2; targetPosX = 0;
      } else if (componentId === 'crystal') {
        targetRotX = 0.35; targetRotY = getShortestAngle(rotY, -0.4); targetZoom = 7.5; targetPosX = 0;
      } else if (componentId === 'bezel') {
        targetRotX = 0.28; targetRotY = getShortestAngle(rotY, 0.3); targetZoom = 6.8; targetPosX = 0;
      } else if (componentId === 'case') {
        targetRotX = 0.05; targetRotY = getShortestAngle(rotY, -Math.PI / 2.2); targetZoom = 7.8; targetPosX = 0;
      } else if (componentId === 'movement') {
        targetRotX = 0.22; targetRotY = getShortestAngle(rotY, 0.35); targetZoom = 6.4; targetPosX = 0;
      } else if (componentId === 'strap') {
        targetRotX = 0.35; targetRotY = getShortestAngle(rotY, 0); targetZoom = 8.5; targetPosX = 0;
      } else if (componentId === 'clasp') {
        targetRotX = 0; targetRotY = getShortestAngle(rotY, Math.PI); targetZoom = 7.2; targetPosX = 0;
      } else if (componentId === 'crown') {
        targetRotX = 0.1; targetRotY = getShortestAngle(rotY, -Math.PI / 2.3); targetZoom = 6.0; targetPosX = -0.8;
      } else {
        targetRotX = 0.15; targetRotY = getShortestAngle(rotY, -0.25); targetZoom = 9.2; targetPosX = 0;
      }
    },
    destroy() {
      running = false;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', sampleRawScroll);
      studioEnvDay.dispose();
      studioEnvNight.dispose();
      renderer.dispose();
      container.innerHTML = '';
    }
  };
}
