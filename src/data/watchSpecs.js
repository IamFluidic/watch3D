export const WATCH_EDITIONS = [
  {
    id: "matte-black",
    shortLabel: "Matte Black",
    name: "01. Matte Black",
    subtitle: "Micro-Blasted Stealth Ceramic & Sapphire-Engraved Bezel",
    isMatte: true,
    dialColor: "#0B0D12",
    dialName: "Stealth Matte Obsidian Skeleton",
    caseColor: "#1A1D24",
    caseMetalness: 0.34,
    caseRoughness: 0.76,
    bezelColor: "#0D0F14",
    bezelRimColor: "#14171D",
    bezelTextColor: "#2563EB",
    bezelTickColor: "#38BDF8",
    bezelCatchColor: "rgba(96, 165, 250, 0.80)",
    rehautColor: "#101319",
    bridgeHex: 0x2B303A,
    strapType: "metal",
    strapColor: "#1A1D24",
    stitchColor: "#38BDF8",
    handsColor: "#E2E8F0",
    lumeColor: "#38BDF8",
    accentColor: "#2563EB",
    price: "$2,950",
    description: "Micro-bead-blasted stealth matte black ceramic monobloc and matching matte tachymeter bezel with zero glare, contrasted by deeply carved royal-sapphire blue numerals and smoked skeleton bridges."
  },
  {
    id: "rose-pink",
    shortLabel: "Rose Pink",
    name: "02. Matte Rose Pink",
    subtitle: "Velvet-Blasted Rose Pink Ceramic & Blush Tachymeter",
    isMatte: true,
    dialColor: "#2B1820",
    dialName: "Matte Rose Blush & Open Calibre",
    caseColor: "#D88EA1",
    caseMetalness: 0.28,
    caseRoughness: 0.72,
    bezelColor: "#B7687D",
    bezelRimColor: "#9D5569",
    bezelTextColor: "#FFF1F5",
    bezelTickColor: "#FCE7F3",
    bezelCatchColor: "rgba(255, 241, 245, 0.75)",
    rehautColor: "#8C4C5E",
    bridgeHex: 0x624A52,
    strapType: "metal",
    strapColor: "#D88EA1",
    stitchColor: "#FCE7F3",
    handsColor: "#FFE4EC",
    lumeColor: "#F9A8D4",
    accentColor: "#EC4899",
    price: "$3,850",
    description: "Velvety micro-blasted matte rose pink ceramic monobloc, matching matte rose-pink tachymeter bezel and Oyster bracelet, highlighted with deeply carved blush-ivory tachymeter engravings."
  },
  {
    id: "matte-blue",
    shortLabel: "Matte Blue",
    name: "03. Matte Midnight Blue",
    subtitle: "Bead-Blasted Cobalt Ceramic & Arctic Engraved Bezel",
    isMatte: true,
    dialColor: "#101E38",
    dialName: "Matte Midnight Sapphire Skeleton",
    caseColor: "#2A4472",
    caseMetalness: 0.30,
    caseRoughness: 0.73,
    bezelColor: "#1B325B",
    bezelRimColor: "#16294B",
    bezelTextColor: "#BAE6FD",
    bezelTickColor: "#7DD3FC",
    bezelCatchColor: "rgba(186, 230, 253, 0.75)",
    rehautColor: "#15284A",
    bridgeHex: 0x354663,
    strapType: "metal",
    strapColor: "#2A4472",
    stitchColor: "#BAE6FD",
    handsColor: "#E0F2FE",
    lumeColor: "#38BDF8",
    accentColor: "#3B82F6",
    price: "$3,450",
    description: "Architectural matte midnight-blue ceramic monobloc and matching matte cobalt bezel with chiseled arctic-blue tachymeter scale and matching matte blue Oyster bracelet."
  },
  {
    id: "matte-olive",
    shortLabel: "Matte Olive",
    name: "04. Matte Forest Olive",
    subtitle: "Tactile Olive Green Ceramic & Warm Sand Engraving",
    isMatte: true,
    dialColor: "#162119",
    dialName: "Matte British Racing Olive Skeleton",
    caseColor: "#4A5E4F",
    caseMetalness: 0.28,
    caseRoughness: 0.75,
    bezelColor: "#314236",
    bezelRimColor: "#26352A",
    bezelTextColor: "#F3E5C2",
    bezelTickColor: "#E5D3A6",
    bezelCatchColor: "rgba(243, 229, 194, 0.70)",
    rehautColor: "#243328",
    bridgeHex: 0x424E45,
    strapType: "metal",
    strapColor: "#4A5E4F",
    stitchColor: "#F3E5C2",
    handsColor: "#F5EAD0",
    lumeColor: "#A3E635",
    accentColor: "#65A30D",
    price: "$3,450",
    description: "Tactile matte forest-olive ceramic chassis, matching matte olive bezel, and satin ceramic links accented with deeply engraved warm sand-ivory tachymeter markings."
  }
];

export const EXPLODED_LAYERS = [
  {
    id: "dial",
    name: "Dial",
    metric: "Sunburst Guilloché & Roman Indices",
    offsetZ: 2.8,
    offsetX: -3.8,
    description: "Clean, elegant dial designed for readability, high visual depth, and timeless appeal."
  },
  {
    id: "tourbillon",
    name: "Tourbillon",
    metric: "4.0 Hz Beating Flying Escapement",
    offsetZ: 1.8,
    offsetX: -2.2,
    description: "Independent flying tourbillon carriage rotating once every 60 seconds."
  },
  {
    id: "monobloc",
    name: "Monobloc",
    metric: "Machined Steel Intermediate Cage",
    offsetZ: 0.6,
    offsetX: -0.8,
    description: "Precision-milled structural monobloc cage supporting central gear train pivots."
  },
  {
    id: "barrel",
    name: "Barrel",
    metric: "High-Torque Mainspring Enclosure",
    offsetZ: -0.4,
    offsetX: 0.6,
    description: "Mainspring barrel maintaining isochronal torque consistency across 48-hour reserve."
  },
  {
    id: "baseplate",
    name: "Baseplate",
    metric: "Hand-Perlage Surgical Steel Plate",
    offsetZ: -1.4,
    offsetX: 2.0,
    description: "Circular-grained surgical baseplate with 26 synthetic ruby jewel sinkings."
  },
  {
    id: "weight",
    name: "Weight",
    metric: "High-Density Bidirectional Rotor",
    offsetZ: -2.6,
    offsetX: 3.5,
    description: "Heavy oscillating perimeter mass driving bidirectional automatic winding."
  }
];

export const COMPONENT_WEIGHTS = [
  { id: "dial",     name: "Dial",     index: "01", category: "Mechanism", weight: 11, desc: "Dual-layer guilloché dial with applied indices and flying tourbillon aperture." },
  { id: "hands",    name: "Hands",    index: "02", category: "Mechanism", weight: 5,  desc: "Faceted diamond-cut Dauphine hands with Super-LumiNova inlays." },
  { id: "crystal",  name: "Crystal",  index: "03", category: "Case",      weight: 12, desc: "Dual-domed anti-reflective synthetic sapphire crystal (9 Mohs)." },
  { id: "bezel",    name: "Bezel",    index: "04", category: "Case",      weight: 16, desc: "Octagonal sculpted bezel with micro-chamfered 45° polished edges." },
  { id: "lugs",     name: "Lugs",     index: "05", category: "Case",      weight: 14, desc: "Integrated curved architecture lugs with ergonomic wrist curvature." },
  { id: "strap",    name: "Strap",    index: "06", category: "Hardware",  weight: 34, desc: "Cold-forged 316L solid links with satin-brushed flanks." },
  { id: "buckle",   name: "Buckle",   index: "07", category: "Hardware",  weight: 8,  desc: "Double butterfly deployant clasp with micro-adjust twin pushers." },
  { id: "crown",    name: "Crown",    index: "08", category: "Hardware",  weight: 3,  desc: "Fluted screw-down crown with engraved emblem and twin O-rings." },
  { id: "caseback", name: "Caseback", index: "09", category: "Case",      weight: 14, desc: "Flat plane laser-engraved surgical steel caseback, 100M hermetic." },
  { id: "movement", name: "Movement", index: "10", category: "Mechanism", weight: 29, desc: "In-house automatic calibre with 28,800 vph escapement and 26 rubies." }
];

export const TOTAL_WEIGHT_GRAMS = 146;

export const EDITORIAL_CARDS = [
  {
    id: "classic",
    title: "Classic Edition",
    subtitle: "A timeless design combining elegance and precision for everyday wear.",
    tag: "316L Steel / Cobalt",
    gradient: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)"
  },
  {
    id: "sport",
    title: "Sport Chronograph",
    subtitle: "Durable and dynamic, crafted for active lifestyles without compromising style.",
    tag: "100M Water Tight / Shock Resilient",
    gradient: "linear-gradient(135deg, #0f172a 0%, #020617 100%)"
  }
];

export const TECHNICAL_SPECIFICATIONS = [
  { label: "Manufacture & Calibre", value: "FLUIDIC Calibre FS-60P / A3016 In-House Automatic" },
  { label: "Origin", value: "Handcrafted & Regulated in Nepal" },
  { label: "Frequency", value: "28,800 A/h (4 Hz / 8 Beats per Second)" },
  { label: "Power Reserve", value: "48 Hours Extended Reserve" },
  { label: "Jewels", value: "26 Synthetic Rubies" },
  { label: "Case Dimensions", value: "40.0 mm Diameter • 10.8 mm Profile • 47.2 mm Lug-to-Lug" },
  { label: "Lug Width", value: "20.0 mm (Tapered to 16.0 mm Deployant)" },
  { label: "Total Mass", value: "146 Grams (Certified Calibrated Weight)" },
  { label: "Case Material", value: "Cold-Forged 316L Surgical Steel (1.4404)" },
  { label: "Water Resistance", value: "10 ATM / 100 Meters / 330 Feet (Dual O-Ring Hermetic)" },
  { label: "Crystal", value: "Dual-Domed Anti-Reflective Synthetic Sapphire Crystal" },
  { label: "Luminescence", value: "Super-LumiNova® Grade X1 Glow" },
  { label: "Warranty", value: "5-Year International Manufacture Warranty" }
];


