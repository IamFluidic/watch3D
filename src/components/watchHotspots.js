import * as THREE from 'three';
import { soundEngine } from './soundEngine.js';

export const HOTSPOT_DATA = [
  {
    id: 'bezel',
    badge: 'TACHYMETER',
    label: 'Forged Carbon Tachymeter Bezel',
    metric: '60–500 Units/Hr • Marbled Carbon Composite',
    desc: 'Sloped marbled forged-carbon bezel engraved with calibrated Daytona tachymeter graduations, white-enamel speed numerals, and polished metallic under-rim.',
    localPos: new THREE.Vector3(0, 2.42, 0.24),
    normal: new THREE.Vector3(0, 0.35, 0.94).normalize(),
    targetRotX: 0.38,
    targetRotY: 0,
    zoom: 8.6
  },
  {
    id: 'barrel',
    badge: 'BARREL',
    label: 'Open-Worked Mainspring Barrel',
    metric: '72-Hour Reserve • Exposed Blued Spring',
    desc: 'Five-spoke skeletonized ratchet wheel at 12 o\'clock revealing the coiled blued-steel mainspring beneath the applied metallic coronet crest.',
    localPos: new THREE.Vector3(0, 0.88, 0.18),
    normal: new THREE.Vector3(0, 0, 1),
    targetRotX: 0.18,
    targetRotY: -0.10,
    zoom: 7.4
  },
  {
    id: 'crown',
    badge: 'PUSHERS',
    label: 'Triplock Crown & Screw-Down Pushers',
    metric: 'Twin Fluted Pushers • 100M Hermetic Lock',
    desc: '24-flute Triplock winding crown nestled in sculpted Oyster crown guards, flanked by twin screw-down chronograph start/stop and reset pushers.',
    localPos: new THREE.Vector3(2.86, 0.0, -0.05),
    normal: new THREE.Vector3(1, 0, 0),
    targetRotX: 0.08,
    targetRotY: -Math.PI / 2.2,
    zoom: 8.4
  },
  {
    id: 'dial',
    badge: 'TRI-COMPAX',
    label: 'Color-Coded Skeleton Subdials',
    metric: 'Yellow 12h • Red 60s • Blue 30m',
    desc: 'Brushed metallic tri-compax chronograph registers with Montoya racing color accents and open-worked centers exposing the meshing brass gear train.',
    localPos: new THREE.Vector3(0.96, -0.04, 0.16),
    normal: new THREE.Vector3(0, 0, 1),
    targetRotX: 0.12,
    targetRotY: -0.25,
    zoom: 7.4
  },
  {
    id: 'gears',
    badge: 'ESCAPEMENT',
    label: 'Free-Sprung Balance & Ruby Shock',
    metric: '28,800 vph (4 Hz) • Incabloc® Ruby',
    desc: 'Exposed gold balance wheel with micro inertia weights at 7:30 o\'clock oscillating at 8 beats per second beneath an open-worked anthracite cock.',
    localPos: new THREE.Vector3(-0.98, -0.84, 0.14),
    normal: new THREE.Vector3(0, 0, 1),
    targetRotX: 0.20,
    targetRotY: 0.25,
    zoom: 7.2
  },
  {
    id: 'caseback',
    badge: 'CASEBACK',
    label: 'Fluted Oyster Engraved Caseback',
    metric: '72-Flute Rim • Live Laser Inscription',
    desc: 'Conical fluted Oyster caseback with satin-brushed flat center disc, laser-engraved FLUIDIC A3016 signature, and real-time bespoke personalization.',
    localPos: new THREE.Vector3(0, -0.5, -0.48),
    normal: new THREE.Vector3(0, 0, -1),
    targetRotX: 0.1,
    targetRotY: Math.PI,
    zoom: 9.2
  }
];

export class WatchHotspotsManager {
  constructor(containerId, onPinClick) {
    this.container = document.getElementById(containerId);
    this.onPinClick = onPinClick;
    this.pins = [];
    this.isVisible = false;
    this.initDOM();
  }

  initDOM() {
    if (!this.container) return;
    this.container.innerHTML = '';

    HOTSPOT_DATA.forEach(data => {
      const pinEl = document.createElement('div');
      pinEl.className = 'watch-hotspot-pin';
      pinEl.dataset.hotspotId = data.id;

      pinEl.innerHTML = `
        <button class="hotspot-core" aria-label="Inspect ${data.label}">
          <span class="hotspot-ping"></span>
          <span class="hotspot-dot"></span>
        </button>
        <div class="hotspot-card">
          <div class="hotspot-card-header">
            <span class="hotspot-badge">${data.badge}</span>
            <span class="hotspot-metric">${data.metric}</span>
          </div>
          <span class="hotspot-label">${data.label}</span>
          <p class="hotspot-desc">${data.desc}</p>
        </div>
      `;

      // Play subtle tick on hover
      pinEl.addEventListener('mouseenter', () => {
        if (this.isVisible) {
          soundEngine.playTick();
        }
      });

      pinEl.addEventListener('click', (e) => {
        e.stopPropagation();
        soundEngine.playClick(680, 0.03);
        if (this.onPinClick) {
          this.onPinClick(data);
        }
      });

      this.container.appendChild(pinEl);
      this.pins.push({ data, el: pinEl });
    });
  }

  update(camera, watchAnchor) {
    if (!this.container || this.pins.length === 0 || !this.isVisible) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.pins.forEach(pin => {
      // Transform local position to world space via watch anchor
      const worldPos = pin.data.localPos.clone();
      worldPos.applyMatrix4(watchAnchor.matrixWorld);

      // Check if facing camera (backside culling for realistic 3D watch)
      const worldNormal = pin.data.normal.clone().applyQuaternion(watchAnchor.quaternion);
      const camDir = camera.position.clone().sub(worldPos).normalize();
      const dot = worldNormal.dot(camDir);

      if (dot < 0.12) {
        // Facing away or oblique: hide pin
        pin.el.style.opacity = '0';
        pin.el.style.pointerEvents = 'none';
        return;
      }

      // Project to normalized device coordinates (-1 to 1)
      const screenPos = worldPos.clone().project(camera);

      // Check if behind camera frustum
      if (screenPos.z > 1) {
        pin.el.style.opacity = '0';
        pin.el.style.pointerEvents = 'none';
        return;
      }

      // Convert to CSS pixels
      const x = ((screenPos.x + 1) / 2) * width;
      const y = ((-screenPos.y + 1) / 2) * height;

      pin.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      pin.el.style.opacity = '1';
      pin.el.style.pointerEvents = 'auto';
    });
  }

  setVisible(visible) {
    this.isVisible = visible;
    if (!this.container) return;
    this.container.style.opacity = visible ? '1' : '0';
    // Overlay container itself MUST remain pointer-events: none so dragging passes to canvas!
    this.container.style.pointerEvents = 'none';
    this.pins.forEach(pin => {
      pin.el.style.pointerEvents = visible ? 'auto' : 'none';
      if (!visible) {
        pin.el.style.opacity = '0';
      }
    });
  }
}
