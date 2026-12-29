// Handles Google Fonts CSS2 dynamic loading, local FontFace uploads, direct URL loading, and load verification.
import { sha256Hex, slugifyFont, uid } from './utilities.js';

const loadedStylesheets = new Map();
const loadedFontFaces = new Map();
const sessionBlobs = new Map(); // slot/id -> { buffer, fileName, ext, hash }

const ALLOWED_EXTS = ['woff2', 'woff', 'ttf', 'otf'];
const MAX_FONT_BYTES = 25 * 1024 * 1024;

async function readFontResponse(res) {
  const declaredLength = Number(res.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_FONT_BYTES) {
    throw new Error('Font file is larger than 25 MB. Please use a smaller font file.');
  }
  if (!res.body?.getReader) {
    const buffer = await res.arrayBuffer();
    if (buffer.byteLength > MAX_FONT_BYTES) throw new Error('Font file is larger than 25 MB. Please use a smaller font file.');
    return buffer;
  }

  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_FONT_BYTES) {
        await reader.cancel();
        throw new Error('Font file is larger than 25 MB. Please use a smaller font file.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const buffer = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return buffer.buffer;
}

/**
 * Verify binary magic bytes for real font containers so disguised/corrupt files fail cleanly.
 */
export function detectFontFormat(buffer, fileName = '') {
  const ext = (fileName.split('.').pop() || '').toLowerCase();
  const bytes = new Uint8Array(buffer.slice(0, 4));
  if (bytes.length < 4) return null;

  const ascii = String.fromCharCode(...bytes);
  if (ascii === 'wOF2') return 'woff2';
  if (ascii === 'wOFF') return 'woff';
  if (ascii === 'OTTO') return 'opentype';
  // TrueType (00 01 00 00) or 'true' or 'typ1'
  if ((bytes[0] === 0x00 && bytes[1] === 0x01 && bytes[2] === 0x00 && bytes[3] === 0x00) || ascii === 'true' || ascii === 'typ1') {
    return 'truetype';
  }
  // Trust extension only if it matches standard type? No, reject obvious non-font junk
  if (ALLOWED_EXTS.includes(ext)) {
    return null;
  }
  return null;
}

export function buildGoogleFontsCssUrl(fontMeta, { fullWeights = true, text = null } = {}) {
  const family = fontMeta.family;
  const enc = encodeURIComponent(family).replace(/%20/g, '+');

  if (text) {
    // Lightweight preview request (only glyphs needed for card preview)
    const sample = encodeURIComponent(text);
    return `https://fonts.googleapis.com/css2?family=${enc}&text=${sample}&display=swap`;
  }

  if (fontMeta.variable && Array.isArray(fontMeta.axes) && fontMeta.axes.length > 0 && fullWeights) {
    // Google Fonts CSS2 requires axes sorted alphabetically: uppercase before lowercase? Actually ASCII order.
    const sorted = fontMeta.axes
      .filter((a) => a.tag && a.min != null && a.max != null && a.min !== a.max)
      .sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));

    if (sorted.length > 0) {
      const axisTags = sorted.map((a) => a.tag);
      const axisRanges = sorted.map((a) => `${a.min}..${a.max}`);
      const hasItal = fontMeta.italic && !axisTags.includes('ital');
      if (hasItal) {
        return `https://fonts.googleapis.com/css2?family=${enc}:ital,${axisTags.join(',')}@0,${axisRanges.join(',')};1,${axisRanges.join(',')}&display=swap`;
      }
      return `https://fonts.googleapis.com/css2?family=${enc}:${axisTags.join(',')}@${axisRanges.join(',')}&display=swap`;
    }
  }

  const weights = fullWeights
    ? (fontMeta.weights && fontMeta.weights.length ? fontMeta.weights : [400])
    : [fontMeta.weights?.includes(400) ? 400 : (fontMeta.weights?.[0] || 400)];

  if (fontMeta.italic && fullWeights) {
    const tuples = [];
    for (const w of weights) tuples.push(`0,${w}`);
    for (const w of weights) tuples.push(`1,${w}`);
    return `https://fonts.googleapis.com/css2?family=${enc}:ital,wght@${tuples.join(';')}&display=swap`;
  }

  return `https://fonts.googleapis.com/css2?family=${enc}:wght@${weights.join(';')}&display=swap`;
}

function injectStylesheet(url) {
  if (loadedStylesheets.has(url)) return loadedStylesheets.get(url);

  const p = new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.crossOrigin = 'anonymous';
    link.onload = () => resolve(link);
    link.onerror = () => {
      link.remove();
      loadedStylesheets.delete(url);
      reject(new Error('Could not reach Google Fonts stylesheet.'));
    };
    document.head.appendChild(link);
  });

  loadedStylesheets.set(url, p);
  return p;
}

export async function loadGoogleFontPreview(fontMeta) {
  const url = buildGoogleFontsCssUrl(fontMeta, { fullWeights: false, text: fontMeta.family });
  try {
    await injectStylesheet(url);
    return true;
  } catch {
    return false;
  }
}

export async function loadGoogleFontFull(fontMeta) {
  // Try full variable/weight range first; fall back to plain family request if CSS2 rejects an exotic axis tuple
  const simpleUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontMeta.family).replace(/%20/g, '+')}&display=swap`;
  const primaryUrl = fontMeta.isCustomGoogle ? simpleUrl : buildGoogleFontsCssUrl(fontMeta, { fullWeights: true });

  try {
    await injectStylesheet(primaryUrl);
  } catch {
    if (primaryUrl !== simpleUrl) {
      try {
        await injectStylesheet(simpleUrl);
      } catch {
        return { ok: false, error: `Could not load "${fontMeta.family}" from Google Fonts. Check the exact spelling.` };
      }
    } else {
      return { ok: false, error: `Could not load "${fontMeta.family}" from Google Fonts. Check the exact spelling.` };
    }
  }

  // Wait and verify via document.fonts
  const weight = fontMeta.weights?.includes(400) ? 400 : (fontMeta.weights?.[0] || 400);
  try {
    const faces = await document.fonts.load(`${weight} 16px "${fontMeta.family}"`);
    await document.fonts.ready;
    const isActuallyLoaded = faces.some((f) => f.status === 'loaded') ||
      Array.from(document.fonts).some((f) => f.family.replace(/["']/g, '') === fontMeta.family && f.status === 'loaded');

    if (!isActuallyLoaded) {
      // One retry with simplified URL
      let retryFaces = [];
      try {
        await injectStylesheet(simpleUrl);
        retryFaces = await document.fonts.load(`400 16px "${fontMeta.family}"`);
      } catch {
        return { ok: false, error: `Could not verify "${fontMeta.family}" from Google Fonts; showing system fallback.` };
      }
      const retryOk = retryFaces.some((f) => f.status === 'loaded') ||
        Array.from(document.fonts).some((f) => f.family.replace(/["']/g, '') === fontMeta.family && f.status === 'loaded');
      if (!retryOk) {
        return { ok: false, error: `"${fontMeta.family}" did not report as loaded; showing system fallback.` };
      }
    }
    return { ok: true, cssFamily: `"${fontMeta.family}"` };
  } catch {
    return { ok: false, error: `Font verification failed for "${fontMeta.family}".` };
  }
}

export async function loadUploadedFontFile(file, { customName = null, otherHash = null } = {}) {
  if (!file) throw new Error('No file provided.');
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXTS.includes(ext)) {
    throw new Error(`Unsupported format ".${ext || '?'}". Use .woff2, .woff, .ttf, or .otf.`);
  }
  if (file.size > MAX_FONT_BYTES) {
    throw new Error('File is larger than 25 MB. Please use a smaller font file.');
  }

  const buffer = await file.arrayBuffer();
  const format = detectFontFormat(buffer, file.name);
  if (!format) {
    throw new Error(`"${file.name}" does not look like a valid font file.`);
  }

  const hash = await sha256Hex(buffer);
  const duplicateOfOther = Boolean(otherHash && hash === otherHash);

  const baseName = customName?.trim() || file.name.replace(/\.(woff2|woff|ttf|otf)$/i, '').replace(/[-_]+/g, ' ');
  const id = uid('up');
  const cssFamilyName = `FF_Upload_${slugifyFont(baseName)}_${id.slice(-4)}`;

  const face = new FontFace(cssFamilyName, buffer.slice(0));
  const loadedFace = await face.load();
  document.fonts.add(loadedFace);
  loadedFontFaces.set(id, loadedFace);
  sessionBlobs.set(id, { buffer, fileName: file.name, ext, hash });

  return {
    id,
    source: 'upload',
    family: baseName,
    displayName: baseName,
    cssFamily: `"${cssFamilyName}"`,
    fileName: file.name,
    fileSize: file.size,
    format: ext.toUpperCase(),
    hash,
    duplicateOfOther,
    category: 'uploaded',
    weights: [400],
    italic: false,
    variable: false,
    axes: null,
    status: 'loaded',
  };
}

export async function loadUploadedFontFromBuffer(record) {
  const existing = loadedFontFaces.get(record.id);
  if (existing && existing.status === 'loaded') {
    return { ok: true, cssFamily: `"${existing.family}"` };
  }
  const cssFamilyName = `FF_Saved_${slugifyFont(record.displayName)}_${record.id.slice(-4)}`;
  const face = new FontFace(cssFamilyName, record.buffer.slice(0));
  const loaded = await face.load();
  document.fonts.add(loaded);
  loadedFontFaces.set(record.id, loaded);
  sessionBlobs.set(record.id, {
    buffer: record.buffer,
    fileName: record.fileName,
    ext: record.ext,
    hash: record.hash,
  });
  return { ok: true, cssFamily: `"${cssFamilyName}"`, cssFamilyName };
}

export function getSessionFontBlob(id) {
  return sessionBlobs.get(id) || null;
}

export async function loadFontFromDirectUrl(urlString, customName = null) {
  let parsed;
  try {
    parsed = new URL(urlString);
    if (!['https:', 'http:'].includes(parsed.protocol)) {
      throw new Error('Use an https:// or http:// font file URL.');
    }
  } catch {
    throw new Error('Please enter a valid font file URL.');
  }

  let res;
  try {
    res = await fetch(parsed.href, { mode: 'cors' });
  } catch {
    throw new Error('Cross-origin (CORS) blocked this font URL. Download the file and upload it locally instead.');
  }
  if (!res.ok) {
    throw new Error(`Server returned HTTP ${res.status} for that font URL.`);
  }

  const buffer = await readFontResponse(res);
  const fileName = parsed.pathname.split('/').pop() || 'remote-font.woff2';
  const format = detectFontFormat(buffer, fileName);
  if (!format) {
    throw new Error('That URL did not return a valid .woff2, .woff, .ttf, or .otf font binary.');
  }

  const hash = await sha256Hex(buffer);
  const name = customName?.trim() || fileName.replace(/\.(woff2|woff|ttf|otf)$/i, '').replace(/[-_]+/g, ' ');
  const id = uid('url');
  const cssFamilyName = `FF_URL_${slugifyFont(name)}_${id.slice(-4)}`;

  const face = new FontFace(cssFamilyName, buffer.slice(0));
  const loadedFace = await face.load();
  document.fonts.add(loadedFace);
  loadedFontFaces.set(id, loadedFace);

  return {
    id,
    source: 'url',
    sourceUrl: parsed.href,
    family: name,
    displayName: name,
    cssFamily: `"${cssFamilyName}"`,
    fileName,
    fileSize: buffer.byteLength,
    format: format.toUpperCase(),
    hash,
    category: 'remote-url',
    weights: [400],
    italic: false,
    variable: false,
    axes: null,
    status: 'loaded',
  };
}

export function applyContestantCssVars(rootEl, fontA, fontB) {
  if (!rootEl) return;
  const bind = (slot, font, fallback) => {
    const fam = font?.status === 'loaded' && font?.cssFamily ? font.cssFamily : fallback;
    rootEl.style.setProperty(`--font-${slot}`, `${fam}, ${fallback}`);
    rootEl.style.setProperty(`--font-${slot}-weight`, String(font?.selectedWeight || 400));
    rootEl.style.setProperty(`--font-${slot}-style`, font?.selectedStyle || 'normal');
    if (font?.axisValues && Object.keys(font.axisValues).length > 0) {
      const fvs = Object.entries(font.axisValues)
        .map(([k, v]) => `"${k}" ${v}`)
        .join(', ');
      rootEl.style.setProperty(`--font-${slot}-axes`, fvs);
    } else {
      rootEl.style.setProperty(`--font-${slot}-axes`, 'normal');
    }
  };
  bind('a', fontA, 'Georgia, serif');
  bind('b', fontB, 'system-ui, sans-serif');
}
