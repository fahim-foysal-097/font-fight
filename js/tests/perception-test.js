// CHALLENGES 01, 05, 06, 07, 08, 09, 10 — Subjective, brand, poster, use-case, UI, and Blind Reveal
import {
  BRAND_CONTEXTS,
  BRAND_NAMES,
  PERSONALITY_TRAITS,
  POSTERS,
  READABILITY_COPY,
  UI_CRITERIA,
  USE_CASES,
} from '../challenge-generator.js';
import { getDisplayLabel, isRevealed, persistSession, state } from '../state.js';
import { clear, h, icon, refreshIcons } from '../utilities.js';
import { renderRadarChart } from '../charts.js';
import { googleFontsPageUrl } from '../font-catalogue.js';

const READ_RATINGS = [
  { val: 1, label: 'Very difficult' },
  { val: 2, label: 'Difficult' },
  { val: 3, label: 'Average' },
  { val: 4, label: 'Easy' },
  { val: 5, label: 'Extremely easy' },
];

function abNeitherButtons({ value, onChange, labelA, labelB }) {
  return h('div', { className: 'vote-bar' },
    h('button', {
      type: 'button',
      className: 'vote-btn vote-btn--a',
      'aria-pressed': String(value === 'A'),
      onClick: () => onChange(value === 'A' ? null : 'A'),
    }, labelA || getDisplayLabel('A')),
    h('button', {
      type: 'button',
      className: 'vote-btn vote-btn--b',
      'aria-pressed': String(value === 'B'),
      onClick: () => onChange(value === 'B' ? null : 'B'),
    }, labelB || getDisplayLabel('B')),
    h('button', {
      type: 'button',
      className: 'vote-btn vote-btn--n',
      'aria-pressed': String(value === 'neither'),
      onClick: () => onChange(value === 'neither' ? null : 'neither'),
    }, 'Neither')
  );
}

// ===== CH 01: READABILITY =====
export function renderReadabilityTest(sectionBody, { onUpdateStatus }) {
  const r = state.responses.ch01_readability;

  const rerender = () => {
    clear(sectionBody);

    const grid = h('div', { className: 'compare-grid compare-grid--asym' });
    ['A', 'B'].forEach((slot) => {
      const ratingKey = slot === 'A' ? 'ratingA' : 'ratingB';
      const col = h('div', { className: `read-box panel--${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
          h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot)),
          h('span', { className: 'mono muted', style: { fontSize: '0.66rem' } }, '16px / 1.68 + 13.5px dense')
        ),
        h('div', { className: `font-slot-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.9rem' } },
          h('h4', null, READABILITY_COPY.heading),
          h('p', null, READABILITY_COPY.shortPara),
          h('p', { className: 'long' }, READABILITY_COPY.longPara),
          h('p', { className: 'dense', style: { background: '#fff', border: '1px solid var(--rule)', padding: '0.75rem' } }, READABILITY_COPY.densePara)
        ),
        h('div', { className: 'mono muted', style: { fontSize: '0.64rem' } },
          `Public domain: ${READABILITY_COPY.headingCredit} · ${READABILITY_COPY.shortCredit} · ${READABILITY_COPY.longCredit}`
        ),
        h('div', { style: { borderTop: '1px solid var(--rule)', paddingTop: '0.75rem', display: 'grid', gap: '0.4rem' } },
          h('span', { className: 'mono muted', style: { fontSize: '0.66rem' } }, `COMFORT RATING — ${getDisplayLabel(slot)}`),
          h('div', { className: 'rating-strip' },
            READ_RATINGS.map((opt) =>
              h('button', {
                type: 'button',
                'aria-pressed': String(r[ratingKey] === opt.val),
                onClick: () => {
                  r[ratingKey] = opt.val;
                  if (r.ratingA && r.ratingB && r.preferred) onUpdateStatus('ch01_readability', 'done');
                  persistSession();
                  rerender();
                },
              }, opt.label)
            )
          )
        )
      );
      grid.appendChild(col);
    });

    sectionBody.appendChild(grid);

    sectionBody.appendChild(
      h('div', { className: 'panel', style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.8rem' } },
        h('div', null,
          h('strong', null, 'Which font would you rather read for ten minutes straight?'),
          h('div', { className: 'muted', style: { fontSize: '0.8rem' } }, 'Personal comfort preference — distinct from timed comprehension speed below.')
        ),
        abNeitherButtons({
          value: r.preferred,
          onChange: (v) => {
            r.preferred = v;
            onUpdateStatus('ch01_readability', v ? 'done' : 'pending');
            persistSession();
            rerender();
          },
        })
      )
    );
  };

  rerender();
}

// ===== CH 05: PERSONALITY TEST =====
export function renderPersonalityTest(sectionBody, { onUpdateStatus }) {
  const votes = state.responses.ch05_personality;
  let samplePhrase = 'Quiet confidence speaks louder than volume.';

  const rerender = () => {
    clear(sectionBody);

    const preview = h('div', { className: 'compare-grid compare-grid--tight' },
      ['A', 'B'].map((slot) =>
        h('div', { className: `cmp-${slot.toLowerCase()}`, style: { padding: '1rem' } },
          h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot)),
          h('div', { className: `font-slot-${slot.toLowerCase()}`, style: { fontSize: 'clamp(1.25rem, 2.2vw, 1.85rem)', lineHeight: '1.2', marginTop: '0.6rem' } }, samplePhrase)
        )
      )
    );

    const phraseInput = h('input', {
      type: 'text',
      className: 'input',
      value: samplePhrase,
      placeholder: 'Try your own phrase…',
      onInput: (e) => {
        samplePhrase = e.target.value || 'Quiet confidence speaks louder than volume.';
        sectionBody.querySelectorAll('.pers-live-copy').forEach((el) => (el.textContent = samplePhrase));
      },
    });
    preview.querySelectorAll('.font-slot-a, .font-slot-b').forEach((el) => el.classList.add('pers-live-copy'));

    sectionBody.appendChild(h('div', { className: 'field' }, h('label', null, 'Sample phrase for personality judgment'), phraseInput));
    sectionBody.appendChild(preview);

    const traitGrid = h('div', { className: 'trait-grid' });
    PERSONALITY_TRAITS.forEach((trait) => {
      traitGrid.appendChild(
        h('div', { className: 'trait-row' },
          h('span', { className: 'trait-row__label' }, trait.label),
          abNeitherButtons({
            value: votes[trait.id] || null,
            labelA: 'A',
            labelB: 'B',
            onChange: (v) => {
              if (v) votes[trait.id] = v;
              else delete votes[trait.id];
              const answered = Object.keys(votes).length;
              onUpdateStatus('ch05_personality', answered >= 6 ? 'done' : 'pending');
              persistSession();
              rerender();
            },
          })
        )
      );
    });
    sectionBody.appendChild(traitGrid);

    const answered = Object.keys(votes).length;
    if (answered >= 3) {
      const topTraits = PERSONALITY_TRAITS.slice(0, 10);
      const valA = topTraits.map((t) => (votes[t.id] === 'A' ? 90 : votes[t.id] === 'B' ? 25 : votes[t.id] === 'neither' ? 40 : 0));
      const valB = topTraits.map((t) => (votes[t.id] === 'B' ? 90 : votes[t.id] === 'A' ? 25 : votes[t.id] === 'neither' ? 40 : 0));

      const chartBox = h('div', { className: 'chart-wrap chart-wrap--tall' });
      const canvas = h('canvas');
      chartBox.appendChild(canvas);
      sectionBody.appendChild(
        h('div', { style: { display: 'grid', gap: '0.5rem' } },
          h('div', { className: 'mono muted', style: { fontSize: '0.7rem' } }, `LIVE PERCEPTION RADAR (${answered}/${PERSONALITY_TRAITS.length} TRAITS RATED — YOUR PERCEPTION, NOT UNIVERSAL PSYCHOLOGY)`),
          chartBox
        )
      );
      renderRadarChart(canvas, {
        labels: topTraits.map((t) => t.label),
        seriesA: { label: getDisplayLabel('A'), data: valA },
        seriesB: { label: getDisplayLabel('B'), data: valB },
      });
    }
  };

  rerender();
}

// ===== CH 06: LOGO BATTLE =====
export function renderLogoBattle(sectionBody, { onUpdateStatus }) {
  const logo = state.responses.ch06_logo;
  let tracking = 0.04;
  let caseMode = 'upper'; // 'upper' | 'lower' | 'title'
  let darkBg = false;

  const formatWord = (w) => {
    if (caseMode === 'upper') return w.toUpperCase();
    if (caseMode === 'lower') return w.toLowerCase();
    return w.replace(/\w\S*/g, (t) => t[0].toUpperCase() + t.slice(1).toLowerCase());
  };

  const rerender = () => {
    clear(sectionBody);

    const controls = h('div', { className: 'panel', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', alignItems: 'end' } },
      h('div', { className: 'field' },
        h('label', null, 'Custom Brand Name'),
        h('input', {
          type: 'text',
          className: 'input',
          maxlength: 28,
          value: logo.customBrand,
          onInput: (e) => {
            logo.customBrand = e.target.value || 'NOCTURNE';
            persistSession();
            sectionBody.querySelectorAll('.logo-live-mark').forEach((el) => (el.textContent = formatWord(logo.customBrand)));
          },
        })
      ),
      h('div', { className: 'field' },
        h('label', null, `Tracking (${tracking.toFixed(2)}em)`),
        h('input', {
          type: 'range',
          min: '-0.06',
          max: '0.28',
          step: '0.01',
          value: tracking,
          onInput: (e) => {
            tracking = Number(e.target.value);
            sectionBody.querySelectorAll('.logo-live-mark').forEach((el) => (el.style.letterSpacing = `${tracking}em`));
          },
        })
      ),
      h('div', { className: 'vote-bar' },
        ['upper', 'title', 'lower'].map((m) =>
          h('button', {
            type: 'button',
            className: 'vote-btn vote-btn--n',
            'aria-pressed': String(caseMode === m),
            onClick: () => { caseMode = m; rerender(); },
          }, m === 'upper' ? 'AA' : m === 'title' ? 'Aa' : 'aa')
        ),
        h('button', {
          type: 'button',
          className: 'vote-btn vote-btn--n',
          'aria-pressed': String(darkBg),
          onClick: () => { darkBg = !darkBg; rerender(); },
        }, darkBg ? 'Light' : 'Dark')
      )
    );
    sectionBody.appendChild(controls);

    // Quick preset chips
    const presets = h('div', { className: 'cat-chips' },
      BRAND_NAMES.map((bn) =>
        h('button', {
          type: 'button',
          className: 'chip',
          'aria-pressed': String(logo.customBrand.toUpperCase() === bn),
          onClick: () => { logo.customBrand = bn; persistSession(); rerender(); },
        }, bn)
      )
    );
    sectionBody.appendChild(presets);

    // Big side-by-side wordmark
    sectionBody.appendChild(
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('div', { className: `cmp-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.35rem' } },
            h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } }, getDisplayLabel(slot)),
            h('div', {
              className: `wordmark-card font-slot-${slot.toLowerCase()} logo-live-mark ${darkBg ? 'wordmark-card--dark' : ''}`,
              style: { letterSpacing: `${tracking}em` },
            }, formatWord(logo.customBrand))
          )
        )
      )
    );

    // 6 Brand contexts voting
    const ctxGrid = h('div', { className: 'brand-context-grid' });
    BRAND_CONTEXTS.forEach((ctx) => {
      ctxGrid.appendChild(
        h('div', { className: 'context-card' },
          h('div', { className: 'mono muted', style: { fontSize: '0.68rem', letterSpacing: '0.08em', textTransform: 'uppercase' } }, ctx.label),
          h('div', { className: 'compare-grid', style: { gap: '0.5rem' } },
            ['A', 'B'].map((slot) =>
              h('div', {
                className: `font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}`,
                style: { border: '1px solid var(--rule)', background: '#fff', padding: '0.75rem 0.5rem', textAlign: 'center', fontSize: '1.15rem', letterSpacing: '0.04em', overflowWrap: 'anywhere' },
              }, ctx.word)
            )
          ),
          abNeitherButtons({
            value: logo.votes[ctx.id] || null,
            onChange: (v) => {
              if (v) logo.votes[ctx.id] = v;
              else delete logo.votes[ctx.id];
              onUpdateStatus('ch06_logo', Object.keys(logo.votes).length >= 3 ? 'done' : 'pending');
              persistSession();
              rerender();
            },
          })
        )
      );
    });
    sectionBody.appendChild(ctxGrid);
  };

  rerender();
}

// ===== CH 07: POSTER BATTLE =====
export function renderPosterBattle(sectionBody, { onUpdateStatus }) {
  const posterState = state.responses.ch07_poster;

  const rerender = () => {
    clear(sectionBody);

    const wrap = h('div', { style: { display: 'grid', gap: '2rem' } });
    POSTERS.forEach((p) => {
      const block = h('div', { className: 'poster-block' },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' } },
          h('strong', { style: { fontSize: '1.05rem' } }, p.label),
          abNeitherButtons({
            value: posterState.votes[p.id] || null,
            onChange: (v) => {
              if (v) posterState.votes[p.id] = v;
              else delete posterState.votes[p.id];
              onUpdateStatus('ch07_poster', Object.keys(posterState.votes).length >= 2 ? 'done' : 'pending');
              persistSession();
              rerender();
            },
          })
        ),
        h('div', { className: 'poster-pair' },
          ['A', 'B'].map((slot) =>
            h('article', { className: `poster ${p.cls} font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
              h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                h('span', { className: 'poster__eyebrow poster__accent' }, p.eyebrow),
                h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot))
              ),
              h('h3', { className: 'poster__title' },
                p.titleLines.flatMap((line, i) => (i > 0 ? [h('br'), line] : [line]))
              ),
              h('div', { className: 'poster__footer' },
                h('span', null, p.footLeft),
                h('span', { className: 'poster__accent' }, p.footRight)
              )
            )
          )
        )
      );
      wrap.appendChild(block);
    });
    sectionBody.appendChild(wrap);
  };

  rerender();
}

// ===== CH 08: USE-CASE COMPETITION =====
export function renderUseCaseCompetition(sectionBody, { onUpdateStatus }) {
  const uc = state.responses.ch08_usecase;

  const rerender = () => {
    clear(sectionBody);

    const grid = h('div', { className: 'usecase-grid' });
    USE_CASES.forEach((item) => {
      grid.appendChild(
        h('div', { className: 'usecase-card' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            h('strong', { style: { fontSize: '0.96rem' } }, item.label),
            uc.votes[item.id] ? h('span', { className: 'tag' }, uc.votes[item.id] === 'neither' ? 'Tie' : getDisplayLabel(uc.votes[item.id])) : null
          ),
          h('div', { className: 'compare-grid', style: { gap: '0.5rem' } },
            ['A', 'B'].map((slot) =>
              h('div', { className: `usecase-preview usecase-preview--${item.tone} font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
                h('div', { style: { fontSize: '1.25rem', lineHeight: '1.1', fontWeight: '700' } }, item.headline),
                h('div', { style: { fontSize: '0.78rem', opacity: '0.82' } }, item.sub)
              )
            )
          ),
          abNeitherButtons({
            value: uc.votes[item.id] || null,
            onChange: (v) => {
              if (v) uc.votes[item.id] = v;
              else delete uc.votes[item.id];
              onUpdateStatus('ch08_usecase', Object.keys(uc.votes).length >= 6 ? 'done' : 'pending');
              persistSession();
              rerender();
            },
          })
        )
      );
    });
    sectionBody.appendChild(grid);
  };

  rerender();
}

// ===== CH 09: UI & MICROCOPY TEST =====
export function renderUITest(sectionBody, { onUpdateStatus }) {
  const ui = state.responses.ch09_ui;

  const rerender = () => {
    clear(sectionBody);

    const grid = h('div', { className: 'compare-grid' });
    ['A', 'B'].forEach((slot) => {
      grid.appendChild(
        h('div', { className: `cmp-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.4rem' } },
          h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } }, getDisplayLabel(slot)),
          h('div', { className: `ui-kit font-slot-${slot.toLowerCase()}` },
            h('div', { className: 'ui-kit__nav' },
              h('strong', null, 'Northline'),
              h('div', { className: 'ui-kit__nav-links' },
                h('span', null, 'Projects'), h('span', null, 'Metrics'), h('span', null, 'Billing')
              )
            ),
            h('div', { className: 'ui-kit__body' },
              h('div', { className: 'ui-kit__kpi' },
                h('div', { className: 'ui-kit__kpi-box' },
                  h('div', { style: { fontSize: '0.68rem', color: '#666' } }, 'ACTIVE'),
                  h('div', { style: { fontSize: '1.15rem', fontWeight: '700' } }, '1,284')
                ),
                h('div', { className: 'ui-kit__kpi-box' },
                  h('div', { style: { fontSize: '0.68rem', color: '#666' } }, 'UPTIME'),
                  h('div', { style: { fontSize: '1.15rem', fontWeight: '700' } }, '99.94%')
                ),
                h('div', { className: 'ui-kit__kpi-box' },
                  h('div', { style: { fontSize: '0.68rem', color: '#666' } }, 'LATENCY'),
                  h('div', { style: { fontSize: '1.15rem', fontWeight: '700' } }, '18 ms')
                )
              ),
              h('div', null,
                h('div', { style: { fontSize: '0.72rem', marginBottom: '0.2rem', color: '#444' } }, 'Work email'),
                h('div', { className: 'ui-fake-input' }, 'alex@northline'),
                h('div', { className: 'ui-fake-err' }, 'Enter a valid email address ending in a domain.')
              ),
              h('div', { className: 'ui-fake-toast' }, 'Saved changes to “Autumn Launch”. Synced 2 seconds ago.'),
              h('div', { className: 'ui-fake-price' },
                h('div', null,
                  h('div', { style: { fontWeight: '700', fontSize: '0.9rem' } }, 'Studio Plan'),
                  h('div', { style: { fontSize: '0.72rem', color: '#666' } }, 'Up to 12 seats · Shared specs')
                ),
                h('div', { style: { fontWeight: '700', fontSize: '1.15rem' } }, '$24/mo')
              ),
              h('div', { className: 'ui-kit__btn-row' },
                h('span', { className: 'ui-fake-btn' }, 'Deploy Build'),
                h('span', { className: 'ui-fake-btn ui-fake-btn--ghost' }, 'Preview'),
                h('span', { className: 'ui-fake-btn ui-fake-btn--ghost' }, 'Export CSV')
              )
            )
          )
        )
      );
    });
    sectionBody.appendChild(grid);

    const votePanel = h('div', { className: 'trait-grid' });
    UI_CRITERIA.forEach((c) => {
      votePanel.appendChild(
        h('div', { className: 'trait-row' },
          h('span', { className: 'trait-row__label' }, c.label),
          abNeitherButtons({
            value: ui.votes[c.id] || null,
            onChange: (v) => {
              if (v) ui.votes[c.id] = v;
              else delete ui.votes[c.id];
              onUpdateStatus('ch09_ui', Object.keys(ui.votes).length >= 3 ? 'done' : 'pending');
              persistSession();
              rerender();
            },
          })
        )
      );
    });
    sectionBody.appendChild(votePanel);
  };

  rerender();
}

// ===== CH 10: FIRST IMPRESSION & BLIND REVEAL =====
export function renderImpressionReveal(sectionBody, { onUpdateStatus, onReveal }) {
  const imp = state.responses.ch10_impression;

  const rerender = () => {
    clear(sectionBody);

    const stage = h('div', { className: 'blind-stage' },
      h('div', { style: { textAlign: 'center', display: 'grid', gap: '0.4rem' } },
        h('div', { className: 'mono', style: { fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--lime)' } }, 'FINAL GUT CHECK'),
        h('h3', { style: { margin: '0', fontSize: 'clamp(1.5rem, 3vw, 2.35rem)' } }, 'Which font would you pick without knowing anything about it?')
      ),
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) => {
          const selected = imp.vote === slot;
          return h('button', {
            type: 'button',
            className: `blind-card cmp-${slot.toLowerCase()}`,
            style: selected ? { borderColor: slot === 'A' ? 'var(--a-color)' : 'var(--b-color)', boxShadow: `6px 6px 0 ${slot === 'A' ? 'var(--a-color)' : 'var(--b-color)'}` } : {},
            onClick: () => {
              imp.vote = slot;
              imp.revealed = true;
              onUpdateStatus('ch10_impression', 'done');
              persistSession();
              if (onReveal) onReveal();
              rerender();
            },
          },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' } },
              h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot)),
              selected ? h('span', { className: 'tag tag--var' }, 'Chosen') : null
            ),
            h('div', { className: `blind-card__word font-slot-${slot.toLowerCase()}` }, 'Form meets feeling.'),
            h('div', { className: `font-slot-${slot.toLowerCase()}`, style: { fontSize: '1.05rem', color: 'var(--ink-soft)' } }, '0123456789 — AaBbCc')
          );
        })
      ),
      h('div', { style: { display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' } },
        h('button', {
          type: 'button',
          className: 'btn btn--ghost',
          style: { color: 'var(--paper)', borderColor: 'rgba(244,239,230,0.45)' },
          onClick: () => {
            imp.vote = 'neither';
            imp.revealed = true;
            onUpdateStatus('ch10_impression', 'done');
            persistSession();
            if (onReveal) onReveal();
            rerender();
          },
        }, 'Neither / Too close to call'),
        !isRevealed()
          ? h('button', {
              type: 'button',
              className: 'btn btn--lime',
              onClick: () => {
                imp.revealed = true;
                persistSession();
                if (onReveal) onReveal();
                rerender();
              },
            }, icon('eye'), 'Reveal Identities Now')
          : null
      )
    );

    if (isRevealed()) {
      const revealBox = h('div', { className: 'reveal-curtain' },
        h('div', { className: 'mono', style: { fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--lime)' } }, 'UNMASKED'),
        h('div', { className: 'compare-grid' },
          ['A', 'B'].map((slot) => {
            const f = slot === 'A' ? state.contestantA : state.contestantB;
            return h('div', { style: { border: '1px solid rgba(244,239,230,0.35)', padding: '1rem', display: 'grid', gap: '0.4rem' } },
              h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } }, `Corner ${slot}`),
              h('div', { className: `font-slot-${slot.toLowerCase()}`, style: { fontSize: 'clamp(1.6rem, 3vw, 2.5rem)', lineHeight: '1.05' } }, f.displayName || f.family || 'Unknown'),
              h('div', { className: 'mono', style: { fontSize: '0.7rem', color: 'rgba(244,239,230,0.78)' } },
                `${f.source === 'upload' ? 'Local Upload' : f.source === 'url' ? 'Direct URL' : 'Google Fonts'} · ${f.category || 'typeface'}${f.variable ? ' · Variable' : ''}`
              ),
              f.source === 'google' && f.family
                ? h('a', {
                    href: googleFontsPageUrl(f.family),
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    className: 'mono',
                    style: { fontSize: '0.7rem', color: 'var(--lime)', textDecoration: 'underline', marginTop: '0.25rem' },
                  }, 'View on Google Fonts ↗')
                : null
            );
          })
        )
      );
      stage.appendChild(revealBox);
    }

    sectionBody.appendChild(stage);
    refreshIcons(sectionBody);
  };

  rerender();
}
