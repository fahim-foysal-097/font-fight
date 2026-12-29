// Curated editorial content, passages, glyph tests, posters, logos, and use-cases — zero lorem ipsum.

export const CHALLENGE_LIST = [
  { id: 'ch01_readability', num: '01', short: 'Read', title: 'Readability', question: 'Which font is easier to read?' },
  { id: 'ch02_reading', num: '02', short: 'Speed', title: 'Speed Reading', question: 'Which font lets you read faster without losing the plot?' },
  { id: 'ch03_tiny', num: '03', short: 'Tiny', title: 'Tiny Text Survival', question: 'Which font holds together when shrunk down?' },
  { id: 'ch04_numbers', num: '04', short: 'Num', title: 'Number & Glyph Test', question: 'Which font keeps lookalike characters unmistakably apart?' },
  { id: 'ch05_personality', num: '05', short: 'Mood', title: 'Personality Test', question: 'What voice does each typeface carry?' },
  { id: 'ch06_logo', num: '06', short: 'Logo', title: 'Logo Battle', question: 'Which font builds a stronger wordmark?' },
  { id: 'ch07_poster', num: '07', short: 'Post', title: 'Poster Battle', question: 'Which font commands the wall?' },
  { id: 'ch08_usecase', num: '08', short: 'Use', title: 'Use-Case Competition', question: 'Which font wins when the brief changes?' },
  { id: 'ch09_ui', num: '09', short: 'UI', title: 'UI & Microcopy Test', question: 'Which font pulls its weight inside a real interface?' },
  { id: 'ch10_impression', num: '10', short: 'Blind', title: 'The First Impression', question: 'Which font would you pick knowing nothing at all?' },
];

export const SPECIMEN_PRESETS = [
  {
    label: 'Classic Pangram',
    headline: 'The quick brown fox jumps over the lazy dog.',
    lead: 'Typography is the craft of shaping language so the eye glides through meaning without stumbling over the machinery.',
  },
  {
    label: 'Editorial Print',
    headline: 'Night trains leave quietly at quarter past eleven.',
    lead: 'Between wet asphalt and warm platform lamps, a timetable needs crisp figures, open counters, and zero theatrics.',
  },
  {
    label: 'Type Foundry',
    headline: 'Sphinx of black quartz, judge my vow.',
    lead: 'Watch the rhythm between stems, the ink traps inside tight joins, and whether the bowls feel generous or pinched.',
  },
  {
    label: 'Sharp Contrast',
    headline: 'Pack my box with five dozen liquor jugs.',
    lead: 'A generous x-height flatters cramped screens; high stroke contrast sings across a broadsheet at sixty-four points.',
  },
];

export const READABILITY_COPY = {
  heading: 'Small decisions in letterspacing shape entire pages.',
  shortPara:
    'Good reading type rarely asks for applause. It gets out of the way, keeps a steady pulse across the line, and lets sentences carry their own weight from capital letter to period.',
  longPara:
    'Every reader builds a rhythm across a column of words. Instead of spelling characters one by one, the eye jumps in short bursts called saccades, latching onto outer shapes, ascenders, and descenders. When a typeface leaves awkward gaps or crushes similar forms together, the brain quietly slows down to double-check what it saw. You might not blame the font consciously—you just feel tired two paragraphs sooner than expected.',
  densePara:
    'Schedule Update (Rev. 4.2): Print proofs for Issues 14–16 move from Tuesday 09:30 to Thursday 13:15 in Studio B. Paper stock shifts from 115gsm coated matte to 100gsm uncoated cream. Verify bleed margins (3.0mm), crop marks, embedded subset tables, and footnote indices [1–9] before exporting PDF/X-4 packages.',
};

// Comparable passages (~112–120 words, Flesch-like neutral difficulty) with 3 comprehension MCQs each
export const READING_PASSAGES = [
  {
    id: 'p_lighthouse',
    title: 'The Salt Clock',
    wordCount: 116,
    text:
      'For forty years, the harbor keeper on Heron Point checked the tide gauge before sunrise. The brass cylinder sat inside a cedar shack smelling of rope tar and coffee. Instead of trusting a printed chart alone, he penciled every high-water mark directly onto the wooden wall, adding a single letter for wind direction. Over decades, those faint graphite columns became a sharper archive than any town ledger. When coastal engineers arrived to rebuild the breakwater in autumn, they ignored the shiny binders at city hall and asked to photograph the shack wall. Salt had stained the lower boards gray, yet every figure remained crisp enough to read by lantern.',
    questions: [
      {
        id: 'q1',
        prompt: 'What material was the tide gauge cylinder made from?',
        options: ['Copper', 'Brass', 'Iron', 'Glass'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Where did the keeper record every high-water mark?',
        options: ['In a leather ledger', 'On the cedar shack wall', 'Inside a city hall binder', 'On a chalk slate'],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'When did the coastal engineers arrive to rebuild the breakwater?',
        options: ['Spring', 'Summer', 'Autumn', 'Winter'],
        answer: 2,
      },
    ],
  },
  {
    id: 'p_bicycle',
    title: 'Secondhand Gears',
    wordCount: 115,
    text:
      'At the back of Elm Street, Maya ran a bicycle repair stall open only on weekends. Her best tool was not the steel stand or the torque wrench, but a tin coffee can full of mismatched brass bells and odd bolts. Neighborhood commuters rarely came in looking for racing frames. They brought bent fenders, dry chains, and squeaking brakes left behind by winter grit. Maya refused to sell shiny replacements when a stubborn cleaning brush would rescue an older part. By late Sunday afternoon, the sidewalk outside always carried a faint scent of citrus degreaser, and half a dozen rescued bikes rolled home quieter than they had left.',
    questions: [
      {
        id: 'q1',
        prompt: 'When was Maya’s repair stall open?',
        options: ['Weekday mornings', 'Only on weekends', 'Every evening', 'First Friday monthly'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'What did she keep inside the tin coffee can?',
        options: ['Tire patches and glue', 'Ball bearings', 'Mismatched bells and odd bolts', 'Spare brake cables'],
        answer: 2,
      },
      {
        id: 'q3',
        prompt: 'What scent lingered outside on Sunday afternoon?',
        options: ['Pine soap', 'Citrus degreaser', 'Fresh paint', 'Machine oil'],
        answer: 1,
      },
    ],
  },
  {
    id: 'p_bakery',
    title: 'Before Four O’Clock',
    wordCount: 114,
    text:
      'Most people only meet the bakery once the windows fog over with warm air and cardamom. Two hours earlier, the street outside is entirely silent while Jonas weighs flour beside a chipped porcelain bowl. He refuses digital timers because oven heat shifts slightly whenever a sharp north wind rattles the flue. Instead, he taps the underside of a cooling loaf with his knuckle and listens for a dry hollow knock. The first tray always goes to the courier who sorts morning parcels across the alley. In return, the courier leaves a folded newspaper by the back step before the neighborhood wakes up for coffee.',
    questions: [
      {
        id: 'q1',
        prompt: 'Why does Jonas avoid using digital timers?',
        options: ['They break from flour dust', 'Oven heat shifts with north wind', 'They distract customers', 'He likes silent kitchens'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'How does he test a loaf’s crust?',
        options: ['Weighs it on a scale', 'Cuts a corner slice', 'Taps the underside for a hollow knock', 'Checks its internal probe'],
        answer: 2,
      },
      {
        id: 'q3',
        prompt: 'Who receives the first tray of bread?',
        options: ['The corner grocer', 'The morning parcel courier', 'The bus driver', 'His landlord'],
        answer: 1,
      },
    ],
  },
  {
    id: 'p_conservatory',
    title: 'Glasshouse Notes',
    wordCount: 116,
    text:
      'Inside the old municipal glasshouse, damp heat softens the clang of the tram outside. Volunteers keep a clip-on thermometer hanging beside the fern bench, checking whether the morning vents need a narrow crack or a wide swing. Because the iron roof leaks after heavy rain, clay saucers sit scattered under three cracked panes near the east doorway. Visitors often assume the place survives on grant money, yet most cedar labels and sacks of bark come from local plant swaps held each April. On quiet Tuesdays, retirees sit along the stone wall sketching fig leaves while mist settles thinly across the glass.',
    questions: [
      {
        id: 'q1',
        prompt: 'What sits beside the fern bench?',
        options: ['A watering trough', 'A clip-on thermometer', 'A brass bell', 'A wooden desk'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Why are clay saucers scattered near the east doorway?',
        options: ['For cactus seeds', 'To catch rain from cracked panes', 'For sketching water', 'To hold spare soil'],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'When are the local plant swaps held?',
        options: ['Each February', 'Each April', 'Each August', 'Each October'],
        answer: 1,
      },
    ],
  },
];

export const TINY_SIZES = [18, 16, 14, 12, 10, 8];

export const TINY_LADDER_COPY = 'Keep captions legible: 14.5% faster checks across 048/B2G rows.';

export const TINY_CHALLENGE_SIZES = [12, 10, 8];

const TINY_POOL = [
  'k9m4', 'h8b2', 'r7p5', 'q3d6', 'v2n9', 'c5x8',
  'f6w1', 'g9s4', 't4z7', 'j8l3', 'm2k6', 'p5r9',
  'b7h3', 'n4v8', 'd6q2', 's9g5', 'x3c7', 'w1f8',
];

export function generateTinyStrings(seedRand = Math.random) {
  const pool = TINY_POOL.slice();
  const pick = () => {
    const idx = Math.floor(seedRand() * pool.length);
    return pool.splice(idx, 1)[0];
  };
  return TINY_CHALLENGE_SIZES.map((size) => ({
    size,
    targetA: `${pick()}-${pick()}`,
    targetB: `${pick()}-${pick()}`,
    typedA: '',
    typedB: '',
    accA: null,
    accB: null,
  }));
}

export const CONFUSABLE_GROUPS = [
  { id: '0O', label: '0 / O', sample: '0O0 O0O', note: 'Zero vs capital O' },
  { id: '1Il', label: '1 / I / l', sample: '1Il lI1', note: 'One vs I vs lowercase L' },
  { id: '5S', label: '5 / S', sample: '5S5 S5S', note: 'Five vs capital S' },
  { id: '8B', label: '8 / B', sample: '8B8 B8B', note: 'Eight vs capital B' },
  { id: '6G', label: '6 / G', sample: '6G6 G6G', note: 'Six vs capital G' },
  { id: '2Z', label: '2 / Z', sample: '2Z2 Z2Z', note: 'Two vs capital Z' },
];

export const NUMBER_REAL_EXAMPLES = [
  { label: 'Phone', value: '+1 (415) 890-1204' },
  { label: 'Date', value: '2026-10-31 · 09:05' },
  { label: 'Price', value: '$1,482.50 / €990.00' },
  { label: 'Serial', value: 'SN-0O1I-l5S8-G6Z2' },
  { label: 'Measure', value: '1,240 mm × 38.75 kg' },
  { label: 'Flight', value: 'GATE B12 · SEAT 18l' },
];

export const NUMBER_LEDGER_ROWS = [
  { code: 'INV-1048', desc: 'Offset print run', qty: '1,250', amount: '$3,118.00' },
  { code: 'INV-1049', desc: 'Uncoated stock', qty: '800', amount: '$1,004.50' },
  { code: 'INV-1050', desc: 'Spot ink plates', qty: '11', amount: '$889.25' },
];

export function generateGlyphTestItems() {
  const templates = [
    { group: '0 / O', target: '0O8-O0l' },
    { group: '1 / I / l', target: '1Il-I1l' },
    { group: '5 / S', target: 'S5S-50S' },
    { group: '8 / B', target: 'B81-8BS' },
    { group: '6 / G', target: '6G0-G68' },
    { group: '2 / Z', target: 'Z25-2Z1' },
  ];
  return templates.map((t) => ({
    ...t,
    typedA: '',
    typedB: '',
    accA: null,
    accB: null,
    resA: null,
    resB: null,
  }));
}

export const PERSONALITY_TRAITS = [
  { id: 'trustworthy', label: 'Trustworthy' },
  { id: 'serious', label: 'Serious' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'playful', label: 'Playful' },
  { id: 'elegant', label: 'Elegant' },
  { id: 'luxurious', label: 'Luxurious' },
  { id: 'modern', label: 'Modern' },
  { id: 'traditional', label: 'Traditional' },
  { id: 'creative', label: 'Creative' },
  { id: 'technical', label: 'Technical' },
  { id: 'aggressive', label: 'Aggressive' },
  { id: 'calm', label: 'Calm' },
  { id: 'professional', label: 'Professional' },
  { id: 'approachable', label: 'Approachable' },
];

export const BRAND_NAMES = [
  'NOCTURNE',
  'VELORA',
  'MONOLITH',
  'NOVA',
  'AFTERHOURS',
  'FORM & FUNCTION',
  'STATIC',
  'EPOCH',
];

export const BRAND_CONTEXTS = [
  { id: 'luxury_fashion', label: 'Luxury Fashion', word: 'MAISON VELORA' },
  { id: 'tech_company', label: 'Technology Company', word: 'NORTHSTAR LABS' },
  { id: 'coffee_brand', label: 'Coffee Brand', word: 'KILN ROASTERS' },
  { id: 'creative_studio', label: 'Creative Studio', word: 'FORM & FUNCTION' },
  { id: 'gaming_company', label: 'Gaming Company', word: 'STATIC ZERO' },
  { id: 'architecture_firm', label: 'Architecture Firm', word: 'MONOLITH' },
];

export const POSTERS = [
  {
    id: 'horror',
    cls: 'poster--horror',
    eyebrow: 'MIDNIGHT SCREENING',
    titleLines: ['MIDNIGHT', 'HAS A NEW', 'NAME.'],
    footLeft: '31 OCTOBER',
    footRight: 'ONE NIGHT ONLY',
    label: 'Horror Event',
  },
  {
    id: 'music',
    cls: 'poster--music',
    eyebrow: 'ANNUAL SOUND WEEK',
    titleLines: ['NOISE', 'IN THE', 'CITY'],
    footLeft: 'LIVE MUSIC / ART',
    footRight: 'CULTURE 2026',
    label: 'Music Festival',
  },
  {
    id: 'design',
    cls: 'poster--design',
    eyebrow: 'GALLERY HALL 04',
    titleLines: ['THE SHAPE', 'OF IDEAS'],
    footLeft: 'MODERN DESIGN',
    footRight: 'OPEN DAILY',
    label: 'Design Exhibition',
  },
  {
    id: 'luxury',
    cls: 'poster--luxury',
    eyebrow: 'PRIVATE INVITATION',
    titleLines: ['AN EVENING', 'BEYOND', 'ORDINARY.'],
    footLeft: 'BLACK TIE',
    footRight: 'BY RSVP',
    label: 'Luxury Event',
  },
];

export const USE_CASES = [
  { id: 'horror', label: 'Horror', tone: 'dark', headline: 'THE LAST BELL', sub: 'Nobody answered after dusk.' },
  { id: 'luxury', label: 'Luxury', tone: 'dark', headline: 'ATELIER VERE', sub: 'Autumn–Winter Cashmere Collection' },
  { id: 'technology', label: 'Technology', tone: 'blue', headline: 'Zero-latency sync', sub: 'Built for distributed engineering teams.' },
  { id: 'corporate', label: 'Corporate', tone: 'cream', headline: 'Annual Report 2026', sub: 'Steady growth across fourteen markets.' },
  { id: 'editorial', label: 'Editorial', tone: 'cream', headline: 'Where Quiet Cities Go', sub: 'An essay on light, transit, and stone.' },
  { id: 'academic', label: 'Academic', tone: 'cream', headline: 'Fig. 4.2 — Thermal Drift', sub: 'Journal of Applied Material Studies, Vol. 18' },
  { id: 'gaming', label: 'Gaming', tone: 'dark', headline: 'IRON DRIFT IX', sub: 'PRESS START — 4K / 120 FPS' },
  { id: 'childrens', label: "Children's", tone: 'fun', headline: 'Barnaby’s Big Boot', sub: 'A bedtime story for muddy puddles.' },
  { id: 'restaurant', label: 'Restaurant', tone: 'cream', headline: 'Osteria Luma', sub: 'Wood-fired sourdough · Natural wines' },
  { id: 'finance', label: 'Finance', tone: 'blue', headline: '$48,290.14', sub: '+6.4% trailing twelve months' },
  { id: 'fashion', label: 'Fashion', tone: 'dark', headline: 'ISSUE NO. 09', sub: 'Paris · Milan · Tokyo' },
  { id: 'minimalism', label: 'Minimalism', tone: 'cream', headline: 'Studio K / Works', sub: 'Selected objects, 2020–2026.' },
];

export const UI_CRITERIA = [
  { id: 'clarity', label: 'Clarity' },
  { id: 'readability', label: 'Readability' },
  { id: 'hierarchy', label: 'Visual Hierarchy' },
  { id: 'professional', label: 'Professional Look' },
  { id: 'suitability', label: 'Interface Suitability' },
];
