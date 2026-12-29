// Pure, transparent scoring engine — zero DOM dependency (easy to unit test in Node).

const round1 = (n) => Math.round(n * 10) / 10;

function pickWinner(a, b, threshold = 0.5) {
  if (a == null || b == null) return 'none';
  if (Math.abs(a - b) <= threshold) return 'tie';
  return a > b ? 'A' : 'B';
}

function tallyVoteBag(bag = {}) {
  let a = 0;
  let b = 0;
  let neither = 0;
  for (const v of Object.values(bag)) {
    if (v === 'A') a++;
    else if (v === 'B') b++;
    else if (v === 'neither') neither++;
  }
  const total = a + b + neither;
  const decisive = a + b;
  // Convert to 0-100 preference share (neither counts as 50/50 split)
  const scoreA = total > 0 ? round1(((a + neither * 0.5) / total) * 100) : null;
  const scoreB = total > 0 ? round1(((b + neither * 0.5) / total) * 100) : null;
  return {
    a,
    b,
    neither,
    total,
    decisive,
    scoreA,
    scoreB,
    winner: total === 0 ? 'none' : a === b ? 'tie' : a > b ? 'A' : 'B',
  };
}

function weightedAverage(items) {
  // items: [{ weight, a, b }] where a,b may be null
  const active = items.filter((it) => it.a != null && it.b != null);
  if (!active.length) return { a: null, b: null, weightUsed: 0, totalWeight: items.reduce((s, x) => s + x.weight, 0) };
  const weightSum = active.reduce((s, x) => s + x.weight, 0);
  const sumA = active.reduce((s, x) => s + x.a * x.weight, 0);
  const sumB = active.reduce((s, x) => s + x.b * x.weight, 0);
  return {
    a: round1(sumA / weightSum),
    b: round1(sumB / weightSum),
    weightUsed: weightSum,
    totalWeight: items.reduce((s, x) => s + x.weight, 0),
  };
}

export function computeBattleResults(responses, { traitLabels = {}, nameA = 'Font A', nameB = 'Font B' } = {}) {
  const r = responses || {};

  // ---- A. Performance Components ----
  // 1) Reading Performance (weight 40)
  const rd = r.ch02_reading;
  let reading = { complete: false, a: null, b: null, detail: 'Not completed' };
  if (rd?.A?.accuracy != null && rd?.B?.accuracy != null && rd?.A?.wpm != null && rd?.B?.wpm != null) {
    const maxWpm = Math.max(rd.A.wpm, rd.B.wpm, 1);
    const relA = Math.min(100, (rd.A.wpm / maxWpm) * 100);
    const relB = Math.min(100, (rd.B.wpm / maxWpm) * 100);
    const scoreA = round1(0.7 * rd.A.accuracy + 0.3 * relA);
    const scoreB = round1(0.7 * rd.B.accuracy + 0.3 * relB);
    reading = {
      complete: true,
      a: scoreA,
      b: scoreB,
      wpmA: rd.A.wpm,
      wpmB: rd.B.wpm,
      accA: rd.A.accuracy,
      accB: rd.B.accuracy,
      winner: pickWinner(scoreA, scoreB),
      detail: `${rd.A.wpm} vs ${rd.B.wpm} WPM · ${rd.A.accuracy}% vs ${rd.B.accuracy}% accuracy`,
    };
  }

  // 2) Tiny Text Survival (weight 35)
  const tinyRounds = (r.ch03_tiny?.rounds || []).filter((x) => x.accA != null && x.accB != null);
  let tiny = { complete: false, a: null, b: null, detail: 'Not completed' };
  if (tinyRounds.length > 0) {
    const a = round1(tinyRounds.reduce((s, x) => s + x.accA, 0) / tinyRounds.length);
    const b = round1(tinyRounds.reduce((s, x) => s + x.accB, 0) / tinyRounds.length);
    tiny = {
      complete: true,
      a,
      b,
      rounds: tinyRounds.length,
      winner: pickWinner(a, b),
      detail: `Average accuracy across ${tinyRounds.length} size${tinyRounds.length === 1 ? '' : 's'}`,
    };
  }

  // 3) Number & Glyph Recognition (weight 25)
  const glyphItems = (r.ch04_numbers?.items || []).filter((x) => x.accA != null && x.accB != null);
  let numbers = { complete: false, a: null, b: null, detail: 'Not completed' };
  if (glyphItems.length > 0) {
    const a = round1(glyphItems.reduce((s, x) => s + x.accA, 0) / glyphItems.length);
    const b = round1(glyphItems.reduce((s, x) => s + x.accB, 0) / glyphItems.length);
    numbers = {
      complete: true,
      a,
      b,
      items: glyphItems.length,
      winner: pickWinner(a, b),
      detail: `Average accuracy across ${glyphItems.length} confusable glyph sets`,
    };
  }

  const perfAgg = weightedAverage([
    { weight: 40, a: reading.a, b: reading.b },
    { weight: 35, a: tiny.a, b: tiny.b },
    { weight: 25, a: numbers.a, b: numbers.b },
  ]);

  // ---- B. Perception Components ----
  // Readability subjective comfort
  const readObj = r.ch01_readability || {};
  let readSubj = { complete: false, a: null, b: null, winner: 'none', detail: 'Not rated' };
  if (readObj.preferred || (readObj.ratingA != null && readObj.ratingB != null)) {
    let scoreA = 50;
    let scoreB = 50;
    let parts = 0;
    if (readObj.ratingA != null && readObj.ratingB != null) {
      scoreA = (readObj.ratingA / 5) * 100;
      scoreB = (readObj.ratingB / 5) * 100;
      parts = 1;
    }
    if (readObj.preferred) {
      const pA = readObj.preferred === 'A' ? 100 : readObj.preferred === 'B' ? 0 : 50;
      const pB = readObj.preferred === 'B' ? 100 : readObj.preferred === 'A' ? 0 : 50;
      scoreA = parts ? scoreA * 0.5 + pA * 0.5 : pA;
      scoreB = parts ? scoreB * 0.5 + pB * 0.5 : pB;
    }
    readSubj = {
      complete: true,
      a: round1(scoreA),
      b: round1(scoreB),
      winner: pickWinner(scoreA, scoreB),
      detail: readObj.preferred
        ? `Preferred: ${readObj.preferred === 'neither' ? 'Neither' : readObj.preferred === 'A' ? nameA : nameB}`
        : `Comfort rating ${readObj.ratingA}/5 vs ${readObj.ratingB}/5`,
    };
  }

  const brandTally = tallyVoteBag(r.ch06_logo?.votes);
  const posterTally = tallyVoteBag(r.ch07_poster?.votes);
  const usecaseTally = tallyVoteBag(r.ch08_usecase?.votes);
  const uiTally = tallyVoteBag(r.ch09_ui?.votes);

  const blindVote = r.ch10_impression?.vote || null;
  const blind = blindVote
    ? {
        complete: true,
        vote: blindVote,
        a: blindVote === 'A' ? 100 : blindVote === 'neither' ? 50 : 0,
        b: blindVote === 'B' ? 100 : blindVote === 'neither' ? 50 : 0,
        winner: blindVote === 'neither' ? 'tie' : blindVote,
        detail: blindVote === 'neither' ? 'Too close to call' : `Picked ${blindVote === 'A' ? nameA : nameB} blind`,
      }
    : { complete: false, vote: null, a: null, b: null, winner: 'none', detail: 'Not voted' };

  const percAgg = weightedAverage([
    { weight: 20, a: blind.a, b: blind.b },
    { weight: 15, a: readSubj.a, b: readSubj.b },
    { weight: 15, a: brandTally.scoreA, b: brandTally.scoreB },
    { weight: 15, a: posterTally.scoreA, b: posterTally.scoreB },
    { weight: 20, a: usecaseTally.scoreA, b: usecaseTally.scoreB },
    { weight: 15, a: uiTally.scoreA, b: uiTally.scoreB },
  ]);

  // ---- C. Overall Combined Score (60% Performance / 40% Perception) ----
  const overallAgg = weightedAverage([
    { weight: 60, a: perfAgg.a, b: perfAgg.b },
    { weight: 40, a: percAgg.a, b: percAgg.b },
  ]);

  const completedPerfCount = [reading.complete, tiny.complete, numbers.complete].filter(Boolean).length;
  const completedPercCount = [blind.complete, readSubj.complete, brandTally.total > 0, posterTally.total > 0, usecaseTally.total > 0, uiTally.total > 0].filter(Boolean).length;

  let completenessLabel = 'COMPLETE';
  if (overallAgg.a == null) completenessLabel = 'INCOMPLETE';
  else if (completedPerfCount < 3 || completedPercCount < 4) completenessLabel = 'PROVISIONAL';

  const overallWinner = overallAgg.a == null ? 'none' : pickWinner(overallAgg.a, overallAgg.b, 0.5);
  const scoreDiff = overallAgg.a != null && overallAgg.b != null ? round1(Math.abs(overallAgg.a - overallAgg.b)) : 0;

  // ---- D. Personality Profile (kept separate, not merged into a single quality score) ----
  const personalityVotes = r.ch05_personality || {};
  const personalityProfile = {
    ratedCount: Object.keys(personalityVotes).length,
    traitsA: [],
    traitsB: [],
    raw: personalityVotes,
  };
  for (const [traitId, side] of Object.entries(personalityVotes)) {
    const label = traitLabels[traitId] || traitId;
    if (side === 'A') personalityProfile.traitsA.push(label);
    else if (side === 'B') personalityProfile.traitsB.push(label);
  }

  // ---- E. Category Winners ----
  const ucVotes = r.ch08_usecase?.votes || {};
  const mapSingle = (v) => (v === 'A' ? 'A' : v === 'B' ? 'B' : v === 'neither' ? 'tie' : 'none');

  const categoryWinners = {
    readability: readSubj.winner,
    reading: reading.winner || 'none',
    tiny: tiny.winner || 'none',
    numbers: numbers.winner || 'none',
    branding: brandTally.winner,
    posters: posterTally.winner,
    horror: mapSingle(ucVotes.horror || r.ch07_poster?.votes?.horror),
    luxury: mapSingle(ucVotes.luxury || r.ch06_logo?.votes?.luxury_fashion),
    corporate: mapSingle(ucVotes.corporate),
    ui: uiTally.winner,
    blind: blind.winner,
  };

  // ---- F. Evidence-based Strengths & Practical Recommendation ----
  const strengthsA = [];
  const strengthsB = [];
  const pushEdge = (cond, msgA, msgB) => {
    if (cond === 'A') strengthsA.push(msgA);
    else if (cond === 'B') strengthsB.push(msgB);
  };

  pushEdge(reading.winner, `Stronger reading score (${reading.a} vs ${reading.b}).`, `Stronger reading score (${reading.b} vs ${reading.a}).`);
  pushEdge(tiny.winner, `Held up better at small sizes (${tiny.a}% vs ${tiny.b}%).`, `Held up better at small sizes (${tiny.b}% vs ${tiny.a}%).`);
  pushEdge(numbers.winner, `Clearer confusable glyphs (${numbers.a}% vs ${numbers.b}%).`, `Clearer confusable glyphs (${numbers.b}% vs ${numbers.a}%).`);
  pushEdge(brandTally.winner, `Won logo & brand contexts (${brandTally.a}–${brandTally.b}).`, `Won logo & brand contexts (${brandTally.b}–${brandTally.a}).`);
  pushEdge(posterTally.winner, `Stronger poster presence (${posterTally.a}–${posterTally.b}).`, `Stronger poster presence (${posterTally.b}–${posterTally.a}).`);
  pushEdge(usecaseTally.winner, `Won more use-case briefs (${usecaseTally.a}–${usecaseTally.b}).`, `Won more use-case briefs (${usecaseTally.b}–${usecaseTally.a}).`);
  pushEdge(uiTally.winner, `Preferred for UI & microcopy (${uiTally.a}–${uiTally.b}).`, `Preferred for UI & microcopy (${uiTally.b}–${uiTally.a}).`);
  pushEdge(readSubj.winner, `Felt more comfortable for extended reading.`, `Felt more comfortable for extended reading.`);

  if (personalityProfile.traitsA.length) {
    strengthsA.push(`Perceived as more ${personalityProfile.traitsA.slice(0, 3).join(', ').toLowerCase()}.`);
  }
  if (personalityProfile.traitsB.length) {
    strengthsB.push(`Perceived as more ${personalityProfile.traitsB.slice(0, 3).join(', ').toLowerCase()}.`);
  }

  const recommendation = buildRecommendation({ nameA, nameB, categoryWinners, overallWinner });

  const breakdown = [
    { key: 'readability', label: 'Readability (Comfort)', group: 'Perception', a: readSubj.a, b: readSubj.b, winner: readSubj.winner, note: readSubj.detail },
    { key: 'reading', label: 'Speed Reading', group: 'Performance (40%)', a: reading.a, b: reading.b, winner: reading.winner || 'none', note: reading.detail },
    { key: 'tiny', label: 'Tiny Text Survival', group: 'Performance (35%)', a: tiny.a, b: tiny.b, winner: tiny.winner || 'none', note: tiny.detail },
    { key: 'numbers', label: 'Number & Glyph Clarity', group: 'Performance (25%)', a: numbers.a, b: numbers.b, winner: numbers.winner || 'none', note: numbers.detail },
    { key: 'branding', label: 'Logo & Brand Identity', group: 'Perception', a: brandTally.scoreA, b: brandTally.scoreB, winner: brandTally.winner, note: brandTally.total ? `${brandTally.a}–${brandTally.b} (${brandTally.neither} neutral)` : 'Not voted' },
    { key: 'posters', label: 'Poster Impact', group: 'Perception', a: posterTally.scoreA, b: posterTally.scoreB, winner: posterTally.winner, note: posterTally.total ? `${posterTally.a}–${posterTally.b} (${posterTally.neither} neutral)` : 'Not voted' },
    { key: 'usecase', label: 'Use-Case Scenarios', group: 'Perception', a: usecaseTally.scoreA, b: usecaseTally.scoreB, winner: usecaseTally.winner, note: usecaseTally.total ? `${usecaseTally.a}–${usecaseTally.b} (${usecaseTally.neither} neutral)` : 'Not voted' },
    { key: 'ui', label: 'UI & Microcopy', group: 'Perception', a: uiTally.scoreA, b: uiTally.scoreB, winner: uiTally.winner, note: uiTally.total ? `${uiTally.a}–${uiTally.b} (${uiTally.neither} neutral)` : 'Not voted' },
    { key: 'blind', label: 'First Impression (Blind)', group: 'Perception', a: blind.a, b: blind.b, winner: blind.winner, note: blind.detail },
  ];

  return {
    overall: {
      a: overallAgg.a,
      b: overallAgg.b,
      winner: overallWinner,
      diff: scoreDiff,
      completeness: completenessLabel,
      perfWeightUsed: perfAgg.weightUsed,
      percWeightUsed: percAgg.weightUsed,
    },
    performance: {
      a: perfAgg.a,
      b: perfAgg.b,
      winner: pickWinner(perfAgg.a, perfAgg.b),
      reading,
      tiny,
      numbers,
      completedCount: completedPerfCount,
    },
    perception: {
      a: percAgg.a,
      b: percAgg.b,
      winner: pickWinner(percAgg.a, percAgg.b),
      blind,
      readability: readSubj,
      branding: brandTally,
      posters: posterTally,
      usecases: usecaseTally,
      ui: uiTally,
      completedCount: completedPercCount,
    },
    personalityProfile,
    categoryWinners,
    breakdown,
    strengthsA,
    strengthsB,
    recommendation,
  };
}

function buildRecommendation({ nameA, nameB, categoryWinners, overallWinner }) {
  const rolesA = [];
  const rolesB = [];

  if (categoryWinners.readability === 'A' || categoryWinners.reading === 'A') rolesA.push('body text');
  if (categoryWinners.readability === 'B' || categoryWinners.reading === 'B') rolesB.push('body text');
  if (categoryWinners.tiny === 'A' || categoryWinners.numbers === 'A') rolesA.push('dense data & captions');
  if (categoryWinners.tiny === 'B' || categoryWinners.numbers === 'B') rolesB.push('dense data & captions');
  if (categoryWinners.ui === 'A') rolesA.push('interfaces');
  if (categoryWinners.ui === 'B') rolesB.push('interfaces');
  if (categoryWinners.posters === 'A' || categoryWinners.branding === 'A') rolesA.push('posters & wordmarks');
  if (categoryWinners.posters === 'B' || categoryWinners.branding === 'B') rolesB.push('posters & wordmarks');

  if (!rolesA.length && !rolesB.length) {
    if (overallWinner === 'none') {
      return 'Complete a few challenges to generate a tailored usage recommendation based on your own results.';
    }
    return overallWinner === 'tie'
      ? `Both ${nameA} and ${nameB} finished neck and neck in this session — let the tone of your specific brief decide.`
      : `${overallWinner === 'A' ? nameA : nameB} took the slight edge overall in this session, though individual contexts may still favor the runner-up.`;
  }

  const parts = [];
  if (rolesA.length) parts.push(`Reach for ${nameA} for ${rolesA.join(', ')}.`);
  if (rolesB.length) parts.push(`Reach for ${nameB} for ${rolesB.join(', ')}.`);
  return parts.join(' ');
}
