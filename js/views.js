// Landing, Daily Battle, My Font Collection, Battle History, and Personal Leaderboard views
import { CHALLENGE_LIST } from './challenge-generator.js';
import { findFontByFamily, getDailyMatchup, googleFontsPageUrl, loadCatalogue, pickRandomPair } from './font-catalogue.js';
import { loadGoogleFontFull, loadUploadedFontFromBuffer } from './font-loader.js';
import { selectGoogleFont } from './font-picker.js';
import { createEmptySlot, persistSession, resetBattleProgress, state } from './state.js';
import { fontDB, localStore } from './storage.js';
import { chooseBattleModeDialog, clear, confirmDialog, formatDateShort, h, icon, refreshIcons, toast, todayKeyUTC } from './utilities.js';

const HERO_PAIRINGS = [
  { a: 'Fraunces', b: 'Space Grotesk', glyphA: 'Ag', glyphB: 'Rr' },
  { a: 'Playfair Display', b: 'IBM Plex Mono', glyphA: 'Qs', glyphB: '04' },
  { a: 'Unbounded', b: 'Cormorant Garamond', glyphA: 'Zz', glyphB: 'Ff' },
  { a: 'Syne', b: 'Newsreader', glyphA: 'Mk', glyphB: 'Gg' },
];

// ===== LANDING =====
export function renderLandingView(container, { navigate }) {
  clear(container);
  let pairIdx = 0;

  const page = h('div', { className: 'landing view-enter' });

  const glyphAEl = h('div', { className: 'hero-specimen__glyph' }, HERO_PAIRINGS[0].glyphA);
  const glyphBEl = h('div', { className: 'hero-specimen__glyph' }, HERO_PAIRINGS[0].glyphB);
  const nameAEl = h('span', null, HERO_PAIRINGS[0].a);
  const nameBEl = h('span', null, HERO_PAIRINGS[0].b);

  const loadHeroPair = async (idx) => {
    const pair = HERO_PAIRINGS[idx % HERO_PAIRINGS.length];
    glyphAEl.textContent = pair.glyphA;
    glyphBEl.textContent = pair.glyphB;
    nameAEl.textContent = pair.a;
    nameBEl.textContent = pair.b;

    glyphAEl.style.fontFamily = `"${pair.a}", Georgia, serif`;
    glyphBEl.style.fontFamily = `"${pair.b}", system-ui, sans-serif`;
    loadGoogleFontFull({ family: pair.a, weights: [400, 700] });
    loadGoogleFontFull({ family: pair.b, weights: [400, 700] });
  };

  const hero = h('section', { className: 'hero-frame' },
    h('div', { className: 'hero-left' },
      h('div', null,
        h('div', { className: 'hero-kicker' },
          h('span', { className: 'dot', 'aria-hidden': 'true' }),
          'Interactive Typography Exhibition'
        ),
        h('h1', { className: 'hero-title' },
          'Two fonts.',
          h('span', { className: 'line-alt' }, 'One battle.')
        ),
        h('p', { className: 'hero-sub' },
          'Choose your weapons. Test their limits. Find out which typeface deserves to win.'
        )
      ),
      h('div', { className: 'hero-actions' },
        h('button', {
          type: 'button',
          className: 'btn btn--primary btn--lg',
          onClick: () => navigate('/setup'),
        }, icon('swords'), 'Start a New Fight'),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--lg',
          onClick: async () => {
            const chosenMode = await chooseBattleModeDialog('showcase');
            if (!chosenMode) return;
            await loadCatalogue();
            const [fa, fb] = pickRandomPair();
            await Promise.all([selectGoogleFont('A', fa), selectGoogleFont('B', fb)]);
            state.mode = chosenMode;
            state.dailyDateKey = null;
            resetBattleProgress({ keepFonts: true, newBattleId: true });
            navigate('/battle');
          },
        }, icon('shuffle'), 'Random Battle')
      )
    ),
    h('div', { className: 'hero-right' },
      h('div', { className: 'hero-specimen hero-specimen--a' },
        h('div', { className: 'hero-specimen__meta' }, h('span', { className: 'text-a' }, 'CORNER A'), nameAEl),
        glyphAEl,
        h('div', { className: 'mono muted', style: { fontSize: '0.72rem' } }, 'Serif · Display · Uploaded')
      ),
      h('div', { className: 'hero-vs-bar' },
        h('span', null, 'VS — 15 SHOWCASE · 10 QUIZ'),
        h('button', {
          type: 'button',
          className: 'link-btn',
          style: { color: 'var(--ink)', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', textTransform: 'uppercase' },
          onClick: () => { pairIdx = (pairIdx + 1) % HERO_PAIRINGS.length; loadHeroPair(pairIdx); },
        }, 'Cycle preview ↻')
      ),
      h('div', { className: 'hero-specimen hero-specimen--b' },
        h('div', { className: 'hero-specimen__meta' }, h('span', { style: { color: 'var(--lime)' } }, 'CORNER B'), nameBEl),
        glyphBEl,
        h('div', { className: 'mono', style: { fontSize: '0.72rem', opacity: '0.65' } }, 'Sans · Mono · Variable')
      )
    )
  );

  const strip = h('section', { className: 'landing-strip', 'aria-label': 'Quick destinations' },
    stripLink('#/setup', '01', 'Random Matchup', 'Let the catalogue throw two rivals into the ring.', 'dices', async (e) => {
      e.preventDefault();
      const chosenMode = await chooseBattleModeDialog('showcase');
      if (!chosenMode) return;
      await loadCatalogue();
      const [fa, fb] = pickRandomPair();
      await Promise.all([selectGoogleFont('A', fa), selectGoogleFont('B', fb)]);
      state.mode = chosenMode;
      state.dailyDateKey = null;
      resetBattleProgress({ keepFonts: true, newBattleId: true });
      navigate('/battle');
    }),
    stripLink('#/daily', '02', 'Daily Battle', 'Same deterministic matchup for everyone today.', 'calendar'),
    stripLink('#/collection', '03', 'My Font Collection', 'Saved Google Fonts, favorites, and local uploads.', 'bookmark'),
    stripLink('#/history', '04', 'Previous Battles', 'Reopen past verdicts and check your local board.', 'history')
  );

  const teaser = h('section', { className: 'landing-teaser' },
    h('div', { className: 'teaser-manifesto' },
      h('span', { className: 'mono muted', style: { fontSize: '0.7rem', letterSpacing: '0.1em' } }, 'EVERY MATCHUP'),
      h('h2', null, 'Not all fonts are created equal.'),
      h('p', { className: 'muted', style: { margin: '0', maxWidth: '38ch' } },
        'Pick Showcase to compare across 15 setups freely, or Quiz to test and score both fonts across 10 interactive rounds.'
      )
    ),
    h('div', { className: 'teaser-rounds' },
      CHALLENGE_LIST.map((ch) =>
        h('div', { className: 'teaser-round' },
          h('span', null, ch.num),
          h('strong', null, ch.title)
        )
      )
    )
  );

  page.appendChild(hero);
  page.appendChild(strip);
  page.appendChild(teaser);
  container.appendChild(page);

  loadHeroPair(0);
  refreshIcons(page);
}

function stripLink(href, num, title, desc, ico, onClick = null) {
  return h('a', { href, className: 'landing-strip__item', onClick: onClick || undefined },
    h('div', { className: 'landing-strip__num' }, num),
    h('div', null,
      h('div', { className: 'landing-strip__title' }, title, icon(ico)),
      h('p', { className: 'landing-strip__desc' }, desc)
    )
  );
}

// ===== DAILY BATTLE =====
export async function renderDailyView(container, { navigate }) {
  clear(container);
  const page = h('div', { className: 'subpage view-enter' });
  container.appendChild(page);

  try {
    await loadCatalogue();
  } catch {
    page.appendChild(h('div', { className: 'callout callout--err' }, 'Could not load the Google Fonts catalogue for today’s matchup.'));
    return;
  }

  const daily = getDailyMatchup(todayKeyUTC());
  const doneMap = localStore.getDailyDone();
  const completedToday = doneMap[daily.dateKey];

  const countdownEl = h('div', { className: 'countdown-box' }, '');
  const formatCountdown = () => {
    const now = new Date();
    const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
    const diff = Math.max(0, next.getTime() - now.getTime());
    const hrs = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };
  countdownEl.textContent = formatCountdown();
  const timer = setInterval(() => {
    if (!document.body.contains(countdownEl)) { clearInterval(timer); return; }
    countdownEl.textContent = formatCountdown();
  }, 1000);

  loadGoogleFontFull(daily.fontA);
  loadGoogleFontFull(daily.fontB);

  page.appendChild(
    h('div', { className: 'page-head' },
      h('div', null,
        h('div', { className: 'mono muted', style: { fontSize: '0.72rem', letterSpacing: '0.12em' } }, `DAILY BATTLE · ${daily.dateKey} (UTC) · CAT v${daily.version}`),
        h('h1', null, 'Today’s pairing.')
      ),
      h('div', { style: { display: 'grid', gap: '0.25rem', justifyItems: 'end' } },
        h('span', { className: 'mono muted', style: { fontSize: '0.64rem' } }, 'NEXT MATCHUP IN'),
        countdownEl
      )
    )
  );

  page.appendChild(
    h('div', { className: 'specimen-hero-grid' },
      ['A', 'B'].map((slot) => {
        const f = slot === 'A' ? daily.fontA : daily.fontB;
        return h('div', { className: `specimen-pane specimen-pane--${slot.toLowerCase()}` },
          h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, `Corner ${slot}`),
          h('h2', {
            style: { fontFamily: `"${f.family}", ${slot === 'A' ? 'Georgia, serif' : 'system-ui, sans-serif'}`, fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)', lineHeight: '1.02', margin: '0.8rem 0 0.5rem' },
          }, state.blindMode && !completedToday ? `Mystery Font ${slot}` : f.family),
          h('div', { className: 'mono muted', style: { fontSize: '0.72rem' } }, `${f.category}${f.variable ? ' · Variable' : ''}`)
        );
      })
    )
  );

  page.appendChild(
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' } },
      h('button', {
        type: 'button',
        className: 'btn btn--primary btn--lg',
        onClick: async () => {
          const chosenMode = await chooseBattleModeDialog('showcase');
          if (!chosenMode) return;
          await Promise.all([selectGoogleFont('A', daily.fontA), selectGoogleFont('B', daily.fontB)]);
          state.mode = chosenMode;
          state.dailyDateKey = daily.dateKey;
          resetBattleProgress({ keepFonts: true, newBattleId: true });
          navigate('/battle');
        },
      }, icon('swords'), completedToday ? 'Replay Daily Battle' : 'Start Daily Battle'),
      completedToday
        ? h('span', { className: 'tag tag--ok' }, `Completed today (${completedToday.scoreA} vs ${completedToday.scoreB})`)
        : null
    )
  );

  // Personal daily completion log
  const entries = Object.entries(doneMap).sort((a, b) => b[0].localeCompare(a[0]));
  if (entries.length) {
    page.appendChild(
      h('div', { className: 'panel', style: { display: 'grid', gap: '0.75rem' } },
        h('h2', { style: { margin: '0', fontSize: '1.2rem' } }, 'Your Daily Streak History'),
        entries.slice(0, 14).map(([dk, info]) =>
          h('div', { className: 'card-row' },
            h('strong', { className: 'mono' }, dk),
            h('span', null, `${info.nameA} vs ${info.nameB}`),
            h('span', { className: 'tag' }, info.winner === 'tie' ? 'Draw' : `${info.winner === 'A' ? info.nameA : info.nameB} won`)
          )
        )
      )
    );
  }

  refreshIcons(page);
}

// ===== MY FONT COLLECTION =====
export async function renderCollectionView(container, { navigate }) {
  clear(container);
  const page = h('div', { className: 'subpage view-enter' });
  container.appendChild(page);

  const rerender = async () => {
    clear(page);
    const savedGoogle = localStore.getSavedGoogle();
    const recents = localStore.getRecents();
    const favorites = new Set(localStore.getFavorites());
    const uploads = await fontDB.list();

    page.appendChild(
      h('div', { className: 'page-head' },
        h('div', null,
          h('div', { className: 'mono muted', style: { fontSize: '0.72rem', letterSpacing: '0.12em' } }, 'LOCAL LIBRARY'),
          h('h1', null, 'My Font Collection')
        ),
        h('a', { href: '#/setup', className: 'btn btn--primary btn--sm' }, icon('plus'), 'Add in Setup')
      )
    );

    // Saved Uploaded Fonts (IndexedDB)
    const upSec = h('section', { style: { display: 'grid', gap: '0.75rem' } },
      h('h2', { style: { margin: '0', fontSize: '1.25rem' } }, `Saved Local Uploads (${uploads.length})`),
      uploads.length
        ? h('div', { className: 'list-grid' },
            uploads.map((rec) =>
              h('div', { className: 'card-row' },
                h('div', null,
                  h('strong', null, rec.displayName),
                  h('div', { className: 'mono muted', style: { fontSize: '0.68rem' } }, `${rec.fileName} · ${(rec.ext || '').toUpperCase()} · Stored locally in IndexedDB`)
                ),
                h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.4rem' } },
                  h('button', {
                    type: 'button',
                    className: 'btn btn--ghost btn--sm',
                    onClick: async () => {
                      const res = await loadUploadedFontFromBuffer(rec);
                      state.contestantA = {
                        ...createEmptySlot('A'),
                        id: rec.id,
                        source: 'upload',
                        family: rec.displayName,
                        displayName: rec.displayName,
                        cssFamily: res.cssFamily,
                        fileName: rec.fileName,
                        format: (rec.ext || '').toUpperCase(),
                        hash: rec.hash,
                        category: 'uploaded',
                        status: 'loaded',
                      };
                      persistSession();
                      toast(`Loaded ${rec.displayName} into Corner A.`, 'ok');
                      navigate('/setup');
                    },
                  }, 'Use as A'),
                  h('button', {
                    type: 'button',
                    className: 'btn btn--ghost btn--sm',
                    onClick: async () => {
                      const next = window.prompt('Rename font:', rec.displayName);
                      if (next && next.trim()) {
                        const cleanName = next.trim();
                        await fontDB.rename(rec.id, cleanName);
                        ['contestantA', 'contestantB'].forEach((k) => {
                          if (state[k]?.id === rec.id) {
                            state[k].displayName = cleanName;
                            state[k].family = cleanName;
                          }
                        });
                        persistSession();
                        rerender();
                      }
                    },
                  }, 'Rename'),
                  h('button', {
                    type: 'button',
                    className: 'icon-btn',
                    title: 'Delete uploaded font',
                    onClick: async () => {
                      const ok = await confirmDialog({
                        title: `Delete “${rec.displayName}”?`,
                        message: 'Removes this font binary from your browser IndexedDB storage.',
                        confirmLabel: 'Delete',
                      });
                      if (ok) {
                        await fontDB.remove(rec.id);
                        rerender();
                      }
                    },
                  }, icon('trash-2'))
                )
              )
            )
          )
        : h('div', { className: 'empty-state' },
            h('p', { className: 'muted', style: { margin: '0' } }, 'No saved local uploads yet. Upload a font in Setup and click “Save to My Collection”.')
          )
    );
    page.appendChild(upSec);

    // Saved Google Fonts
    const gfSec = h('section', { style: { display: 'grid', gap: '0.75rem' } },
      h('h2', { style: { margin: '0', fontSize: '1.25rem' } }, `Saved Google Fonts (${savedGoogle.length})`),
      savedGoogle.length
        ? h('div', { className: 'list-grid' },
            savedGoogle.map((f) => {
              const isFav = favorites.has(f.id);
              return h('div', { className: 'card-row' },
                h('div', null,
                  h('strong', null, f.family),
                  h('div', { className: 'mono muted', style: { fontSize: '0.68rem' } }, `${f.category}${f.variable ? ' · Variable' : ''}`),
                  h('a', { href: googleFontsPageUrl(f.family), target: '_blank', rel: 'noopener noreferrer', className: 'mono', style: { fontSize: '0.68rem', textDecoration: 'underline' } }, 'Google Fonts ↗')
                ),
                h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.4rem' } },
                  h('button', {
                    type: 'button',
                    className: `icon-btn ${isFav ? 'bg-a' : ''}`,
                    title: 'Toggle favorite',
                    onClick: () => { localStore.toggleFavorite(f.id); rerender(); },
                  }, icon('star')),
                  h('button', {
                    type: 'button',
                    className: 'btn btn--ghost btn--sm',
                    onClick: async () => {
                      await loadCatalogue();
                      await selectGoogleFont('A', findFontByFamily(f.family) || f);
                      toast(`${f.family} loaded into Corner A.`, 'ok');
                      navigate('/setup');
                    },
                  }, 'Use as A'),
                  h('button', {
                    type: 'button',
                    className: 'btn btn--ghost btn--sm',
                    onClick: async () => {
                      await loadCatalogue();
                      await selectGoogleFont('B', findFontByFamily(f.family) || f);
                      toast(`${f.family} loaded into Corner B.`, 'ok');
                      navigate('/setup');
                    },
                  }, 'Use as B'),
                  h('button', {
                    type: 'button',
                    className: 'icon-btn',
                    title: 'Remove saved font',
                    onClick: async () => {
                      const ok = await confirmDialog({
                        title: `Remove ${f.family}?`,
                        message: 'Removes this family from your saved Google Fonts list.',
                        confirmLabel: 'Remove',
                      });
                      if (ok) {
                        localStore.removeSavedGoogle(f.family);
                        rerender();
                      }
                    },
                  }, icon('trash-2'))
                )
              );
            })
          )
        : h('div', { className: 'empty-state' },
            h('p', { className: 'muted', style: { margin: '0' } }, 'Bookmark any Google Font in Setup to keep it handy here.')
          )
    );
    page.appendChild(gfSec);

    // Recents
    if (recents.length) {
      page.appendChild(
        h('section', { style: { display: 'grid', gap: '0.75rem' } },
          h('h2', { style: { margin: '0', fontSize: '1.25rem' } }, 'Recently Fought'),
          h('div', { className: 'cat-chips' },
            recents.map((r) =>
              h('button', {
                type: 'button',
                className: 'chip',
                onClick: async () => {
                  await loadCatalogue();
                  await selectGoogleFont('A', findFontByFamily(r.family) || r);
                  navigate('/setup');
                },
              }, r.family)
            )
          )
        )
      );
    }

    refreshIcons(page);
  };

  rerender();
}

// ===== BATTLE HISTORY =====
export function renderHistoryView(container, { navigate }) {
  clear(container);
  const page = h('div', { className: 'subpage view-enter' });
  container.appendChild(page);

  const rerender = () => {
    clear(page);
    const history = localStore.getHistory();

    page.appendChild(
      h('div', { className: 'page-head' },
        h('div', null,
          h('div', { className: 'mono muted', style: { fontSize: '0.72rem', letterSpacing: '0.12em' } }, 'LOCAL ARCHIVE'),
          h('h1', null, 'Previous Battles')
        ),
        history.length
          ? h('button', {
              type: 'button',
              className: 'btn btn--ghost btn--sm',
              onClick: async () => {
                const ok = await confirmDialog({
                  title: 'Clear all battle history?',
                  message: 'This deletes your saved past reports from this browser.',
                  confirmLabel: 'Clear History',
                });
                if (ok) {
                  localStore.clearHistory();
                  rerender();
                }
              },
            }, icon('trash-2'), 'Clear All')
          : null
      )
    );

    if (!history.length) {
      page.appendChild(
        h('div', { className: 'empty-state' },
          h('h2', { style: { margin: '0' } }, 'No battles recorded yet.'),
          h('p', { className: 'muted', style: { margin: '0' } }, 'Finish a fight to save its report here.'),
          h('a', { href: '#/setup', className: 'btn btn--primary' }, 'Start a New Fight')
        )
      );
      return;
    }

    page.appendChild(
      h('div', { className: 'list-grid' },
        history.map((item) => {
          const nA = item.fontA?.displayName || item.fontA?.family || 'Font A';
          const nB = item.fontB?.displayName || item.fontB?.family || 'Font B';
          const wLabel = item.summary?.winner === 'A' ? nA : item.summary?.winner === 'B' ? nB : item.summary?.winner === 'none' ? 'Incomplete' : 'Draw';
          return h('div', { className: 'card-row' },
            h('div', { style: { display: 'grid', gap: '0.2rem' } },
              h('div', { style: { fontSize: '1.1rem', fontWeight: '700' } }, `${nA} `, h('span', { className: 'editorial muted' }, 'vs'), ` ${nB}`),
              h('div', { className: 'mono muted', style: { fontSize: '0.7rem' } },
                `${formatDateShort(item.date)} · ${item.summary?.scoreA ?? '—'} vs ${item.summary?.scoreB ?? '—'} · ${item.summary?.completeness || 'COMPLETE'}`
              )
            ),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' } },
              h('span', { className: 'tag tag--var' }, wLabel),
              h('button', {
                type: 'button',
                className: 'btn btn--primary btn--sm',
                onClick: () => {
                  state.activeResultSnapshot = item;
                  navigate('/results');
                },
              }, 'Open Report'),
              h('button', {
                type: 'button',
                className: 'icon-btn',
                title: 'Delete battle',
                onClick: async () => {
                  const ok = await confirmDialog({
                    title: 'Delete this battle?',
                    message: `${nA} vs ${nB} will be removed from local history.`,
                    confirmLabel: 'Delete',
                  });
                  if (ok) {
                    localStore.deleteHistory(item.id);
                    rerender();
                  }
                },
              }, icon('trash-2'))
            )
          );
        })
      )
    );

    refreshIcons(page);
  };

  rerender();
}

// ===== PERSONAL LEADERBOARD (local battles only) =====
export function renderLeaderboardView(container) {
  clear(container);
  const page = h('div', { className: 'subpage view-enter' });
  container.appendChild(page);

  const history = localStore.getHistory();

  page.appendChild(
    h('div', { className: 'page-head' },
      h('div', null,
        h('div', { className: 'mono muted', style: { fontSize: '0.72rem', letterSpacing: '0.12em' } }, 'PERSONAL STATS ONLY'),
        h('h1', null, 'Your Font Board')
      ),
      h('span', { className: 'tag' }, `${history.length} saved battle${history.length === 1 ? '' : 's'}`)
    )
  );

  if (!history.length) {
    page.appendChild(
      h('div', { className: 'empty-state' },
        h('h2', { style: { margin: '0' } }, 'Your board is waiting for its first winner.'),
        h('p', { className: 'muted', style: { margin: '0' } }, 'Stats here come strictly from your own completed battles on this device.'),
        h('a', { href: '#/setup', className: 'btn btn--primary' }, 'Start a New Fight')
      )
    );
    return;
  }

  // Aggregate per-font stats
  const stats = new Map();
  const ensure = (name) => {
    if (!stats.has(name)) {
      stats.set(name, { name, matches: 0, wins: 0, scoreSum: 0, perfSum: 0, perfCount: 0, posterWins: 0, uiWins: 0, readWins: 0 });
    }
    return stats.get(name);
  };

  history.forEach((b) => {
    const nA = b.fontA?.displayName || b.fontA?.family || 'Font A';
    const nB = b.fontB?.displayName || b.fontB?.family || 'Font B';
    const sa = ensure(nA);
    const sb = ensure(nB);
    sa.matches++;
    sb.matches++;
    if (b.summary?.winner === 'A') sa.wins++;
    if (b.summary?.winner === 'B') sb.wins++;
    if (typeof b.summary?.scoreA === 'number') sa.scoreSum += b.summary.scoreA;
    if (typeof b.summary?.scoreB === 'number') sb.scoreSum += b.summary.scoreB;
    if (typeof b.summary?.perfA === 'number') { sa.perfSum += b.summary.perfA; sa.perfCount++; }
    if (typeof b.summary?.perfB === 'number') { sb.perfSum += b.summary.perfB; sb.perfCount++; }
    const cw = b.summary?.categoryWinners || {};
    if (cw.posters === 'A') sa.posterWins++;
    if (cw.posters === 'B') sb.posterWins++;
    if (cw.ui === 'A') sa.uiWins++;
    if (cw.ui === 'B') sb.uiWins++;
    if (cw.readability === 'A' || cw.reading === 'A') sa.readWins++;
    if (cw.readability === 'B' || cw.reading === 'B') sb.readWins++;
  });

  const rows = Array.from(stats.values())
    .map((s) => ({
      ...s,
      avgScore: s.matches ? Math.round((s.scoreSum / s.matches) * 10) / 10 : 0,
      avgPerf: s.perfCount ? Math.round((s.perfSum / s.perfCount) * 10) / 10 : null,
    }))
    .sort((a, b) => b.wins - a.wins || b.avgScore - a.avgScore);

  const tbl = h('table', { className: 'data-table' },
    h('thead', null,
      h('tr', null,
        h('th', null, '#'),
        h('th', null, 'Typeface'),
        h('th', null, 'Wins / Played'),
        h('th', null, 'Avg Overall'),
        h('th', null, 'Avg Perf'),
        h('th', null, 'Read'),
        h('th', null, 'Posters'),
        h('th', null, 'UI')
      )
    ),
    h('tbody', null,
      rows.map((r, i) =>
        h('tr', null,
          h('td', { className: 'mono' }, String(i + 1)),
          h('td', null, h('strong', null, r.name)),
          h('td', { className: 'mono' }, `${r.wins} / ${r.matches}`),
          h('td', { className: 'mono' }, String(r.avgScore)),
          h('td', { className: 'mono' }, r.avgPerf != null ? String(r.avgPerf) : '—'),
          h('td', { className: 'mono' }, String(r.readWins)),
          h('td', { className: 'mono' }, String(r.posterWins)),
          h('td', { className: 'mono' }, String(r.uiWins))
        )
      )
    )
  );

  page.appendChild(h('div', { className: 'panel', style: { overflowX: 'auto' } }, tbl));
  page.appendChild(
    h('p', { className: 'mono muted', style: { fontSize: '0.7rem', margin: '0' } },
      'Stored locally in your browser — never combined with global or external rankings.'
    )
  );
}
