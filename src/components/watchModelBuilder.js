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
  createExhibitionCasebackRingMaps,
  createExhibitionRotorFaceMaps,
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
  const carbonMaps = createForgedCarbonBezelMaps(edition);
  const rehautMaps = createRehautMaps(edition);
  const mainspringTex = createMainspringTexture();
  const logoPlaqueTex = createDaytonaLogoPlaqueTexture();
  const exhibitionCbMaps = createExhibitionCasebackRingMaps(edition);
  const exhibitionRotorMaps = createExhibitionRotorFaceMaps(edition);

  // =========================================================================
  // 1. PHOTOREALISTIC PBR MATERIALS (Velvety Bead-Blasted Matte Ceramic & Brushed Contrast!)
  // =========================================================================
  const isInitMatte = Boolean(edition.isMatte);
  const materials = {
    // Crisp chamfer bevels, crown facets & pushers (respects matte ceramic finish on initial load!)
    casePolished: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#1A1D24'),
      metalness: isInitMatte ? (edition.caseMetalness ?? 0.32) : (edition.caseMetalness ?? 0.98),
      roughness: isInitMatte ? Math.max((edition.caseRoughness ?? 0.74) - 0.12, 0.54) : Math.max((edition.caseRoughness ?? 0.16) * 0.55, 0.07),
      side: THREE.DoubleSide,
      envMapIntensity: isInitMatte ? 1.05 : 2.6
    }),
    // Fine micro-blasted matte flanks, shoulders & outer Oyster links
    caseBrushed: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#1A1D24'),
      bumpMap: brushedMap,
      bumpScale: isInitMatte ? 0.008 : 0.004,
      roughnessMap: brushedMap,
      metalness: isInitMatte ? (edition.caseMetalness ?? 0.30) : (edition.caseMetalness ?? 0.96),
      roughness: isInitMatte ? (edition.caseRoughness ?? 0.76) : Math.min((edition.caseRoughness ?? 0.22) + 0.12, 0.42),
      side: THREE.DoubleSide,
      envMapIntensity: isInitMatte ? 0.92 : 2.1
    }),
    // Alias for external compatibility
    case: null,
    // Matte Ceramic / Forged Carbon Tachymeter Bezel with Deeply Carved Engraving
    forgedCarbonBezel: new THREE.MeshPhysicalMaterial({
      map: carbonMaps.map,
      bumpMap: carbonMaps.bumpMap,
      bumpScale: 0.068,
      roughnessMap: carbonMaps.roughnessMap,
      roughness: isInitMatte ? 0.94 : 0.92,
      metalness: isInitMatte ? 0.18 : 0.14,
      clearcoat: isInitMatte ? 0.04 : 0.14,
      clearcoatRoughness: 0.34,
      envMapIntensity: isInitMatte ? 0.65 : 0.72
    }),
    // Outer Coin-Edge Bezel Rim Hardware
    blackRimMetal: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.bezelRimColor || '#14171D'),
      metalness: isInitMatte ? 0.32 : 0.92,
      roughness: isInitMatte ? 0.72 : 0.24,
      envMapIntensity: isInitMatte ? 0.95 : 1.4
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
    // Edition-Matched Laser-Engraved Inner Rehaut
    rehaut: new THREE.MeshStandardMaterial({
      map: rehautMaps.map,
      bumpMap: rehautMaps.bumpMap,
      bumpScale: 0.036,
      metalness: isInitMatte ? 0.34 : 0.86,
      roughness: isInitMatte ? 0.68 : 0.26,
      side: THREE.BackSide,
      envMapIntensity: isInitMatte ? 1.0 : 1.8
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
      map: exhibitionCbMaps.map,
      bumpMap: exhibitionCbMaps.bumpMap,
      bumpScale: 0.032,
      metalness: isInitMatte ? (edition.caseMetalness ?? 0.30) : (edition.caseMetalness ?? 0.96),
      roughness: isInitMatte ? (edition.caseRoughness ?? 0.74) : 0.24,
      side: THREE.DoubleSide,
      envMapIntensity: isInitMatte ? 0.95 : 2.1
    }),
    rotor: new THREE.MeshStandardMaterial({
      map: exhibitionRotorMaps.map,
      bumpMap: exhibitionRotorMaps.bumpMap,
      bumpScale: 0.022,
      metalness: 0.96,
      roughness: 0.20,
      side: THREE.DoubleSide,
      envMapIntensity: 2.5
    }),
    rearSapphire: new THREE.MeshPhysicalMaterial({
      color: 0xF0F6FF,
      transparent: true,
      opacity: 0.10,
      roughness: 0.01,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      iridescence: 0.24,
      iridescenceIOR: 1.38,
      ior: 1.77,
      envMapIntensity: 2.0,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    // Oyster Bracelet (respects matte ceramic finish on initial load!) & Leather Strap
    strap: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#1A1D24'),
      map: createLeatherTexture(edition),
      bumpMap: createLeatherBumpMap(),
      bumpScale: edition.strapType === 'metal' ? (isInitMatte ? 0.008 : 0.004) : 0.042,
      roughnessMap: createLeatherRoughnessMap(),
      metalness: edition.strapType === 'metal' ? (isInitMatte ? (edition.caseMetalness ?? 0.30) : (edition.caseMetalness ?? 0.96)) : 0.04,
      roughness: edition.strapType === 'metal' ? (isInitMatte ? (edition.caseRoughness ?? 0.74) : 0.28) : 0.62,
      envMapIntensity: isInitMatte ? 0.95 : 1.9
    }),
    strapCenterPolished: new THREE.MeshStandardMaterial({
      color: new THREE.Color(edition.caseColor || '#1A1D24'),
      metalness: isInitMatte ? (edition.caseMetalness ?? 0.32) : (edition.caseMetalness ?? 0.99),
      roughness: isInitMatte ? Math.max((edition.caseRoughness ?? 0.74) - 0.08, 0.56) : 0.07,
      envMapIntensity: isInitMatte ? 1.05 : 2.3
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
  // 6E. LOWER-LEFT (7:30): INTEGRATED RECESSED CHRONOGRAPH INTERMEDIATE TRAIN (Clean Skeleton Architecture)
  // -------------------------------------------------------------------------
  const gearBalanceSlot = createGearMesh(0.42, 38, 5, 0.036, materials.gearBrass);
  gearBalanceSlot.position.set(-0.96, -0.68, -0.042);
  gearsGroup.add(gearBalanceSlot);
  addRubyJewel(gearsGroup, -0.96, -0.68, -0.012, 0.088, 0.052);

  // Subtle dark anthracite chronograph retaining arm anchoring the lower-left gear pivot
  const lowerLeftArmShape = new THREE.Shape();
  lowerLeftArmShape.moveTo(-1.46, -0.54);
  lowerLeftArmShape.quadraticCurveTo(-1.12, -0.44, -0.82, -0.60);
  lowerLeftArmShape.lineTo(-0.82, -0.80);
  lowerLeftArmShape.quadraticCurveTo(-1.14, -0.86, -1.44, -0.74);
  lowerLeftArmShape.closePath();
  const lowerLeftArm = makeSculptedBridge(lowerLeftArmShape, 0.028, materials.anthracitePlate, -0.008);
  gearsGroup.add(lowerLeftArm);
  addSlottedScrew(gearsGroup, -1.30, -0.64, 0.012, 0.048, materials.gearSteel);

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
  // 8. LAYER 6: OPEN-WORKED CALIBRE 4130 MAINPLATE & EXHIBITION REAR MOVEMENT (layerMovement)
  // Fully visible from BOTH front skeleton cutouts AND rear sapphire exhibition caseback!
  // =========================================================================
  // Sculpted open-worked anthracite skeleton mainplate with authentic cutouts (no solid blocking floor!)
  const mpShape = new THREE.Shape();
  mpShape.absarc(0, 0, 2.12, 0, Math.PI * 2, false);
  const mpHoles = [
    [0, 0.86, 0.58],
    [-0.96, -0.04, 0.44],
    [0.96, -0.04, 0.44],
    [0, -0.96, 0.44],
    [-0.96, -0.82, 0.42],
    [0.94, -0.78, 0.38]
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
  mpMesh.position.z = -0.10;
  layerMovement.add(mpMesh);

  // Rear Exhibition Movement Gallery (rotated 180° around Y so +Z points OUT through the sapphire caseback!)
  const rearGallery = new THREE.Group();
  rearGallery.rotation.y = Math.PI;
  rearGallery.position.z = -0.22;
  layerMovement.add(rearGallery);

  // Deep machined dark inner movement retaining ring framing the rear exhibition window
  const rearFrameRing = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.065, 16, 72), materials.anthracitePlate);
  rearFrameRing.position.z = 0.08;
  rearGallery.add(rearFrameRing);

  // 5 Interlocking Visible Rear Calibre 4130 Gears gleaming beneath the open-worked rotor!
  const rearDriveGear = createGearMesh(0.74, 42, 6, 0.048, materials.gearBrass);
  rearDriveGear.position.set(0.0, 0.0, 0.01);
  rearGallery.add(rearDriveGear);

  const rearEscapeWheel = createGearMesh(0.46, 36, 5, 0.042, materials.gearSteel);
  rearEscapeWheel.position.set(0.86, -0.64, 0.045);
  rearGallery.add(rearEscapeWheel);

  const rearLowerLeftWheel = createGearMesh(0.50, 40, 5, 0.044, materials.gearBrass);
  rearLowerLeftWheel.position.set(-0.78, -0.74, 0.03);
  rearGallery.add(rearLowerLeftWheel);

  const rearUpperRightWheel = createGearMesh(0.54, 44, 6, 0.044, materials.gearSteel);
  rearUpperRightWheel.position.set(0.68, 0.78, 0.025);
  rearGallery.add(rearUpperRightWheel);

  const rearUpperLeftWheel = createGearMesh(0.42, 32, 4, 0.040, materials.gearBrass);
  rearUpperLeftWheel.position.set(-0.92, 0.48, 0.035);
  rearGallery.add(rearUpperLeftWheel);

  // Rear Open-Worked Brushed Rhodium Chronograph Bridge #1 (Sweeping lower-right arch with gear cutouts!)
  const rBridge1 = new THREE.Shape();
  rBridge1.moveTo(-0.32, -1.64);
  rBridge1.quadraticCurveTo(0.45, -1.68, 1.24, -1.10);
  rBridge1.quadraticCurveTo(1.66, -0.52, 1.56, 0.24);
  rBridge1.lineTo(1.18, 0.34);
  rBridge1.quadraticCurveTo(0.95, -0.35, 0.56, -0.68);
  rBridge1.quadraticCurveTo(0.10, -1.04, -0.44, -1.20);
  rBridge1.closePath();
  const rHole1 = new THREE.Path();
  rHole1.absarc(0.86, -0.64, 0.26, 0, Math.PI * 2, true);
  rBridge1.holes.push(rHole1);
  rearGallery.add(makeSculptedBridge(rBridge1, 0.044, materials.rhodiumBridge, 0.095));

  // Rear Open-Worked Brushed Rhodium Chronograph Bridge #2 (Upper sweeping winding train bridge!)
  const rBridge2 = new THREE.Shape();
  rBridge2.moveTo(-1.54, 0.32);
  rBridge2.quadraticCurveTo(-1.18, 1.38, -0.08, 1.62);
  rBridge2.quadraticCurveTo(0.98, 1.62, 1.48, 0.88);
  rBridge2.lineTo(1.10, 0.62);
  rBridge2.quadraticCurveTo(0.65, 1.12, -0.05, 1.14);
  rBridge2.quadraticCurveTo(-0.78, 1.06, -1.14, 0.24);
  rBridge2.closePath();
  const rHole2 = new THREE.Path();
  rHole2.absarc(0.48, 1.14, 0.20, 0, Math.PI * 2, true);
  rBridge2.holes.push(rHole2);
  const rHole3 = new THREE.Path();
  rHole3.absarc(-0.56, 1.08, 0.19, 0, Math.PI * 2, true);
  rBridge2.holes.push(rHole3);
  rearGallery.add(makeSculptedBridge(rBridge2, 0.044, materials.rhodiumBridge, 0.095));

  // Rear Open-Worked Lower-Left Chronograph Lever Bridge #3
  const rBridge3 = new THREE.Shape();
  rBridge3.moveTo(-1.58, -0.18);
  rBridge3.quadraticCurveTo(-1.56, -1.02, -0.82, -1.48);
  rBridge3.lineTo(-0.46, -1.16);
  rBridge3.quadraticCurveTo(-0.98, -0.84, -1.14, -0.18);
  rBridge3.closePath();
  rearGallery.add(makeSculptedBridge(rBridge3, 0.040, materials.rhodiumBridge, 0.090));

  // Rear Precision Slotted Steel Bridge Screws & Gold-Chaton Crimson Ruby Pivot Jewels (facing out!)
  const rearScrews = [
    [-1.28,  0.54], [-0.94, 1.16], [ 0.06, 1.38], [ 1.18, 0.96],
    [ 1.34,  0.04], [ 1.24, -0.82], [ 0.26, -1.36], [-0.66, -1.26], [-1.34, -0.58]
  ];
  rearScrews.forEach(([sx, sy]) => addSlottedScrew(rearGallery, sx, sy, 0.122, 0.064, materials.gearSteel));

  const rearRubies = [
    [ 0.86, -0.64, 0.072],
    [-0.78, -0.74, 0.056],
    [ 0.68,  0.78, 0.052],
    [-0.92,  0.48, 0.062],
    [-0.08,  1.26, 0.120]
  ];
  rearRubies.forEach(([rx, ry, rz]) => addRubyJewel(rearGallery, rx, ry, rz, 0.092, 0.056));

  layerMovement.position.z = -0.10;

  // =========================================================================
  // 9. LAYER 7: HARD-EDGED CNC-MACHINED ARCHITECTURAL MONOBLOC CASE
  // Every machined face has split hard-edge normals (NO melted smooth-shaded chrome!)
  // contrasting satin-brushed flanks, razor-sharp 45° mirror chamfers & recessed dark grooves!
  // =========================================================================
  const caseGroup = new THREE.Group();

  // Helper: Single hard-edged CNC-turned frustum/bevel/flange band (zero normal bleeding across edges!)
  function addMachinedBand(parent, r0, z0, r1, z1, material, segs = 96) {
    const geom = new THREE.LatheGeometry([
      new THREE.Vector2(r0, z0),
      new THREE.Vector2(r1, z1)
    ], segs);
    geom.rotateX(Math.PI / 2);
    geom.computeVertexNormals();
    const mesh = new THREE.Mesh(geom, material);
    parent.add(mesh);
    return mesh;
  }

  // -------------------------------------------------------------------------
  // 9A. MULTI-TIER CNC OUTER MONOBLOC (Brushed Vertical Tiers + 45° Mirror Chamfers + Recessed Waist Channel!)
  // Ordered CCW around cross-section so every single face normal points crisply outward!
  // -------------------------------------------------------------------------
  // Bottom stepped caseback flange (facing -Z)
  addMachinedBand(caseGroup, 2.16, -0.415, 2.43, -0.415, materials.caseBrushed);
  addMachinedBand(caseGroup, 2.43, -0.415, 2.43, -0.370, materials.casePolished); // Crisp vertical step
  addMachinedBand(caseGroup, 2.43, -0.370, 2.55, -0.370, materials.caseBrushed);  // Flat lower rim shelf

  // Razor-sharp 45° lower mirror-polished bevel chamfer (catches crisp bright edge line!)
  addMachinedBand(caseGroup, 2.55, -0.370, 2.69, -0.260, materials.casePolished);

  // Lower flat satin-brushed vertical mid-case band (NO round sausage curve!)
  addMachinedBand(caseGroup, 2.69, -0.260, 2.69, -0.150, materials.caseBrushed);

  // Deep recessed CNC architectural waist groove running 360° around the middle case flank!
  addMachinedBand(caseGroup, 2.69, -0.150, 2.625, -0.125, materials.casePolished);     // Lower 45° groove bevel
  addMachinedBand(caseGroup, 2.625, -0.125, 2.625, -0.025, materials.anthracitePlate); // Matte recessed channel floor
  addMachinedBand(caseGroup, 2.625, -0.025, 2.69,  0.000, materials.casePolished);     // Upper 45° groove bevel

  // Upper flat satin-brushed vertical mid-case band
  addMachinedBand(caseGroup, 2.69,  0.000, 2.69,  0.095, materials.caseBrushed);

  // Razor-sharp 45° upper mirror-polished bevel chamfer (signature haute-horlogerie edge glint!)
  addMachinedBand(caseGroup, 2.69,  0.095, 2.56,  0.172, materials.casePolished);

  // Flat satin-brushed upper case shoulder deck & crisp bezel-retaining terrace (facing +Z)
  addMachinedBand(caseGroup, 2.56,  0.172, 2.42,  0.172, materials.caseBrushed);
  addMachinedBand(caseGroup, 2.42,  0.172, 2.42,  0.148, materials.casePolished); // Inner bezel step wall
  addMachinedBand(caseGroup, 2.42,  0.148, 2.16,  0.148, materials.anthracitePlate);

  // -------------------------------------------------------------------------
  // 9B. STEPPED CNC-MACHINED INNER MOVEMENT CHASSIS (Crisp architectural detail in Exploded View!)
  // -------------------------------------------------------------------------
  addMachinedBand(caseGroup, 2.16,  0.148, 2.16, -0.020, materials.anthracitePlate); // Upper inner caliber seat
  addMachinedBand(caseGroup, 2.16, -0.020, 2.23, -0.020, materials.caseBrushed);     // Machined inner shoulder ledge
  addMachinedBand(caseGroup, 2.23, -0.020, 2.23, -0.250, materials.anthracitePlate); // Recessed movement barrel housing
  addMachinedBand(caseGroup, 2.23, -0.250, 2.16, -0.250, materials.caseBrushed);     // Lower gasket seat ledge
  addMachinedBand(caseGroup, 2.16, -0.250, 2.16, -0.415, materials.anthracitePlate); // Caseback thread bore

  // 5 Crisp machined internal caseback thread ridges inside the inner housing wall
  for (let tr = 0; tr < 5; tr++) {
    const threadRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.165, 0.009, 8, 72),
      materials.caseBrushed
    );
    threadRing.position.z = -0.275 - tr * 0.028;
    caseGroup.add(threadRing);
  }

  // 4 Internal CNC movement-clamp mounting tabs with countersunk steel screws (visible in Exploded View!)
  for (let cl = 0; cl < 4; cl++) {
    const ca = (cl * Math.PI) / 2 + Math.PI / 4;
    const clampTab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.055), materials.caseBrushed);
    clampTab.position.set(Math.cos(ca) * 2.15, Math.sin(ca) * 2.15, -0.04);
    clampTab.rotation.z = ca;
    caseGroup.add(clampTab);
    addSlottedScrew(caseGroup, Math.cos(ca) * 2.13, Math.sin(ca) * 2.13, -0.006, 0.036, materials.gearSteel);
  }

  // 9 O'Clock CNC-Milled Flank Architecture Plate with Twin Recessed Micro-Bolts (breaks up 9h side silhouette!)
  const leftPlateGroup = new THREE.Group();
  leftPlateGroup.position.set(-2.65, 0, -0.075);
  leftPlateGroup.rotation.y = -Math.PI / 2;
  const lpShape = new THREE.Shape();
  lpShape.moveTo(-0.048, -0.52);
  lpShape.lineTo( 0.048, -0.52);
  lpShape.lineTo( 0.056, -0.44);
  lpShape.lineTo( 0.056,  0.44);
  lpShape.lineTo( 0.048,  0.52);
  lpShape.lineTo(-0.048,  0.52);
  lpShape.lineTo(-0.056,  0.44);
  lpShape.lineTo(-0.056, -0.44);
  lpShape.closePath();
  const lpGeom = new THREE.ExtrudeGeometry(lpShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelSegments: 1, // Crisp flat 45° CNC facet!
    bevelSize: 0.012,
    bevelThickness: 0.012
  });
  leftPlateGroup.add(new THREE.Mesh(lpGeom, materials.caseBrushed));
  addSlottedScrew(leftPlateGroup, 0,  0.34, 0.058, 0.036, materials.casePolished);
  addSlottedScrew(leftPlateGroup, 0, -0.34, 0.058, 0.036, materials.casePolished);
  caseGroup.add(leftPlateGroup);

  // Integrated 12h/6h concealed spring-bar saddles tucked cleanly at bracelet join
  for (let sideY of [-1, 1]) {
    const saddleBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.24, 16), materials.caseBrushed);
    saddleBridge.rotation.z = Math.PI / 2;
    saddleBridge.position.set(0, sideY * 2.58, -0.22);
    caseGroup.add(saddleBridge);
  }

  // -------------------------------------------------------------------------
  // 9C. SHARP FACETED CNC-MILLED CROWN GUARDS (Crisp flat 45° bevels — NO melted chrome blobs!)
  // -------------------------------------------------------------------------
  for (let side of [-1, 1]) {
    const cgShape = new THREE.Shape();
    cgShape.moveTo(2.50, side * 0.24);
    cgShape.lineTo(3.04, side * 0.26);
    cgShape.lineTo(3.10, side * 0.42);
    cgShape.lineTo(2.94, side * 0.68);
    cgShape.lineTo(2.54, side * 0.86);
    cgShape.lineTo(2.44, side * 0.56);
    cgShape.closePath();

    const cgGeom = new THREE.ExtrudeGeometry(cgShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 1, // Razor-sharp flat 45° machined chamfers!
      steps: 1,
      bevelSize: 0.028,
      bevelThickness: 0.028
    });
    cgGeom.translate(0, 0, -0.12);
    const cgMesh = new THREE.Mesh(cgGeom, materials.caseBrushed);
    cgMesh.position.z = -0.08;
    caseGroup.add(cgMesh);

    // Crisp mirror-polished top edge ridge cap on each crown guard
    const cgEdgeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.032), materials.casePolished);
    cgEdgeStrip.position.set(2.80, side * 0.50, 0.068);
    cgEdgeStrip.rotation.z = side * -0.42;
    caseGroup.add(cgEdgeStrip);
  }

  // -------------------------------------------------------------------------
  // 9D. 3 O'CLOCK FLAT-TOP CNC-MACHINED TRIPLOCK CROWN (Crisp 45° beveled rim — NO marble dome!)
  // -------------------------------------------------------------------------
  const crownGroup = new THREE.Group();
  crownGroup.position.set(2.95, 0, -0.08);

  // Stepped threaded crown stem tube & dark gasket collar
  const crownTube = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.34, 24), materials.caseBrushed);
  crownTube.rotation.z = Math.PI / 2;
  crownTube.position.x = -0.15;
  crownGroup.add(crownTube);

  const crownCollar = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.022, 12, 24), materials.anthracitePlate);
  crownCollar.rotation.y = Math.PI / 2;
  crownCollar.position.x = -0.22;
  crownGroup.add(crownCollar);

  // Main cylindrical crown drum with hard-edged 45° front & back machined bevels!
  const crownDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.355, 0.22, 36), materials.caseBrushed);
  crownDrum.rotation.z = Math.PI / 2;
  crownGroup.add(crownDrum);

  // Crisp 45° front & rear mirror-polished bevel rings on crown
  const crownFrontBevel = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.36, 0.055, 36), materials.casePolished);
  crownFrontBevel.rotation.z = -Math.PI / 2;
  crownFrontBevel.position.x = 0.138;
  crownGroup.add(crownFrontBevel);

  const crownBackBevel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.31, 0.045, 36), materials.casePolished);
  crownBackBevel.rotation.z = -Math.PI / 2;
  crownBackBevel.position.x = -0.132;
  crownGroup.add(crownBackBevel);

  // Flat satin-brushed CNC crown end face (NO shiny marble sphere!)
  const crownFlatFace = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.016, 36), materials.caseBrushed);
  crownFlatFace.rotation.z = Math.PI / 2;
  crownFlatFace.position.x = 0.168;
  crownGroup.add(crownFlatFace);

  // Recessed micro-groove ring on flat crown face
  const crownFaceGroove = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.010, 10, 36), materials.anthracitePlate);
  crownFaceGroove.rotation.y = Math.PI / 2;
  crownFaceGroove.position.x = 0.175;
  crownGroup.add(crownFaceGroove);

  // 24 razor-crisp Triplock knurled flutes around crown circumference
  const cFluteGeom = new THREE.BoxGeometry(0.21, 0.034, 0.044);
  const cFlutesMesh = new THREE.InstancedMesh(cFluteGeom, materials.casePolished, 24);
  const cfDummy = new THREE.Object3D();
  for (let f = 0; f < 24; f++) {
    const fa = (f * Math.PI * 2) / 24;
    cfDummy.position.set(0, Math.cos(fa) * 0.365, Math.sin(fa) * 0.365);
    cfDummy.rotation.set(-fa, 0, 0);
    cfDummy.updateMatrix();
    cFlutesMesh.setMatrixAt(f, cfDummy.matrix);
  }
  cFlutesMesh.instanceMatrix.needsUpdate = true;
  crownGroup.add(cFlutesMesh);

  // 3 crisp raised Triplock dots + raised coronet emblem on the flat brushed crown face!
  for (let d = -1; d <= 1; d++) {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 12), materials.casePolished);
    dot.rotation.z = Math.PI / 2;
    dot.position.set(0.180, -0.095 + Math.abs(d) * 0.012, d * 0.078);
    crownGroup.add(dot);
  }
  const cCrestRing = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.013, 10, 20), materials.casePolished);
  cCrestRing.rotation.y = Math.PI / 2;
  cCrestRing.position.set(0.182, 0.04, 0);
  crownGroup.add(cCrestRing);

  caseGroup.add(crownGroup);

  // -------------------------------------------------------------------------
  // 9E. 2 O'CLOCK & 4 O'CLOCK FLAT-TOP CNC SCREW-DOWN CHRONOGRAPH PUSHERS (Crisp beveled steel!)
  // -------------------------------------------------------------------------
  function buildChronoPusher(angleRad) {
    const pGroup = new THREE.Group();
    const dist = 2.71;
    pGroup.position.set(Math.cos(angleRad) * dist, Math.sin(angleRad) * dist, -0.08);
    pGroup.rotation.z = angleRad;

    // 0. Faceted octagonal CNC boss housing cleanly anchoring pusher into the brushed case flank
    const bossSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.14, 12), materials.caseBrushed);
    bossSeat.rotation.z = -Math.PI / 2;
    bossSeat.position.x = -0.02;
    pGroup.add(bossSeat);

    // 1. Crisp stepped screw-down knurled locking collar with dark recess groove
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.275, 0.14, 28), materials.caseBrushed);
    collar.rotation.z = -Math.PI / 2;
    collar.position.x = 0.09;
    pGroup.add(collar);

    const collarBevel = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.032, 28), materials.casePolished);
    collarBevel.rotation.z = -Math.PI / 2;
    collarBevel.position.x = 0.176;
    pGroup.add(collarBevel);

    const pToothGeom = new THREE.BoxGeometry(0.13, 0.026, 0.036);
    const pTeeth = new THREE.InstancedMesh(pToothGeom, materials.casePolished, 20);
    const ptDummy = new THREE.Object3D();
    for (let k = 0; k < 20; k++) {
      const ka = (k * Math.PI * 2) / 20;
      ptDummy.position.set(0.09, Math.cos(ka) * 0.275, Math.sin(ka) * 0.275);
      ptDummy.rotation.set(-ka, 0, 0);
      ptDummy.updateMatrix();
      pTeeth.setMatrixAt(k, ptDummy.matrix);
    }
    pTeeth.instanceMatrix.needsUpdate = true;
    pGroup.add(pTeeth);

    // 2. Spring-loaded flat-top beveled CNC plunger sub-assembly (moves inward physically when pressed!)
    const plungerGroup = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.16, 24), materials.anthracitePlate);
    stem.rotation.z = Math.PI / 2;
    stem.position.x = 0.22;
    plungerGroup.add(stem);

    // Crisp cylindrical pusher barrel
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.12, 32), materials.caseBrushed);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = 0.32;
    plungerGroup.add(cap);

    // Razor-sharp 45° polished pusher cap chamfer & flat brushed top (NO spherical bubble!)
    const capChamfer = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.245, 0.042, 32), materials.casePolished);
    capChamfer.rotation.z = -Math.PI / 2;
    capChamfer.position.x = 0.401;
    plungerGroup.add(capChamfer);

    const capFlatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.202, 0.202, 0.012, 32), materials.caseBrushed);
    capFlatTop.rotation.z = Math.PI / 2;
    capFlatTop.position.x = 0.424;
    plungerGroup.add(capFlatTop);

    // Recessed micro-groove ring on pusher face (exact Daytona pusher detail!)
    const capGroove = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.008, 8, 28), materials.anthracitePlate);
    capGroove.rotation.y = Math.PI / 2;
    capGroove.position.x = 0.431;
    plungerGroup.add(capGroove);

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
  // 10. LAYER 8: EXHIBITION SAPPHIRE CASEBACK & OPEN-WORKED 22K OSCILLATING ROTOR
  // Exact luxury exhibition back: Engraved outer metallic bezel -> 120 fine inner flutes
  // -> clear optical sapphire crystal window -> sculpted 3-spoke 22K oscillating rotor!
  // =========================================================================
  const casebackGroup = new THREE.Group();

  // 10A. Hollow Watertight Machined Annular Exhibition Caseback Ring (100% solid from front & back!)
  const cbRingPts = [
    new THREE.Vector2(1.74, -0.540), // Inner crystal aperture lower lip
    new THREE.Vector2(1.86, -0.562), // Inner fluted step collar
    new THREE.Vector2(1.94, -0.574), // Inner edge of flat engraved ring
    new THREE.Vector2(2.38, -0.574), // Outer edge of flat engraved ring
    new THREE.Vector2(2.44, -0.515), // Chamfered outer perimeter bevel
    new THREE.Vector2(2.44, -0.375), // Threaded outer case seat wall
    new THREE.Vector2(2.20, -0.375), // Inner threaded lip top
    new THREE.Vector2(2.12, -0.455), // Inner machined wall step
    new THREE.Vector2(1.74, -0.465), // Inner crystal retaining shelf
    new THREE.Vector2(1.74, -0.540)  // Close hollow annular cross-section cleanly
  ];
  const cbRingGeom = new THREE.LatheGeometry(cbRingPts, 84);
  cbRingGeom.rotateX(Math.PI / 2);
  cbRingGeom.computeVertexNormals();
  const cbRingMesh = new THREE.Mesh(cbRingGeom, materials.caseBrushed);
  casebackGroup.add(cbRingMesh);

  // 10B. Flat Chiseled & CNC-Engraved Outer Exhibition Caseback Ring (FLUIDIC A3016 ★ LIMITED EDITION)
  const cbEngravedFace = new THREE.Mesh(new THREE.RingGeometry(1.94, 2.40, 96), materials.caseback);
  cbEngravedFace.rotation.y = Math.PI; // Faces -Z (outward toward back viewer, upright & unmirrored!)
  cbEngravedFace.position.z = -0.576;
  casebackGroup.add(cbEngravedFace);

  // 10C. 120 Fine Radial Oyster Flutes seated INSIDE the engraved ring framing the sapphire window!
  const cbFluteCount = 120;
  const cbFluteGeom = new THREE.BoxGeometry(0.088, 0.024, 0.034);
  const cbFlutesMesh = new THREE.InstancedMesh(cbFluteGeom, materials.casePolished, cbFluteCount);
  const cbDummy = new THREE.Object3D();
  for (let ft = 0; ft < cbFluteCount; ft++) {
    const fa = (ft * Math.PI * 2) / cbFluteCount;
    cbDummy.position.set(Math.cos(fa) * 1.885, Math.sin(fa) * 1.885, -0.562);
    cbDummy.rotation.set(0, 0, fa);
    cbDummy.updateMatrix();
    cbFlutesMesh.setMatrixAt(ft, cbDummy.matrix);
  }
  cbFlutesMesh.instanceMatrix.needsUpdate = true;
  casebackGroup.add(cbFlutesMesh);

  // 10D. Polished Stepped Inner Crystal Retaining Bezel & Clear Exhibition Sapphire Crystal
  const cbInnerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.036, 16, 84), materials.casePolished);
  cbInnerBezel.position.z = -0.548;
  casebackGroup.add(cbInnerBezel);

  const rearSapphireMesh = new THREE.Mesh(new THREE.CircleGeometry(1.77, 72), materials.rearSapphire);
  rearSapphireMesh.rotation.y = Math.PI;
  rearSapphireMesh.position.z = -0.538;
  casebackGroup.add(rearSapphireMesh);

  layerCaseback.add(casebackGroup);
  layerCaseback.position.z = 0;

  // =========================================================================
  // 10E. LAYER 9: SCULPTED 3D OPEN-WORKED 22K OSCILLATING ROTOR (layerRotor)
  // Heavy peripheral crescent mass + 3 radial skeleton spoke arms + central 3-screw ball-bearing hub!
  // =========================================================================
  const rotorBody = new THREE.Group();
  rotorBody.rotation.y = Math.PI; // Faces -Z (outward through the exhibition sapphire crystal!)
  layerRotor.add(rotorBody);

  // Outer open-worked 22K oscillating crescent + 3 sweeping spoke arms with huge triangular windows
  const rotorShape = new THREE.Shape();
  const rOuterMass = 1.64;
  const rHubOuter = 0.56;
  const aStart = -0.18;
  const aEnd   = Math.PI + 0.18;

  // Trace outer crescent perimeter + lower sweeping hub contour
  rotorShape.absarc(0, 0, rOuterMass, aStart, aEnd, false);
  rotorShape.lineTo(Math.cos(aEnd) * rHubOuter, Math.sin(aEnd) * rHubOuter);
  rotorShape.absarc(0, 0, rHubOuter, aEnd, aStart + Math.PI * 2, false);
  rotorShape.closePath();

  // Two large crisp open-worked skeleton windows cut between the 3 radial spoke arms (left, center-top, right!)
  const win1 = new THREE.Path(); // Left open window (between left spoke and top-center spoke)
  win1.moveTo(-0.56, 0.14);
  win1.lineTo(-1.18, 0.22);
  win1.absarc(0, 0, 1.22, Math.PI - 0.18, Math.PI * 0.58, true);
  win1.lineTo(-0.18, 0.54);
  win1.absarc(0, 0, 0.58, Math.PI * 0.60, Math.PI - 0.24, false);
  win1.closePath();
  rotorShape.holes.push(win1);

  const win2 = new THREE.Path(); // Right open window (between top-center spoke and right spoke)
  win2.moveTo(0.18, 0.54);
  win2.lineTo(0.32, 1.18);
  win2.absarc(0, 0, 1.22, Math.PI * 0.42, 0.18, true);
  win2.lineTo(0.56, 0.14);
  win2.absarc(0, 0, 0.58, 0.24, Math.PI * 0.40, false);
  win2.closePath();
  rotorShape.holes.push(win2);

  // Center bearing shaft bore hole
  const hubHole = new THREE.Path();
  hubHole.absarc(0, 0, 0.34, 0, Math.PI * 2, true);
  rotorShape.holes.push(hubHole);

  const rotorExtrudeGeom = new THREE.ExtrudeGeometry(rotorShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.014,
    bevelThickness: 0.014,
    curveSegments: 64
  });
  rotorExtrudeGeom.translate(0, 0, -0.022);

  // Exact planar UVs matching createExhibitionRotorFaceMaps (r = 1.64 -> edge of 1024px canvas!)
  const rPos = rotorExtrudeGeom.attributes.position;
  const rUvs = new Float32Array(rPos.count * 2);
  for (let i = 0; i < rPos.count; i++) {
    rUvs[i * 2]     = (rPos.getX(i) / rOuterMass) * 0.5 + 0.5;
    rUvs[i * 2 + 1] = (rPos.getY(i) / rOuterMass) * 0.5 + 0.5;
  }
  rotorExtrudeGeom.setAttribute('uv', new THREE.BufferAttribute(rUvs, 2));

  const rotorPlateMesh = new THREE.Mesh(rotorExtrudeGeom, materials.rotor);
  rotorBody.add(rotorPlateMesh);

  // Stepped Heavy Peripheral Weight Lip along the outer 22K crescent edge (catches dynamic spin glints!)
  const massLip = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.032, 12, 64, Math.PI + 0.36),
    materials.rotor
  );
  massLip.rotation.z = -0.18;
  massLip.position.z = 0.024;
  rotorBody.add(massLip);

  // Central Machined Ball-Bearing Hub Collar + Recessed Race + 3 Signature Hub Screws!
  const hubRaceRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.034, 14, 48), materials.anthracitePlate);
  hubRaceRing.position.z = 0.028;
  rotorBody.add(hubRaceRing);

  const hubCoreDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.32, 0.056, 36), materials.caseBrushed);
  hubCoreDisc.rotation.x = Math.PI / 2;
  hubCoreDisc.position.z = 0.016;
  rotorBody.add(hubCoreDisc);

  // 3 precision slotted bearing micro-screws arranged in a triangle in the rotor center (exact Image 2 detail!)
  for (let bs = 0; bs < 3; bs++) {
    const ba = (bs * Math.PI * 2) / 3 + Math.PI / 6;
    addSlottedScrew(rotorBody, Math.cos(ba) * 0.125, Math.sin(ba) * 0.125, 0.048, 0.048, materials.gearSteel);
  }

  layerRotor.position.z = -0.455;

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
  watchRoot.traverse((child) => {
    if ((child.isMesh || child.isInstancedMesh) && child !== sapphireMesh && child !== rearSapphireMesh && child !== crystalEdgeGlint && child !== logoPlane && child !== cavityAoMesh) {
      if (!child.material || !child.material.transparent || child.material.map) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    }
  });

  // =========================================================================
  // 11. EXPLODABLE ITEMS — Crisp 3D Fan-Out for Calibre 4130 & Subdials
  // =========================================================================
  const explodableItems = [
    { obj: subdialHoursObj.group,   offsetX: -0.55, offsetY:  0.10, offsetZ: 0.72 },
    { obj: subdialSecondsObj.group, offsetX:  0.00, offsetY: -0.55, offsetZ: 0.78 },
    { obj: subdialMinutesObj.group, offsetX:  0.55, offsetY:  0.10, offsetZ: 0.72 },
    { obj: barrelGroup,             offsetX:  0.22, offsetY:  0.58, offsetZ: 0.48 },
    { obj: redReversingGroup,       offsetX: -0.48, offsetY:  0.52, offsetZ: 0.36 },
    { obj: gearBalanceSlot,         offsetX: -0.54, offsetY: -0.46, offsetZ: 0.36 },
    { obj: gearEastBrass,           offsetX:  0.54, offsetY: -0.20, offsetZ: 0.38 },
    { obj: gearWestBrass,           offsetX: -0.54, offsetY:  0.12, offsetZ: 0.34 },
    { obj: gearSouthSteel,          offsetX:  0.00, offsetY: -0.50, offsetZ: 0.30 },
    { obj: gearCenterBrass,         offsetX:  0.24, offsetY: -0.26, offsetZ: 0.28 },
    { obj: gearColumnWheel,         offsetX:  0.55, offsetY:  0.12, offsetZ: 0.38 },
    { obj: centerHubGear,           offsetX:  0.00, offsetY:  0.00, offsetZ: 0.42 },
    { obj: rearDriveGear,           offsetX:  0.00, offsetY:  0.00, offsetZ: -0.34 },
    { obj: rearEscapeWheel,         offsetX:  0.42, offsetY: -0.38, offsetZ: -0.40 }
  ];

  // =========================================================================
  // 12. EDITION GPU TEXTURE CACHE, STRAP TOGGLE & LIVE CASEBACK ENGRAVING
  // =========================================================================
  let activeEditionRef = edition;
  let activeStrapType = edition.strapType || 'metal';
  let currentEngravingText = '';
  const editionTextureCache = new Map();

  editionTextureCache.set(edition.id, {
    bezelMaps: carbonMaps,
    rehautMaps,
    chapter: materials.chapterRing.map,
    subHours: materials.subdialHours.map,
    subSeconds: materials.subdialSeconds.map,
    subMinutes: materials.subdialMinutes.map,
    leather: materials.strap.map
  });

  function getCachedEditionTextures(ed, includeLeather = false) {
    let bundle = editionTextureCache.get(ed.id);
    if (!bundle) {
      bundle = {
        bezelMaps: createForgedCarbonBezelMaps(ed),
        rehautMaps: createRehautMaps(ed),
        chapter: createDaytonaChapterRingTexture(ed),
        subHours: createDaytonaSubdialTexture('hours', ed),
        subSeconds: createDaytonaSubdialTexture('seconds', ed),
        subMinutes: createDaytonaSubdialTexture('minutes', ed),
        leather: null,
        casebackMaps: null,
        rotorMaps: null
      };
      editionTextureCache.set(ed.id, bundle);
    }
    if (includeLeather && !bundle.leather) {
      bundle.leather = createLeatherTexture(ed);
    }
    return bundle;
  }

  // Seed initial edition cache so switching back to the starting finish is 0ms
  editionTextureCache.set(edition.id, {
    bezelMaps: carbonMaps,
    rehautMaps: rehautMaps,
    chapter: materials.chapterRing.map,
    subHours: materials.subdialHours.map,
    subSeconds: materials.subdialSeconds.map,
    subMinutes: materials.subdialMinutes.map,
    leather: materials.strap.map,
    casebackMaps: exhibitionCbMaps,
    rotorMaps: exhibitionRotorMaps
  });

  function applyStrapMaterial(ed, strapType) {
    activeStrapType = strapType;
    const isMatte = Boolean(ed.isMatte);
    if (strapType === 'metal') {
      materials.strap.color.set(ed.caseColor || '#D2D8E0');
      materials.strap.bumpScale = isMatte ? 0.008 : 0.004;
      materials.strap.metalness = isMatte ? (ed.caseMetalness ?? 0.30) : (ed.caseMetalness ?? 0.96);
      materials.strap.roughness = isMatte ? (ed.caseRoughness ?? 0.74) : Math.min((ed.caseRoughness ?? 0.20) + 0.10, 0.38);
      materials.strap.envMapIntensity = isMatte ? 0.95 : 1.9;

      materials.strapCenterPolished.color.set(ed.caseColor || '#DFE5ED');
      materials.strapCenterPolished.metalness = isMatte ? (ed.caseMetalness ?? 0.32) : (ed.caseMetalness ?? 0.99);
      materials.strapCenterPolished.roughness = isMatte ? Math.max((ed.caseRoughness ?? 0.74) - 0.08, 0.56) : 0.07;
      materials.strapCenterPolished.envMapIntensity = isMatte ? 1.05 : 2.3;
    } else {
      const leatherPalette = {
        steel: '#161C28',
        'matte-black': '#101216',
        'rose-pink': '#4A2B35',
        'matte-blue': '#14213A',
        'matte-olive': '#222D25'
      };
      materials.strap.color.set(leatherPalette[ed.id] || '#161C28');
      materials.strap.bumpScale = 0.042;
      materials.strap.metalness = 0.04;
      materials.strap.roughness = 0.68;
      materials.strap.envMapIntensity = 1.2;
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
      localEscapeWheel: gearBalanceSlot,
      palletForkGroup: null,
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
      thirdWheel: gearCenterBrass,
      minuteWheel: rearLowerLeftWheel,
      hourWheel: rearUpperRightWheel,
      transGear: rearUpperLeftWheel
    },
    balanceWheel: null,
    hairspring: null,
    tourbillon: barrelWheel,
    tourbillonSecondsHand: subdialSecondsObj.hand,
    rotor: layerRotor,
    updateEdition(newEdition, options = {}) {
      const frontOnly = Boolean(options.frontOnly);
      activeEditionRef = newEdition;
      const needLeather = activeStrapType !== 'metal' && !frontOnly;
      const tex = getCachedEditionTextures(newEdition, needLeather);
      const isMatte = Boolean(newEdition.isMatte);

      // 1. Monobloc Case, Chamfers, Crown & Pushers (True velvety matte ceramic vs brushed/polished steel!)
      materials.casePolished.color.set(newEdition.caseColor);
      materials.casePolished.metalness = isMatte ? (newEdition.caseMetalness ?? 0.32) : (newEdition.caseMetalness ?? 0.98);
      materials.casePolished.roughness = isMatte ? Math.max((newEdition.caseRoughness ?? 0.72) - 0.12, 0.54) : 0.08;
      materials.casePolished.envMapIntensity = isMatte ? 1.05 : 2.6;
      materials.casePolished.needsUpdate = true;

      materials.caseBrushed.color.set(newEdition.caseColor);
      materials.caseBrushed.metalness = isMatte ? (newEdition.caseMetalness ?? 0.30) : (newEdition.caseMetalness ?? 0.96);
      materials.caseBrushed.roughness = isMatte ? (newEdition.caseRoughness ?? 0.74) : 0.28;
      materials.caseBrushed.envMapIntensity = isMatte ? 0.92 : 2.1;
      materials.caseBrushed.needsUpdate = true;

      // 2. Tachymeter Bezel, Outer Coin-Edge Rim & Angled Inner Rehaut (Dynamically matches edition color!)
      materials.forgedCarbonBezel.map = tex.bezelMaps.map;
      materials.forgedCarbonBezel.bumpMap = tex.bezelMaps.bumpMap;
      materials.forgedCarbonBezel.roughnessMap = tex.bezelMaps.roughnessMap;
      materials.forgedCarbonBezel.metalness = isMatte ? 0.18 : 0.14;
      materials.forgedCarbonBezel.roughness = isMatte ? 0.94 : 0.92;
      materials.forgedCarbonBezel.clearcoat = isMatte ? 0.04 : 0.14;
      materials.forgedCarbonBezel.envMapIntensity = isMatte ? 0.65 : 0.72;
      materials.forgedCarbonBezel.needsUpdate = true;

      materials.blackRimMetal.color.set(newEdition.bezelRimColor || '#080A0E');
      materials.blackRimMetal.metalness = isMatte ? 0.32 : 0.92;
      materials.blackRimMetal.roughness = isMatte ? 0.72 : 0.24;
      materials.blackRimMetal.envMapIntensity = isMatte ? 0.95 : 1.4;
      materials.blackRimMetal.needsUpdate = true;

      materials.rehaut.map = tex.rehautMaps.map;
      materials.rehaut.bumpMap = tex.rehautMaps.bumpMap;
      materials.rehaut.metalness = isMatte ? 0.34 : 0.86;
      materials.rehaut.roughness = isMatte ? 0.68 : 0.26;
      materials.rehaut.envMapIntensity = isMatte ? 1.0 : 1.8;
      materials.rehaut.needsUpdate = true;

      // 3. Chapter Ring & Subdials
      materials.chapterRing.map = tex.chapter;
      materials.chapterRing.needsUpdate = true;

      materials.subdialHours.map = tex.subHours;
      materials.subdialHours.needsUpdate = true;

      materials.subdialSeconds.map = tex.subSeconds;
      materials.subdialSeconds.needsUpdate = true;

      materials.subdialMinutes.map = tex.subMinutes;
      materials.subdialMinutes.needsUpdate = true;

      // 4. Skeleton Bridges
      materials.skeletonBridge.color.setHex(newEdition.bridgeHex ?? 0x4E5562);

      // 5. Exhibition Caseback Ring & Rotor (cached when unengraved; skipped in frontOnly showcases!)
      if (!frontOnly) {
        let nextCbMaps;
        if (!currentEngravingText) {
          if (!tex.casebackMaps) tex.casebackMaps = createExhibitionCasebackRingMaps(newEdition, '');
          nextCbMaps = tex.casebackMaps;
        } else {
          nextCbMaps = createExhibitionCasebackRingMaps(newEdition, currentEngravingText);
        }
        materials.caseback.map = nextCbMaps.map;
        materials.caseback.bumpMap = nextCbMaps.bumpMap;
        materials.caseback.metalness = isMatte ? (newEdition.caseMetalness ?? 0.30) : (newEdition.caseMetalness ?? 0.96);
        materials.caseback.roughness = isMatte ? (newEdition.caseRoughness ?? 0.74) : 0.24;
        materials.caseback.envMapIntensity = isMatte ? 0.95 : 2.1;
        materials.caseback.needsUpdate = true;

        if (!tex.rotorMaps) tex.rotorMaps = createExhibitionRotorFaceMaps(newEdition);
        materials.rotor.map = tex.rotorMaps.map;
        materials.rotor.bumpMap = tex.rotorMaps.bumpMap;
        materials.rotor.needsUpdate = true;
      }

      materials.hands.color.set(newEdition.handsColor);
      materials.lume.emissive.set(newEdition.lumeColor);

      if (tex.leather) materials.strap.map = tex.leather;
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
      if (materials.caseback.bumpMap) materials.caseback.bumpMap.dispose();
      const nextCbMaps = createExhibitionCasebackRingMaps(activeEditionRef, currentEngravingText);
      materials.caseback.map = nextCbMaps.map;
      materials.caseback.bumpMap = nextCbMaps.bumpMap;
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

  // Helper: Sculpted Chamfered Bombé Oyster Link (Rounded convex outer face + 45° side bevels!)
  function createBeveledLinkGeom(width, length, thickness) {
    const shape = new THREE.Shape();
    const halfL = length * 0.48;
    const halfT = thickness * 0.5;
    // Gently arched bombé outer face & smooth rounded wrist underside (extruded along X = width)
    shape.moveTo(-halfL, -halfT * 0.85);
    shape.quadraticCurveTo(0, -halfT, halfL, -halfT * 0.85);
    shape.quadraticCurveTo(halfL + 0.025, 0, halfL, halfT * 0.78);
    shape.quadraticCurveTo(0, halfT * 1.18, -halfL, halfT * 0.78);
    shape.quadraticCurveTo(-halfL - 0.025, 0, -halfL, -halfT * 0.85);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: width,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.016
    });
    geom.translate(0, 0, -width / 2);
    // Map (X=length, Y=thickness, Z=width) -> (X=width, Y=length, Z=thickness) with bombé arch on +Z!
    geom.rotateZ(Math.PI / 2);
    geom.rotateY(Math.PI / 2);
    return geom;
  }

  // =========================================================
  // 1. ROLEX OYSTER 3-PIECE BRACELET (Rounded Bombé Brushed Outer + Mirror Center Links!)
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
      const outerWidth = (totalWidth - centerWidth) * 0.47;
      const linkLen = 0.37;
      const linkThick = 0.22;

      const rowGroup = new THREE.Group();
      rowGroup.position.copy(pt);
      rowGroup.setRotationFromMatrix(basisMatrix);

      // Mirror-Polished Rounded Bombé Center Link
      const centerMesh = new THREE.Mesh(
        createBeveledLinkGeom(centerWidth, linkLen, linkThick + 0.024),
        materials.strapCenterPolished
      );
      rowGroup.add(centerMesh);

      // Satin-Brushed Rounded Bombé Left & Right Outer Links
      const outerGeom = createBeveledLinkGeom(outerWidth, linkLen, linkThick);
      const leftMesh = new THREE.Mesh(outerGeom, materials.strap);
      leftMesh.position.set(-totalWidth / 2 + outerWidth / 2, 0, -0.008);
      rowGroup.add(leftMesh);

      const rightMesh = new THREE.Mesh(outerGeom, materials.strap);
      rightMesh.position.set(totalWidth / 2 - outerWidth / 2, 0, -0.008);
      rowGroup.add(rightMesh);

      // Articulated Steel Connecting Pin + Recessed Side Link Screw Heads on both flanks!
      const pinMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, totalWidth * 0.94, 8),
        materials.casePolished
      );
      pinMesh.rotation.z = Math.PI / 2;
      pinMesh.position.set(0, linkLen / 2, 0);
      rowGroup.add(pinMesh);

      // Authentic Rolex Oyster side link screw heads & dark recessed bores on left & right flanks!
      for (let sideS of [-1, 1]) {
        const screwBore = new THREE.Mesh(
          new THREE.CylinderGeometry(0.050, 0.050, 0.018, 14),
          materials.anthracitePlate
        );
        screwBore.rotation.z = Math.PI / 2;
        screwBore.position.set(sideS * (totalWidth / 2 + 0.012), 0, -0.008);
        rowGroup.add(screwBore);

        const screwPin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.036, 0.022, 14),
          materials.casePolished
        );
        screwPin.rotation.z = Math.PI / 2;
        screwPin.position.set(sideS * (totalWidth / 2 + 0.014), 0, -0.008);
        rowGroup.add(screwPin);
      }

      // Curved Sculpted Solid End-Link (SEL) hugging tightly inside the Monobloc Oyster lugs!
      if (i === 0) {
        const selOuter = new THREE.Mesh(createBeveledLinkGeom(2.30, 0.56, 0.26), materials.strap);
        selOuter.position.set(0, -0.10, -0.01);
        rowGroup.add(selOuter);

        const selCenter = new THREE.Mesh(createBeveledLinkGeom(0.84, 0.56, 0.29), materials.strapCenterPolished);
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
