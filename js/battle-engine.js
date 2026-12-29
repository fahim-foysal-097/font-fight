// Step 3: All-in-one continuous Battle Arena
import { CHALLENGE_LIST, SPECIMEN_PRESETS } from './challenge-generator.js';
import { applyContestantCssVars } from './font-loader.js';
import { getDisplayLabel, persistSession, resetBattleProgress, state, swapContestantsState } from './state.js';
import { renderReadingTest } from './tests/reading-test.js';
import { renderTinyTextTest } from './tests/micro-legibility.js';
import { renderNumberTest } from './tests/number-test.js';
import {
  renderImpressionReveal,
  renderLogoBattle,
  renderPersonalityTest,
  renderPosterBattle,
  renderReadabilityTest,
  renderUITest,
  renderUseCaseCompetition,
} from './tests/perception-test.js';
import {
  renderShowcaseDarkMode,
  renderShowcaseMockups,
  renderShowcaseOverlay,
  renderShowcasePairing,
} from './showcase-extras.js';
import {
  renderShowcaseAutoMetrics,
  renderShowcaseLogos,
  renderShowcaseNumbers,
  renderShowcasePersonality,
  renderShowcasePosters,
  renderShowcaseReadability,
  renderShowcaseReadingColumn,
  renderShowcaseReveal,
  renderShowcaseTinyText,
  renderShowcaseUI,
  renderShowcaseUseCases,
  SHOWCASE_META,
} from './showcase-sections.js';
import { clear, confirmDialog, h, icon, refreshIcons, toast } from './utilities.js';

export function renderBattleArena(container, { navigate }) {
  clear(container);

  if (!state.contestantA.family || !state.contestantB.family) {
    container.appendChild(
      h('div', { className: 'subpage' },
        h('div', { className: 'empty-state' },
          h('h2', { style: { margin: '0' } }, 'No contestants in the ring yet.'),
          h('p', { className: 'muted', style: { margin: '0' } }, 'Pick two fonts first — Google Fonts, uploads, or random.'),
          h('a', { href: '#/setup', className: 'btn btn--primary' }, 'Go to Setup')
        )
      )
    );
    return;
  }

  const shell = h('div', { className: 'arena-shell', dataset: { mobileView: state.mobileView } });
  applyContestantCssVars(shell, state.contestantA, state.contestantB);
  container.appendChild(shell);

  // Sticky top rail
  const rail = h('div', { className: 'arena-rail' });
  shell.appendChild(rail);

  const arenaContent = h('div', { className: 'arena-content' });
  shell.appendChild(arenaContent);

  const countDone = () => CHALLENGE_LIST.filter((c) => state.statuses[c.id] === 'done').length;
  const isShowcase = () => state.mode !== 'quiz';

  const renderRail = () => {
    clear(rail);
    const showcase = isShowcase();
    const done = countDone();
    const pct = Math.round((done / CHALLENGE_LIST.length) * 100);
    const metaList = showcase ? SHOWCASE_META : CHALLENGE_LIST;

    rail.appendChild(
      h('div', { className: 'arena-rail__inner' },
        h('div', { className: 'arena-fighters' },
          h('span', { className: 'fighter-pill fighter-pill--a', title: getDisplayLabel('A') }, h('span', { className: 'fighter-pill__text' }, getDisplayLabel('A'))),
          h('span', { className: 'vs-mini' }, 'vs'),
          h('span', { className: 'fighter-pill fighter-pill--b', title: getDisplayLabel('B') }, h('span', { className: 'fighter-pill__text' }, getDisplayLabel('B'))),
          h('span', { className: `tag ${showcase ? 'tag--var' : ''}` }, showcase ? 'Showcase' : 'Quiz')
        ),
        h('div', { className: 'rail-dots', 'aria-label': showcase ? 'Section jump links' : 'Challenge progress' },
          metaList.map((ch) => {
            const st = showcase ? 'neutral' : (state.statuses[ch.id] || 'pending');
            return h('button', {
              type: 'button',
              className: `rail-dot ${st === 'done' ? 'is-done' : st === 'skipped' ? 'is-skipped' : ''}`,
              title: showcase ? `${ch.num} ${ch.title}` : `${ch.num} ${ch.title} (${st})`,
              onClick: () => document.getElementById(`sec-${ch.id}`)?.scrollIntoView({ behavior: 'smooth' }),
            }, ch.num);
          })
        ),
        h('div', { className: 'rail-actions' },
          h('button', {
            type: 'button',
            className: 'btn btn--ghost btn--sm',
            title: 'Swap A and B',
            onClick: () => {
              swapContestantsState();
              renderAll();
              toast(showcase ? 'Swapped Corner A ↔ Corner B.' : 'Swapped Corner A ↔ Corner B (votes preserved).', 'info');
            },
          }, icon('arrow-left-right'), 'Swap'),
          h('button', {
            type: 'button',
            className: 'btn btn--ghost btn--sm',
            title: 'Cycle opening specimen text',
            onClick: () => {
              state.specimenPresetIdx = (state.specimenPresetIdx + 1) % SPECIMEN_PRESETS.length;
              persistSession();
              renderSpecimenSection();
            },
          }, icon('type'), 'Text'),
          showcase
            ? h('button', {
                type: 'button',
                className: 'btn btn--primary btn--sm',
                onClick: () => {
                  state.mode = 'quiz';
                  persistSession();
                  renderAll();
                  toast('Switched to Quiz mode.', 'ok');
                },
              }, icon('list-checks'), 'Switch to Quiz')
            : h('button', {
                type: 'button',
                className: 'btn btn--ghost btn--sm',
                title: 'View without quizzes',
                onClick: () => {
                  state.mode = 'showcase';
                  persistSession();
                  renderAll();
                  toast('Switched to Showcase mode.', 'info');
                },
              }, icon('eye'), 'Showcase'),
          !showcase
            ? h('button', {
                type: 'button',
                className: 'btn btn--ghost btn--sm',
                title: 'Restart battle',
                onClick: async () => {
                  const ok = await confirmDialog({
                    title: 'Restart this battle?',
                    message: 'Your current answers and timers will be cleared. Both fonts stay loaded.',
                    confirmLabel: 'Restart',
                  });
                  if (ok) {
                    resetBattleProgress({ keepFonts: true, newBattleId: true });
                    renderAll();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                },
              }, icon('rotate-ccw'))
            : null,
          !showcase
            ? h('button', {
                type: 'button',
                className: 'btn btn--lime btn--sm',
                onClick: () => navigate('/results'),
              }, icon('trophy'), `Finish (${done}/10)`)
            : null
        )
      )
    );

    // Mobile A / B / Split switcher
    rail.appendChild(
      h('div', { className: 'mobile-view-switch', role: 'group', 'aria-label': 'Mobile comparison view' },
        [
          { id: 'split', label: 'Split' },
          { id: 'a', label: getDisplayLabel('A') },
          { id: 'b', label: getDisplayLabel('B') },
        ].map((m) =>
          h('button', {
            type: 'button',
            'aria-pressed': String(state.mobileView === m.id),
            onClick: () => {
              state.mobileView = m.id;
              shell.dataset.mobileView = m.id;
              renderRail();
            },
          }, m.label)
        )
      )
    );

    if (!showcase) {
      rail.appendChild(
        h('div', { className: 'rail-progress-track' },
          h('div', { className: 'rail-progress-fill', style: { width: `${pct}%` } })
        )
      );
    }

    refreshIcons(rail);
  };

  // Opening Specimen showcase
  const specimenWrap = h('section', { id: 'sec-specimen', className: 'challenge-section' });
  const renderSpecimenSection = () => {
    clear(specimenWrap);
    const preset = SPECIMEN_PRESETS[state.specimenPresetIdx % SPECIMEN_PRESETS.length];

    // Alert banner if either font fell back
    if (state.contestantA.status === 'error' || state.contestantB.status === 'error') {
      specimenWrap.appendChild(
        h('div', { className: 'callout callout--err' },
          'One or both fonts failed to load remotely, so the browser is displaying a fallback face in that slot. Swap it in Setup before trusting scores.'
        )
      );
    }

    const grid = h('div', { className: 'specimen-hero-grid' });
    ['A', 'B'].forEach((slot) => {
      const f = slot === 'A' ? state.contestantA : state.contestantB;
      const pane = h('div', { className: `specimen-pane specimen-pane--${slot.toLowerCase()} font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' } },
          h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot)),
          h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, preset.label)
        ),
        h('h1', { className: 'specimen-headline' }, preset.headline),
        h('p', { className: 'specimen-lead' }, preset.lead),
        h('div', { className: 'specimen-alphabet' },
          h('div', null, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'),
          h('div', null, 'abcdefghijklmnopqrstuvwxyz'),
          h('div', { className: 'specimen-symbols' }, '0123456789  !@#$%&*()—+=?/:;“”‘’')
        ),
        h('div', { className: 'specimen-ramp' },
          [42, 28, 18, 13].map((px) =>
            h('div', { className: 'ramp-row' },
              h('span', { className: 'ramp-row__size' }, `${px}px`),
              h('span', { className: 'ramp-row__text', style: { fontSize: `${px}px` } }, preset.headline)
            )
          )
        ),
        f.weights && f.weights.length > 1
          ? h('div', { className: 'weight-strip' },
              f.weights.slice(0, 6).map((w) =>
                h('div', { className: 'weight-chip' },
                  h('span', { style: { fontWeight: String(w) } }, 'Ag'),
                  h('span', null, String(w))
                )
              )
            )
          : null
      );
      grid.appendChild(pane);
    });

    // Measure comparison beneath specimen
    const measures = h('div', { className: 'measure-grid' },
      ['A', 'B'].map((slot) =>
        h('div', { className: `measure-cell cmp-${slot.toLowerCase()}` },
          h('span', { className: 'mono muted', style: { fontSize: '0.64rem' } }, `LINE LENGTHS — ${getDisplayLabel(slot)}`),
          h('p', { className: `measure-sample measure-narrow font-slot-${slot.toLowerCase()}` }, `28ch narrow: ${preset.lead}`),
          h('p', { className: `measure-sample measure-ideal font-slot-${slot.toLowerCase()}` }, `58ch editorial: ${preset.lead}`)
        )
      )
    );

    specimenWrap.appendChild(grid);
    specimenWrap.appendChild(measures);
  };

  // Status update callback used by individual challenge modules
  const statusTagRefs = new Map();
  const updateStatus = (challengeId, status) => {
    state.statuses[challengeId] = status;
    persistSession();
    const tag = statusTagRefs.get(challengeId);
    if (tag) {
      tag.className = `status-tag ${status === 'done' ? 'status-tag--done' : status === 'skipped' ? 'status-tag--skipped' : ''}`;
      tag.textContent = status;
    }
    renderRail();
  };

  const renderChallengeShell = (meta, mountFn) => {
    const st = state.statuses[meta.id] || 'pending';
    const tag = h('span', { className: `status-tag ${st === 'done' ? 'status-tag--done' : st === 'skipped' ? 'status-tag--skipped' : ''}` }, st);
    statusTagRefs.set(meta.id, tag);

    const body = h('div', { style: { display: 'grid', gap: '1.1rem' } });
    const sec = h('section', { id: `sec-${meta.id}`, className: 'challenge-section' },
      h('header', { className: 'challenge-head' },
        h('span', { className: `challenge-num ${Number(meta.num) % 2 === 1 ? 'challenge-num--a' : 'challenge-num--b'}` }, meta.num),
        h('div', { className: 'challenge-title-block' },
          h('h2', null, meta.title),
          h('p', null, meta.question)
        ),
        h('div', { className: 'challenge-controls' },
          tag,
          h('button', {
            type: 'button',
            className: 'btn btn--ghost btn--sm',
            onClick: () => {
              updateStatus(meta.id, state.statuses[meta.id] === 'skipped' ? 'pending' : 'skipped');
            },
          }, state.statuses[meta.id] === 'skipped' ? 'Unskip' : 'Skip')
        )
      ),
      body
    );

    mountFn(body, {
      onUpdateStatus: updateStatus,
      onReveal: () => {
        renderRail();
        renderSpecimenSection();
        // Refresh all Quiz sections that show A/B badges (skip ch02 if a timer is actively running)
        const rd = state.responses.ch02_reading;
        const timerActive = Boolean((rd?.A?.startMs && !rd?.A?.endMs) || (rd?.B?.startMs && !rd?.B?.endMs));
        const quizRemap = [
          ['ch01_readability', renderReadabilityTest],
          ...(timerActive ? [] : [['ch02_reading', renderReadingTest]]),
          ['ch03_tiny', renderTinyTextTest],
          ['ch04_numbers', renderNumberTest],
          ['ch05_personality', renderPersonalityTest],
          ['ch06_logo', renderLogoBattle],
          ['ch07_poster', renderPosterBattle],
          ['ch08_usecase', renderUseCaseCompetition],
          ['ch09_ui', renderUITest],
        ];
        quizRemap.forEach(([id, fn]) => {
          const targetBody = document.getElementById(`sec-${id}`)?.children?.[1];
          if (targetBody) fn(targetBody, { onUpdateStatus: updateStatus });
        });
        toast('Identities revealed!', 'ok');
      },
    });
    return sec;
  };

  const renderShowcaseShell = (meta, mountFn) => {
    const body = h('div', { style: { display: 'grid', gap: '1.1rem' } });
    const sec = h('section', { id: `sec-${meta.id}`, className: 'challenge-section' },
      h('header', { className: 'challenge-head' },
        h('span', { className: `challenge-num ${Number(meta.num) % 2 === 1 ? 'challenge-num--a' : 'challenge-num--b'}` }, meta.num),
        h('div', { className: 'challenge-title-block' },
          h('h2', null, meta.title),
          h('p', null, meta.subtitle)
        )
      ),
      body
    );

    mountFn(body, {
      onReveal: () => {
        renderRail();
        renderSpecimenSection();
        // Re-render every showcase section that displays A/B labels so everything unmasks cleanly
        const remap = [
          ['ch01_readability', renderShowcaseReadability],
          ['ch02_reading', renderShowcaseReadingColumn],
          ['ch04_numbers', renderShowcaseNumbers],
          ['ch_overlay', renderShowcaseOverlay],
          ['ch_darkmode', renderShowcaseDarkMode],
          ['ch06_logo', renderShowcaseLogos],
          ['ch07_poster', renderShowcasePosters],
          ['ch09_ui', renderShowcaseUI],
          ['ch_mockups', renderShowcaseMockups],
          ['ch_pairing', renderShowcasePairing],
          ['ch11_auto', renderShowcaseAutoMetrics],
        ];
        remap.forEach(([id, fn]) => {
          const el = document.getElementById(`sec-${id}`);
          const targetBody = el?.children?.[1];
          if (targetBody) fn(targetBody);
        });
        toast('Identities revealed!', 'ok');
      },
    });
    return sec;
  };

  const renderAll = () => {
    const showcase = isShowcase();
    applyContestantCssVars(shell, state.contestantA, state.contestantB);
    clear(arenaContent);
    renderRail();
    renderSpecimenSection();
    arenaContent.appendChild(specimenWrap);

    if (showcase) {
      const showcaseRunners = {
        ch01_readability: renderShowcaseReadability,
        ch02_reading: renderShowcaseReadingColumn,
        ch03_tiny: renderShowcaseTinyText,
        ch04_numbers: renderShowcaseNumbers,
        ch_overlay: renderShowcaseOverlay,
        ch_darkmode: renderShowcaseDarkMode,
        ch05_personality: renderShowcasePersonality,
        ch06_logo: renderShowcaseLogos,
        ch07_poster: renderShowcasePosters,
        ch08_usecase: renderShowcaseUseCases,
        ch09_ui: renderShowcaseUI,
        ch_mockups: renderShowcaseMockups,
        ch_pairing: renderShowcasePairing,
        ch10_impression: renderShowcaseReveal,
        ch11_auto: renderShowcaseAutoMetrics,
      };
      SHOWCASE_META.forEach((meta) => {
        arenaContent.appendChild(renderShowcaseShell(meta, showcaseRunners[meta.id]));
      });

      arenaContent.appendChild(
        h('div', { className: 'setup-launch-bar' },
          h('div', null,
            h('div', { className: 'mono', style: { fontSize: '0.72rem', color: 'var(--lime)', letterSpacing: '0.12em' } }, 'END OF SHOWCASE'),
            h('div', { style: { fontSize: '1.15rem', fontWeight: '700', marginTop: '0.2rem' } }, 'Ready to score these two head-to-head?'),
            h('div', { className: 'muted', style: { fontSize: '0.84rem', color: 'rgba(244,239,230,0.72)' } }, 'Switch to Quiz mode for timers, transcription checks, votes, and a full verdict.')
          ),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' } },
            h('button', {
              type: 'button',
              className: 'btn btn--ghost btn--lg',
              style: { color: 'var(--paper)', borderColor: 'rgba(244,239,230,0.45)' },
              onClick: () => navigate('/setup'),
            }, 'Change Fonts'),
            h('button', {
              type: 'button',
              className: 'btn btn--lime btn--lg',
              onClick: () => {
                state.mode = 'quiz';
                persistSession();
                renderAll();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              },
            }, icon('list-checks'), 'Switch to Quiz Mode')
          )
        )
      );
    } else {
      const runners = {
        ch01_readability: renderReadabilityTest,
        ch02_reading: renderReadingTest,
        ch03_tiny: renderTinyTextTest,
        ch04_numbers: renderNumberTest,
        ch05_personality: renderPersonalityTest,
        ch06_logo: renderLogoBattle,
        ch07_poster: renderPosterBattle,
        ch08_usecase: renderUseCaseCompetition,
        ch09_ui: renderUITest,
        ch10_impression: renderImpressionReveal,
      };

      CHALLENGE_LIST.forEach((meta) => {
        arenaContent.appendChild(renderChallengeShell(meta, runners[meta.id]));
      });

      arenaContent.appendChild(
        h('div', { className: 'setup-launch-bar' },
          h('div', null,
            h('div', { className: 'mono', style: { fontSize: '0.72rem', color: 'var(--lime)', letterSpacing: '0.12em' } }, 'END OF ARENA'),
            h('div', { style: { fontSize: '1.15rem', fontWeight: '700', marginTop: '0.2rem' } }, 'Ready to read the verdict?'),
            h('div', { className: 'muted', style: { fontSize: '0.84rem', color: 'rgba(244,239,230,0.72)' } }, 'Skipped tests are excluded rather than scored as zero.')
          ),
          h('button', {
            type: 'button',
            className: 'btn btn--lime btn--lg',
            onClick: () => navigate('/results'),
          }, icon('trophy'), 'See the Verdict')
        )
      );
    }

    refreshIcons(arenaContent);
  };

  renderAll();
}
