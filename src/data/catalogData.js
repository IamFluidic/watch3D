import { WATCH_EDITIONS } from './watchSpecs.js';

export const FINISH_IMAGES = {
  'matte-black': './images/watch-matte-black.jpg',
  'rose-pink': './images/watch-rose-pink.jpg',
  'matte-blue': './images/watch-matte-blue.jpg',
  'matte-olive': './images/watch-matte-olive.jpg'
};

export const SITE_NAV_ITEMS = [
  { key: 'home', label: 'Home', href: './index.html', fx: 'glow' },
  { key: 'watches', label: 'Watches', href: './watches.html', fx: 'spin' },
  { key: 'explore', label: 'Explore', href: './explore.html', fx: 'drop' },
  { key: 'buy', label: 'Buy', href: './buy.html', fx: 'pop' },
  { key: 'about', label: 'About', href: './about.html', fx: 'wave' },
  { key: 'news', label: 'News', href: './news.html', fx: 'pop' },
  { key: 'contact', label: 'Contact', href: './contact.html', fx: 'glow' }
];

export const WATCH_COLLECTION = [
  {
    id: 'a3016',
    ref: 'Ref. A3016-SK',
    name: 'A3016 Cosmograph Skeleton',
    tagline: 'Open-worked Calibre 4130 in zero-glare sintered matte ceramic.',
    category: 'skeleton',
    priceNum: 2950,
    price: '$2,950',
    diameter: '40.0 mm',
    thickness: '10.8 mm',
    calibre: 'Calibre 4130 Skeleton',
    powerReserve: '72 hours',
    waterResistance: '100 meters',
    has3D: true,
    featured: true,
    accent: '#2997ff',
    image: './images/watch-matte-black.jpg',
    finishes: WATCH_EDITIONS.map((e) => ({
      id: e.id,
      label: e.shortLabel,
      caseColor: e.caseColor,
      bezelColor: e.bezelColor,
      bezelTextColor: e.bezelTextColor,
      image: FINISH_IMAGES[e.id] || './images/watch-matte-black.jpg',
      price: e.price,
      priceNum: Number(e.price.replace(/[^0-9]/g, ''))
    })),
    summary: 'Open-worked Calibre 4130 chronograph housed in a hard-edged CNC matte ceramic monobloc with a 120-flute sapphire exhibition caseback and 22K oscillating rotor.'
  },
  {
    id: 'a4200',
    ref: 'Ref. A4200-DV',
    name: 'A4200 Abyssal 300M',
    tagline: 'Built for saturation depth with matte midnight cobalt ceramic.',
    category: 'diver',
    priceNum: 3250,
    price: '$3,250',
    diameter: '41.5 mm',
    thickness: '12.1 mm',
    calibre: 'Calibre FS-300 Auto',
    powerReserve: '68 hours',
    waterResistance: '300 meters',
    has3D: false,
    accent: '#38bdf8',
    image: './images/watch-matte-blue.jpg',
    finishes: [
      { id: 'matte-blue', label: 'Matte Blue', caseColor: '#2A4472', bezelColor: '#132444', bezelTextColor: '#7DD3FC', image: './images/watch-matte-blue.jpg', price: '$3,250', priceNum: 3250 },
      { id: 'matte-black', label: 'Matte Black', caseColor: '#181B22', bezelColor: '#0B0D12', bezelTextColor: '#38BDF8', image: './images/watch-matte-black.jpg', price: '$3,250', priceNum: 3250 },
      { id: 'matte-olive', label: 'Matte Olive', caseColor: '#3E5244', bezelColor: '#243328', bezelTextColor: '#D9F99D', image: './images/watch-matte-olive.jpg', price: '$3,350', priceNum: 3350 }
    ],
    summary: 'A 120-click matte ceramic dive bezel, flush helium escape valve, and triple-layered Grade X1 Chromalight indices rated to 300 meters.'
  },
  {
    id: 'a1908',
    ref: 'Ref. A1908-MP',
    name: 'A1908 Celestial Rose',
    tagline: 'Velvet-blasted matte rose pink ceramic with astronomical precision.',
    category: 'dress',
    priceNum: 3850,
    price: '$3,850',
    diameter: '39.0 mm',
    thickness: '9.4 mm',
    calibre: 'Calibre FS-122 Lunar',
    powerReserve: '60 hours',
    waterResistance: '50 meters',
    has3D: false,
    accent: '#fb7185',
    image: './images/watch-rose-pink.jpg',
    finishes: [
      { id: 'rose-pink', label: 'Rose Pink', caseColor: '#D88EA1', bezelColor: '#B7687D', bezelTextColor: '#FFF1F5', image: './images/watch-rose-pink.jpg', price: '$3,850', priceNum: 3850 },
      { id: 'matte-blue', label: 'Matte Blue', caseColor: '#2A4472', bezelColor: '#1B325B', bezelTextColor: '#BAE6FD', image: './images/watch-matte-blue.jpg', price: '$3,650', priceNum: 3650 },
      { id: 'matte-black', label: 'Matte Black', caseColor: '#1A1D24', bezelColor: '#0D0F14', bezelTextColor: '#E2E8F0', image: './images/watch-matte-black.jpg', price: '$3,650', priceNum: 3650 }
    ],
    summary: 'Lunar complication accurate to one day in 122.6 years, sculpted in pigment-sintered matte rose pink ceramic with recessed blush-ivory markings.'
  },
  {
    id: 'a5050',
    ref: 'Ref. A5050-RT',
    name: 'A5050 Rattrapante Chrono',
    tagline: 'Split-seconds endurance timing in matte forest olive ceramic.',
    category: 'chronograph',
    priceNum: 3950,
    price: '$3,950',
    diameter: '41.0 mm',
    thickness: '11.6 mm',
    calibre: 'Calibre FS-88 Column',
    powerReserve: '70 hours',
    waterResistance: '100 meters',
    has3D: false,
    accent: '#34d399',
    image: './images/watch-matte-olive.jpg',
    finishes: [
      { id: 'matte-olive', label: 'Matte Olive', caseColor: '#4A5E4F', bezelColor: '#2D3C31', bezelTextColor: '#F3E5C2', image: './images/watch-matte-olive.jpg', price: '$3,950', priceNum: 3950 },
      { id: 'matte-black', label: 'Matte Black', caseColor: '#1A1D24', bezelColor: '#0C0E12', bezelTextColor: '#38BDF8', image: './images/watch-matte-black.jpg', price: '$3,950', priceNum: 3950 }
    ],
    summary: 'Dual-column-wheel split-seconds chronograph with flat-top CNC screw-down pushers, vertical friction clutch, and micro-blasted olive monobloc.'
  },
  {
    id: 'a3100',
    ref: 'Ref. A3100-TB',
    name: 'A3100 Tourbillon Lumière',
    tagline: 'A 0.34g suspended titanium flying tourbillon built in batches of 25.',
    category: 'skeleton',
    priceNum: 8900,
    price: '$8,900',
    diameter: '40.5 mm',
    thickness: '10.9 mm',
    calibre: 'Calibre FS-90 Flying TB',
    powerReserve: '84 hours',
    waterResistance: '50 meters',
    has3D: false,
    accent: '#c5a669',
    image: './images/movement-macro.jpg',
    finishes: [
      { id: 'matte-black', label: 'Matte Black', caseColor: '#191B24', bezelColor: '#0E1018', bezelTextColor: '#C4B5FD', image: './images/movement-macro.jpg', price: '$8,900', priceNum: 8900 },
      { id: 'rose-pink', label: 'Rose Pink', caseColor: '#D88EA1', bezelColor: '#A85D72', bezelTextColor: '#FFF1F5', image: './images/watch-rose-pink.jpg', price: '$9,200', priceNum: 9200 }
    ],
    summary: 'Weightless flying tourbillon carriage suspended beneath open-worked rhodium bridges and powered by twin series-coupled mainspring barrels.'
  },
  {
    id: 'a2040',
    ref: 'Ref. A2040-UT',
    name: 'A2040 Ultra-Thin Micro-Rotor',
    tagline: 'Pure 7.4 mm dress geometry driven by a flush 22K gold micro-rotor.',
    category: 'dress',
    priceNum: 2650,
    price: '$2,650',
    diameter: '38.5 mm',
    thickness: '7.4 mm',
    calibre: 'Calibre FS-240 Micro',
    powerReserve: '56 hours',
    waterResistance: '30 meters',
    has3D: false,
    accent: '#c5a669',
    image: './images/watch-matte-black.jpg',
    finishes: [
      { id: 'matte-black', label: 'Matte Black', caseColor: '#1F232C', bezelColor: '#151820', bezelTextColor: '#E5D3A6', image: './images/watch-matte-black.jpg', price: '$2,650', priceNum: 2650 },
      { id: 'rose-pink', label: 'Rose Pink', caseColor: '#D88EA1', bezelColor: '#B7687D', bezelTextColor: '#FFF1F5', image: './images/watch-rose-pink.jpg', price: '$2,850', priceNum: 2850 },
      { id: 'matte-olive', label: 'Matte Olive', caseColor: '#4A5E4F', bezelColor: '#314236', bezelTextColor: '#F3E5C2', image: './images/watch-matte-olive.jpg', price: '$2,750', priceNum: 2750 }
    ],
    summary: 'Ultra-slim dress proportions achieved by integrating an off-center 22K gold micro-rotor directly within the mainplate plane.'
  }
];

export const MATERIAL_LAB_ITEMS = [
  {
    id: 'matte-black',
    label: 'Matte Black',
    title: 'Zero-glare obsidian ceramic',
    hardness: '1,450 HV',
    density: '5.9 g/cm³',
    finish: '40-micron sapphire blast',
    swatch: '#1A1D24',
    accent: '#2997ff',
    image: './images/watch-matte-black.jpg',
    notes: 'Sintered zirconium-oxide monobloc blasted with sapphire spheres to eliminate stray glare and sharpen every 45-degree CNC chamfer.'
  },
  {
    id: 'rose-pink',
    label: 'Rose Pink',
    title: 'Solid-body velvet rose ceramic',
    hardness: '1,380 HV',
    density: '6.1 g/cm³',
    finish: 'Blush micro-matte',
    swatch: '#D88EA1',
    accent: '#fb7185',
    image: './images/watch-rose-pink.jpg',
    notes: 'Pigment-infused rose ceramic sintered at 1,520°C so color runs through the entire monobloc body rather than sitting as a surface coating.'
  },
  {
    id: 'matte-blue',
    label: 'Matte Blue',
    title: 'Deep midnight cobalt ceramic',
    hardness: '1,420 HV',
    density: '6.0 g/cm³',
    finish: 'Directional satin matte',
    swatch: '#2A4472',
    accent: '#38bdf8',
    image: './images/watch-matte-blue.jpg',
    notes: 'Cobalt-oxide ceramic milled to crisp vertical flanks and laser-carved with arctic-blue mineral enamel across the tachymeter scale.'
  },
  {
    id: 'matte-olive',
    label: 'Matte Olive',
    title: 'Tactile forest olive ceramic',
    hardness: '1,410 HV',
    density: '6.0 g/cm³',
    finish: 'Bead-blasted alpine matte',
    swatch: '#4A5E4F',
    accent: '#34d399',
    image: './images/watch-matte-olive.jpg',
    notes: 'Inspired by Himalayan alpine evergreens and endurance racing liveries, paired with warm sand-ivory recessed tachymeter markings.'
  }
];

export const ATELIER_STEPS = [
  {
    step: 'Step 1',
    title: 'Five-axis monobloc milling',
    duration: '14 hours per case',
    detail: 'Each case is milled from a solid sintered ceramic blank with hard 45-degree chamfer planes, recessed waist channels, and internal threads.'
  },
  {
    step: 'Step 2',
    title: 'Femtosecond tachymeter carving',
    duration: '6 hours per bezel',
    detail: 'Ultra-short pulse lasers cut V-groove tachymeter numerals and inner rehaut serial marks before artisans hand-fill every recess with mineral enamel.'
  },
  {
    step: 'Step 3',
    title: 'Skeleton bridge finishing',
    duration: '38 hours per movement',
    detail: 'Calibre 4130 bridges are open-worked, vertically brushed, beveled by hand, and set with crimson synthetic corundum pivot jewels.'
  },
  {
    step: 'Step 4',
    title: '22K rotor dynamic poising',
    duration: '5 hours per rotor',
    detail: 'Our three-spoke 22K gold peripheral oscillating mass is poised on micro-ball bearings for quiet, efficient bi-directional winding.'
  },
  {
    step: 'Step 5',
    title: 'Six-position observatory testing',
    duration: '15 days of trials',
    detail: 'Every finished watch passes thermal, water-resistance, and acoustic timing checks across six positions to guarantee -2/+2 seconds per day.'
  }
];

export const NEWS_ARTICLES = [
  {
    id: 'matte-ceramic-collection',
    category: 'Releases',
    date: 'December 18, 2026',
    readTime: '4 min read',
    featured: true,
    accent: '#2997ff',
    image: './images/watch-matte-black.jpg',
    title: 'Introducing the Matte Ceramic Quartet for A3016',
    excerpt: 'Four zero-glare sintered ceramic finishes matched across case, engraved bezel, rehaut, bracelet, and exhibition caseback.',
    body: [
      'When we re-engineered the FLUIDIC A3016 chassis this season, our focus was architectural clarity. Glossy polished flanks scatter harsh studio highlights across curved edges, hiding the machined geometry beneath.',
      'By sintering pigmented zirconium-oxide ceramic above 1,500°C and micro-blasting each monobloc with 40-micron sapphire media, every 45-degree chamfer, recessed waist channel, and octagonal pusher seat reads cleanly in any light.',
      'The new quartet brings four solid-body hues: Matte Black with royal-sapphire markings, Rose Pink with blush-ivory numerals, Matte Blue with arctic enamel, and Matte Olive with warm sand engravings.'
    ]
  },
  {
    id: 'exhibition-caseback-rotor',
    category: 'Engineering',
    date: 'December 4, 2026',
    readTime: '5 min read',
    featured: false,
    accent: '#c5a669',
    image: './images/movement-macro.jpg',
    title: 'Inside the 22K open-worked rotor and 120-flute sapphire back',
    excerpt: 'How our watchmakers turned the rear of the A3016 into an unobstructed window into Calibre 4130.',
    body: [
      'A skeletonized calibre belongs in plain view from both sides of the wrist. Our exhibition caseback seats 120 crisp radial flutes inside a CNC-engraved border ring framing an anti-reflective sapphire crystal.',
      'Beneath the crystal swings a three-spoke 22K gold oscillating weight anchored by a three-screw ball-bearing hub, leaving generous cutouts to view five interlocking rear chronograph gears and brushed rhodium bridges.'
    ]
  },
  {
    id: 'kathmandu-atelier-opening',
    category: 'Atelier',
    date: 'November 21, 2026',
    readTime: '3 min read',
    featured: false,
    accent: '#34d399',
    image: './images/atelier-salon.jpg',
    title: 'Inside the new Kathmandu Private Viewing Salon',
    excerpt: 'Honed travertine, northern Himalayan daylight, and live watchmaker benches open by private appointment.',
    body: [
      'Overlooking the Kathmandu valley skyline, our flagship salon pairs Swiss observatory benches with quiet architectural minimalism.',
      'Collectors visiting by appointment can inspect raw ceramic billets, compare all four matte finishes under natural light, and preview custom laser caseback engravings in person.'
    ]
  },
  {
    id: 'rose-pink-ceramic-chemistry',
    category: 'Engineering',
    date: 'November 8, 2026',
    readTime: '5 min read',
    featured: false,
    accent: '#fb7185',
    image: './images/watch-rose-pink.jpg',
    title: 'Achieving velvet rose pink at 1,520°C sintering temperatures',
    excerpt: 'Stabilizing soft rose pigments inside high-hardness zirconium-oxide ceramic without losing matte uniformity.',
    body: [
      'Most pink mineral pigments break down or turn chalky above 1,100°C. Over fourteen months of firing trials, our metallurgy team formulated a rare-earth doped ceramic matrix that holds a calm, velvet dusty-rose tone at full density.',
      'Because the pigment runs through the entire blank before five-axis milling, the case and bracelet will never chip, peel, or fade over decades of wear.'
    ]
  },
  {
    id: 'abyssal-blue-testing',
    category: 'Releases',
    date: 'October 26, 2026',
    readTime: '4 min read',
    featured: false,
    accent: '#38bdf8',
    image: './images/watch-matte-blue.jpg',
    title: 'Pressure-testing the A4200 Abyssal in matte cobalt ceramic',
    excerpt: 'Every dive reference passes 30-bar hyperbaric chamber trials and thermal shock cycles before certification.',
    body: [
      'True dive tools require legible contrast at depth as well as structural reliability. The A4200 pairs a matte midnight-blue ceramic case with triple-coated Grade X1 Chromalight markers and a 120-click unidirectional bezel.',
      'Each case is tested individually under wet pressure simulating 300 meters plus a 25 percent safety margin.'
    ]
  },
  {
    id: 'racing-olive-chronograph',
    category: 'Events',
    date: 'October 12, 2026',
    readTime: '3 min read',
    featured: false,
    accent: '#34d399',
    image: './images/watch-matte-olive.jpg',
    title: 'FLUIDIC unveils the Matte Olive Rattrapante in Geneva',
    excerpt: 'Independent collectors gathered at Rue du Rhône for the first hands-on preview of our split-seconds chronograph.',
    body: [
      'At our Geneva collector lounge, guests tested the crisp actuation of our flat-top screw-down chronograph pushers and inspected the vertical friction clutch eliminating seconds-hand stutter.',
      'Deliveries of the first fifty numbered Forest Olive pieces begin this quarter.'
    ]
  }
];

export const SALON_LOCATIONS = [
  {
    city: 'Kathmandu Flagship Atelier',
    region: 'Nepal Headquarters',
    address: 'Durbar Marg Heritage Pavilion, Suite 402, Kathmandu 44600, Nepal',
    hours: 'Sunday to Friday, 10:00 to 19:00 NPT (by appointment)',
    phone: '+977 1 597 3016',
    email: 'atelier@fluidichorology.com'
  },
  {
    city: 'Geneva Collector Lounge',
    region: 'Switzerland Salon',
    address: 'Rue du Rhône 42, 4th Floor, 1204 Genève, Switzerland',
    hours: 'Tuesday to Saturday, 11:00 to 18:30 CET (by appointment)',
    phone: '+41 22 819 3016',
    email: 'geneva@fluidichorology.com'
  }
];

export const CONTACT_FAQS = [
  {
    q: 'How long does a bespoke FLUIDIC allocation take?',
    a: 'Standard matte ceramic commissions ship within four to six weeks following 15-day six-position observatory regulation. Custom laser caseback engraving adds three business days.'
  },
  {
    q: 'Are the matte ceramic finishes coated or solid through the case?',
    a: 'All four finishes (Matte Black, Rose Pink, Matte Blue, and Matte Olive) are sintered solid-body pigmented ceramics rather than surface paint or PVD, so they resist scratching and never peel.'
  },
  {
    q: 'What international warranty is included with each timepiece?',
    a: 'Every FLUIDIC mechanical watch carries a five-year international atelier warranty covering movement regulation, waterproof gasket servicing, and ultrasonic bracelet care.'
  },
  {
    q: 'Can I book a private video or in-salon viewing?',
    a: 'Yes. Choose Private Viewing Appointment in the form above and our concierge will arrange either an in-person salon visit in Kathmandu or Geneva or a live macro-camera consultation.'
  }
];
