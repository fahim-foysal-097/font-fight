// Automated optical & technical font measurements using Canvas 2D + DOM tabular check.
// Works for both Google Fonts and local uploaded fonts — zero backend required.

export const SAMPLE_PANGRAM = 'The quick brown fox jumps over the lazy dog.';
export const DENSITY_WORD = 'Hamburgefonstiv';

export const PAIR_DEFS = [
  { id: '0O', label: '0 / O', chars: ['0', 'O'] },
  { id: '1Il', label: '1 / I / l', chars: ['1', 'I', 'l'] },
  { id: '5S', label: '5 / S', chars: ['5', 'S'] },
  { id: '8B', label: '8 / B', chars: ['8', 'B'] },
  { id: '6G', label: '6 / G', chars: ['6', 'G'] },
  { id: '2Z', label: '2 / Z', chars: ['2', 'Z'] },
];

// Overlay colors for normalized glyph-diff canvases (consistent across A & B so unique strokes pop)
const OVERLAY_RGB = [
  [230, 59, 30],   // 1st glyph — vermilion (#E63B1E)
  [27, 77, 255],   // 2nd glyph — cobalt (#1B4DFF)
  [19, 122, 72],   // 3rd glyph (l in 1/I/l) — emerald (#137A48)
];

const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

function stripQuotes(name) {
  return String(name || '').replace(/^["']+|["']+$/g, '').trim();
}

export function getVariationSettingsString(font) {
  if (!font?.axisValues || typeof font.axisValues !== 'object') return 'normal';
  const entries = Object.entries(font.axisValues).filter(([, v]) => Number.isFinite(Number(v)));
  if (!entries.length) return 'normal';
  return entries.map(([k, v]) => `"${k}" ${Number(v)}`).join(', ');
}

export function buildFontString(font, px) {
  const weight = font?.selectedWeight || 400;
  const style = font?.selectedStyle || 'normal';
  const fallback = font?.slot === 'A' ? 'Georgia, serif' : 'system-ui, sans-serif';
  const family = font?.status === 'loaded' && font?.cssFamily ? `${font.cssFamily}, ${fallback}` : fallback;
  return `${style} ${weight} ${px}px ${family}`;
}

function getFamilyCss(font) {
  const fallback = font?.slot === 'A' ? 'Georgia, serif' : 'system-ui, sans-serif';
  return font?.status === 'loaded' && font?.cssFamily ? `${font.cssFamily}, ${fallback}` : fallback;
}

/**
 * Ensures the exact selected weight/style is loaded in document.fonts before Canvas measures it.
 * Returns whether the primary font family is genuinely reported as loaded.
 */
export async function ensureFontReadyForMetrics(font) {
  if (!font || font.status !== 'loaded' || !font.cssFamily) return false;
  const weight = font.selectedWeight || 400;
  const style = font.selectedStyle || 'normal';
  const cleanTarget = stripQuotes(font.cssFamily).toLowerCase();

  try {
    if (document.fonts && typeof document.fonts.load === 'function') {
      await document.fonts.load(`${style} ${weight} 64px ${font.cssFamily}`);
      await document.fonts.ready;
      return Array.from(document.fonts).some(
        (f) => f.status === 'loaded' && stripQuotes(f.family).toLowerCase() === cleanTarget
      );
    }
  } catch {
    return false;
  }
  return true;
}

/**
 * Runs a callback with a temporary offscreen container attached to the DOM so CSS
 * font-variation-settings resolves identically for Canvas 2D and layout checks.
 */
function withHiddenHost(fvs, fn) {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-99999px;top:-99999px;visibility:hidden;pointer-events:none;';
  if (fvs && fvs !== 'normal') host.style.fontVariationSettings = fvs;
  document.body.appendChild(host);
  try {
    return fn(host);
  } finally {
    host.remove();
  }
}

function makeScratchCanvas(host, w, h, fvs) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  if (fvs && fvs !== 'normal') c.style.fontVariationSettings = fvs;
  host.appendChild(c);
  return c;
}

function getInkBounds(imgData, w, h, alphaThreshold = 8) {
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    const rowOff = y * w * 4;
    for (let x = 0; x < w; x++) {
      if (imgData[rowOff + x * 4 + 3] > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return {
    minX,
    minY,
    maxX,
    maxY,
    w: maxX - minX + 1,
    h: maxY - minY + 1,
  };
}

/**
 * Measures a single glyph accurately on a dynamically sized scratch canvas
 * so wide display or tall cursive glyphs never clip.
 */
function renderRawGlyph(host, font, fvs, ch, fontPx = 64) {
  const probe = makeScratchCanvas(host, 64, 64, fvs);
  const pctx = probe.getContext('2d', { willReadFrequently: true });
  pctx.font = buildFontString(font, fontPx);
  pctx.textBaseline = 'alphabetic';
  pctx.textAlign = 'left';
  const m = pctx.measureText(ch);

  const left = Math.max(m.actualBoundingBoxLeft || 0, 0);
  const right = Math.max(m.actualBoundingBoxRight || m.width || fontPx, 1);
  const asc = Math.max(m.actualBoundingBoxAscent || fontPx * 0.85, 1);
  const desc = Math.max(m.actualBoundingBoxDescent || fontPx * 0.25, 0);
  const pad = Math.ceil(fontPx * 0.35);

  const cw = Math.ceil(left + right + pad * 2);
  const chPx = Math.ceil(asc + desc + pad * 2);
  const drawX = Math.ceil(pad + left);
  const drawY = Math.ceil(pad + asc);

  const c = makeScratchCanvas(host, cw, chPx, fvs);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, cw, chPx);
  ctx.font = buildFontString(font, fontPx);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#000';
  ctx.fillText(ch, drawX, drawY);

  const img = ctx.getImageData(0, 0, cw, chPx).data;
  const bounds = getInkBounds(img, cw, chPx, 8);

  return {
    canvas: c,
    bounds,
    // Ascent & descent measured from the actual rasterized ink relative to the drawn baseline
    inkAsc: bounds ? drawY - bounds.minY : 0,
    inkDesc: bounds ? bounds.maxY + 1 - drawY : 0,
  };
}

/**
 * Normalizes all glyphs in a confusable group using ONE shared scale and shared baseline
 * so real relative width & height differences (e.g. narrow `1` vs wide `I`, oval `0` vs round `O`)
 * are preserved instead of erased by independent stretching.
 */
function measureGlyphGroup(host, font, fvs, def, { fontPx = 64, box = 88 } = {}) {
  const raws = def.chars.map((ch) => renderRawGlyph(host, font, fvs, ch, fontPx));
  const valid = raws.filter((r) => r.bounds);

  if (valid.length === 0) {
    return { id: def.id, label: def.label, chars: def.chars, diffPct: 0, overlayUrl: null, pairBreakdown: [] };
  }

  const maxW = Math.max(...valid.map((r) => r.bounds.w), 1);
  const maxAsc = Math.max(...valid.map((r) => r.inkAsc), 1);
  const maxDesc = Math.max(...valid.map((r) => r.inkDesc), 0);
  const sharedH = Math.max(maxAsc + maxDesc, 1);

  const inner = box - 12;
  const scale = Math.min(inner / maxW, inner / sharedH, 1.5);
  const drawBaselineY = (box - sharedH * scale) / 2 + maxAsc * scale;

  const masks = raws.map((r) => {
    const out = makeScratchCanvas(host, box, box, fvs);
    const octx = out.getContext('2d', { willReadFrequently: true });
    octx.clearRect(0, 0, box, box);

    if (r.bounds) {
      const dw = r.bounds.w * scale;
      const dh = r.bounds.h * scale;
      const dx = (box - dw) / 2;
      const dy = drawBaselineY - r.inkAsc * scale;
      octx.drawImage(r.canvas, r.bounds.minX, r.bounds.minY, r.bounds.w, r.bounds.h, dx, dy, dw, dh);
    }

    const data = octx.getImageData(0, 0, box, box).data;
    const mask = new Float32Array(box * box);
    for (let i = 0; i < mask.length; i++) {
      mask[i] = data[i * 4 + 3] / 255;
    }
    return mask;
  });

  // Continuous alpha-weighted Jaccard distance: 0% identical -> 100% completely disjoint
  const pairBreakdown = [];
  for (let i = 0; i < masks.length; i++) {
    for (let j = i + 1; j < masks.length; j++) {
      const d = alphaJaccardDistancePct(masks[i], masks[j]);
      pairBreakdown.push({ pair: `${def.chars[i]}/${def.chars[j]}`, diffPct: d });
    }
  }
  const avg = pairBreakdown.length
    ? round1(pairBreakdown.reduce((s, p) => s + p.diffPct, 0) / pairBreakdown.length)
    : 0;

  // Build crisp visual overlay PNG showing exact pixel overlap & unique strokes
  const overlayCanvas = makeScratchCanvas(host, box, box, 'normal');
  const ovCtx = overlayCanvas.getContext('2d');
  const ovImg = ovCtx.createImageData(box, box);
  const px = ovImg.data;

  for (let i = 0; i < box * box; i++) {
    const o = i * 4;
    if (masks.length === 2) {
      const a = masks[0][i];
      const b = masks[1][i];
      const shared = Math.min(a, b);
      const onlyA = Math.max(0, a - shared);
      const onlyB = Math.max(0, b - shared);
      // Start on white background, blend unique A (vermilion), unique B (cobalt), shared overlap (dark ink)
      let r = 255;
      let g = 255;
      let bl = 255;
      if (onlyA > 0) {
        r = r * (1 - onlyA) + OVERLAY_RGB[0][0] * onlyA;
        g = g * (1 - onlyA) + OVERLAY_RGB[0][1] * onlyA;
        bl = bl * (1 - onlyA) + OVERLAY_RGB[0][2] * onlyA;
      }
      if (onlyB > 0) {
        r = r * (1 - onlyB) + OVERLAY_RGB[1][0] * onlyB;
        g = g * (1 - onlyB) + OVERLAY_RGB[1][1] * onlyB;
        bl = bl * (1 - onlyB) + OVERLAY_RGB[1][2] * onlyB;
      }
      if (shared > 0) {
        // Dark ink for overlapping pixels
        const inkAlpha = Math.min(1, shared * 0.92);
        r = r * (1 - inkAlpha) + 28 * inkAlpha;
        g = g * (1 - inkAlpha) + 28 * inkAlpha;
        bl = bl * (1 - inkAlpha) + 26 * inkAlpha;
      }
      px[o] = Math.round(r);
      px[o + 1] = Math.round(g);
      px[o + 2] = Math.round(bl);
      px[o + 3] = 255;
    } else {
      // 3-glyph composite (1 / I / l): white base, multiplicative tint per glyph so overlap darkens toward ink
      let r = 255;
      let g = 255;
      let bl = 255;
      for (let mIdx = 0; mIdx < masks.length; mIdx++) {
        const a = masks[mIdx][i];
        if (a > 0) {
          const rgb = OVERLAY_RGB[mIdx % OVERLAY_RGB.length];
          r = r * (1 - a * 0.72) + rgb[0] * (a * 0.72);
          g = g * (1 - a * 0.72) + rgb[1] * (a * 0.72);
          bl = bl * (1 - a * 0.72) + rgb[2] * (a * 0.72);
        }
      }
      px[o] = Math.round(r);
      px[o + 1] = Math.round(g);
      px[o + 2] = Math.round(bl);
      px[o + 3] = 255;
    }
  }
  ovCtx.putImageData(ovImg, 0, 0);

  return {
    id: def.id,
    label: def.label,
    chars: def.chars,
    diffPct: avg,
    pairBreakdown,
    overlayUrl: overlayCanvas.toDataURL('image/png'),
  };
}

function alphaJaccardDistancePct(m1, m2) {
  let intersection = 0;
  let union = 0;
  for (let i = 0; i < m1.length; i++) {
    const a = m1[i];
    const b = m2[i];
    intersection += a < b ? a : b;
    union += a > b ? a : b;
  }
  if (union <= 0.001) return 0;
  return round1((1 - intersection / union) * 100);
}

/**
 * Dynamically sized ink density measurement using continuous alpha coverage
 * (prevents hairline serifs from being discarded by a harsh binary cutoff).
 */
function measureInkDensity(host, font, fvs) {
  const fontPx = 48;
  const probe = makeScratchCanvas(host, 64, 64, fvs);
  const pctx = probe.getContext('2d', { willReadFrequently: true });
  pctx.font = buildFontString(font, fontPx);
  pctx.textBaseline = 'alphabetic';
  pctx.textAlign = 'left';
  const m = pctx.measureText(DENSITY_WORD);

  const left = Math.max(m.actualBoundingBoxLeft || 0, 0);
  const right = Math.max(m.actualBoundingBoxRight || m.width || 400, 1);
  const asc = Math.max(m.actualBoundingBoxAscent || fontPx * 0.9, 1);
  const desc = Math.max(m.actualBoundingBoxDescent || fontPx * 0.3, 0);
  const pad = 16;

  const cw = Math.ceil(left + right + pad * 2);
  const ch = Math.ceil(asc + desc + pad * 2);
  const drawX = Math.ceil(pad + left);
  const drawY = Math.ceil(pad + asc);

  const c = makeScratchCanvas(host, cw, ch, fvs);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, cw, ch);
  ctx.font = buildFontString(font, fontPx);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#000';
  ctx.fillText(DENSITY_WORD, drawX, drawY);

  const img = ctx.getImageData(0, 0, cw, ch).data;
  const bounds = getInkBounds(img, cw, ch, 4);
  if (!bounds) return { pct: null, previewUrl: null, width: 0, height: 0 };

  let inkSum = 0;
  for (let y = bounds.minY; y <= bounds.maxY; y++) {
    const rowOff = y * cw * 4;
    for (let x = bounds.minX; x <= bounds.maxX; x++) {
      inkSum += img[rowOff + x * 4 + 3] / 255;
    }
  }
  const area = bounds.w * bounds.h;
  const pct = round1((inkSum / Math.max(area, 1)) * 100);

  // Export tight cropped visual preview with dashed bounding box around exact measured pixels
  const prevPad = 10;
  const pv = makeScratchCanvas(host, bounds.w + prevPad * 2, bounds.h + prevPad * 2, 'normal');
  const pvCtx = pv.getContext('2d');
  pvCtx.fillStyle = '#ffffff';
  pvCtx.fillRect(0, 0, pv.width, pv.height);
  pvCtx.drawImage(c, bounds.minX, bounds.minY, bounds.w, bounds.h, prevPad, prevPad, bounds.w, bounds.h);
  pvCtx.save();
  pvCtx.strokeStyle = 'rgba(17, 17, 16, 0.35)';
  pvCtx.setLineDash([4, 3]);
  pvCtx.lineWidth = 1;
  pvCtx.strokeRect(prevPad - 0.5, prevPad - 0.5, bounds.w + 1, bounds.h + 1);
  pvCtx.restore();

  return {
    pct,
    previewUrl: pv.toDataURL('image/png'),
    width: bounds.w,
    height: bounds.h,
  };
}

function measureTabularSupport(host, font, fvs) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'white-space:nowrap;display:grid;justify-items:start;';
  const family = getFamilyCss(font);

  const makeSpan = (text, variant) => {
    const s = document.createElement('span');
    s.textContent = text;
    s.style.fontFamily = family;
    s.style.fontWeight = String(font?.selectedWeight || 400);
    s.style.fontStyle = font?.selectedStyle || 'normal';
    s.style.fontVariationSettings = fvs || 'normal';
    s.style.fontSize = '32px';
    s.style.fontVariantNumeric = variant;
    s.style.display = 'inline-block';
    return s;
  };

  const t1 = makeSpan('111111', 'tabular-nums lining-nums');
  const t8 = makeSpan('888888', 'tabular-nums lining-nums');
  const p1 = makeSpan('111111', 'proportional-nums');
  const p8 = makeSpan('888888', 'proportional-nums');
  wrap.append(t1, t8, p1, p8);
  host.appendChild(wrap);

  const tabW1 = t1.getBoundingClientRect().width;
  const tabW8 = t8.getBoundingClientRect().width;
  const propW1 = p1.getBoundingClientRect().width;
  const propW8 = p8.getBoundingClientRect().width;
  const tabDiff = Math.abs(tabW1 - tabW8);
  const propDiff = Math.abs(propW1 - propW8);

  return {
    supported: tabDiff <= 0.6,
    diffPx: round1(tabDiff),
    w1: round1(tabW1),
    w8: round1(tabW8),
    propDiffPx: round1(propDiff),
    propW1: round1(propW1),
    propW8: round1(propW8),
    maxW: round1(Math.max(tabW1, tabW8, 1)),
    switchedFromProp: propDiff > 1 && tabDiff <= 0.6,
    inherentlyFixed: propDiff <= 0.6 && tabDiff <= 0.6,
  };
}

export function measureFontMetrics(font, { isLoaded = font?.status === 'loaded' } = {}) {
  const fvs = getVariationSettingsString(font);
  const hasCustomAxes = fvs !== 'normal';

  return withHiddenHost(fvs, (host) => {
    const c = makeScratchCanvas(host, 120, 120, fvs);
    const ctx = c.getContext('2d');

    // Vertical proportions at 100px for crisp precision
    ctx.font = buildFontString(font, 100);
    ctx.textBaseline = 'alphabetic';
    const mx = ctx.measureText('x');
    const mH = ctx.measureText('H');
    const mh = ctx.measureText('h');
    const mp = ctx.measureText('p');

    const xAscEm = Math.max(mx.actualBoundingBoxAscent || 0, 0) / 100;
    const hCapEm = Math.max(mH.actualBoundingBoxAscent || 0, 0) / 100;
    const hAscEm = Math.max(mh.actualBoundingBoxAscent || 0, 0) / 100;
    const pDescEm = Math.max(mp.actualBoundingBoxDescent || 0, 0) / 100;

    const xHeightRatio = hCapEm > 0 ? round1((xAscEm / hCapEm) * 100) : null;
    const isAllCapsLike = xHeightRatio != null && xHeightRatio >= 96;
    const verticalSpanEm = hAscEm + pDescEm > 0 ? round2(hAscEm + pDescEm) : null;

    // Horizontal economy at 24px
    ctx.font = buildFontString(font, 24);
    const sampleWidthPx = round1(ctx.measureText(SAMPLE_PANGRAM).width);

    // Ink density (dynamic bounding box + continuous alpha)
    const density = measureInkDensity(host, font, fvs);

    // Lookalike glyph distinction (shared pair scale & baseline + continuous IoU + visual overlap)
    const pairScores = PAIR_DEFS.map((def) => measureGlyphGroup(host, font, fvs, def));
    const glyphDistinctionAvg = pairScores.length
      ? round1(pairScores.reduce((s, p) => s + p.diffPct, 0) / pairScores.length)
      : 0;

    // Tabular numerals support (with font-variation-settings + proportional comparison)
    const tabular = measureTabularSupport(host, font, fvs);

    return {
      isLoaded,
      hasCustomAxes,
      xHeightRatio,
      isAllCapsLike,
      verticalSpanEm,
      guides: {
        xAscEm,
        hCapEm,
        hAscEm,
        pDescEm,
      },
      sampleWidthPx,
      inkDensityPct: density.pct,
      densityPreviewUrl: density.previewUrl,
      densityBoxW: density.width,
      densityBoxH: density.height,
      glyphDistinctionAvg,
      pairScores,
      tabular,
      weightCount: Array.isArray(font?.weights) ? font.weights.length : 1,
      hasItalic: Boolean(font?.italic),
      isVariable: Boolean(font?.variable),
      axisCount: Array.isArray(font?.axes) ? font.axes.length : 0,
    };
  });
}

/**
 * Draws a crisp HiDPI metric-guide canvas using the EXACT measured em offsets
 * so the baseline, x-height, cap-height, ascender, and descender lines match
 * the reported numbers pixel-for-pixel.
 */
export function renderMetricGuideCanvas(font, otherFont, metrics, otherMetrics, { mode = 'xheight', accent = '#E63B1E' } = {}) {
  const baseFontPx = 68;
  const g = metrics.guides;
  const og = otherMetrics?.guides || g;

  const topPad = 18;
  const botPad = 16;
  const cssW = 290;
  const plotLeft = 10;
  const plotRight = cssW - 40;
  const plotW = plotRight - plotLeft;
  const text = mode === 'xheight' ? 'Hx' : 'hp';

  // Ensure both A and B share the exact same fontPx even if one face is very wide
  let fontPx = baseFontPx;
  const fvs = getVariationSettingsString(font);
  const otherFvs = getVariationSettingsString(otherFont || font);
  const measureWidthWithFvs = (targetFont, targetFvs) =>
    withHiddenHost(targetFvs, (h) => {
      const pc = makeScratchCanvas(h, 64, 64, targetFvs);
      const pctx = pc.getContext('2d');
      pctx.font = buildFontString(targetFont, baseFontPx);
      return pctx.measureText(text).width;
    });
  const maxTextW = Math.max(
    measureWidthWithFvs(font, fvs),
    measureWidthWithFvs(otherFont || font, otherFvs),
    1
  );
  if (maxTextW > plotW - 18) {
    fontPx = Math.max(32, Math.floor((baseFontPx * (plotW - 18)) / maxTextW));
  }

  let maxAscPx;
  let maxDescPx;
  let lines;

  if (mode === 'xheight') {
    maxAscPx = Math.max(g.hCapEm, og.hCapEm, g.xAscEm, og.xAscEm, 0.7) * fontPx;
    maxDescPx = Math.max(0.08, 0.12) * fontPx;
    lines = [
      { yOff: -g.hCapEm * fontPx, label: 'cap', color: 'rgba(17,17,16,0.36)', dashed: true },
      { yOff: -g.xAscEm * fontPx, label: 'x', color: accent, dashed: false },
      { yOff: 0, label: 'base', color: 'rgba(17,17,16,0.58)', dashed: false },
    ];
  } else {
    maxAscPx = Math.max(g.hAscEm, og.hAscEm, 0.75) * fontPx;
    maxDescPx = Math.max(g.pDescEm, og.pDescEm, 0.22) * fontPx;
    lines = [
      { yOff: -g.hAscEm * fontPx, label: 'asc', color: accent, dashed: false },
      { yOff: 0, label: 'base', color: 'rgba(17,17,16,0.58)', dashed: false },
      { yOff: g.pDescEm * fontPx, label: 'desc', color: accent, dashed: true },
    ];
  }

  const cssH = Math.ceil(topPad + maxAscPx + maxDescPx + botPad);
  const baselineY = topPad + maxAscPx;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = '100%';
  canvas.style.maxWidth = `${cssW}px`;
  canvas.style.height = 'auto';
  canvas.style.display = 'block';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', mode === 'xheight'
    ? 'Measured x-height guide showing H and x'
    : 'Measured vertical span guide showing h and p');

  const canvasFvs = getVariationSettingsString(font);
  if (canvasFvs !== 'normal') canvas.style.fontVariationSettings = canvasFvs;

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssW, cssH);

  // Subtle shaded band between measured x-height/baseline or ascender/descender
  ctx.save();
  if (mode === 'xheight') {
    ctx.fillStyle = `${accent}16`;
    ctx.fillRect(plotLeft, baselineY - g.xAscEm * fontPx, plotW, g.xAscEm * fontPx);
  } else {
    ctx.fillStyle = `${accent}14`;
    ctx.fillRect(plotLeft, baselineY - g.hAscEm * fontPx, plotW, (g.hAscEm + g.pDescEm) * fontPx);
  }
  ctx.restore();

  // Guide lines + right-margin labels
  ctx.font = '600 9px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  lines.forEach((ln) => {
    const y = Math.round(baselineY + ln.yOff) + 0.5;
    ctx.save();
    ctx.strokeStyle = ln.color;
    ctx.lineWidth = ln.dashed ? 1 : 1.15;
    if (ln.dashed) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(plotLeft, y);
    ctx.lineTo(plotRight, y);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = ln.color;
    ctx.fillText(ln.label, plotRight + 6, y);
  });

  // Draw the actual specimen glyphs centered inside the plot area
  ctx.font = buildFontString(font, fontPx);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#111110';
  ctx.fillText(text, plotLeft + plotW / 2, baselineY);

  return canvas;
}

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

/**
 * Computes a transparent, symmetric 0–100 automated optical score comparing A vs B.
 * Style-dependent traits (vertical span, ink density) are intentionally reported as
 * neutral descriptors instead of being unfairly penalized.
 */
export function scoreAutomatedMetrics(mA, mB) {
  const categories = [];

  // 1. Lookalike glyph clarity (35%) — continuous pixel separation across 0/O, 1/I/l, 5/S, 8/B, 6/G, 2/Z
  const lookA = round1(clamp((mA.glyphDistinctionAvg / 65) * 100, 0, 100));
  const lookB = round1(clamp((mB.glyphDistinctionAvg / 65) * 100, 0, 100));
  const lookWin = Math.abs(mA.glyphDistinctionAvg - mB.glyphDistinctionAvg) <= 1.0
    ? 'tie'
    : (mA.glyphDistinctionAvg > mB.glyphDistinctionAvg ? 'A' : 'B');
  categories.push({
    id: 'lookalikes',
    label: 'Lookalike Clarity',
    weight: 35,
    scoreA: lookA,
    scoreB: lookB,
    rawA: `${mA.glyphDistinctionAvg}%`,
    rawB: `${mB.glyphDistinctionAvg}%`,
    winner: lookWin,
  });

  // 2. Family versatility (25%) — weights (up to 9), italic cut, variable font axes
  const familyPts = (m) => round1(
    clamp(m.weightCount / 9, 0, 1) * 55 +
    (m.hasItalic ? 25 : 0) +
    (m.isVariable ? 20 : 0)
  );
  const famA = familyPts(mA);
  const famB = familyPts(mB);
  const famWin = Math.abs(famA - famB) <= 1.0 ? 'tie' : (famA > famB ? 'A' : 'B');
  categories.push({
    id: 'family',
    label: 'Family Range',
    weight: 25,
    scoreA: famA,
    scoreB: famB,
    rawA: `${mA.weightCount}w${mA.hasItalic ? '+i' : ''}${mA.isVariable ? '+vf' : ''}`,
    rawB: `${mB.weightCount}w${mB.hasItalic ? '+i' : ''}${mB.isVariable ? '+vf' : ''}`,
    winner: famWin,
  });

  // 3. Tabular numerals (15%) — aligned 111111 vs 888888 under tabular-nums
  const tabPts = (t) => (t.supported ? 100 : round1(clamp(100 - (t.diffPx / 24) * 100, 0, 90)));
  const tabA = tabPts(mA.tabular);
  const tabB = tabPts(mB.tabular);
  const tabWin = (mA.tabular.supported && mB.tabular.supported) || Math.abs(tabA - tabB) <= 1.0
    ? 'tie'
    : (tabA > tabB ? 'A' : 'B');
  categories.push({
    id: 'tabular',
    label: 'Tabular Numerals',
    weight: 15,
    scoreA: tabA,
    scoreB: tabB,
    rawA: mA.tabular.supported ? 'Aligned' : `Δ ${mA.tabular.diffPx}px`,
    rawB: mB.tabular.supported ? 'Aligned' : `Δ ${mB.tabular.diffPx}px`,
    winner: tabWin,
  });

  // 4. Small-text x-height (15%) — penalizes tiny x-heights and all-caps/unicase faces
  const xhPts = (m) => {
    if (m.xHeightRatio == null) return null;
    if (m.isAllCapsLike) return 35;
    if (m.xHeightRatio <= 82) return round1(clamp(((m.xHeightRatio - 35) / (78 - 35)) * 100, 10, 100));
    return round1(Math.max(40, 100 - (m.xHeightRatio - 82) * 3.5));
  };
  const xhA = xhPts(mA);
  const xhB = xhPts(mB);
  if (xhA != null && xhB != null) {
    const xhWin = Math.abs(xhA - xhB) <= 2.0 ? 'tie' : (xhA > xhB ? 'A' : 'B');
    categories.push({
      id: 'xheight',
      label: 'Small-Text x-Height',
      weight: 15,
      scoreA: xhA,
      scoreB: xhB,
      rawA: `${mA.xHeightRatio}%`,
      rawB: `${mB.xHeightRatio}%`,
      winner: xhWin,
    });
  }

  // 5. Horizontal economy (10%) — tighter pangram width fits more copy in UI/columns
  const maxW = Math.max(mA.sampleWidthPx || 0, mB.sampleWidthPx || 0, 1);
  if (mA.sampleWidthPx > 0 && mB.sampleWidthPx > 0) {
    const wA = round1(clamp((Math.min(mA.sampleWidthPx, mB.sampleWidthPx) / mA.sampleWidthPx) * 100, 0, 100));
    const wB = round1(clamp((Math.min(mA.sampleWidthPx, mB.sampleWidthPx) / mB.sampleWidthPx) * 100, 0, 100));
    const wWin = Math.abs(mA.sampleWidthPx - mB.sampleWidthPx) <= 2.0
      ? 'tie'
      : (mA.sampleWidthPx < mB.sampleWidthPx ? 'A' : 'B');
    categories.push({
      id: 'width',
      label: 'Width Economy',
      weight: 10,
      scoreA: wA,
      scoreB: wB,
      rawA: `${mA.sampleWidthPx}px`,
      rawB: `${mB.sampleWidthPx}px`,
      winner: wWin,
    });
  }

  const totalWeight = categories.reduce((s, c) => s + c.weight, 0) || 1;
  const totalA = round1(categories.reduce((s, c) => s + c.scoreA * c.weight, 0) / totalWeight);
  const totalB = round1(categories.reduce((s, c) => s + c.scoreB * c.weight, 0) / totalWeight);
  const diff = round1(Math.abs(totalA - totalB));
  const winner = diff <= 1.5 ? 'tie' : (totalA > totalB ? 'A' : 'B');

  const winsA = categories.filter((c) => c.winner === 'A').length;
  const winsB = categories.filter((c) => c.winner === 'B').length;
  const ties = categories.filter((c) => c.winner === 'tie').length;

  // Per-pair winners for the 6 lookalike glyph cards
  const pairWinners = mA.pairScores.map((pA, i) => {
    const pB = mB.pairScores[i];
    if (Math.abs(pA.diffPct - pB.diffPct) <= 1.0) return 'tie';
    return pA.diffPct > pB.diffPct ? 'A' : 'B';
  });

  // Neutral style-trait comparisons (not scored)
  const spanTrait = (mA.verticalSpanEm != null && mB.verticalSpanEm != null && Math.abs(mA.verticalSpanEm - mB.verticalSpanEm) > 0.02)
    ? { compact: mA.verticalSpanEm < mB.verticalSpanEm ? 'A' : 'B', taller: mA.verticalSpanEm > mB.verticalSpanEm ? 'A' : 'B' }
    : { compact: 'tie', taller: 'tie' };
  const densityTrait = (mA.inkDensityPct != null && mB.inkDensityPct != null && Math.abs(mA.inkDensityPct - mB.inkDensityPct) > 0.8)
    ? { heavier: mA.inkDensityPct > mB.inkDensityPct ? 'A' : 'B', lighter: mA.inkDensityPct < mB.inkDensityPct ? 'A' : 'B' }
    : { heavier: 'tie', lighter: 'tie' };

  return {
    totalA,
    totalB,
    diff,
    winner,
    winsA,
    winsB,
    ties,
    categories,
    byId: Object.fromEntries(categories.map((c) => [c.id, c])),
    pairWinners,
    spanTrait,
    densityTrait,
  };
}
