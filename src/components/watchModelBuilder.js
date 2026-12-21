import * as THREE from 'three';
import {
  createBrushedMetalTexture,
  createVerticalBrushedBridgeTexture,
  createRedReversingWheelTexture,
  createForgedCarbonBezelMaps,
  createCasebackRimTexture,
  createRehautMaps,
  createDaytonaChapterRingTexture,
  createDaytonaSubdialTexture,
  createMainspringTexture,
  createDaytonaLogoPlaqueTexture,
  createFlatCasebackTexture,
  createLeatherTexture,
  createLeatherBumpMap,
  createLeatherRoughnessMap,
  createRotorTexture
} from './watchTextureGenerator.js';

/**
 * ============================================================================
 * FLUIDIC A3016 — PHOTOREALISTIC SKELETON COSMOGRAPH DAYTONA (3D)
 * Inspired by Artisans de Genève Montoya Forged-Carbon Skeleton Daytona
 * ============================================================================
 *  - Sloped Forged-Carbon Tachymeter Bezel (60..500 scale + carbon bump map)
 *  - Flush Chamfered Flat Sapphire Crystal + Laser-Engraved Angled Inner Rehaut
 *  - Open-Worked Brushed Titanium Skeleton Dial + 1/5th-Second Chronograph Track
 *  - Tri-Compax Color-Coded Subdials: Yellow 12-Hr (9h), Red 60-Sec (6h), Blue 30-Min (3h)
 *  - Exposed 12 o'clock Open-Worked Mainspring Barrel + Coiled Blued-Steel Spring
 *  - Exposed 7:30 Balance Wheel + Incabloc® Ruby Shock Jewel + Interlocking Brass/Steel Gears
 *  - Faceted Luminous Baton Hands + Red-Tipped Central Chronograph Sweep Needle
 *  - Curved Sculpted Oyster Case, Tapered Lugs, Triplock Fluted Crown & Twin Screw-Down Pushers
 *  - Stepped Fluted Oyster Caseback (Live Laser Engraving) + Brushed/Polished Oyster Bracelet
 */
export function create3DWatch(edition) {
  const watchRoot = new THREE.Group();

  // Shared Procedural Surface Micro-Grain & Synchronized Forged-Carbon Rim PBR Maps
  const brushedMap = createBrushedMetalTexture();
  const verticalBridgeMap = createVerticalBrushedBridgeTexture();
  const redWheelMap = createRedReversingWheelTexture();
  const carbonMaps = createForgedCarbonBezelMaps();
  const rehautMaps = createRehautMaps();
  const mainspringTex = createMainspringTexture();
  const logoPlaqueTex = createDaytonaLogoPlaqueTexture();

  // =========================================================================
  // 1. PHOTOREALISTIC PBR MATERIALS (Brushed vs Mirror-Polished Contrast!)
  // =========================================================================
  const materials = {
    // Mirror-polished case flanks, bevels, crown guards & pushers (DoubleSide so exploded views never backface-cull!)
    casePolished: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#D8DEE6'),
      metalness: edition.caseMetalness ?? 0.98,
      roughness: Math.max((edition.caseRoughness ?? 0.16) * 0.55, 0.07),
      side: THREE.DoubleSide,
      envMapIntensity: 2.6
    }),
    // Fine satin-brushed lug tops, case shoulders & outer Oyster links
    caseBrushed: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#D2D8E0'),
      bumpMap: brushedMap,
      bumpScale: 0.004,
      roughnessMap: brushedMap,
      metalness: edition.caseMetalness ?? 0.96,
      roughness: Math.min((edition.caseRoughness ?? 0.22) + 0.12, 0.42),
      side: THREE.DoubleSide,
      envMapIntensity: 2.1
    }),
    // Alias for external compatibility
    case: null,
    // Jet-Black Forged Carbon Tachymeter Bezel with Deeply Carved Blue Engraving (Low glare -> TRUE BLACK!)
    forgedCarbonBezel: new THREE.MeshPhysicalMaterial({
      map: carbonMaps.map,
      bumpMap: carbonMaps.bumpMap,
      bumpScale: 0.068, // Deep physically carved tachymeter numerals & ticks!
      roughnessMap: carbonMaps.roughnessMap,
      roughness: 0.92,
      metalness: 0.14,
      clearcoat: 0.14,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.72
    }),
    // Sleek Jet-Black DLC Rim Hardware (outer coin-edge grip teeth & retaining collars)
    blackRimMetal: new THREE.MeshStandardMaterial({
      color: 0x050608,
      metalness: 0.92,
      roughness: 0.24,
      envMapIntensity: 1.4
    }),
    // Bead-blasted jet-black engraved lower caseback side rim band
    casebackRimBand: new THREE.MeshStandardMaterial({
      map: createCasebackRimTexture(),
      bumpMap: createCasebackRimTexture(),
      bumpScale: 0.022,
      metalness: 0.78,
      roughness: 0.40,
      side: THREE.DoubleSide,
      envMapIntensity: 1.7
    }),
    // Jet-Black Satin Laser-Engraved Inner Rehaut with Physically Carved Sapphire-Blue Text!
    rehaut: new THREE.MeshStandardMaterial({
      map: rehautMaps.map,
      bumpMap: rehautMaps.bumpMap,
      bumpScale: 0.036,
      metalness: 0.86,
      roughness: 0.26,
      side: THREE.BackSide,
      envMapIntensity: 1.8
    }),
    // Outer 1/5th-second chronograph track ring
    chapterRing: new THREE.MeshStandardMaterial({
      map: createDaytonaChapterRingTexture(edition),
      transparent: true,
      roughness: 0.28,
      metalness: 0.78,
      envMapIntensity: 1.8
    }),
    // Floating 12 o'clock Cosmograph typography plaque
    logoPlaque: new THREE.MeshBasicMaterial({
      map: logoPlaqueTex,
      transparent: true,
      depthWrite: false
    }),
    // Three Color-Coded Montoya Subdial Rings
    subdialHours: new THREE.MeshStandardMaterial({
      map: createDaytonaSubdialTexture('hours', edition),
      transparent: true,
      metalness: 0.84,
      roughness: 0.24,
      envMapIntensity: 1.9
    }),
    subdialSeconds: new THREE.MeshStandardMaterial({
      map: createDaytonaSubdialTexture('seconds', edition),
      transparent: true,
      metalness: 0.84,
      roughness: 0.24,
      envMapIntensity: 1.9
    }),
    subdialMinutes: new THREE.MeshStandardMaterial({
      map: createDaytonaSubdialTexture('minutes', edition),
      transparent: true,
      metalness: 0.84,
      roughness: 0.24,
      envMapIntensity: 1.9
    }),
    // Satin-brushed dark gunmetal/titanium skeleton bridges (dial-side arms)
    skeletonBridge: new THREE.MeshStandardMaterial({
      color: 0x4E5562,
      bumpMap: brushedMap,
      bumpScale: 0.005,
      metalness: 0.92,
      roughness: 0.30,
      envMapIntensity: 2.0
    }),
    // Calibre 4130 Vertical Linear-Brushed Rhodium Silver Foreground Bridges (Exact Photo Match!)
    rhodiumBridge: new THREE.MeshStandardMaterial({
      color: 0xC8D0DC,
      map: verticalBridgeMap,
      bumpMap: verticalBridgeMap,
      bumpScale: 0.006,
      metalness: 0.94,
      roughness: 0.24,
      envMapIntensity: 2.3
    }),
    // Calibre 4130 Matte Bead-Blasted Dark Anthracite PVD Mainplate & Screw Bosses
    anthracitePlate: new THREE.MeshStandardMaterial({
      color: 0x262B34,
      bumpMap: brushedMap,
      bumpScale: 0.004,
      metalness: 0.84,
      roughness: 0.44,
      envMapIntensity: 1.5
    }),
    // Rolex Iconic Crimson-Red Anodized Teflon Reversing Wheel
    redReversingWheel: new THREE.MeshStandardMaterial({
      map: redWheelMap,
      metalness: 0.62,
      roughness: 0.28,
      envMapIntensity: 1.8
    }),
    // Deep recessed shadow floor
    movementFloor: new THREE.MeshStandardMaterial({
      color: 0x0C0E13,
      metalness: 0.72,
      roughness: 0.58,
      envMapIntensity: 0.9
    }),
    // Coiled blued-steel mainspring inside 12 o'clock open barrel
    mainspring: new THREE.MeshStandardMaterial({
      map: mainspringTex,
      metalness: 0.88,
      roughness: 0.28,
      envMapIntensity: 1.8
    }),
    // Flush Chamfered Flat Sapphire Crystal (ultra-clear optical corundum)
    sapphire: new THREE.MeshPhysicalMaterial({
      color: 0xF0F6FF,
      transparent: true,
      opacity: 0.11,
      roughness: 0.01,
      metalness: 0.03,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      iridescence: 0.32,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [180, 340],
      ior: 1.77,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xD8EAFF),
      envMapIntensity: 2.2,
      depthWrite: false,
      side: THREE.FrontSide
    }),
    // Faceted Baton Hour & Minute Hands (mirror-polished rhodium / gold)
    hands: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.handsColor || '#F4F7FA'),
      metalness: 0.99,
      roughness: 0.06,
      envMapIntensity: 2.8
    }),
    // Central Chronograph Sweep Needle & Red Tip
    secondsHand: new THREE.MeshStandardMaterial({
      color: 0xE2E8F0,
      metalness: 0.96,
      roughness: 0.10,
      envMapIntensity: 2.4
    }),
    racingRed: new THREE.MeshStandardMaterial({
      color: 0xDC2626,
      emissive: 0x7F1D1D,
      emissiveIntensity: 0.25,
      metalness: 0.35,
      roughness: 0.22
    }),
    racingYellow: new THREE.MeshStandardMaterial({
      color: 0xFACC15,
      emissive: 0x713F12,
      emissiveIntensity: 0.20,
      metalness: 0.35,
      roughness: 0.24
    }),
    racingBlue: new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      emissive: 0x0C4A6E,
      emissiveIntensity: 0.22,
      metalness: 0.35,
      roughness: 0.22
    }),
    // Chromalight / Super-LumiNova® Grade X1 (creamy white in day, crisp ice-blue in Lume Mode)
    lume: new THREE.MeshStandardMaterial({
      color: 0xF8FAFC,
      emissive: new THREE.Color(edition.lumeColor || '#38BDF8'),
      emissiveIntensity: 0.08,
      roughness: 0.28,
      metalness: 0.04
    }),
    // Machined Calibre Gear Metals & Jewels
    gearBrass: new THREE.MeshStandardMaterial({
      color: 0xD6A63E,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 2.4
    }),
    gearSteel: new THREE.MeshStandardMaterial({
      color: 0xDCE3EC,
      metalness: 0.98,
      roughness: 0.12,
      envMapIntensity: 2.6
    }),
    bluedScrew: new THREE.MeshStandardMaterial({
      color: 0x2563EB,
      metalness: 0.94,
      roughness: 0.14,
      envMapIntensity: 2.4
    }),
    chatonGold: new THREE.MeshStandardMaterial({
      color: 0xEAB308,
      metalness: 0.96,
      roughness: 0.14,
      envMapIntensity: 2.4
    }),
    rubyGem: new THREE.MeshPhysicalMaterial({
      color: 0x8F0B2B, // Authentic deep pigeon-blood synthetic corundum jewel (never cartoon pink)
      emissive: 0x4C0519,
      emissiveIntensity: 0.14,
      roughness: 0.04,
      metalness: 0.08,
      clearcoat: 1.0,
      ior: 1.77,
      transparent: true,
      opacity: 0.94,
      envMapIntensity: 2.6
    }),
    balanceWheel: new THREE.MeshStandardMaterial({
      color: 0xE5B54A,
      metalness: 0.98,
      roughness: 0.10,
      envMapIntensity: 2.6
    }),
    caseback: new THREE.MeshStandardMaterial({
      map: createFlatCasebackTexture(edition),
      metalness: edition.caseMetalness ?? 0.96,
      roughness: 0.20,
      envMapIntensity: 2.0
    }),
    rotor: new THREE.MeshStandardMaterial({
      map: createRotorTexture(),
      metalness: 0.92,
      roughness: 0.18,
      transparent: true,
      side: THREE.DoubleSide,
      envMapIntensity: 2.0
    }),
    // Dual-finish Oyster Bracelet (satin outer links + mirror-polished center links) & Leather Strap
    strap: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#D2D8E0'),
      map: createLeatherTexture(edition),
      bumpMap: createLeatherBumpMap(),
      bumpScale: edition.strapType === 'metal' ? 0.004 : 0.042,
      roughnessMap: createLeatherRoughnessMap(),
      metalness: edition.strapType === 'metal' ? (edition.caseMetalness ?? 0.96) : 0.04,
      roughness: edition.strapType === 'metal' ? 0.28 : 0.62,
      envMapIntensity: 1.9
    }),
    strapCenterPolished: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#DFE5ED'),
      metalness: edition.caseMetalness ?? 0.99,
      roughness: 0.07, // Mirror-polished Daytona Oyster center links!
      envMapIntensity: 2.7
    }),
    stitch: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.stitchColor || '#FAF5EE'),
      roughness: 0.38,
      metalness: 0.02,
      envMapIntensity: 1.2
    })
  };
  materials.case = materials.casePolished;

  // =========================================================================
  // 2. LAYER GROUPS (Full Exploded Controller & Scrollytelling Compatibility)
  // =========================================================================
  const layerSapphire = new THREE.Group();
  const layerBezel = new THREE.Group();
  const layerDial = new THREE.Group();
  const layerGears = new THREE.Group();
  const layerHands = new THREE.Group();
  const layerMovement = new THREE.Group();
  const layerCase = new THREE.Group();
  const layerCaseback = new THREE.Group();
  const layerRotor = new THREE.Group();

  const layers = {
    sapphire: layerSapphire,
    bezel: layerBezel,
    dial: layerDial,
    gears: layerGears,
    hands: layerHands,
    movement: layerMovement,
    case: layerCase,
    caseback: layerCaseback,
    rotor: layerRotor
  };

  // =========================================================================
  // PRECISION GEOMETRY HELPERS
  // =========================================================================
  // Helper: Precision 3D Machined Watch Gear with Raised Chamfered Center Hub, Stepped Rim & Pinion Collar
  function createGearMesh(radius, teeth, spokeCount, thickness, material) {
    const group = new THREE.Group();

    const shape = new THREE.Shape();
    const dTheta = (Math.PI * 2) / teeth;
    const rootR = radius * 0.85;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * dTheta;
      const a1 = a0 + dTheta * 0.20;
      const a2 = a0 + dTheta * 0.40;
      const a3 = a0 + dTheta * 0.68;
      const a4 = a0 + dTheta * 0.88;
      const x1 = Math.cos(a1) * rootR, y1 = Math.sin(a1) * rootR;
      const x2 = Math.cos(a2) * radius, y2 = Math.sin(a2) * radius;
      const x3 = Math.cos(a3) * radius, y3 = Math.sin(a3) * radius;
      const x4 = Math.cos(a4) * rootR, y4 = Math.sin(a4) * rootR;
      if (i === 0) shape.moveTo(x1, y1);
      else shape.lineTo(x1, y1);
      shape.lineTo(x2, y2);
      shape.lineTo(x3, y3);
      shape.lineTo(x4, y4);
    }
    shape.closePath();

    for (let s = 0; s < spokeCount; s++) {
      const sa = (s * Math.PI * 2) / spokeCount;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(sa) * (radius * 0.52), Math.sin(sa) * (radius * 0.52), radius * 0.21, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, radius * 0.16, 0, Math.PI * 2, true);
    shape.holes.push(centerHole);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: thickness * 1.35,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.006,
      bevelThickness: 0.006
    });
    geom.translate(0, 0, -(thickness * 1.35) / 2);
    group.add(new THREE.Mesh(geom, material));

    // Machined recessed step ring on gear face (catches raking light from straight above!)
    const stepRim = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.78, Math.max(0.010, radius * 0.032), 10, 40),
      material
    );
    stepRim.scale.set(1, 1, 0.55);
    stepRim.position.z = thickness * 0.55;
    group.add(stepRim);

    // Raised 3D steel center pinion arbor sticking out of every gear for true multi-level relief
    const arborHub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.18, radius * 0.23, thickness * 2.2, 16),
      materials.gearSteel
    );
    arborHub.rotation.x = Math.PI / 2;
    arborHub.position.z = thickness * 0.25;
    group.add(arborHub);

    return group;
  }

  function addRubyJewel(parent, x, y, z, outerR = 0.085, rubyR = 0.052) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(outerR, outerR * 1.12, 0.026, 20), materials.chatonGold);
    collar.rotation.x = Math.PI / 2;
    g.add(collar);
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(rubyR, 16, 12), materials.rubyGem);
    jewel.scale.set(1, 1, 0.55);
    jewel.position.z = 0.012;
    g.add(jewel);
    parent.add(g);
    return g;
  }

  function addSlottedScrew(parent, x, y, z, r = 0.055, mat = materials.gearSteel) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.028, 20), mat);
    head.rotation.x = Math.PI / 2;
    g.add(head);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(r * 1.8, r * 0.22, 0.012), materials.movementFloor);
    slot.position.z = 0.013;
    slot.rotation.z = 0.45;
    g.add(slot);
    parent.add(g);
    return g;
  }

  // =========================================================================
  // 3. LAYER 1: FLUSH CHAMFERED FLAT DAYTONA SAPPHIRE CRYSTAL (High clearance over deep 3D cavity!)
  // =========================================================================
  const crystalPts = [
    new THREE.Vector2(2.19, 0.00),
    new THREE.Vector2(2.19, 0.045),
    new THREE.Vector2(2.13, 0.088),
    new THREE.Vector2(0.00, 0.094)
  ];
  const sapphireGeom = new THREE.LatheGeometry(crystalPts, 72);
  sapphireGeom.rotateX(Math.PI / 2);
  const sapphireMesh = new THREE.Mesh(sapphireGeom, materials.sapphire);
  sapphireMesh.position.z = 0.39;
  layerSapphire.add(sapphireMesh);

  // Subtle crystalline 45° bevel specular edge ring (authentic Rolex crystal edge glint)
  const arEdgeMat = new THREE.MeshBasicMaterial({
    color: 0x93C5FD,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const crystalEdgeGlint = new THREE.Mesh(new THREE.TorusGeometry(2.145, 0.009, 10, 72), arEdgeMat);
  crystalEdgeGlint.position.z = 0.472;
  layerSapphire.add(crystalEdgeGlint);

  // =========================================================================
  // 4. LAYER 2: TALL SCULPTED SLOPED JET-BLACK FORGED-CARBON TACHYMETER BEZEL
  // Deep sculptural 3D bezel profile rising cleanly to z = +0.43!
  // =========================================================================
  const bezelPts = [
    new THREE.Vector2(2.58, 0.120), // Underside outer seat
    new THREE.Vector2(2.69, 0.145), // Vertical forged-carbon outer skirt bottom
    new THREE.Vector2(2.69, 0.255), // Outer skirt top chamfer
    new THREE.Vector2(2.61, 0.310), // Outer sloped tachymeter shoulder
    new THREE.Vector2(2.24, 0.425), // Inner crown of tachymeter slope
    new THREE.Vector2(2.18, 0.415), // Inner bevel lip
    new THREE.Vector2(2.17, 0.120)  // Inner crystal wall
  ];
  const carbonBezelGeom = new THREE.LatheGeometry(bezelPts, 96);
  carbonBezelGeom.rotateX(Math.PI / 2);
  carbonBezelGeom.computeVertexNormals();

  // Compute exact planar top-down UVs across [-2.69, +2.69] so tachymeter numerals align 100% accurately!
  const bPos = carbonBezelGeom.attributes.position;
  const bUvs = new Float32Array(bPos.count * 2);
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    bUvs[i * 2] = (x / 2.69) * 0.5 + 0.5;
    bUvs[i * 2 + 1] = (y / 2.69) * 0.5 + 0.5;
  }
  carbonBezelGeom.setAttribute('uv', new THREE.BufferAttribute(bUvs, 2));

  const carbonBezelMesh = new THREE.Mesh(carbonBezelGeom, materials.forgedCarbonBezel);
  layerBezel.add(carbonBezelMesh);

  // 120 Precision-Machined Micro-Knurled Black DLC Coin-Edge Rim Teeth around outer bezel grip flank!
  const rimTeethCount = 120;
  const rimToothGeom = new THREE.BoxGeometry(0.026, 0.036, 0.105);
  const rimTeethMesh = new THREE.InstancedMesh(rimToothGeom, materials.blackRimMetal, rimTeethCount);
  const toothDummy = new THREE.Object3D();
  for (let i = 0; i < rimTeethCount; i++) {
    const a = (i * Math.PI * 2) / rimTeethCount;
    toothDummy.position.set(Math.cos(a) * 2.688, Math.sin(a) * 2.688, 0.198);
    toothDummy.rotation.set(0, 0, a);
    toothDummy.updateMatrix();
    rimTeethMesh.setMatrixAt(i, toothDummy.matrix);
  }
  rimTeethMesh.instanceMatrix.needsUpdate = true;
  layerBezel.add(rimTeethMesh);

  // Stepped double-beveled jet-black DLC bezel retaining collar + recessed shadow gasket groove
  const bezelGasket = new THREE.Mesh(new THREE.TorusGeometry(2.682, 0.014, 10, 96), materials.movementFloor);
  bezelGasket.position.z = 0.150;
  layerBezel.add(bezelGasket);

  const bezelUnderRing = new THREE.Mesh(new THREE.TorusGeometry(2.686, 0.028, 16, 96), materials.blackRimMetal);
  bezelUnderRing.position.z = 0.128;
  layerBezel.add(bezelUnderRing);

  // Precision double-stepped jet-black inner crystal tension rim & chamfer crown ring
  const crystalLip = new THREE.Mesh(new THREE.TorusGeometry(2.186, 0.020, 16, 96), materials.blackRimMetal);
  crystalLip.position.z = 0.418;
  layerBezel.add(crystalLip);

  const crystalInnerStep = new THREE.Mesh(new THREE.TorusGeometry(2.214, 0.012, 12, 96), materials.blackRimMetal);
  crystalInnerStep.position.z = 0.425;
  layerBezel.add(crystalInnerStep);

  layerBezel.position.z = 0.0;

  // =========================================================================
  // 5. LAYER 3: DEEP SKELETONIZED DAYTONA DIAL, TALL ENGRAVED REHAUT & 3D SUBDIALS
  // =========================================================================
  const dialGroup = new THREE.Group();
  layerDial.add(dialGroup);
  layerDial.position.z = 0.10;

  // 5A. Deeply Plunging Laser-Engraved Jet-Black Inner Rehaut Wall (steep angled taper visible from top!)
  const rehautGeom = new THREE.CylinderGeometry(2.19, 1.97, 0.36, 96, 1, true);
  const rehautMesh = new THREE.Mesh(rehautGeom, materials.rehaut);
  rehautMesh.rotation.x = Math.PI / 2;
  rehautMesh.position.z = 0.16;
  dialGroup.add(rehautMesh);

  // Inner Cavity Ambient Occlusion Shadow Vignette Ring right where rehaut drops onto the dial!
  const aoRingCanvas = document.createElement('canvas');
  aoRingCanvas.width = 512;
  aoRingCanvas.height = 512;
  const aoCtx = aoRingCanvas.getContext('2d');
  const aoGrad = aoCtx.createRadialGradient(256, 256, 155, 256, 256, 256);
  aoGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
  aoGrad.addColorStop(0.62, 'rgba(0,0,0,0.06)');
  aoGrad.addColorStop(0.84, 'rgba(0,0,0,0.42)');
  aoGrad.addColorStop(1.0, 'rgba(0,0,0,0.82)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 512, 512);
  const aoTex = new THREE.CanvasTexture(aoRingCanvas);
  const cavityAoMesh = new THREE.Mesh(
    new THREE.CircleGeometry(2.04, 72),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false })
  );
  cavityAoMesh.position.z = -0.055;
  dialGroup.add(cavityAoMesh);

  // 5B. Outer Brushed 1/5th-Second Chronograph Chapter Ring
  const chapterRingMesh = new THREE.Mesh(new THREE.RingGeometry(1.79, 2.06, 96), materials.chapterRing);
  chapterRingMesh.position.z = 0.015;
  dialGroup.add(chapterRingMesh);

  // Beveled metallic structural frame under chapter ring
  const frameRingShape = new THREE.Shape();
  frameRingShape.absarc(0, 0, 2.06, 0, Math.PI * 2, false);
  const frameRingHole = new THREE.Path();
  frameRingHole.absarc(0, 0, 1.82, 0, Math.PI * 2, true);
  frameRingShape.holes.push(frameRingHole);
  const frameRingMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(frameRingShape, { depth: 0.04, bevelEnabled: true, bevelSegments: 1, bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 72 }),
    materials.skeletonBridge
  );
  frameRingMesh.position.z = -0.025;
  dialGroup.add(frameRingMesh);

  // 5C. 11 Applied Polished-Bezel Super-LumiNova® Hour Plots (1..11 o'clock)
  for (let h = 1; h <= 11; h++) {
    const a = (h * Math.PI * 2) / 12;
    const hr = 1.91;
    const plotGroup = new THREE.Group();
    plotGroup.position.set(Math.sin(a) * hr, Math.cos(a) * hr, 0.032);

    // Polished metallic surround cup
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.034, 20), materials.hands);
    cup.rotation.x = Math.PI / 2;
    plotGroup.add(cup);

    // Recessed creamy-white Super-LumiNova® dot
    const lumeDot = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.038, 18), materials.lume);
    lumeDot.rotation.x = Math.PI / 2;
    lumeDot.position.z = 0.004;
    plotGroup.add(lumeDot);

    dialGroup.add(plotGroup);
  }

  // Signature Slotted Skeleton Mounting Screws at ~5:30 & ~10:30 (Exact detail from Photos 2, 6, 8!)
  addSlottedScrew(dialGroup, 0.54, -1.80, 0.028, 0.082, materials.gearSteel);
  addSlottedScrew(dialGroup, -0.58, 1.78, 0.028, 0.072, materials.gearSteel);

  // 5D. Applied 12 O'Clock 5-Point Metallic Crown Crest + Floating Cosmograph Plaque
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 1.66, 0.042);

  // Sculpted 5-prong luxury watchmaker coronet crest
  const prongAngles = [-0.46, -0.23, 0, 0.23, 0.46];
  const prongLengths = [0.22, 0.27, 0.30, 0.27, 0.22];
  prongAngles.forEach((pa, idx) => {
    const len = prongLengths[idx];
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.018, len, 8), materials.hands);
    prong.position.set(Math.sin(pa) * (len * 0.5), Math.cos(pa) * (len * 0.5) - 0.06, 0);
    prong.rotation.z = -pa;
    crestGroup.add(prong);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), materials.hands);
    orb.position.set(Math.sin(pa) * len, Math.cos(pa) * len - 0.06, 0);
    crestGroup.add(orb);
  });
  const crestBase = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 10, 24), materials.hands);
  crestBase.scale.set(1.25, 0.55, 1);
  crestBase.position.y = -0.07;
  crestGroup.add(crestBase);
  dialGroup.add(crestGroup);

  // Crisp floating "FLUIDIC / AUTOMATIC PERPETUAL / COSMOGRAPH A3016" plaque right beneath crest
  const logoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.56), materials.logoPlaque);
  logoPlane.position.set(0, 1.24, 0.046);
  dialGroup.add(logoPlane);

  // 5E. Angular Brushed-Titanium Skeleton Bridge Arms connecting the 3 Subdials to the Outer Ring
  function addBridgeArm(x1, y1, x2, y2, width, z) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(len, width, 0.038), materials.skeletonBridge);
    arm.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, z);
    arm.rotation.z = Math.atan2(dy, dx);
    dialGroup.add(arm);
  }
  addBridgeArm(-1.82, -0.04, -0.96, -0.04, 0.16, -0.015);
  addBridgeArm(0.96, -0.04, 1.82, -0.04, 0.16, -0.015);
  addBridgeArm(0, -1.82, 0, -0.96, 0.16, -0.015);
  addBridgeArm(-0.96, -0.04, 0, -0.96, 0.14, -0.020);
  addBridgeArm(0.96, -0.04, 0, -0.96, 0.14, -0.020);
  addBridgeArm(-0.96, -0.04, 0, 0.88, 0.12, -0.028);
  addBridgeArm(0.96, -0.04, 0, 0.88, 0.12, -0.028);

  // 5F. THREE SOLID 3D BEVELED MONTOYA TRI-COMPAX SUBDIALS (Real Extruded Depth!)
  function buildSubdial(x, y, ringMat, handColorMat) {
    const g = new THREE.Group();
    g.position.set(x, y, 0.048);

    // Soft contact AO drop-shadow ring right under the 3D subdial so it floats visibly above the gears!
    const sdShadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    const sdShadowRing = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.59, 48), sdShadowMat);
    sdShadowRing.position.set(0.035, -0.035, -0.088);
    g.add(sdShadowRing);

    // Real extruded 3D beveled metallic ring housing casting genuine shadows down onto the gears!
    const sdShape = new THREE.Shape();
    sdShape.absarc(0, 0, 0.562, 0, Math.PI * 2, false);
    const sdHole = new THREE.Path();
    sdHole.absarc(0, 0, 0.352, 0, Math.PI * 2, true);
    sdShape.holes.push(sdHole);
    const sdHousing = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sdShape, { depth: 0.082, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.015, bevelThickness: 0.015, curveSegments: 64 }),
      materials.skeletonBridge
    );
    sdHousing.position.z = -0.068;
    g.add(sdHousing);

    // Crisp printed brushed metallic numeral ring seated flush on the 3D machined bezel
    const faceRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.556, 64), ringMat);
    faceRing.position.z = 0.030;
    g.add(faceRing);

    // Polished metallic outer & inner chamfer rims (catches raking light from straight above!)
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(0.560, 0.015, 12, 64), materials.hands);
    outerRim.position.z = 0.030;
    g.add(outerRim);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.356, 0.011, 10, 64), materials.hands);
    innerRim.position.z = 0.028;
    g.add(innerRim);

    // Center structural jewel/pivot bridge bar across open subdial center
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.062, 0.036), materials.skeletonBridge);
    bar.position.z = -0.032;
    g.add(bar);

    // Vertical pinion post rising cleanly to the subdial hand
    const subPost = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.075, 16), materials.gearSteel);
    subPost.rotation.x = Math.PI / 2;
    subPost.position.z = 0.012;
    g.add(subPost);

    // Open-worked Montoya skeleton subdial hand hovering cleanly above the ring
    const handGroup = new THREE.Group();
    handGroup.position.z = 0.052;

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.026, 20), materials.hands);
    hub.rotation.x = Math.PI / 2;
    handGroup.add(hub);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.034, 14), materials.movementFloor);
    pin.rotation.x = Math.PI / 2;
    pin.position.z = 0.004;
    handGroup.add(pin);

    // Sleek open-framed color-coded needle
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.014), materials.hands);
    stem.position.y = 0.11;
    handGroup.add(stem);

    // Open rectangular color-tipped pointer (Signature Montoya hollow tip!)
    const leftEdge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.24, 0.016), handColorMat);
    leftEdge.position.set(-0.022, 0.29, 0.002);
    handGroup.add(leftEdge);

    const rightEdge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.24, 0.016), handColorMat);
    rightEdge.position.set(0.022, 0.29, 0.002);
    handGroup.add(rightEdge);

    const tipCap = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.022, 0.016), handColorMat);
    tipCap.position.set(0, 0.405, 0.002);
    handGroup.add(tipCap);

    g.add(handGroup);
    dialGroup.add(g);
    return { group: g, hand: handGroup };
  }

  // 9 o'clock (Yellow 12-hr), 6 o'clock (Red 60-sec), 3 o'clock (Blue 30-min)
  const subdialHoursObj   = buildSubdial(-0.96, -0.04, materials.subdialHours,   materials.racingYellow);
  const subdialSecondsObj = buildSubdial( 0.00, -0.96, materials.subdialSeconds, materials.racingRed);
  const subdialMinutesObj = buildSubdial( 0.96, -0.04, materials.subdialMinutes, materials.racingBlue);

  // Helper: Rolex Paraflex® / Incabloc® 3-Arm Gold Shock Spring + Vivid Crimson Ruby Jewel
  function addParaflexRuby(parent, x, y, z, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);

    // Recessed dark jewel sink bezel
    const sink = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.018, 24), materials.anthracitePlate);
    sink.rotation.x = Math.PI / 2;
    g.add(sink);

    // Polished gold chaton setting ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 12, 24), materials.chatonGold);
    ring.position.z = 0.012;
    g.add(ring);

    // 3-Arm Paraflex gold shock-absorber lyre springs radiating from jewel
    for (let k = 0; k < 3; k++) {
      const ka = (k * Math.PI * 2) / 3 + 0.35;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.095, 0.012), materials.chatonGold);
      arm.position.set(Math.sin(ka) * 0.078, Math.cos(ka) * 0.078, 0.018);
      arm.rotation.z = -ka;
      g.add(arm);
    }

    // Vivid faceted pigeon-blood crimson ruby jewel
    const ruby = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 14), materials.rubyGem);
    ruby.scale.set(1, 1, 0.55);
    ruby.position.z = 0.014;
    g.add(ruby);

    parent.add(g);
    return g;
  }

  // Helper: Extrude custom sculpted skeleton bridge shape with crisp mirror chamfers & planar UVs
  function makeSculptedBridge(shape, depth, material, zPos) {
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.010,
      bevelThickness: 0.010,
      curveSegments: 32
    });
    geom.translate(0, 0, -depth / 2);
    // Planar UV mapping so vertical linear brushing runs strictly top-to-bottom across every bridge!
    const pos = geom.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = pos.getX(i) * 0.5 + 0.5;
      uvs[i * 2 + 1] = pos.getY(i) * 0.5 + 0.5;
    }
    geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    const mesh = new THREE.Mesh(geom, material);
    mesh.position.z = zPos;
    return mesh;
  }

  // =========================================================================
  // 6. LAYER 4: IDENTICAL ROLEX CALIBRE 4130 SKELETON MOVEMENT (layerGears)
  // Faithfully replicates every wheel, bridge, red reversing wheel, coiled barrel,
  // 4-spoke gold balance wheel, Paraflex jewels & brushed/anthracite architecture!
  // =========================================================================
  const gearsGroup = new THREE.Group();
  layerGears.add(gearsGroup);
  layerGears.position.z = -0.10; // Deeply recessed beneath the dial & subdials for dramatic 3D depth!

  // -------------------------------------------------------------------------
  // 6A. TOP-RIGHT (12:30): GIANT OPEN-WORKED MAINSPRING BARREL + HORIZONTAL RHODIUM BRIDGE
  // Exact photo position: (cx = +0.26, cy = +0.88, R = 0.86)
  // -------------------------------------------------------------------------
  const barrelGroup = new THREE.Group();
  barrelGroup.position.set(0.26, 0.88, -0.03);

  // Outer 84-tooth dark steel barrel drum
  const barrelDrumTeeth = createGearMesh(0.86, 84, 6, 0.055, materials.anthracitePlate);
  barrelDrumTeeth.position.z = -0.01;
  barrelGroup.add(barrelDrumTeeth);

  // Gleaming tightly-wound silver-steel coiled mainspring ribbons visible inside!
  const coiledSpringDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.048, 64), materials.mainspring);
  coiledSpringDisc.rotation.x = Math.PI / 2;
  coiledSpringDisc.position.z = -0.005;
  barrelGroup.add(coiledSpringDisc);

  // 6-Spoke Trapezoidal Open-Worked Dark Anthracite Barrel Cover Wheel
  const barrelWheel = createGearMesh(0.79, 60, 6, 0.026, materials.anthracitePlate);
  barrelWheel.position.z = 0.024;
  barrelGroup.add(barrelWheel);

  // Horizontal Vertically-Brushed Rhodium Barrel Bridge spanning right across the barrel!
  const barrelBridgeShape = new THREE.Shape();
  barrelBridgeShape.moveTo(-0.92, -0.22);
  barrelBridgeShape.quadraticCurveTo(-0.55, -0.10, -0.22, -0.18);
  barrelBridgeShape.absarc(0, 0, 0.24, -Math.PI * 0.72, -Math.PI * 0.28, false);
  barrelBridgeShape.quadraticCurveTo(0.55, -0.10, 0.88, -0.14);
  barrelBridgeShape.lineTo(0.96, 0.04);
  barrelBridgeShape.lineTo(0.86, 0.16);
  barrelBridgeShape.quadraticCurveTo(0.50, 0.12, 0.22, 0.18);
  barrelBridgeShape.absarc(0, 0, 0.24, Math.PI * 0.28, Math.PI * 0.72, false);
  barrelBridgeShape.quadraticCurveTo(-0.50, 0.12, -0.84, 0.28);
  barrelBridgeShape.lineTo(-0.96, 0.14);
  barrelBridgeShape.closePath();

  const barrelBridgeMesh = makeSculptedBridge(barrelBridgeShape, 0.036, materials.rhodiumBridge, 0.056);
  barrelGroup.add(barrelBridgeMesh);

  // Central purple-crimson ruby bearing in brushed barrel bridge hub
  addRubyJewel(barrelGroup, 0, 0, 0.072, 0.135, 0.082);
  gearsGroup.add(barrelGroup);

  // -------------------------------------------------------------------------
  // 6B. UPPER-LEFT (10:30): ICONIC ROLEX CRIMSON-RED ANODIZED REVERSING WHEEL
  // Exact photo position: (-0.58, +0.76, R = 0.36)
  // -------------------------------------------------------------------------
  const redReversingGroup = new THREE.Group();
  redReversingGroup.position.set(-0.58, 0.76, -0.048);

  const redOuterTeeth = createGearMesh(0.37, 42, 4, 0.032, materials.racingRed);
  redReversingGroup.add(redOuterTeeth);

  const redRatchetFace = new THREE.Mesh(new THREE.CircleGeometry(0.32, 48), materials.redReversingWheel);
  redRatchetFace.position.z = 0.018;
  redReversingGroup.add(redRatchetFace);
  gearsGroup.add(redReversingGroup);

  // -------------------------------------------------------------------------
  // 6C. MIDDLE-LEFT (9:00): WARM BRUSHED GOLD WHEEL (-0.82, +0.08, R = 0.44)
  // -------------------------------------------------------------------------
  const gearWestBrass = createGearMesh(0.45, 42, 5, 0.042, materials.gearBrass);
  gearWestBrass.position.set(-0.82, 0.08, -0.045);
  gearsGroup.add(gearWestBrass);
  addRubyJewel(gearsGroup, -0.82, 0.08, -0.015, 0.085, 0.052);

  // -------------------------------------------------------------------------
  // 6D. DEAD CENTER: BRIGHT RHODIUM-SILVER 5-SPOKE 48-TOOTH FOREGROUND WHEEL!
  // Exact centerpiece of photo: (-0.02, +0.04, R = 0.39) + meshing brass wheel below-right!
  // -------------------------------------------------------------------------
  const centerHubGear = createGearMesh(0.40, 48, 5, 0.038, materials.gearSteel);
  centerHubGear.position.set(-0.02, 0.04, 0.038);
  gearsGroup.add(centerHubGear);

  // Stepped dark steel center clutch collar on bright silver wheel
  const centerClutchRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 12, 32), materials.anthracitePlate);
  centerClutchRing.position.set(-0.02, 0.04, 0.058);
  gearsGroup.add(centerClutchRing);

  // Meshing Golden-Brass Intermediate Wheel tucked right under-right of center wheel (+0.26, -0.34)
  const gearCenterBrass = createGearMesh(0.35, 34, 5, 0.038, materials.gearBrass);
  gearCenterBrass.position.set(0.26, -0.34, -0.018);
  gearsGroup.add(gearCenterBrass);
  addSlottedScrew(gearsGroup, 0.26, -0.34, 0.008, 0.052, materials.gearSteel);

  // Lower-Center Pale Champagne Gold Wheel peeking beneath lower bridge (0.00, -1.04)
  const gearSouthSteel = createGearMesh(0.42, 40, 5, 0.038, materials.gearBrass);
  gearSouthSteel.position.set(-0.02, -1.04, -0.048);
  gearsGroup.add(gearSouthSteel);

  // -------------------------------------------------------------------------
  // 6E. LOWER-LEFT (7:30): AUTHENTIC FREE-SPRUNG BALANCE WHEEL, 5-TURN PARACHROM HAIRSPRING & ESCAPEMENT
  // Real machined chamfered rim, radial spokes, embedded Microstella screws & slender traversing bridge!
  // -------------------------------------------------------------------------
  const balanceAssembly = new THREE.Group();
  balanceAssembly.position.set(-0.98, -0.66, -0.01);

  const balanceWheelGroup = new THREE.Group();

  // 1. Flat-top chamfered machined 18K gold balance rim (ExtrudeGeometry — authentic horological rim profile!)
  const balRimShape = new THREE.Shape();
  balRimShape.absarc(0, 0, 0.58, 0, Math.PI * 2, false);
  const balRimHole = new THREE.Path();
  balRimHole.absarc(0, 0, 0.51, 0, Math.PI * 2, true);
  balRimShape.holes.push(balRimHole);
  const balRimGeom = new THREE.ExtrudeGeometry(balRimShape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    curveSegments: 64
  });
  balRimGeom.translate(0, 0, -0.021);
  balanceWheelGroup.add(new THREE.Mesh(balRimGeom, materials.balanceWheel));

  // Center brass balance staff collet hub
  const balCollet = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.056, 24), materials.balanceWheel);
  balCollet.rotation.x = Math.PI / 2;
  balanceWheelGroup.add(balCollet);

  // 2. Four Precision Radial Tapered Gold Spokes + 8 Physically-Mounted Microstella Poising Screws
  for (let b = 0; b < 4; b++) {
    const ba = (b * Math.PI) / 2 + Math.PI / 4;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.44, 0.022), materials.balanceWheel);
    sp.rotation.z = -ba; // Properly radial!
    sp.position.set(Math.sin(ba) * 0.30, Math.cos(ba) * 0.30, 0);
    balanceWheelGroup.add(sp);
  }

  for (let w = 0; w < 8; w++) {
    const wa = (w * Math.PI * 2) / 8;
    // Threaded Microstella screw shank physically anchored into the inner gold rim wall
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.065, 10), materials.chatonGold);
    shank.position.set(Math.sin(wa) * 0.505, Math.cos(wa) * 0.505, 0);
    shank.rotation.z = -wa;
    balanceWheelGroup.add(shank);

    const nutHead = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 6), materials.chatonGold);
    nutHead.position.set(Math.sin(wa) * 0.475, Math.cos(wa) * 0.475, 0);
    nutHead.rotation.z = -wa;
    balanceWheelGroup.add(nutHead);
  }
  balanceAssembly.add(balanceWheelGroup);

  // 3. True 5-Turn 3D Coiled Blue Parachrom Breguet Overcoil Hairspring (TubeGeometry along spiral!)
  const spiralPts = [];
  const spiralTurns = 5;
  const spiralSteps = 140;
  for (let i = 0; i <= spiralSteps; i++) {
    const t = i / spiralSteps;
    const ang = t * spiralTurns * Math.PI * 2;
    const rad = 0.095 + t * 0.255;
    const zLift = (t > 0.88) ? (t - 0.88) * 0.16 : 0; // Subtle Breguet overcoil terminal lift
    spiralPts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad, zLift));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
  const hairspringMesh = new THREE.Mesh(
    new THREE.TubeGeometry(spiralCurve, 140, 0.0075, 6, false),
    materials.bluedScrew
  );
  hairspringMesh.position.z = 0.028;
  balanceAssembly.add(hairspringMesh);

  // 4. Sleek Open-Worked Traversing Rolex Balance Bridge (Narrow -> leaves 85% of balance wheel & hairspring exposed!)
  const balBridgeShape = new THREE.Shape();
  balBridgeShape.moveTo(-0.66, -0.075);
  balBridgeShape.lineTo(-0.18, -0.055);
  balBridgeShape.absarc(0, 0, 0.165, -Math.PI * 0.82, -Math.PI * 0.18, false);
  balBridgeShape.lineTo(0.18, -0.055);
  balBridgeShape.lineTo(0.66, -0.085);
  balBridgeShape.lineTo(0.72, 0.0);
  balBridgeShape.lineTo(0.66, 0.085);
  balBridgeShape.lineTo(0.18, 0.055);
  balBridgeShape.absarc(0, 0, 0.165, Math.PI * 0.18, Math.PI * 0.82, false);
  balBridgeShape.lineTo(-0.18, 0.055);
  balBridgeShape.lineTo(-0.66, 0.075);
  balBridgeShape.lineTo(-0.72, 0.0);
  balBridgeShape.closePath();

  const balanceCockMesh = makeSculptedBridge(balBridgeShape, 0.028, materials.rhodiumBridge, 0.064);
  balanceCockMesh.rotation.z = 0.12;
  balanceAssembly.add(balanceCockMesh);

  // Precision stepped bridge feet & twin slotted steel mounting screws anchoring the traversing bridge
  addSlottedScrew(balanceAssembly, -0.62, -0.075, 0.082, 0.044, materials.gearSteel);
  addSlottedScrew(balanceAssembly,  0.62,  0.075, 0.082, 0.044, materials.gearSteel);

  // Subtle authentic deep-crimson Paraflex® ruby shock jewel right at balance staff center
  addParaflexRuby(balanceAssembly, 0.0, 0.0, 0.080, 0.84);

  // 5. Real Meshing 15-Tooth Escape Wheel & Swiss Lever Pallet Fork engaging the balance assembly!
  const localEscapeWheel = createGearMesh(0.24, 15, 3, 0.030, materials.gearSteel);
  localEscapeWheel.position.set(0.64, -0.26, -0.015);
  balanceAssembly.add(localEscapeWheel);
  addRubyJewel(balanceAssembly, 0.64, -0.26, 0.008, 0.052, 0.032);

  // Oscillating Swiss Lever Pallet Fork bridging escape wheel -> balance impulse jewel
  const palletForkGroup = new THREE.Group();
  palletForkGroup.position.set(0.36, -0.14, 0.005);
  const forkStem = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.018), materials.gearSteel);
  palletForkGroup.add(forkStem);
  const forkHead = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 16, Math.PI * 0.9), materials.gearSteel);
  forkHead.position.set(0.16, 0, 0);
  forkHead.rotation.z = -Math.PI * 0.45;
  palletForkGroup.add(forkHead);
  balanceAssembly.add(palletForkGroup);

  gearsGroup.add(balanceAssembly);

  // -------------------------------------------------------------------------
  // 6F. MIDDLE-RIGHT (3:30): PROMINENT 5-SPOKE BRASS CLUTCH WHEEL + RIGHT LEVER BRIDGE!
  // Exact photo position: (+0.90, -0.26, R = 0.29) + sweeping brushed right skeleton bridge!
  // -------------------------------------------------------------------------
  const gearEastBrass = createGearMesh(0.30, 28, 5, 0.040, materials.gearBrass);
  gearEastBrass.position.set(0.90, -0.26, 0.036);
  gearsGroup.add(gearEastBrass);
  addRubyJewel(gearsGroup, 0.90, -0.26, 0.058, 0.062, 0.036);

  // Sculpted Right-Side Vertically-Brushed Rhodium Skeleton Bridge with Teardrop Cutout!
  const rightBridgeShape = new THREE.Shape();
  rightBridgeShape.moveTo(0.42, -0.58);
  rightBridgeShape.quadraticCurveTo(0.74, -0.68, 1.18, -0.32);
  rightBridgeShape.lineTo(1.56, -0.20);
  rightBridgeShape.lineTo(1.68, -0.54);
  rightBridgeShape.quadraticCurveTo(1.54, -1.16, 1.12, -1.48);
  rightBridgeShape.lineTo(0.72, -1.24);
  rightBridgeShape.quadraticCurveTo(0.44, -0.94, 0.42, -0.58);
  rightBridgeShape.closePath();

  // Signature teardrop skeleton window in right-side bridge (exact photo detail!)
  const teardropHole = new THREE.Path();
  teardropHole.moveTo(1.06, -1.16);
  teardropHole.quadraticCurveTo(0.94, -0.82, 1.16, -0.58);
  teardropHole.quadraticCurveTo(1.36, -0.78, 1.24, -1.14);
  teardropHole.closePath();
  rightBridgeShape.holes.push(teardropHole);

  const rightBridgeMesh = makeSculptedBridge(rightBridgeShape, 0.036, materials.rhodiumBridge, 0.024);
  gearsGroup.add(rightBridgeMesh);

  // Slotted steel bridge screws & keyless-works winding pinion on right flank
  addSlottedScrew(gearsGroup, 0.56, -0.76, 0.048, 0.078, materials.gearSteel);
  addSlottedScrew(gearsGroup, 1.54, -0.32, 0.048, 0.068, materials.gearSteel);

  const gearColumnWheel = createGearMesh(0.18, 14, 3, 0.055, materials.gearSteel);
  gearColumnWheel.position.set(1.56, 0.02, 0.01);
  gearsGroup.add(gearColumnWheel);

  // Keyless-works steel setting lever on far 3 o'clock edge
  const settingLever = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.88, 0.036), materials.rhodiumBridge);
  settingLever.position.set(1.80, -0.18, 0.032);
  settingLever.rotation.z = -0.06;
  gearsGroup.add(settingLever);
  addSlottedScrew(gearsGroup, 1.80, -0.36, 0.055, 0.064, materials.gearSteel);

  // -------------------------------------------------------------------------
  // 6G. UPPER-LEFT SKELETON FRAME, LOWER STEPPED ANTHRACITE BOSSES & 9:30 GOLD CAM
  // -------------------------------------------------------------------------
  // Upper-Left Sweeping Brushed Skeleton Bridge framing the red wheel & gold wheel
  const upperLeftBridgeShape = new THREE.Shape();
  upperLeftBridgeShape.moveTo(-1.82, 0.05);
  upperLeftBridgeShape.quadraticCurveTo(-1.76, 1.18, -0.84, 1.78);
  upperLeftBridgeShape.lineTo(-0.44, 1.88);
  upperLeftBridgeShape.lineTo(-0.34, 1.48);
  upperLeftBridgeShape.quadraticCurveTo(-1.12, 1.24, -1.36, 0.34);
  upperLeftBridgeShape.lineTo(-1.82, 0.05);
  upperLeftBridgeShape.closePath();

  const ulCutout = new THREE.Path();
  ulCutout.moveTo(-1.38, 1.02);
  ulCutout.quadraticCurveTo(-1.10, 1.44, -0.66, 1.62);
  ulCutout.quadraticCurveTo(-0.78, 1.30, -1.16, 0.92);
  ulCutout.closePath();
  upperLeftBridgeShape.holes.push(ulCutout);

  const upperLeftBridgeMesh = makeSculptedBridge(upperLeftBridgeShape, 0.034, materials.rhodiumBridge, 0.012);
  gearsGroup.add(upperLeftBridgeMesh);

  // Far-Left 9:30 Signature Gold Dumbbell Regulation Cam + Slotted Screw (Exact Photo Detail!)
  const goldCam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.032), materials.chatonGold);
  goldCam.position.set(-1.68, 0.08, 0.036);
  goldCam.rotation.z = -0.12;
  gearsGroup.add(goldCam);
  const goldCamKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.034, 18), materials.chatonGold);
  goldCamKnob.rotation.x = Math.PI / 2;
  goldCamKnob.position.set(-1.78, 0.09, 0.036);
  gearsGroup.add(goldCamKnob);
  addSlottedScrew(gearsGroup, -1.54, 0.06, 0.044, 0.068, materials.gearSteel);

  // Lower Brushed Rhodium Bridge Span + Iconic Dark Matte Anthracite Stepped Screw Bosses (6 o'clock!)
  const lowerBridgeShape = new THREE.Shape();
  lowerBridgeShape.moveTo(-1.08, -1.52);
  lowerBridgeShape.quadraticCurveTo(-0.22, -1.96, 0.88, -1.56);
  lowerBridgeShape.lineTo(0.68, -1.20);
  lowerBridgeShape.quadraticCurveTo(-0.18, -1.52, -0.82, -1.26);
  lowerBridgeShape.closePath();
  const lowerBridgeMesh = makeSculptedBridge(lowerBridgeShape, 0.036, materials.rhodiumBridge, 0.016);
  gearsGroup.add(lowerBridgeMesh);

  // Matte black-rhodium circular screw bosses & jewel collars along lower & center bridge (exact photo!)
  const bossCoords = [
    [-0.02, -0.84, 0.14, true],
    [-0.46, -1.48, 0.16, false],
    [ 0.12, -1.46, 0.19, false],
    [ 0.56, -1.44, 0.21, false],
    [-1.24,  0.96, 0.15, false],
    [ 1.38,  0.86, 0.15, false]
  ];
  bossCoords.forEach(([bx, by, br, hasRuby]) => {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 1.06, 0.034, 24), materials.anthracitePlate);
    boss.rotation.x = Math.PI / 2;
    boss.position.set(bx, by, 0.030);
    gearsGroup.add(boss);
    if (hasRuby) {
      addRubyJewel(gearsGroup, bx, by, 0.048, br * 0.65, br * 0.42);
    } else {
      addSlottedScrew(gearsGroup, bx, by, 0.048, br * 0.42, materials.anthracitePlate);
    }
  });

  // =========================================================================
  // 7. LAYER 5: SCULPTURAL 3D DAYTONA BATON HANDS & STEPPED CANNON PINION STACK
  // Floating cleanly above the subdials to cast real crisp 3D shadows across the dial!
  // =========================================================================
  const handsGroup = new THREE.Group();
  layerHands.add(handsGroup);
  layerHands.position.z = 0.255;

  // Real tall stepped steel cannon pinion shaft rising from the movement up through the hand stack!
  const cannonShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 0.24, 24), materials.gearSteel);
  cannonShaft.rotation.x = Math.PI / 2;
  cannonShaft.position.z = -0.10;
  handsGroup.add(cannonShaft);

  // Helper: Diamond-Cut Faceted 3D Baton Hand (Dual angled planes meeting at a central V-ridge!)
  // One facet catches bright studio light while the opposing facet falls into dark reflection — instant 3D realism from top view!
  function buildFacetedBatonHand(width, length, offsetY, lumeLen, lumeOffsetY, thickness) {
    const g = new THREE.Group();
    const halfW = width * 0.5;
    const y0 = offsetY - length * 0.5;
    const y1 = offsetY + length * 0.5;
    const zPeak = thickness;

    // 4-triangle angled prism roof along the baton body
    const positions = new Float32Array([
      // Left angled facet
      -halfW, y0, 0,   0, y0, zPeak,   0, y1, zPeak,
      -halfW, y0, 0,   0, y1, zPeak,  -halfW, y1, 0,
      // Right angled facet
       0, y0, zPeak,   halfW, y0, 0,   halfW, y1, 0,
       0, y0, zPeak,   halfW, y1, 0,   0, y1, zPeak,
      // Tapered chamfered tip cap
      -halfW, y1, 0,   0, y1, zPeak,   0, y1 + 0.075, 0,
       0, y1, zPeak,   halfW, y1, 0,   0, y1 + 0.075, 0
    ]);
    const facetGeom = new THREE.BufferGeometry();
    facetGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    facetGeom.computeVertexNormals();
    g.add(new THREE.Mesh(facetGeom, materials.hands));

    // Solid metallic underside body so it casts crisp deep shadows onto the dial!
    const underBody = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, length, thickness * 0.65), materials.skeletonBridge);
    underBody.position.set(0, offsetY, -thickness * 0.32);
    g.add(underBody);

    // Recessed Super-LumiNova® Grade X1 luminous center bar
    const lumeBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.44, lumeLen, 0.016), materials.lume);
    lumeBar.position.set(0, lumeOffsetY, zPeak * 0.72);
    g.add(lumeBar);

    return g;
  }

  // 7A. Diamond-Cut Faceted 3D Baton HOUR Hand
  const hourHandGroup = new THREE.Group();
  hourHandGroup.position.z = 0.0;
  hourHandGroup.add(buildFacetedBatonHand(0.132, 1.30, 0.52, 0.70, 0.72, 0.036));

  const hrCap = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.125, 0.048, 24), materials.hands);
  hrCap.rotation.x = Math.PI / 2;
  hourHandGroup.add(hrCap);
  handsGroup.add(hourHandGroup);

  // 7B. Diamond-Cut Faceted 3D Baton MINUTE Hand
  const minuteHandGroup = new THREE.Group();
  minuteHandGroup.position.z = 0.052;
  minuteHandGroup.add(buildFacetedBatonHand(0.110, 1.90, 0.80, 1.04, 1.08, 0.032));

  const minCap = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.102, 0.044, 24), materials.hands);
  minCap.rotation.x = Math.PI / 2;
  minuteHandGroup.add(minCap);
  handsGroup.add(minuteHandGroup);

  // 7C. Razor-Slender Central Chronograph Sweep Needle with Signature Crimson-Red Arrow Tip!
  const secondHandGroup = new THREE.Group();
  secondHandGroup.position.z = 0.090;

  const secShaft = new THREE.Mesh(new THREE.BoxGeometry(0.024, 2.38, 0.016), materials.secondsHand);
  secShaft.position.y = 0.72;
  secondHandGroup.add(secShaft);

  const secCounter = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.018, 18), materials.secondsHand);
  secCounter.rotation.x = Math.PI / 2;
  secCounter.position.y = -0.36;
  secondHandGroup.add(secCounter);

  const tipShape = new THREE.Shape();
  tipShape.moveTo(0, 0.24);
  tipShape.lineTo(-0.068, 0);
  tipShape.lineTo(0.068, 0);
  tipShape.closePath();
  const redTip = new THREE.Mesh(
    new THREE.ExtrudeGeometry(tipShape, { depth: 0.018, bevelEnabled: false }),
    materials.racingRed
  );
  redTip.position.set(0, 1.76, -0.009);
  secondHandGroup.add(redTip);

  const secCap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.038, 20), materials.hands);
  secCap.rotation.x = Math.PI / 2;
  secondHandGroup.add(secCap);

  handsGroup.add(secondHandGroup);

  // =========================================================================
  // 8. LAYER 6: DEEP RECESSED SKELETONIZED CALIBRE MAINPLATE (layerMovement)
  // =========================================================================
  const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(2.14, 72), materials.movementFloor);
  floorDisc.position.z = -0.34;
  layerMovement.add(floorDisc);

  // Sculpted open-worked anthracite skeleton mainplate with authentic cutouts
  const mpShape = new THREE.Shape();
  mpShape.absarc(0, 0, 2.12, 0, Math.PI * 2, false);
  const mpHoles = [
    [0, 0.86, 0.60],
    [-0.96, -0.04, 0.44],
    [0.96, -0.04, 0.44],
    [0, -0.96, 0.42],
    [-0.98, -0.84, 0.44],
    [0.95, -0.78, 0.36]
  ];
  mpHoles.forEach(([hx, hy, hr]) => {
    const hole = new THREE.Path();
    hole.absarc(hx, hy, hr, 0, Math.PI * 2, true);
    mpShape.holes.push(hole);
  });

  const mpGeom = new THREE.ExtrudeGeometry(mpShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    curveSegments: 48
  });
  mpGeom.translate(0, 0, -0.04);
  const mpMesh = new THREE.Mesh(mpGeom, materials.skeletonBridge);
  mpMesh.position.z = -0.11;
  layerMovement.add(mpMesh);

  // Rear movement gears for Exploded & Heart scenes
  const rearDriveGear = createGearMesh(0.76, 40, 6, 0.048, materials.gearBrass);
  rearDriveGear.position.set(0, 0, -0.14);
  layerMovement.add(rearDriveGear);

  const rearEscapeWheel = createGearMesh(0.38, 18, 4, 0.040, materials.gearSteel);
  rearEscapeWheel.position.set(0.95, -0.78, -0.12);
  layerMovement.add(rearEscapeWheel);
  addRubyJewel(layerMovement, 0.95, -0.78, -0.09, 0.068, 0.042);

  layerMovement.position.z = -0.12;

  // =========================================================================
  // 9. LAYER 7: MUSCULAR DEEP SCULPTED OYSTER CASE, LUGS, TRIPLOCK CROWN & PUSHERS
  // Substantial 3D watch body thickness (z = -0.44 to +0.16) so watch feels solid & real!
  // =========================================================================
  const caseGroup = new THREE.Group();

  // 9A. Sculpted Convex Curved Oyster Middle Case (LatheGeometry — substantial real thickness!)
  const caseProfilePts = [
    new THREE.Vector2(2.14, -0.42), // Inner caseback lip
    new THREE.Vector2(2.44, -0.42), // Caseback seat
    new THREE.Vector2(2.68, -0.28), // Lower curved bevel
    new THREE.Vector2(2.78, -0.10), // Convex mirror-polished case waist
    new THREE.Vector2(2.76,  0.06), // Upper curved waist
    new THREE.Vector2(2.69,  0.15), // Bezel seat shoulder
    new THREE.Vector2(2.14,  0.15)  // Inner wall
  ];
  const oysterCaseGeom = new THREE.LatheGeometry(caseProfilePts, 96);
  oysterCaseGeom.rotateX(Math.PI / 2);
  oysterCaseGeom.computeVertexNormals();
  const oysterCaseMesh = new THREE.Mesh(oysterCaseGeom, materials.casePolished);
  caseGroup.add(oysterCaseMesh);

  // 9B. 4 Tapered Sculpted Downward-Curving Daytona Oyster Lugs (Substantial 3D bevels!)
  function buildOysterLug(sideX, sideY) {
    const lugGroup = new THREE.Group();

    const lugShape = new THREE.Shape();
    lugShape.moveTo(0.0, 0.0);
    lugShape.lineTo(0.56, 0.0);
    lugShape.quadraticCurveTo(0.48, 0.65, 0.35, 1.20);
    lugShape.lineTo(0.02, 1.20);
    lugShape.lineTo(0.0, 0.0);
    lugShape.closePath();

    const lugGeom = new THREE.ExtrudeGeometry(lugShape, {
      depth: 0.48,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.042,
      bevelThickness: 0.042
    });
    lugGeom.translate(0, 0, -0.24);

    const lugMesh = new THREE.Mesh(lugGeom, materials.caseBrushed);
    lugGroup.add(lugMesh);

    lugGroup.scale.set(sideX, sideY, 1);
    lugGroup.position.set(sideX * 1.18, sideY * 1.98, -0.14);
    lugGroup.rotation.x = sideY * 0.28;
    lugGroup.rotation.z = -sideX * sideY * 0.08;
    caseGroup.add(lugGroup);
  }
  buildOysterLug(-1,  1);
  buildOysterLug( 1,  1);
  buildOysterLug(-1, -1);
  buildOysterLug( 1, -1);

  // 9C. 3 O'Clock Fluted Triplock Crown + Contoured Flowing Crown Guards
  const crownGroup = new THREE.Group();
  crownGroup.position.set(2.88, 0, -0.08);

  const crownTube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 24), materials.casePolished);
  crownTube.rotation.z = Math.PI / 2;
  crownTube.position.x = -0.10;
  crownGroup.add(crownTube);

  const crownCore = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 32), materials.casePolished);
  crownCore.rotation.z = Math.PI / 2;
  crownGroup.add(crownCore);

  // 24 razor-crisp Triplock knurled flutes around crown circumference
  for (let f = 0; f < 24; f++) {
    const fa = (f * Math.PI * 2) / 24;
    const flute = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.034, 0.044), materials.casePolished);
    flute.position.set(0, Math.cos(fa) * 0.36, Math.sin(fa) * 0.36);
    flute.rotation.x = -fa;
    crownGroup.add(flute);
  }

  // Domed polished end cap with micro raised emblem dots
  const crownCap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), materials.casePolished);
  crownCap.rotation.z = -Math.PI / 2;
  crownCap.position.x = 0.06;
  crownGroup.add(crownCap);

  caseGroup.add(crownGroup);

  // Flowing sculpted Oyster crown guards cradling the 3 o'clock Triplock crown
  for (let gSide of [-1, 1]) {
    const gAngle = gSide * 0.175;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.34), materials.casePolished);
    guard.position.set(Math.cos(gAngle) * 2.66, Math.sin(gAngle) * 2.66, -0.06);
    guard.rotation.z = gAngle + gSide * 0.28;
    caseGroup.add(guard);
  }

  // 9D. Iconic Daytona 2 O'Clock & 4 O'Clock Animated Screw-Down Chronograph Pushers!
  function buildChronoPusher(angleRad) {
    const pGroup = new THREE.Group();
    const dist = 2.72;
    pGroup.position.set(Math.cos(angleRad) * dist, Math.sin(angleRad) * dist, -0.08);
    pGroup.rotation.z = angleRad;

    // 1. Knurled screw-down locking collar against case flank
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.16, 24), materials.casePolished);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = 0.08;
    pGroup.add(collar);

    for (let k = 0; k < 18; k++) {
      const ka = (k * Math.PI * 2) / 18;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.038), materials.caseBrushed);
      tooth.position.set(0.08, Math.cos(ka) * 0.28, Math.sin(ka) * 0.28);
      tooth.rotation.x = -ka;
      pGroup.add(tooth);
    }

    // 2. Spring-loaded plunger sub-assembly (moves inward physically when pressed!)
    const plungerGroup = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 20), materials.casePolished);
    stem.rotation.z = Math.PI / 2;
    stem.position.x = 0.21;
    plungerGroup.add(stem);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.15, 28), materials.casePolished);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = 0.33;
    plungerGroup.add(cap);

    const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.35), materials.casePolished);
    capDome.rotation.z = -Math.PI / 2;
    capDome.position.x = 0.32;
    plungerGroup.add(capDome);

    pGroup.add(plungerGroup);
    caseGroup.add(pGroup);
    return plungerGroup;
  }
  const pusherStartStop = buildChronoPusher( 0.52); // 2 o'clock Start/Stop pusher
  const pusherReset     = buildChronoPusher(-0.52); // 4 o'clock Reset pusher

  // Full 360° Two-Tone Brushed/Polished Oyster Bracelet & Toggleable Artisanal Leather Strap
  const braceletController = buildBracelet(caseGroup, materials, edition);

  layerCase.add(caseGroup);
  layerCase.position.z = -0.02;

  // =========================================================================
  // 10. LAYER 8: SOLID CLOSED 3D FLUTED OYSTER CASEBACK (100% Solid from BOTH Front & Back!)
  // =========================================================================
  const casebackGroup = new THREE.Group();

  // Closed solid 3D machined Oyster caseback cup (outer conical skirt + inner machined threaded wall!)
  const cbSkirtPts = [
    new THREE.Vector2(0.00, -0.58), // Outer center back
    new THREE.Vector2(2.14, -0.58), // Outer flat disc rim
    new THREE.Vector2(2.26, -0.54), // Fluted step shoulder
    new THREE.Vector2(2.44, -0.42), // Outer case seat edge
    new THREE.Vector2(2.44, -0.37), // Threaded lip top
    new THREE.Vector2(2.22, -0.37), // Inner threaded ring shoulder
    new THREE.Vector2(2.12, -0.49), // Recessed inner cavity wall
    new THREE.Vector2(0.00, -0.49)  // Solid inner machined floor (visible when exploded from front!)
  ];
  const cbSkirtGeom = new THREE.LatheGeometry(cbSkirtPts, 72);
  cbSkirtGeom.rotateX(Math.PI / 2);
  cbSkirtGeom.computeVertexNormals();
  const cbSkirtMesh = new THREE.Mesh(cbSkirtGeom, materials.caseBrushed);
  casebackGroup.add(cbSkirtMesh);

  // Subtle concentric machined inner caseback groove ring (looks genuinely engineered in Exploded View!)
  const innerCbRing = new THREE.Mesh(new THREE.TorusGeometry(2.16, 0.028, 12, 72), materials.casePolished);
  innerCbRing.position.z = -0.375;
  casebackGroup.add(innerCbRing);

  // Bead-blasted jet-black laser-engraved conical side rim inscription band
  const cbRimBandGeom = new THREE.CylinderGeometry(2.435, 2.275, 0.115, 96, 1, true);
  const cbRimBandMesh = new THREE.Mesh(cbRimBandGeom, materials.casebackRimBand);
  cbRimBandMesh.rotation.x = Math.PI / 2;
  cbRimBandMesh.position.z = -0.48;
  casebackGroup.add(cbRimBandMesh);

  // Iconic Rolex finely fluted caseback perimeter teeth (84 razor-crisp micro-flutes embedded into solid cup)
  const cbFluteCount = 84;
  const cbFluteGeom = new THREE.BoxGeometry(0.044, 0.048, 0.056);
  const cbFlutesMesh = new THREE.InstancedMesh(cbFluteGeom, materials.casePolished, cbFluteCount);
  const cbDummy = new THREE.Object3D();
  for (let ft = 0; ft < cbFluteCount; ft++) {
    const fa = (ft * Math.PI * 2) / cbFluteCount;
    cbDummy.position.set(Math.cos(fa) * 2.20, Math.sin(fa) * 2.20, -0.555);
    cbDummy.rotation.set(0, 0, fa);
    cbDummy.updateMatrix();
    cbFlutesMesh.setMatrixAt(ft, cbDummy.matrix);
  }
  cbFlutesMesh.instanceMatrix.needsUpdate = true;
  casebackGroup.add(cbFlutesMesh);

  // Flat satin-brushed outer center disc with live laser-engraved FLUIDIC / A3016 / Custom Initials
  const casebackDisc = new THREE.Mesh(new THREE.CircleGeometry(2.04, 72), materials.caseback);
  casebackDisc.rotation.y = Math.PI;
  casebackDisc.position.z = -0.584;
  casebackGroup.add(casebackDisc);

  layerCaseback.add(casebackGroup);
  layerCaseback.position.z = 0;
  layerRotor.position.z = -0.34;

  // Assemble Watch Hierarchy
  watchRoot.add(layerSapphire);
  watchRoot.add(layerBezel);
  watchRoot.add(layerDial);
  watchRoot.add(layerGears);
  watchRoot.add(layerHands);
  watchRoot.add(layerMovement);
  watchRoot.add(layerCase);
  watchRoot.add(layerCaseback);
  watchRoot.add(layerRotor);

  // CRITICAL FOR REAL 3D DEPTH: Enable physical shadow casting & receiving across every opaque watch part!
  // Hands cast real shadows onto subdials, subdials onto gears, bridges onto barrel, bezel onto lugs!
  watchRoot.traverse((child) => {
    if ((child.isMesh || child.isInstancedMesh) && child !== sapphireMesh && child !== crystalEdgeGlint && child !== logoPlane && child !== cavityAoMesh) {
      if (!child.material || !child.material.transparent || child.material.map) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    }
  });

  // =========================================================================
  // 11. EXPLODABLE ITEMS — Crisp 3D Fan-Out for Identical Calibre 4130 & Subdials
  // =========================================================================
  const explodableItems = [
    { obj: subdialHoursObj.group,   offsetX: -0.55, offsetY:  0.10, offsetZ: 0.72 },
    { obj: subdialSecondsObj.group, offsetX:  0.00, offsetY: -0.55, offsetZ: 0.78 },
    { obj: subdialMinutesObj.group, offsetX:  0.55, offsetY:  0.10, offsetZ: 0.72 },
    { obj: barrelGroup,             offsetX:  0.22, offsetY:  0.58, offsetZ: 0.48 },
    { obj: redReversingGroup,       offsetX: -0.48, offsetY:  0.52, offsetZ: 0.36 },
    { obj: balanceAssembly,         offsetX: -0.58, offsetY: -0.48, offsetZ: 0.44 },
    { obj: gearEastBrass,           offsetX:  0.54, offsetY: -0.20, offsetZ: 0.38 },
    { obj: gearWestBrass,           offsetX: -0.54, offsetY:  0.12, offsetZ: 0.34 },
    { obj: gearSouthSteel,          offsetX:  0.00, offsetY: -0.50, offsetZ: 0.30 },
    { obj: gearCenterBrass,         offsetX:  0.24, offsetY: -0.26, offsetZ: 0.28 },
    { obj: gearColumnWheel,         offsetX:  0.55, offsetY:  0.12, offsetZ: 0.38 },
    { obj: centerHubGear,           offsetX:  0.00, offsetY:  0.00, offsetZ: 0.42 },
    { obj: rearDriveGear,           offsetX:  0.00, offsetY:  0.00, offsetZ: -0.36 },
    { obj: rearEscapeWheel,         offsetX:  0.45, offsetY: -0.40, offsetZ: -0.42 }
  ];

  // =========================================================================
  // 12. EDITION GPU TEXTURE CACHE, STRAP TOGGLE & LIVE CASEBACK ENGRAVING
  // =========================================================================
  let activeEditionRef = edition;
  let activeStrapType = edition.strapType || 'metal';
  let currentEngravingText = '';
  const editionTextureCache = new Map();

  editionTextureCache.set(edition.id, {
    chapter: materials.chapterRing.map,
    subHours: materials.subdialHours.map,
    subSeconds: materials.subdialSeconds.map,
    subMinutes: materials.subdialMinutes.map,
    leather: materials.strap.map
  });

  function getCachedEditionTextures(ed) {
    if (editionTextureCache.has(ed.id)) {
      return editionTextureCache.get(ed.id);
    }
    const bundle = {
      chapter: createDaytonaChapterRingTexture(ed),
      subHours: createDaytonaSubdialTexture('hours', ed),
      subSeconds: createDaytonaSubdialTexture('seconds', ed),
      subMinutes: createDaytonaSubdialTexture('minutes', ed),
      leather: createLeatherTexture(ed)
    };
    editionTextureCache.set(ed.id, bundle);
    return bundle;
  }

  function applyStrapMaterial(ed, strapType) {
    activeStrapType = strapType;
    if (strapType === 'metal') {
      materials.strap.color.set(ed.caseColor || '#D2D8E0');
      materials.strap.bumpScale = 0.004;
      materials.strap.metalness = ed.caseMetalness ?? 0.96;
      materials.strap.roughness = Math.min((ed.caseRoughness ?? 0.20) + 0.10, 0.38);

      materials.strapCenterPolished.color.set(ed.caseColor || '#DFE5ED');
      materials.strapCenterPolished.metalness = ed.caseMetalness ?? 0.99;
      materials.strapCenterPolished.roughness = ed.id === 'dlc' ? 0.16 : 0.07;
    } else {
      const leatherPalette = {
        steel: '#161C28',
        dlc: '#101216',
        champagne: '#3B2516',
        rose: '#442318'
      };
      materials.strap.color.set(leatherPalette[ed.id] || '#161C28');
      materials.strap.bumpScale = 0.042;
      materials.strap.metalness = 0.04;
      materials.strap.roughness = 0.62;
    }
    materials.strap.needsUpdate = true;
    materials.strapCenterPolished.needsUpdate = true;
    if (braceletController) {
      braceletController.update({ ...ed, strapType });
    }
  }

  return {
    root: watchRoot,
    layers,
    materials,
    explodableItems,
    // Daytona Cosmograph Calibre 4130 Live Kinematic Handles & Animated Pushers
    daytona: {
      subdialHourHand: subdialHoursObj.hand,
      subdialSecondHand: subdialSecondsObj.hand,
      subdialMinuteHand: subdialMinutesObj.hand,
      barrelWheel,
      barrelDrumTeeth,
      redReversingGroup,
      gearEastBrass,
      gearWestBrass,
      gearSouthSteel,
      gearCenterBrass,
      gearColumnWheel,
      localEscapeWheel,
      palletForkGroup,
      pusherStartStop,
      pusherReset
    },
    // Backwards-Compatible Handles for watchThreeViewer.js
    centerHubGear,
    hands: {
      hour: hourHandGroup,
      minute: minuteHandGroup,
      second: secondHandGroup
    },
    gears: {
      fourthWheel: rearDriveGear,
      escapeWheel: rearEscapeWheel,
      thirdWheel: gearCenterBrass
    },
    balanceWheel: balanceWheelGroup,
    hairspring: hairspringMesh,
    tourbillon: barrelWheel,
    tourbillonSecondsHand: subdialSecondsObj.hand,
    rotor: layerRotor,
    updateEdition(newEdition) {
      activeEditionRef = newEdition;
      const tex = getCachedEditionTextures(newEdition);

      const isDlc = newEdition.id === 'dlc';
      materials.casePolished.color.set(newEdition.caseColor);
      materials.casePolished.metalness = newEdition.caseMetalness ?? 0.98;
      materials.casePolished.roughness = isDlc ? 0.18 : 0.08;

      materials.caseBrushed.color.set(newEdition.caseColor);
      materials.caseBrushed.metalness = newEdition.caseMetalness ?? 0.96;
      materials.caseBrushed.roughness = isDlc ? 0.36 : 0.28;

      materials.chapterRing.map = tex.chapter;
      materials.chapterRing.needsUpdate = true;

      materials.subdialHours.map = tex.subHours;
      materials.subdialHours.needsUpdate = true;

      materials.subdialSeconds.map = tex.subSeconds;
      materials.subdialSeconds.needsUpdate = true;

      materials.subdialMinutes.map = tex.subMinutes;
      materials.subdialMinutes.needsUpdate = true;

      // Harmonize skeleton bridges with edition (warm bronze-grey for Rose/Gold, cool gunmetal for Steel/DLC)
      materials.skeletonBridge.color.setHex(
        newEdition.id === 'rose' ? 0x5B4C47 : (newEdition.id === 'champagne' ? 0x5C5544 : (isDlc ? 0x2F343E : 0x4E5562))
      );

      if (materials.caseback.map) materials.caseback.map.dispose();
      materials.caseback.map = createFlatCasebackTexture(newEdition, currentEngravingText);
      materials.caseback.metalness = newEdition.caseMetalness ?? 0.96;
      materials.caseback.needsUpdate = true;

      materials.hands.color.set(newEdition.handsColor);
      materials.lume.emissive.set(newEdition.lumeColor);

      materials.strap.map = tex.leather;
      applyStrapMaterial(newEdition, activeStrapType);

      if (materials.stitch) {
        materials.stitch.color.set(newEdition.stitchColor || '#FAF5EE');
      }
    },
    setStrapType(strapType) {
      applyStrapMaterial(activeEditionRef, strapType);
      return activeStrapType;
    },
    getStrapType() {
      return activeStrapType;
    },
    setCustomEngraving(text) {
      currentEngravingText = (text || '').trim().slice(0, 18);
      if (materials.caseback.map) materials.caseback.map.dispose();
      materials.caseback.map = createFlatCasebackTexture(activeEditionRef, currentEngravingText);
      materials.caseback.needsUpdate = true;
    },
    setNightLume(enabled) {
      materials.lume.emissiveIntensity = enabled ? 4.4 : 0.08;
      materials.racingRed.emissiveIntensity = enabled ? 1.15 : 0.25;
      materials.racingYellow.emissiveIntensity = enabled ? 0.95 : 0.20;
      materials.racingBlue.emissiveIntensity = enabled ? 1.05 : 0.22;
      materials.rubyGem.emissiveIntensity = enabled ? 1.55 : 0.45;
      arEdgeMat.opacity = enabled ? 0.34 : 0.22;
    }
  };
}

/**
 * Builds the complete 360° ergonomic Rolex Daytona Oyster Bracelet (satin-brushed outer links
 * + mirror-polished center links + solid curved end-links + Oysterlock clasp)
 * AND the toggleable French-stitched artisanal calfskin leather strap.
 */
function buildBracelet(parentGroup, materials, edition) {
  const braceletContainer = new THREE.Group();
  parentGroup.add(braceletContainer);

  const metalGroup = new THREE.Group();
  const leatherGroup = new THREE.Group();
  braceletContainer.add(metalGroup);
  braceletContainer.add(leatherGroup);

  metalGroup.visible = (edition.strapType === 'metal');
  leatherGroup.visible = (edition.strapType !== 'metal');

  // Ergonomic Wrist Spline: Natural wrist oval in Y-Z plane
  const topPts = [
    new THREE.Vector3(0, 2.48, -0.18),
    new THREE.Vector3(0, 2.84, -0.32),
    new THREE.Vector3(0, 3.18, -0.58),
    new THREE.Vector3(0, 3.38, -0.98),
    new THREE.Vector3(0, 3.42, -1.50),
    new THREE.Vector3(0, 3.24, -2.10),
    new THREE.Vector3(0, 2.86, -2.72),
    new THREE.Vector3(0, 2.30, -3.24),
    new THREE.Vector3(0, 1.58, -3.64),
    new THREE.Vector3(0, 0.75, -3.84)
  ];
  const topCurve = new THREE.CatmullRomCurve3(topPts, false, 'centripetal');
  const botPts = topPts.map(p => new THREE.Vector3(0, -p.y, p.z));
  const botCurve = new THREE.CatmullRomCurve3(botPts, false, 'centripetal');

  const rightVec = new THREE.Vector3(1, 0, 0);
  const basisMatrix = new THREE.Matrix4();
  const numLinks = 13;

  // =========================================================
  // 1. ROLEX OYSTER 3-PIECE BRACELET (Brushed Outer + Mirror-Polished Center Links!)
  // =========================================================
  for (let half of ['top', 'bot']) {
    const isTop = half === 'top';
    const curve = isTop ? topCurve : botCurve;
    const linkRight = isTop ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);

    for (let i = 0; i < numLinks; i++) {
      const t = (i + 0.5) / numLinks;
      const pt = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t).normalize();
      const normal = new THREE.Vector3().crossVectors(linkRight, tangent).normalize();

      basisMatrix.makeBasis(linkRight, tangent, normal);

      // Authentic Oyster taper: 2.34 at solid end-links down to 1.66 at Oysterlock clasp
      const totalWidth = 2.34 - t * 0.68;
      const centerWidth = totalWidth * 0.36;
      const outerWidth = (totalWidth - centerWidth) * 0.48;
      const linkLen = 0.37;
      const linkThick = 0.22;

      const rowGroup = new THREE.Group();
      rowGroup.position.copy(pt);
      rowGroup.setRotationFromMatrix(basisMatrix);

      // Mirror-Polished Center Link (Signature Daytona Oyster brilliance!)
      const centerMesh = new THREE.Mesh(
        new THREE.BoxGeometry(centerWidth, linkLen, linkThick + 0.025),
        materials.strapCenterPolished
      );
      rowGroup.add(centerMesh);

      // Satin-Brushed Left & Right Outer Links
      const outerGeom = new THREE.BoxGeometry(outerWidth, linkLen, linkThick);
      const leftMesh = new THREE.Mesh(outerGeom, materials.strap);
      leftMesh.position.set(-totalWidth / 2 + outerWidth / 2, 0, -0.008);
      rowGroup.add(leftMesh);

      const rightMesh = new THREE.Mesh(outerGeom, materials.strap);
      rightMesh.position.set(totalWidth / 2 - outerWidth / 2, 0, -0.008);
      rowGroup.add(rightMesh);

      // Articulated Steel Connecting Pin
      const pinMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, totalWidth * 0.94, 8),
        materials.casePolished
      );
      pinMesh.rotation.z = Math.PI / 2;
      pinMesh.position.set(0, linkLen / 2, 0);
      rowGroup.add(pinMesh);

      // Solid End-Link (SEL) bridging seamlessly into the curved Oyster case lugs
      if (i === 0) {
        const selOuter = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.54, 0.26), materials.strap);
        selOuter.position.set(0, -0.10, -0.01);
        rowGroup.add(selOuter);

        const selCenter = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 0.285), materials.strapCenterPolished);
        selCenter.position.set(0, -0.10, 0.0);
        rowGroup.add(selCenter);
      }

      metalGroup.add(rowGroup);
    }
  }

  // =========================================================
  // 2. OYSTERLOCK SAFETY FOLDING CLASP (Back of Wrist)
  // =========================================================
  const claspGroup = new THREE.Group();
  claspGroup.position.set(0, 0, -3.86);

  claspGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.50, 0.28), materials.strap));

  const claspCenterStrip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.48, 0.30), materials.strapCenterPolished);
  claspGroup.add(claspCenterStrip);

  const claspLockFlip = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.44, 0.08), materials.casePolished);
  claspLockFlip.position.set(0, 0.54, -0.16);
  claspGroup.add(claspLockFlip);

  const claspBrand = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.20, 0.04), materials.hands);
  claspBrand.position.set(0, 0, -0.17);
  claspGroup.add(claspBrand);

  const scissorBlade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.28, 0.06), materials.casePolished);
  scissorBlade.position.set(0, 0, 0.16);
  claspGroup.add(scissorBlade);

  metalGroup.add(claspGroup);

  // =========================================================
  // 3. ARTISANAL LEATHER STRAP (Toggleable French-Stitched Calfskin)
  // =========================================================
  function createSmoothLeatherBandGeometry(curve, isTop) {
    const M = 64;
    const positions = [];
    const uvs = [];
    const indices = [];

    const rightVecLocal = isTop ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);
    const numCross = 14;

    for (let j = 0; j <= M; j++) {
      const s = j / M;
      const pt = curve.getPointAt(s);
      const tan = curve.getTangentAt(s).normalize();
      const norm = new THREE.Vector3().crossVectors(rightVecLocal, tan).normalize();

      const W = 2.34 - s * 0.68;
      const halfW = W / 2;
      const baseThick = 0.36 - s * 0.11;
      const dome = 0.09 - s * 0.04;

      for (let p = 0; p <= 7; p++) {
        const u = -1 + (p / 7) * 2;
        const lx = u * halfW;
        const domeFactor = Math.max(0, 1 - Math.pow(u / 0.76, 2));
        const stitchDist = Math.abs(Math.abs(u) - 0.86);
        const stitchDip = Math.exp(-stitchDist * stitchDist * 32) * 0.018;
        const lz = baseThick / 2 + dome * domeFactor - stitchDip;

        positions.push(
          pt.x + lx * rightVecLocal.x + lz * norm.x,
          pt.y + lx * rightVecLocal.y + lz * norm.y,
          pt.z + lx * rightVecLocal.z + lz * norm.z
        );
        uvs.push((u + 1) * 0.5, s * 6);
      }

      for (let p = 1; p <= 6; p++) {
        const u = 1 - (p / 6) * 2;
        const lx = u * (halfW - 0.02);
        const lz = -baseThick / 2;

        positions.push(
          pt.x + lx * rightVecLocal.x + lz * norm.x,
          pt.y + lx * rightVecLocal.y + lz * norm.y,
          pt.z + lx * rightVecLocal.z + lz * norm.z
        );
        uvs.push((u + 1) * 0.5, s * 6);
      }
    }

    for (let j = 0; j < M; j++) {
      for (let k = 0; k < numCross; k++) {
        const nextK = (k + 1) % numCross;
        indices.push(j * numCross + k, (j + 1) * numCross + k, j * numCross + nextK);
        indices.push(j * numCross + nextK, (j + 1) * numCross + k, (j + 1) * numCross + nextK);
      }
    }
    for (let k = 1; k < numCross - 1; k++) indices.push(0, k, k + 1);
    const offsetM = M * numCross;
    for (let k = 1; k < numCross - 1; k++) indices.push(offsetM, offsetM + k + 1, offsetM + k);

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  leatherGroup.add(new THREE.Mesh(createSmoothLeatherBandGeometry(topCurve, true), materials.strap));
  leatherGroup.add(new THREE.Mesh(createSmoothLeatherBandGeometry(botCurve, false), materials.strap));

  for (let half of ['top', 'bot']) {
    const isTop = half === 'top';
    const endFiller = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.34, 24), materials.strap);
    endFiller.rotation.z = Math.PI / 2;
    endFiller.position.set(0, isTop ? 2.46 : -2.46, -0.18);
    leatherGroup.add(endFiller);
  }

  const punctureMat = new THREE.MeshBasicMaterial({ color: 0x030508 });
  const stitchGeom = new THREE.CylinderGeometry(0.020, 0.020, 0.12, 8);
  const numStitches = 28;

  for (let half of ['top', 'bot']) {
    const isTop = half === 'top';
    const curve = isTop ? topCurve : botCurve;

    for (let k = 0; k < numStitches; k++) {
      const s = (k + 0.6) / (numStitches + 0.2);
      const pt = curve.getPointAt(s);
      const tan = curve.getTangentAt(s).normalize();
      const norm = isTop
        ? new THREE.Vector3(0, -tan.z, tan.y).normalize()
        : new THREE.Vector3(0, tan.z, -tan.y).normalize();

      const basis = new THREE.Matrix4();
      basis.makeBasis(rightVec, tan, norm);

      const W = 2.34 - s * 0.68;
      const halfW = W / 2;
      const baseThick = 0.36 - s * 0.11;
      const dome = 0.09 - s * 0.04;

      for (let side of [-1, 1]) {
        const lx = side * (halfW - 0.14);
        const u = lx / halfW;
        const domeFactor = Math.max(0, 1 - Math.pow(u / 0.76, 2));
        const lz = baseThick / 2 + dome * domeFactor + 0.016;

        const stitchGroup = new THREE.Group();
        stitchGroup.position.copy(pt);
        stitchGroup.setRotationFromMatrix(basis);

        const stitchMesh = new THREE.Mesh(stitchGeom, materials.stitch);
        stitchMesh.position.set(lx, 0, lz);
        stitchMesh.rotation.z = side * (isTop ? 0.31 : -0.31);
        stitchGroup.add(stitchMesh);
        leatherGroup.add(stitchGroup);
      }
    }
  }

  const leatherBuckleGroup = new THREE.Group();
  leatherBuckleGroup.position.set(0, 0, -3.86);
  leatherBuckleGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.94, 0.24), materials.casePolished));
  leatherGroup.add(leatherBuckleGroup);

  return {
    update(newEdition) {
      metalGroup.visible = (newEdition.strapType === 'metal');
      leatherGroup.visible = (newEdition.strapType !== 'metal');
    }
  };
}
