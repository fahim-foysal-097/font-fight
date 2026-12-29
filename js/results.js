// Step 4: The Verdict — award report, charts, font dossier, PNG/PDF/JSON export, history save
import { PERSONALITY_TRAITS } from './challenge-generator.js';
import { googleFontsPageUrl, pickRandomPair } from './font-catalogue.js';
import { applyContestantCssVars, loadFontFromDirectUrl, loadGoogleFontFull, loadUploadedFontFromBuffer } from './font-loader.js';
import { selectGoogleFont } from './font-picker.js';
import { computeBattleResults } from './scoring-engine.js';
import { buildShareUrl } from './sharing.js';
import { persistSession, resetBattleProgress, state } from './state.js';
import { fontDB, localStore } from './storage.js';
import { chooseBattleModeDialog, clear, h, icon, openInfoDialog, refreshIcons, sanitizeCsvOrFilename, toast } from './utilities.js';
import { renderBarChart, renderRadarChart } from './charts.js';

const traitLabels = Object.fromEntries(PERSONALITY_TRAITS.map((t) => [t.id, t.label]));

export function renderResultsView(container, { navigate }) {
  clear(container);

  const snapshot = state.activeResultSnapshot;
  const fontA = snapshot ? snapshot.fontA : state.contestantA;
  const fontB = snapshot ? snapshot.fontB : state.contestantB;
  const responses = snapshot ? snapshot.responses : state.responses;
  const battleId = snapshot ? snapshot.id : state.battleId;
  const dateIso = snapshot ? snapshot.date : new Date().toISOString();

  if (!fontA?.family || !fontB?.family) {
    container.appendChild(
      h('div', { className: 'subpage' },
        h('div', { className: 'empty-state' },
          h('h2', { style: { margin: '0' } }, 'No finished battle yet.'),
          h('a', { href: '#/setup', className: 'btn btn--primary' }, 'Start a New Fight')
        )
      )
    );
    return;
  }

  // Ensure fonts load when reopening an old Google Font battle
  if (snapshot) {
    if (fontA.source === 'google') loadGoogleFontFull(fontA).then((r) => { if (r.ok) { fontA.cssFamily = r.cssFamily; fontA.status = 'loaded'; applyContestantCssVars(page, fontA, fontB); } });
    if (fontB.source === 'google') loadGoogleFontFull(fontB).then((r) => { if (r.ok) { fontB.cssFamily = r.cssFamily; fontB.status = 'loaded'; applyContestantCssVars(page, fontA, fontB); } });
    [fontA, fontB].forEach((font) => {
      if (font.source === 'upload' && font.id) {
        fontDB.get(font.id).then(async (record) => {
          if (!record) return;
          const loaded = await loadUploadedFontFromBuffer(record);
          font.cssFamily = loaded.cssFamily;
          font.status = 'loaded';
          applyContestantCssVars(page, fontA, fontB);
        }).catch(() => {});
      } else if (font.source === 'url' && font.sourceUrl) {
        loadFontFromDirectUrl(font.sourceUrl, font.displayName || font.family).then((loaded) => {
          font.cssFamily = loaded.cssFamily;
          font.status = 'loaded';
          applyContestantCssVars(page, fontA, fontB);
        }).catch(() => {});
      }
    });
  } else {
    // Reveal identities at the verdict
    state.responses.ch10_impression.revealed = true;
    persistSession();
  }

  const nameA = fontA.displayName || fontA.family;
  const nameB = fontB.displayName || fontB.family;
  const results = computeBattleResults(responses, { traitLabels, nameA, nameB });

  // Persist completed or provisional live battle to history
  if (!snapshot && results.overall.a != null) {
    const record = {
      id: battleId,
      date: dateIso,
      fontA: stripBinary(fontA),
      fontB: stripBinary(fontB),
      responses: structuredClone(responses),
      summary: {
        scoreA: results.overall.a,
        scoreB: results.overall.b,
        perfA: results.performance.a,
        perfB: results.performance.b,
        percA: results.perception.a,
        percB: results.perception.b,
        winner: results.overall.winner,
        completeness: results.overall.completeness,
        categoryWinners: results.categoryWinners,
      },
    };
    localStore.addHistory(record);
    if (state.dailyDateKey) {
      localStore.markDailyDone(state.dailyDateKey, {
        battleId,
        winner: results.overall.winner,
        scoreA: results.overall.a,
        scoreB: results.overall.b,
        nameA,
        nameB,
      });
    }
  }

  const page = h('div', { className: 'verdict-page view-enter' });
  applyContestantCssVars(page, fontA, fontB);
  container.appendChild(page);

  const captureArea = h('div', { id: 'verdict-capture', style: { display: 'grid', gap: '1.5rem' } });
  page.appendChild(captureArea);

  const winnerCls =
    results.overall.winner === 'A' ? 'verdict-hero--winner-a'
    : results.overall.winner === 'B' ? 'verdict-hero--winner-b'
    : 'verdict-hero--tie';

  const winnerHeading =
    results.overall.winner === 'A' ? nameA
    : results.overall.winner === 'B' ? nameB
    : results.overall.winner === 'tie' ? 'Dead Heat'
    : 'Incomplete Match';

  const winnerFontCls =
    results.overall.winner === 'A' ? 'font-slot-a'
    : results.overall.winner === 'B' ? 'font-slot-b'
    : '';

  // Hero Award Stamp
  const scoreAEl = h('div', { className: 'verdict-score-card__num' }, results.overall.a != null ? String(results.overall.a) : '—');
  const scoreBEl = h('div', { className: 'verdict-score-card__num' }, results.overall.b != null ? String(results.overall.b) : '—');

  captureArea.appendChild(
    h('section', { className: `verdict-hero ${winnerCls}` },
      h('div', null,
        h('div', { className: 'winner-stamp' },
          results.overall.winner === 'tie' ? 'DRAW' : results.overall.winner === 'none' ? 'INCOMPLETE' : '★ WINNER'
        ),
        h('div', { className: 'verdict-kicker' },
          `${results.overall.completeness === 'COMPLETE' ? 'FINAL VERDICT' : `${results.overall.completeness} RESULT`} · ${new Date(dateIso).toLocaleDateString()}`
        ),
        h('div', { className: 'mono', style: { fontSize: '0.82rem', marginTop: '0.7rem', opacity: '0.75' } }, 'THE WINNER IS…'),
        h('h1', { className: `verdict-winner-name ${winnerFontCls}` }, winnerHeading),
        h('p', { style: { margin: '0', fontSize: '1.05rem', maxWidth: '48ch', opacity: '0.9' } }, results.recommendation),
        results.overall.completeness !== 'COMPLETE'
          ? h('p', { className: 'mono', style: { fontSize: '0.7rem', color: 'var(--lime)', marginTop: '0.85rem' } },
              'Provisional score: only the challenges you completed are weighted. Skipped tests are never counted as zero.'
            )
          : null
      ),
      h('div', { className: 'verdict-scores-pair' },
        h('div', { className: 'verdict-score-card verdict-score-card--a' },
          h('span', { className: 'corner-badge corner-badge--a' }, 'Corner A'),
          h('div', { className: 'font-slot-a', style: { fontSize: '1.05rem', marginTop: '0.45rem' } }, nameA),
          scoreAEl,
          h('div', { className: 'mono', style: { fontSize: '0.68rem', opacity: '0.78' } },
            `Perf ${results.performance.a ?? '—'} · Perc ${results.perception.a ?? '—'}`
          )
        ),
        h('div', { className: 'verdict-score-card verdict-score-card--b' },
          h('span', { className: 'corner-badge corner-badge--b' }, 'Corner B'),
          h('div', { className: 'font-slot-b', style: { fontSize: '1.05rem', marginTop: '0.45rem' } }, nameB),
          scoreBEl,
          h('div', { className: 'mono', style: { fontSize: '0.68rem', opacity: '0.78' } },
            `Perf ${results.performance.b ?? '—'} · Perc ${results.perception.b ?? '—'}`
          )
        )
      )
    )
  );

  animateCounter(scoreAEl, results.overall.a);
  animateCounter(scoreBEl, results.overall.b);

  // Category breakdown + Radar/Bar chart
  const breakdownPanel = h('div', { className: 'panel', style: { display: 'grid', gap: '0.85rem' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' } },
      h('h2', { style: { margin: '0', fontSize: '1.35rem' } }, 'Category Breakdown'),
      h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, 'OVERALL = 60% PERFORMANCE + 40% PERCEPTION')
    )
  );

  const tbl = h('table', { className: 'data-table' },
    h('thead', null,
      h('tr', null, h('th', null, 'Challenge'), h('th', null, nameA), h('th', null, nameB), h('th', null, 'Winner'))
    ),
    h('tbody', null,
      results.breakdown.map((row) =>
        h('tr', null,
          h('td', null, h('strong', null, row.label), h('div', { className: 'muted', style: { fontSize: '0.76rem' } }, row.note)),
          h('td', { className: 'mono' }, row.a != null ? String(row.a) : '—'),
          h('td', { className: 'mono' }, row.b != null ? String(row.b) : '—'),
          h('td', null, winnerBadge(row.winner, nameA, nameB))
        )
      )
    )
  );
  breakdownPanel.appendChild(h('div', { className: 'table-scroll' }, tbl));

  const chartPanel = h('div', { className: 'panel', style: { display: 'grid', gap: '0.75rem' } },
    h('h2', { style: { margin: '0', fontSize: '1.35rem' } }, 'Head-to-Head Chart'),
    h('div', { className: 'chart-wrap chart-wrap--tall' }, h('canvas', { id: 'verdict-bar-canvas' }))
  );

  captureArea.appendChild(h('div', { className: 'verdict-bento' }, breakdownPanel, chartPanel));

  // Strengths & Weaknesses + Contestant Dossiers
  captureArea.appendChild(
    h('div', { className: 'compare-grid' },
      strengthCard('A', fontA, results.strengthsA),
      strengthCard('B', fontB, results.strengthsB)
    )
  );

  // Personality Radar (if rated)
  if (results.personalityProfile.ratedCount >= 3) {
    const radarCanvas = h('canvas');
    captureArea.appendChild(
      h('div', { className: 'panel', style: { display: 'grid', gap: '0.6rem' } },
        h('h2', { style: { margin: '0', fontSize: '1.35rem' } }, 'Personality Profile (Your Ratings)'),
        h('div', { className: 'chart-wrap chart-wrap--tall' }, radarCanvas)
      )
    );
    const top = PERSONALITY_TRAITS.slice(0, 10);
    renderRadarChart(radarCanvas, {
      labels: top.map((t) => t.label),
      seriesA: { label: nameA, data: top.map((t) => (results.personalityProfile.raw[t.id] === 'A' ? 90 : results.personalityProfile.raw[t.id] === 'B' ? 25 : 40)) },
      seriesB: { label: nameB, data: top.map((t) => (results.personalityProfile.raw[t.id] === 'B' ? 90 : results.personalityProfile.raw[t.id] === 'A' ? 25 : 40)) },
    });
  }

  captureArea.appendChild(
    h('p', { className: 'mono muted', style: { fontSize: '0.7rem', margin: '0' } },
      'Note: This verdict reflects your personal session on this screen and browser. Font rendering, display DPI, zoom, and personal taste vary across readers.'
    )
  );

  // Render bar chart
  const activeRows = results.breakdown.filter((row) => row.a != null && row.b != null);
  if (activeRows.length) {
    renderBarChart(document.getElementById('verdict-bar-canvas'), {
      labels: activeRows.map((row) => row.label.split(' ')[0]),
      seriesA: { label: nameA, data: activeRows.map((row) => row.a) },
      seriesB: { label: nameB, data: activeRows.map((row) => row.b) },
      yLabel: 'Score (0–100)',
    });
  }

  // Action bar (hidden on print)
  page.appendChild(
    h('div', { className: 'panel no-print', style: { display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', justifyContent: 'space-between' } },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' } },
        h('button', {
          type: 'button',
          className: 'btn btn--primary btn--sm',
          onClick: async () => {
            try {
              const mod = await import('https://esm.run/modern-screenshot');
              const dataUrl = await mod.domToPng(captureArea, { backgroundColor: '#F4EFE6', scale: 2 });
              const a = document.createElement('a');
              a.download = `font-fight-${sanitizeCsvOrFilename(nameA)}-vs-${sanitizeCsvOrFilename(nameB)}.png`;
              a.href = dataUrl;
              a.click();
              toast('Downloaded verdict PNG.', 'ok');
            } catch {
              toast('PNG export failed — use Print / Save PDF instead.', 'err');
            }
          },
        }, icon('image'), 'Download PNG'),
        h('button', { type: 'button', className: 'btn btn--ghost btn--sm', onClick: () => window.print() }, icon('printer'), 'Print / PDF'),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: () => {
            const payload = JSON.stringify({ id: battleId, date: dateIso, fontA: stripBinary(fontA), fontB: stripBinary(fontB), results }, null, 2);
            const blob = new Blob([payload], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.download = `font-fight-${battleId}.json`;
            a.href = url;
            a.click();
            URL.revokeObjectURL(url);
            toast('Exported battle JSON.', 'ok');
          },
        }, icon('download'), 'Export JSON'),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: async () => {
            const { url, hasUpload } = buildShareUrl({ fontA, fontB, blindMode: false });
            try {
              await navigator.clipboard.writeText(url);
              toast(
                hasUpload
                  ? 'Link copied. Recipients will need their own copy of uploaded fonts.'
                  : 'Battle matchup link copied!',
                'ok'
              );
            } catch {
              window.prompt('Copy this matchup link:', url);
            }
          },
        }, icon('share-2'), 'Share')
      ),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' } },
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: async () => {
            const chosenMode = await chooseBattleModeDialog('showcase');
            if (!chosenMode) return;
            state.mode = chosenMode;
            state.activeResultSnapshot = null;
            resetBattleProgress({ keepFonts: true, newBattleId: true });
            navigate('/battle');
          },
        }, icon('rotate-ccw'), 'Fight Again'),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: () => {
            state.activeResultSnapshot = null;
            navigate('/setup');
          },
        }, icon('sliders'), 'Swap One'),
        h('button', {
          type: 'button',
          className: 'btn btn--lime btn--sm',
          onClick: async () => {
            const chosenMode = await chooseBattleModeDialog('showcase');
            if (!chosenMode) return;
            state.activeResultSnapshot = null;
            const [fa, fb] = pickRandomPair();
            await Promise.all([selectGoogleFont('A', fa), selectGoogleFont('B', fb)]);
            state.mode = chosenMode;
            resetBattleProgress({ keepFonts: true, newBattleId: true });
            navigate('/battle');
          },
        }, icon('shuffle'), 'Random Rematch')
      )
    )
  );

  refreshIcons(page);
}

function winnerBadge(winner, nameA, nameB) {
  if (winner === 'A') return h('span', { className: 'corner-badge corner-badge--a' }, nameA);
  if (winner === 'B') return h('span', { className: 'corner-badge corner-badge--b' }, nameB);
  if (winner === 'tie') return h('span', { className: 'tag' }, 'Draw');
  return h('span', { className: 'muted mono', style: { fontSize: '0.7rem' } }, 'Skipped');
}

function strengthCard(slot, font, points) {
  const name = font.displayName || font.family;
  return h('div', { className: `panel panel--${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.65rem' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' } },
      h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, `Corner ${slot}`),
      h('button', {
        type: 'button',
        className: 'btn btn--ghost btn--sm',
        onClick: () => showDossier(font),
      }, 'Dossier')
    ),
    h('h3', { className: `font-slot-${slot.toLowerCase()}`, style: { margin: '0', fontSize: '1.85rem', lineHeight: '1.05' } }, name),
    h('div', { className: 'mono muted', style: { fontSize: '0.7rem' } },
      `${font.source === 'upload' ? 'Local Upload' : font.source === 'url' ? 'Direct URL' : 'Google Fonts'} · ${font.category || 'typeface'}${font.variable ? ' · Variable' : ''}`
    ),
    points.length
      ? h('ul', { style: { margin: '0.25rem 0 0', paddingLeft: '1.15rem', display: 'grid', gap: '0.3rem', fontSize: '0.92rem' } },
          points.map((pt) => h('li', null, pt))
        )
      : h('p', { className: 'muted', style: { margin: '0', fontSize: '0.88rem' } }, 'No clear category lead recorded in this session.')
  );
}

function showDossier(font) {
  const name = font.displayName || font.family;
  const content = h('div', { style: { display: 'grid', gap: '0.65rem' } },
    row('Family', name),
    row('Source', font.source === 'upload' ? 'Local file upload (never uploaded)' : font.source === 'url' ? 'Direct remote URL' : 'Google Fonts'),
    row('Category', font.category || 'Unspecified'),
    row('Weights', font.weights?.length ? font.weights.join(', ') : 'Standard'),
    row('Italics', font.italic ? 'Available' : 'Not listed'),
    row('Variable Axes', font.variable && font.axes?.length ? font.axes.map((a) => `${a.tag} (${a.min}–${a.max})`).join(', ') : 'Static'),
    font.source === 'google'
      ? h('a', { href: googleFontsPageUrl(font.family), target: '_blank', rel: 'noopener noreferrer', className: 'btn btn--ghost btn--sm', style: { justifySelf: 'start', marginTop: '0.4rem' } },
          icon('external-link'), 'Official Google Fonts Page'
        )
      : null
  );
  openInfoDialog({ kicker: 'FONT DOSSIER', title: name, contentNode: content });
}

function row(k, v) {
  return h('div', { style: { display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--rule)', paddingBottom: '0.35rem', gap: '1rem' } },
    h('span', { className: 'mono muted', style: { fontSize: '0.72rem' } }, k),
    h('strong', { style: { fontSize: '0.88rem', textAlign: 'right' } }, v)
  );
}

function animateCounter(el, target) {
  if (target == null) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    el.textContent = String(target);
    return;
  }
  const start = performance.now();
  const dur = 680;
  const tick = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased * 10) / 10);
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = String(target);
  };
  requestAnimationFrame(tick);
}

function stripBinary(font) {
  const { buffer, ...rest } = font || {};
  return rest;
}
