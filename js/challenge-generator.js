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
  heading: 'It was the best of times, it was the worst of times.',
  headingCredit: 'Charles Dickens, A Tale of Two Cities (1859)',
  shortPara:
    'The studio was filled with the rich odour of roses, and when the light summer wind stirred amidst the trees of the garden, there came through the open door the heavy scent of the lilac, or the more delicate perfume of the pink-flowering thorn.',
  shortCredit: 'Oscar Wilde, The Picture of Dorian Gray (1890)',
  longPara:
    'But, in a larger sense, we can not dedicate — we can not consecrate — we can not hallow — this ground. The brave men, living and dead, who struggled here, have consecrated it, far above our poor power to add or detract. The world will little note, nor long remember what we say here, but it can never forget what they did here. It is for us the living, rather, to be dedicated here to the unfinished work which they who fought here have thus far so nobly advanced. It is rather for us to be here dedicated to the great task remaining before us — that from these honored dead we take increased devotion to that cause for which they gave the last full measure of devotion — that we here highly resolve that these dead shall not have died in vain — that this nation, under God, shall have a new birth of freedom — and that government of the people, by the people, for the people, shall not perish from the earth.',
  longCredit: 'Abraham Lincoln, Gettysburg Address (1863)',
  densePara:
    'Schedule Update (Rev. 4.2): Print proofs for Issues 14–16 move from Tuesday 09:30 to Thursday 13:15 in Studio B. Paper stock shifts from 115gsm coated matte to 100gsm uncoated cream. Verify bleed margins (3.0mm), crop marks, embedded subset tables, and footnote indices [1–9] before exporting PDF/X-4 packages.',
};

// Verified public-domain literary & scientific excerpts with clean attribution and 3 comprehension MCQs each
export const READING_PASSAGES = [
  {
    id: 'p_dracula',
    title: 'Dracula',
    author: 'Bram Stoker',
    year: '1897',
    wordCount: 116,
    text:
      '3 May. Bistritz.—Left Munich at 8:35 P.M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late. Buda-Pesth seems a wonderful place, from the glimpse which I got of it from the train and the little I could walk through the streets. I feared to go very far from the station, as we had arrived late and would start as near the correct time as possible. The impression I had was that we were leaving the West and entering the East; the most western of splendid bridges over the Danube, which is here of noble width and depth, took us among the traditions of Turkish rule.',
    questions: [
      {
        id: 'q1',
        prompt: 'When did Jonathan Harker leave Munich?',
        options: ['6:46 A.M. on 1st May', '8:35 P.M. on 1st May', '8:35 P.M. on 3rd May', 'Midnight on 2nd May'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'How late did the train arrive in Vienna?',
        options: ['Twenty minutes late', 'Half an hour late', 'An hour late', 'Two hours late'],
        answer: 2,
      },
      {
        id: 'q3',
        prompt: 'Which river did the splendid bridges cross?',
        options: ['The Rhine', 'The Thames', 'The Danube', 'The Seine'],
        answer: 2,
      },
    ],
  },
  {
    id: 'p_holmes',
    title: 'A Scandal in Bohemia',
    author: 'Arthur Conan Doyle',
    year: '1891',
    wordCount: 121,
    text:
      'To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind. He was, I take it, the most perfect reasoning and observing machine that the world has seen, but as a lover he would have placed himself in a false position. He never spoke of the softer passions, save with a gibe and a sneer. They were admirable things for the observer—excellent for drawing the veil from men’s motives and actions.',
    questions: [
      {
        id: 'q1',
        prompt: 'Who is the woman Sherlock Holmes always remembers?',
        options: ['Mary Morstan', 'Irene Adler', 'Mrs. Hudson', 'Clara Stoner'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'How did Holmes speak of the softer passions?',
        options: ['With quiet reverence', 'With a gibe and a sneer', 'Never at all', 'Only in letters'],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'What does the narrator call Holmes?',
        options: ['A restless poet', 'A reasoning and observing machine', 'An impulsive gambler', 'A patient diplomat'],
        answer: 1,
      },
    ],
  },
  {
    id: 'p_frankenstein',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    year: '1818',
    wordCount: 98,
    text:
      'It was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet. It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs.',
    questions: [
      {
        id: 'q1',
        prompt: 'What time was it when the creature opened its eye?',
        options: ['Midnight', 'One in the morning', 'Three in the morning', 'Just before dawn'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'What color was the creature’s eye?',
        options: ['Pale gray', 'Deep amber', 'Dull yellow', 'Cold blue'],
        answer: 2,
      },
      {
        id: 'q3',
        prompt: 'What was nearly burnt out?',
        options: ['The fireplace', 'His candle', 'An oil lamp', 'A coal brazier'],
        answer: 1,
      },
    ],
  },
  {
    id: 'p_darwin',
    title: 'On the Origin of Species',
    author: 'Charles Darwin',
    year: '1859',
    wordCount: 133,
    text:
      'It is interesting to contemplate an entangled bank, clothed with many plants of many kinds, with birds singing on the bushes, with various insects flitting about, and with worms crawling through the damp earth, and to reflect that these elaborately constructed forms, so different from each other, and dependent on each other in so complex a manner, have all been produced by laws acting around us. These laws, taken in the largest sense, being Growth with Reproduction; Inheritance which is almost implied by reproduction; Variability from the indirect and direct action of the external conditions of life, and from use and disuse; a Ratio of Increase so high as to lead to a Struggle for Life, and as a consequence to Natural Selection, entailing Divergence of Character and the Extinction of less-improved forms.',
    questions: [
      {
        id: 'q1',
        prompt: 'What does Darwin describe crawling through the damp earth?',
        options: ['Ants', 'Beetles', 'Worms', 'Roots'],
        answer: 2,
      },
      {
        id: 'q2',
        prompt: 'What does a high Ratio of Increase lead to?',
        options: ['Rapid migration', 'A Struggle for Life', 'Loss of variety', 'Seasonal dormancy'],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'What opens the passage clothed with many plants?',
        options: ['A rocky cliff', 'An entangled bank', 'A forest floor', 'A mossy wall'],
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
