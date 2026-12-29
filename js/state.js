// Centralized reactive state + autosave session persistence
import { localStore } from './storage.js';
import { uid } from './utilities.js';

export function createEmptySlot(slot) {
  return {
    slot,
    id: null,
    source: null, // 'google' | 'upload' | 'url'
    family: null,
    displayName: null,
    cssFamily: null,
    category: null,
    weights: [400],
    italic: false,
    variable: false,
    axes: null,
    selectedWeight: 400,
    selectedStyle: 'normal',
    axisValues: {},
    fileName: null,
    fileSize: null,
    format: null,
    hash: null,
    sourceUrl: null,
    status: 'empty', // 'empty' | 'loading' | 'loaded' | 'error'
    error: null,
  };
}

export function createEmptyResponses() {
  return {
    ch01_readability: { ratingA: null, ratingB: null, preferred: null },
    ch02_reading: {
      assignment: null, // { A: passageId, B: passageId, first: 'A'|'B' }
      A: { startMs: null, endMs: null, durationMs: null, answers: {}, wpm: null, accuracy: null, correct: 0, total: 0 },
      B: { startMs: null, endMs: null, durationMs: null, answers: {}, wpm: null, accuracy: null, correct: 0, total: 0 },
    },
    ch03_tiny: { rounds: [] }, // [{ size, targetA, targetB, typedA, typedB, accA, accB }]
    ch04_numbers: { items: [], tabularMode: true }, // [{ group, target, typedA, typedB, accA, accB, timeA, timeB }]
    ch05_personality: {}, // traitId -> 'A' | 'B' | 'neither'
    ch06_logo: { customBrand: 'NOCTURNE', votes: {} }, // contextId -> 'A' | 'B' | 'neither'
    ch07_poster: { votes: {} }, // posterId -> 'A' | 'B' | 'neither'
    ch08_usecase: { votes: {} }, // usecaseId -> 'A' | 'B' | 'neither'
    ch09_ui: { votes: {} }, // criterionId -> 'A' | 'B' | 'neither'
    ch10_impression: { vote: null, revealed: false },
  };
}

const initialPrefs = localStore.getPrefs();

export const state = {
  prefs: initialPrefs,
  battleId: uid('b'),
  dailyDateKey: null,
  mode: 'showcase', // 'showcase' (default) | 'quiz'
  contestantA: createEmptySlot('A'),
  contestantB: createEmptySlot('B'),
  specimenPresetIdx: 0,
  setupSampleText: initialPrefs.sampleText || 'Typography is the art of arranging letters to make language clear, legible, and alive.',
  blindMode: initialPrefs.blindMode !== false,
  statuses: {}, // challengeId -> 'pending' | 'done' | 'skipped'
  responses: createEmptyResponses(),
  mobileView: 'split', // 'split' | 'a' | 'b'
  activeResultSnapshot: null, // Used when viewing a saved battle from History
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify(topic = 'state') {
  listeners.forEach((fn) => {
    try { fn(topic, state); } catch (err) { console.error(err); }
  });
}

export function savePrefs() {
  state.prefs = {
    blindMode: state.blindMode,
    sampleText: state.setupSampleText,
  };
  localStore.savePrefs(state.prefs);
}

export function persistSession() {
  const serializeSlot = (s) => ({
    slot: s.slot,
    id: s.id,
    source: s.source,
    family: s.family,
    displayName: s.displayName,
    category: s.category,
    weights: s.weights,
    italic: s.italic,
    variable: s.variable,
    axes: s.axes,
    selectedWeight: s.selectedWeight,
    selectedStyle: s.selectedStyle,
    axisValues: s.axisValues,
    fileName: s.fileName,
    fileSize: s.fileSize,
    format: s.format,
    hash: s.hash,
    sourceUrl: s.sourceUrl,
  });

  localStore.saveSession({
    battleId: state.battleId,
    dailyDateKey: state.dailyDateKey,
    mode: state.mode,
    contestantA: serializeSlot(state.contestantA),
    contestantB: serializeSlot(state.contestantB),
    specimenPresetIdx: state.specimenPresetIdx,
    blindMode: state.blindMode,
    statuses: state.statuses,
    responses: state.responses,
    savedAt: new Date().toISOString(),
  });
}

export function getDisplayLabel(slot, { forceReveal = false } = {}) {
  const font = slot === 'A' ? state.contestantA : state.contestantB;
  const revealed = forceReveal || !state.blindMode || state.responses.ch10_impression.revealed;
  if (!revealed || !font?.family) return `Font ${slot}`;
  return font.displayName || font.family;
}

export function isRevealed() {
  return !state.blindMode || state.responses.ch10_impression.revealed;
}

export function resetBattleProgress({ keepFonts = true, newBattleId = true } = {}) {
  if (newBattleId) state.battleId = uid('b');
  if (!keepFonts) {
    state.contestantA = createEmptySlot('A');
    state.contestantB = createEmptySlot('B');
    state.dailyDateKey = null;
  }
  state.statuses = {};
  state.responses = createEmptyResponses();
  state.activeResultSnapshot = null;
  persistSession();
  notify('reset');
}

export function swapContestantsState() {
  const a = { ...state.contestantA, slot: 'B' };
  const b = { ...state.contestantB, slot: 'A' };
  state.contestantA = b;
  state.contestantB = a;

  // Swap A/B votes & test entries so recorded judgments stay attached to the same typeface
  const r = state.responses;
  if (r.ch01_readability) {
    const tmpR = r.ch01_readability.ratingA;
    r.ch01_readability.ratingA = r.ch01_readability.ratingB;
    r.ch01_readability.ratingB = tmpR;
    r.ch01_readability.preferred = flipAB(r.ch01_readability.preferred);
  }
  if (r.ch02_reading) {
    const tmp = r.ch02_reading.A;
    r.ch02_reading.A = r.ch02_reading.B;
    r.ch02_reading.B = tmp;
    if (r.ch02_reading.assignment) {
      const aPass = r.ch02_reading.assignment.A;
      r.ch02_reading.assignment.A = r.ch02_reading.assignment.B;
      r.ch02_reading.assignment.B = aPass;
      r.ch02_reading.assignment.first = flipAB(r.ch02_reading.assignment.first);
    }
  }
  if (Array.isArray(r.ch03_tiny?.rounds)) {
    r.ch03_tiny.rounds.forEach((rd) => {
      [rd.targetA, rd.targetB] = [rd.targetB, rd.targetA];
      [rd.typedA, rd.typedB] = [rd.typedB, rd.typedA];
      [rd.accA, rd.accB] = [rd.accB, rd.accA];
      [rd.resA, rd.resB] = [rd.resB, rd.resA];
    });
  }
  if (Array.isArray(r.ch04_numbers?.items)) {
    r.ch04_numbers.items.forEach((it) => {
      [it.typedA, it.typedB] = [it.typedB, it.typedA];
      [it.accA, it.accB] = [it.accB, it.accA];
      [it.resA, it.resB] = [it.resB, it.resA];
    });
  }
  for (const trait of Object.keys(r.ch05_personality || {})) {
    r.ch05_personality[trait] = flipAB(r.ch05_personality[trait]);
  }
  for (const bag of [r.ch06_logo?.votes, r.ch07_poster?.votes, r.ch08_usecase?.votes, r.ch09_ui?.votes]) {
    if (!bag) continue;
    for (const k of Object.keys(bag)) bag[k] = flipAB(bag[k]);
  }
  if (r.ch10_impression) {
    r.ch10_impression.vote = flipAB(r.ch10_impression.vote);
  }

  persistSession();
  notify('swap');
}

function flipAB(v) {
  if (v === 'A') return 'B';
  if (v === 'B') return 'A';
  return v;
}
