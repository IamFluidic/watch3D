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

  // Soft Ground Shadow
  const shadowPlaneGeom = new THREE.PlaneGeometry(16, 16);
  const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.18 });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeom, shadowPlaneMat);
  shadowPlane.position.z = -2.2;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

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
    if (scrollProgress >= 0.74) {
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
  let currentZoom = 9.8;
  let targetZoom = 8.4;
  let rotX = 0.24;
  let rotY = -0.34;
  let targetRotX = 0.24;
  let targetRotY = -0.34;
  let posX = 0;
  let targetPosX = 0;

  // Second-order physical velocities (gives the 146g watch authentic weight, momentum & spring inertia!)
  let velRotX = 0;
  let velRotY = 0;
  let velPosX = 0;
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
  let hasUserRotatedInFinale = false;
  let activeCameraPreset = null;
  let activeWatermarkChapter = null;

  // Live Horological Time-Warp & Subtle Mouse Specular Parallax
  let timeSpeed = 1; // 1 = Live Real Time, 60 = 60x Mechanical Demo, 3600 = Astronomical Cycle
  let virtualClockOffsetMs = 0;
  let pointerNormX = 0;
  let pointerNormY = 0;

  container.style.cursor = 'grab';

  // Double-click in free-orbit studio smoothly resets camera framing
  container.addEventListener('dblclick', () => {
    if (scrollProgress >= 0.74) {
      hasUserRotatedInFinale = true;
      activeCameraPreset = 'angle';
      targetRotX = 0.20;
      targetRotY = getShortestAngle(rotY, -0.35);
      targetZoom = 8.8;
      targetPosX = 0;
      soundEngine.playClick(680, 0.03);
    }
  });

  container.addEventListener('mousedown', (e) => {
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
    container.style.cursor = 'grab';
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

      if (scrollProgress >= 0.74) {
        hasUserRotatedInFinale = true;
        activeCameraPreset = null;
        window.dispatchEvent(new CustomEvent('watchUserRotated'));
      }

      rotorVelocity += (Math.abs(dx) + Math.abs(dy)) * 0.045;

      prevX = e.clientX;
      prevY = e.clientY;
    }
  });

  // Wheel zoom in completed studio
  container.addEventListener('wheel', (e) => {
    if (scrollProgress >= 0.74) {
      hasUserRotatedInFinale = true;
      targetZoom = Math.min(Math.max(targetZoom + e.deltaY * 0.004, 5.0), 15);
    }
  }, { passive: true });

  // Touch Support
  container.addEventListener('touchstart', (e) => {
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
      targetRotX += dy * 0.008;

      if (scrollProgress >= 0.74) {
        hasUserRotatedInFinale = true;
        activeCameraPreset = null;
        window.dispatchEvent(new CustomEvent('watchUserRotated'));
      }

      rotorVelocity += (Math.abs(dx) + Math.abs(dy)) * 0.04;

      prevX = e.touches[0].clientX;
      prevY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Global Scroll Listener for Choreography
  // NOTE: HTML id is 'scrolly-narrative' (not 'scrolly-narrative-container')
  const narrativeContainer = document.getElementById('scrolly-narrative');
  function onScroll() {
    const containerHeight = narrativeContainer ? narrativeContainer.offsetHeight : document.documentElement.scrollHeight;
    const maxScroll = Math.max(containerHeight - window.innerHeight, 1);
    scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

    // Active narrative steps for 60fps luxury narrative with dedicated title showcase space
    const isLaunch = scrollProgress < 0.04;
    const isTitlePhase = scrollProgress >= 0.04 && scrollProgress < 0.12;
    const isIdentity = scrollProgress >= 0.12 && scrollProgress < 0.24;
    const isDial = scrollProgress >= 0.24 && scrollProgress < 0.36;
    const isMovement = scrollProgress >= 0.36 && scrollProgress < 0.48;
    const isExploded = scrollProgress >= 0.32 && scrollProgress < 0.44;
    const isEngine = scrollProgress >= 0.44 && scrollProgress < 0.58;
    const isBracelet = scrollProgress >= 0.58 && scrollProgress < 0.74;
    const isCompleted = scrollProgress >= 0.74;

    document.getElementById('story-launch')?.classList.toggle('is--active', isLaunch);
    document.getElementById('story-title')?.classList.toggle('is--active', isTitlePhase);
    document.getElementById('story-identity')?.classList.toggle('is--active', isIdentity);
    document.getElementById('story-dial')?.classList.toggle('is--active', isDial);
    document.getElementById('story-movement')?.classList.toggle('is--active', isMovement);
    document.getElementById('story-exploded')?.classList.toggle('is--active', isExploded);
    document.getElementById('story-engine')?.classList.toggle('is--active', isEngine);
    document.getElementById('story-rotor')?.classList.toggle('is--active', isBracelet);
    document.getElementById('story-studio')?.classList.toggle('is--active', isCompleted);

    document.body.classList.toggle('is--hero-obsidian', scrollProgress < 0.075);
    document.body.classList.toggle('is--studio-obsidian', isCompleted && !document.body.classList.contains('dossier-revealed'));

    document.body.classList.toggle('step-identity-active', isIdentity);
    document.body.classList.toggle('step-dial-active', isDial);
    document.body.classList.toggle('step-movement-active', isMovement);
    document.body.classList.toggle('step-exploded-active', isExploded);
    document.body.classList.toggle('step-engine-active', isEngine);
    document.body.classList.toggle('step-bracelet-active', isBracelet);
    document.body.classList.toggle('story-completed', isCompleted);

    if (scrollProgress < 0.70) {
      hasUserRotatedInFinale = false;
      activeCameraPreset = null;
    }

    // Background ghost text opacity (FLUIDIC / A3016 editorial outline text)
    // Fades from solid → subtle as user begins scrolling, then dims further
    let bgNameOpacity = 0.90;

    if (scrollProgress < 0.02) {
      bgNameOpacity = 0.90;
    } else if (scrollProgress >= 0.02 && scrollProgress < 0.05) {
      const p = (scrollProgress - 0.02) / 0.03;
      bgNameOpacity = 0.90 * (1 - p) + 0.10 * p;
    } else if (scrollProgress >= 0.05 && scrollProgress < 0.16) {
      bgNameOpacity = 0.10; // dim while curtain is covering the screen
    } else {
      bgNameOpacity = 0.08;
    }

    document.documentElement.style.setProperty('--bg-name-opacity', `${bgNameOpacity.toFixed(3)}`);

    // ─── CINEMATIC CURTAIN ─────────────────────────────────────────────────
    // Phase A  0.04 → 0.07 : black panel sweeps IN from right (100% → 0%)
    // Phase B  0.07 → 0.13 : curtain holds at 0% — title is white on black
    // Phase C  0.13 → 0.16 : curtain sweeps OUT to left  (0% → -100%)
    // Outside these ranges : curtain is fully off screen
    let curtainX = 100; // default: off to the right
    let isCurtainActive = false;

    if (scrollProgress < 0.04) {
      curtainX = 100;
    } else if (scrollProgress >= 0.04 && scrollProgress < 0.07) {
      const p = (scrollProgress - 0.04) / 0.03;
      const ease = 1 - Math.pow(1 - p, 3); // ease-out cubic: fast then slows to a stop
      curtainX = (1 - ease) * 100;
      isCurtainActive = ease > 0.1;
    } else if (scrollProgress >= 0.07 && scrollProgress < 0.13) {
      curtainX = 0; // fully covering
      isCurtainActive = true;
    } else if (scrollProgress >= 0.13 && scrollProgress < 0.16) {
      const p = (scrollProgress - 0.13) / 0.03;
      const ease = Math.pow(p, 2.2); // ease-in quad: starts slow then accelerates away
      curtainX = -ease * 100;
      isCurtainActive = p < 0.9;
    } else {
      curtainX = -100; // off to the left, completely gone
    }

    document.documentElement.style.setProperty('--curtain-x', `${curtainX.toFixed(2)}%`);
    document.body.classList.toggle('curtain--active', isCurtainActive);
    // ──────────────────────────────────────────────────────────────────────

    // Calculate scroll-driven vertical motion for each feature:
    // Slowly comes from bottom (+28vh -> 0vh), rests comfortably at center (0vh), then slowly moves to top (0vh -> -28vh)
    function calcFeatureMotion(progress, enterStart, enterEnd, exitStart, exitEnd) {
      if (progress < enterStart) {
        return { y: 28, opacity: 0 };
      } else if (progress >= enterStart && progress < enterEnd) {
        const p = (progress - enterStart) / (enterEnd - enterStart);
        const ease = Math.sin(p * Math.PI * 0.5); // Smooth sine ease-in: slow and gentle entrance
        return {
          y: (1 - ease) * 28,
          opacity: ease
        };
      } else if (progress >= enterEnd && progress < exitStart) {
        return { y: 0, opacity: 1 };
      } else if (progress >= exitStart && progress < exitEnd) {
        const p = (progress - exitStart) / (exitEnd - exitStart);
        const ease = Math.sin(p * Math.PI * 0.5); // Smooth sine ease-out: slow and gentle exit
        return {
          y: -ease * 28,
          opacity: Math.max(1 - ease, 0)
        };
      } else {
        return { y: -28, opacity: 0 };
      }
    }

    const feat1 = calcFeatureMotion(scrollProgress, 0.08, 0.10, 0.14, 0.16);
    const feat2 = calcFeatureMotion(scrollProgress, 0.16, 0.18, 0.22, 0.24);
    const feat3 = calcFeatureMotion(scrollProgress, 0.24, 0.26, 0.30, 0.32);
    const feat4 = calcFeatureMotion(scrollProgress, 0.36, 0.375, 0.40, 0.42);
    const featHeart = calcFeatureMotion(scrollProgress, 0.42, 0.44, 0.48, 0.50);
    const featKinetic = calcFeatureMotion(scrollProgress, 0.50, 0.52, 0.56, 0.58);
    const featContours = calcFeatureMotion(scrollProgress, 0.58, 0.60, 0.64, 0.66);
    const featSlim = calcFeatureMotion(scrollProgress, 0.66, 0.68, 0.72, 0.74);

    const s = document.documentElement.style;
    s.setProperty('--feat1-y', `${feat1.y.toFixed(2)}vh`);
    s.setProperty('--feat1-opacity', `${feat1.opacity.toFixed(3)}`);

    s.setProperty('--feat2-y', `${feat2.y.toFixed(2)}vh`);
    s.setProperty('--feat2-opacity', `${feat2.opacity.toFixed(3)}`);

    s.setProperty('--feat3-y', `${feat3.y.toFixed(2)}vh`);
    s.setProperty('--feat3-opacity', `${feat3.opacity.toFixed(3)}`);

    s.setProperty('--feat4-y', `${feat4.y.toFixed(2)}vh`);
    s.setProperty('--feat4-opacity', `${feat4.opacity.toFixed(3)}`);

    s.setProperty('--feat-heart-y', `${featHeart.y.toFixed(2)}vh`);
    s.setProperty('--feat-heart-opacity', `${featHeart.opacity.toFixed(3)}`);

    s.setProperty('--feat-kinetic-y', `${featKinetic.y.toFixed(2)}vh`);
    s.setProperty('--feat-kinetic-opacity', `${featKinetic.opacity.toFixed(3)}`);

    s.setProperty('--feat-contours-y', `${featContours.y.toFixed(2)}vh`);
    s.setProperty('--feat-contours-opacity', `${featContours.opacity.toFixed(3)}`);

    s.setProperty('--feat-slim-y', `${featSlim.y.toFixed(2)}vh`);
    s.setProperty('--feat-slim-opacity', `${featSlim.opacity.toFixed(3)}`);

    // Dynamic Chapter Watermark Motion (Glides vertically past up like 60fps)
    let currentChapter = null;
    let chapterP = 0;

    if (scrollProgress >= 0.12 && scrollProgress < 0.24) {
      currentChapter = 'story-identity';
      chapterP = (scrollProgress - 0.12) / 0.12;
    } else if (scrollProgress >= 0.24 && scrollProgress < 0.36) {
      currentChapter = 'story-dial';
      chapterP = (scrollProgress - 0.24) / 0.12;
    } else if (scrollProgress >= 0.36 && scrollProgress < 0.48) {
      currentChapter = 'story-movement';
      chapterP = (scrollProgress - 0.36) / 0.12;
    } else if (scrollProgress >= 0.48 && scrollProgress < 0.60) {
      currentChapter = 'story-exploded';
      chapterP = (scrollProgress - 0.48) / 0.12;
    } else if (scrollProgress >= 0.60 && scrollProgress < 0.74) {
      currentChapter = 'story-engine';
      chapterP = (scrollProgress - 0.60) / 0.14;
    }

    let watermarkX = 0;
    let watermarkY = 0;
    let watermarkOpacity = 0;

    if (currentChapter) {
      // Option 1: Dedicated Right Horizon
      // Anchored permanently on the right flank (watermarkX = 0, no movement toward center).
      // Glides gently vertically (+4vh -> 0vh -> -4vh) on the right side as user scrolls.
      watermarkX = 0;
      watermarkY = (0.5 - chapterP) * 8.0;

      // Slow, luxurious fade in, wide plateau hold, slow fade out
      if (chapterP < 0.20) {
        // Smooth sine ease-in over first 20%
        watermarkOpacity = Math.sin((chapterP / 0.20) * Math.PI * 0.5) * 0.95;
      } else if (chapterP <= 0.75) {
        // Generous plateau: stationary high visibility on right flank
        watermarkOpacity = 0.95;
      } else {
        // Slow fade out over final 25% of chapter scroll
        const fadeP = (chapterP - 0.75) / 0.25;
        watermarkOpacity = 0.95 * Math.cos(fadeP * Math.PI * 0.5);
      }

      if (activeWatermarkChapter !== currentChapter) {
        activeWatermarkChapter = currentChapter;
        const meta = WATERMARK_CHAPTERS[currentChapter];
        if (meta) {
          const numEl = document.getElementById('kcb-ch-num');
          const pillEl = document.getElementById('kcb-vert-pill');
          const eyeEl = document.getElementById('kcb-eyebrow');
          const titleEl = document.getElementById('kcb-title');
          const subEl = document.getElementById('kcb-subtitle');
          const coordEl = document.getElementById('kcb-vert-coord');
          const telemEl = document.getElementById('kcb-telemetry');

          if (numEl) numEl.textContent = meta.num;
          if (pillEl) pillEl.textContent = `CH. ${meta.num}`;
          if (eyeEl) eyeEl.textContent = meta.eyebrow;
          if (titleEl) titleEl.textContent = meta.title;
          if (subEl) subEl.textContent = meta.subtitle;
          if (coordEl) coordEl.textContent = meta.telemetry.split(' • ')[0];
          if (telemEl) {
            telemEl.innerHTML = meta.telemetry.split(' • ').map(t => `<span class="kcb-coord">${t}</span>`).join('<span class="kcb-sep">•</span>');
          }
        }
      }
    }

    document.documentElement.style.setProperty('--watermark-x', `${watermarkX.toFixed(2)}vw`);
    document.documentElement.style.setProperty('--watermark-y', `${watermarkY.toFixed(2)}vh`);
    document.documentElement.style.setProperty('--watermark-opacity', `${watermarkOpacity.toFixed(3)}`);

    // Note: Do NOT override user's manual Super-LumiNova Night Mode during scroll!
    // Dark void narrative stages use body.is--dark-void independently.

    // Show hotspot pins ONLY in the free-rotate finale zone (>= 74% scroll)
    // Hidden during the entire scrollytelling narrative
    hotspotsManager.setVisible(isCompleted);
    document.body.classList.toggle('is--free-rotate', isCompleted);

    // Reveal the Metallurgy / specs dossier ONLY when the user has physically
    // scrolled past the narrative container — not while Features 4/5 or Free
    // Orbit Studio are still on screen.
    const narrativeOffsetTop = narrativeContainer ? narrativeContainer.offsetTop : 0;
    const narrativeBottom = narrativeOffsetTop + (narrativeContainer ? narrativeContainer.offsetHeight : 0);
    const isDossierInView = window.scrollY + window.innerHeight >= narrativeBottom - 40;
    document.body.classList.toggle('dossier-revealed', isDossierInView);
    document.body.classList.toggle('is--studio-obsidian', isCompleted && !isDossierInView);

    // Update vertical timeline indicator in DOM
    updateScrollTimeline(scrollProgress);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Apply initial pristine launch state on load

  // Resize handler
  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // Animation Loop
  let clock = new THREE.Clock();
  let running = true;

  function animate() {
    if (!running) return;
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const realNow = Date.now();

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

    // 3. Dynamic Oscillating Rotor inertia
    rotorVelocity *= 0.94;
    rotorAngle += rotorVelocity;
    watchInstance.rotor.rotation.z = rotorAngle;

    // 4. Scroll-Driven 3D Choreography (Full 12-stage post-exploded progression)
    const isHeartScene = scrollProgress >= 0.42 && scrollProgress < 0.48;
    const isDarkVoid = scrollProgress >= 0.40 && scrollProgress < 0.58;

    // Toggle dark void theme classes on document.body
    document.body.classList.toggle('is--dark-void', isDarkVoid);
    document.body.classList.toggle('is--mechanical-heart', isHeartScene);
    soundEngine.setHeartbeatMode(isHeartScene);

    // Update Arc Angle / Degree ticker (30', 31', 32', 33') during Mechanical Heart scene
    if (isHeartScene) {
      const pHeart = (scrollProgress - 0.42) / 0.06;
      const tickerEl = document.getElementById('heart-ticker-num');
      if (tickerEl) {
        const arcMin = Math.floor(30 + Math.min(Math.max(pHeart, 0), 1) * 3.9);
        tickerEl.textContent = `${arcMin}'`;
      }
    }

    if (!isDragging) {
      if (scrollProgress < 0.08) {
        // Step 0 & 0B: Sculptural 3/4 Macro Launch Angle (dramatic 3D case, bezel slope, rehaut depth & pushers!)
        targetRotX = 0.24;
        targetRotY = -0.34;
        targetZoom = 8.4;
        targetPosX = 0;
        if (!manualExplode) explodedController.setExploded(false);
      } else if (scrollProgress >= 0.08 && scrollProgress < 0.16) {
        // Step 1: Sculpted Oyster Case, Lugs & Twin Screw-Down Pushers
        const p = (scrollProgress - 0.08) / 0.08;
        targetRotX = 0.24 * (1 - p) + 0.20 * p;
        targetRotY = -0.34 * (1 - p) + (-0.72) * p;
        targetZoom = 8.4 * (1 - p) + 9.2 * p;
        targetPosX = window.innerWidth > 900 ? 1.3 : 0;
        if (!manualExplode) explodedController.setExploded(false);
      } else if (scrollProgress >= 0.16 && scrollProgress < 0.24) {
        // Step 2: Refined Dial & Complications
        const p = (scrollProgress - 0.16) / 0.08;
        targetRotX = 0.18 * (1 - p) + 0.01 * p;
        targetRotY = -0.65 * (1 - p) + 0.04 * p;
        targetZoom = 10.0 * (1 - p) + 6.6 * p;
        targetPosX = window.innerWidth > 900 ? 1.3 : 0;
        if (!manualExplode) explodedController.setExploded(false);
      } else if (scrollProgress >= 0.24 && scrollProgress < 0.32) {
        // Step 3: Flat Plane Steel Caseback
        const p = (scrollProgress - 0.24) / 0.08;
        targetRotX = 0.01 * (1 - p) + 0.02 * p;
        targetRotY = 0.04 * (1 - p) + Math.PI * p; // Full 180° rotation
        targetZoom = 6.6 * (1 - p) + 7.6 * p;
        targetPosX = window.innerWidth > 900 ? 1.3 : 0;
        rotorVelocity += 0.02;
        if (!manualExplode) explodedController.setExploded(false);
      } else if (scrollProgress >= 0.32 && scrollProgress < 0.40) {
        // Step 4: Deconstructed Calibre Layers (Horizontal Exploded View)
        const p = (scrollProgress - 0.32) / 0.08;
        targetRotX = 0.02 * (1 - p) + 0.28 * p;
        targetRotY = Math.PI * (1 - p) + (Math.PI * 2 - 0.55) * p;
        targetZoom = 7.6 * (1 - p) + 13.8 * p;
        targetPosX = 0; // Centered to fit horizontal expansion
        explodedController.targetProgress = Math.max(p, manualExplode ? 1 : 0);
      } else if (scrollProgress >= 0.40 && scrollProgress < 0.48) {
        // Step 5: Mechanical Heart (Calibre Isolation & Cosmic Particle Vortex)
        const p = (scrollProgress - 0.40) / 0.08;
        targetRotX = 0.28 * (1 - p) + 0.20 * p;
        targetRotY = (Math.PI * 2 - 0.55) * (1 - p) + (Math.PI * 2 + 0.35 + p * 0.4) * p;
        targetZoom = 13.8 * (1 - p) + 6.8 * p;
        targetPosX = (window.innerWidth > 900 ? 0.35 : 0) * p;
        explodedController.targetProgress = 0;
        if (particleMat) particleMat.opacity = 0.85 * p;
      } else if (scrollProgress >= 0.48 && scrollProgress < 0.58) {
        // Step 6: The Highly Precise Automatic Movement & Staggered Sequential Assembly
        const p = (scrollProgress - 0.48) / 0.10;
        targetRotX = 0.20 * (1 - p) + 0.08 * p;
        targetRotY = (Math.PI * 2 + 0.75) * (1 - p) + (Math.PI * 2) * p;
        targetZoom = 6.8 * (1 - p) + 8.8 * p;
        targetPosX = (window.innerWidth > 900 ? 0.35 : 0) * (1 - p); // smoothly returns to center stage
        explodedController.targetProgress = 0;
        if (particleMat) particleMat.opacity = 0.85 * (1 - p) + 0.40 * p;
      } else if (scrollProgress >= 0.58 && scrollProgress < 0.66) {
        // Step 7: Elegant Contours (Macro Dial & Bevels — continuous unwrapped angle, zero 360° snap!)
        const p = (scrollProgress - 0.58) / 0.08;
        targetRotX = 0.08 * (1 - p) + 0.14 * p;
        targetRotY = Math.PI * 2 + 0.22 * p;
        targetZoom = 8.8 * (1 - p) + 7.2 * p;
        targetPosX = window.innerWidth > 900 ? 1.6 : 0; // watch pushed right to leave left flank completely open
        explodedController.targetProgress = 0;
        if (particleMat) particleMat.opacity = 0.25;
      } else if (scrollProgress >= 0.66 && scrollProgress < 0.74) {
        // Step 8: Slim Profile (Horizontal 90° Side Silhouette — continuous from 2π + 0.22)
        const p = (scrollProgress - 0.66) / 0.08;
        targetRotX = 0.14 * (1 - p) + 0.0 * p;
        targetRotY = (Math.PI * 2 + 0.22) * (1 - p) + (Math.PI * 2 - Math.PI / 2) * p; // Exactly 90° profile
        targetZoom = 7.2 * (1 - p) + 7.8 * p;
        targetPosX = window.innerWidth > 900 ? 1.4 : 0; // watch pushed right so left flank is 100% open for SLIM PROFILE text
        explodedController.targetProgress = 0;
      } else {
        // Step 9: Finale — Interactive 3D Studio & Lineup (continuous from 2π - π/2)
        if (!hasUserRotatedInFinale) {
          const p = Math.min((scrollProgress - 0.74) / 0.08, 1);
          targetRotX = 0.0 * (1 - p) + 0.16 * p;
          targetRotY = (Math.PI * 2 - Math.PI / 2) * (1 - p) + (Math.PI * 2 - 0.28) * p + Math.sin(realNow * 0.00075) * 0.08 * p;
          targetZoom = 7.8 * (1 - p) + 8.6 * p;
          targetPosX = (window.innerWidth > 900 ? 1.4 : 0) * (1 - p); // smoothly returns to center stage
        }
        explodedController.targetProgress = manualExplode ? 1 : 0;
      }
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
      // Couple rotational deceleration torque back into internal automatic winding rotor!
      rotorVelocity += (Math.abs(coastVelY) + Math.abs(coastVelX)) * 0.012;
    }

    // Responsive 3D tilt parallax when moving mouse across the watch (makes depth & shadows immediately tangible!)
    const hoverTiltX = isDragging ? 0 : -pointerNormY * 0.13;
    const hoverTiltY = isDragging ? 0 : pointerNormX * 0.18;
    const floatBreathY = Math.sin(realNow * 0.0014) * 0.045; // Subtle weightless micro-suspension

    const stiffness = isDragging ? 140.0 : 28.0;
    const damping   = isDragging ? 19.5  : 9.2;

    const accRotX = stiffness * ((targetRotX + hoverTiltX) - rotX) - damping * velRotX;
    const accRotY = stiffness * ((targetRotY + hoverTiltY) - rotY) - damping * velRotY;
    const accPosX = 26.0 * (targetPosX - posX) - 9.0 * velPosX;
    const accZoom = 28.0 * (targetZoom - currentZoom) - 9.4 * velZoom;

    velRotX += accRotX * delta;
    velRotY += accRotY * delta;
    velPosX += accPosX * delta;
    velZoom += accZoom * delta;

    rotX += velRotX * delta;
    rotY += velRotY * delta;
    posX += velPosX * delta;
    currentZoom += velZoom * delta;

    watchAnchor.rotation.x = rotX;
    watchAnchor.rotation.y = rotY;
    watchAnchor.position.x = posX;
    watchAnchor.position.y = floatBreathY;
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

    // Update 3D interactive hotspots
    hotspotsManager.update(camera, watchAnchor);

    renderer.render(scene, camera);
  }

  animate();

  // Helper for Chapter Timeline Indicator & Top Nav Sync (10 synchronized stages)
  function updateScrollTimeline(progress) {
    const chapters = document.querySelectorAll('.vertical-timeline-tracker .timeline-step');
    let activeIdx = 0;
    if (progress < 0.08) activeIdx = 0;
    else if (progress < 0.16) activeIdx = 1;
    else if (progress < 0.24) activeIdx = 2;
    else if (progress < 0.32) activeIdx = 3;
    else if (progress < 0.42) activeIdx = 4;
    else if (progress < 0.50) activeIdx = 5;
    else if (progress < 0.58) activeIdx = 6;
    else if (progress < 0.66) activeIdx = 7;
    else if (progress < 0.74) activeIdx = 8;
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
      const next = watchInstance.setStrapType(type);
      rotorVelocity += 0.12;
      soundEngine.playRatchet();
      return next;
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
      const containerHeight = narrativeContainer ? narrativeContainer.offsetHeight : document.documentElement.scrollHeight;
      const maxScroll = Math.max(containerHeight - window.innerHeight, 1);
      window.scrollTo({ top: Math.round(maxScroll * fraction), behavior: 'smooth' });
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
      window.removeEventListener('scroll', onScroll);
      studioEnvDay.dispose();
      studioEnvNight.dispose();
      renderer.dispose();
      container.innerHTML = '';
    }
  };
}
