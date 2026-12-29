// Pure side-by-side Showcase renderers — zero quizzes, timers, votes, or scoring inputs.
import {
  BRAND_CONTEXTS,
  BRAND_NAMES,
  CONFUSABLE_GROUPS,
  NUMBER_LEDGER_ROWS,
  NUMBER_REAL_EXAMPLES,
  PERSONALITY_TRAITS,
  POSTERS,
  READABILITY_COPY,
  READING_PASSAGES,
  TINY_LADDER_COPY,
  TINY_SIZES,
  USE_CASES,
} from './challenge-generator.js';
import { googleFontsPageUrl } from './font-catalogue.js';
import {
  ensureFontReadyForMetrics,
  measureFontMetrics,
  renderMetricGuideCanvas,
  SAMPLE_PANGRAM,
  scoreAutomatedMetrics,
} from './font-metrics.js';
import {
  buildShowcaseBattleCard,
  downloadShowcaseBattleCardPng,
  renderShowcaseShareCardSection,
} from './showcase-extras.js';
import { getDisplayLabel, isRevealed, persistSession, state } from './state.js';
import { clear, h, icon, refreshIcons } from './utilities.js';

export const SHOWCASE_META = [
  { id: 'ch01_readability', num: '01', short: 'Read', title: 'Readability', subtitle: 'Headings, body rhythm, and dense copy side by side.' },
  { id: 'ch02_reading', num: '02', short: 'Col', title: 'Editorial Column', subtitle: 'The same long-form passage set like a magazine spread.' },
  { id: 'ch03_tiny', num: '03', short: 'Tiny', title: 'Tiny Text Scale', subtitle: 'From 18px down to 8px CSS pixels — watch where counters close up.' },
  { id: 'ch04_numbers', num: '04', short: 'Num', title: 'Numbers & Lookalikes', subtitle: 'Confusable pairs, real figures, ledger alignment, and lining styles.' },
  { id: 'ch_overlay', num: '05', short: 'Ovly', title: 'Onion-Skin Overlay', subtitle: 'Stack Font A directly over Font B on a shared baseline to see exact shape differences.' },
  { id: 'ch_darkmode', num: '06', short: 'Dark', title: 'Dark Mode & Contrast', subtitle: 'Light paper, pure dark OLED, brand accent, and low-contrast muted surfaces.' },
  { id: 'ch05_personality', num: '07', short: 'Mood', title: 'Voice & Mood Wall', subtitle: 'Fourteen personality words set identically in both faces.' },
  { id: 'ch06_logo', num: '08', short: 'Logo', title: 'Wordmark Lab', subtitle: 'Test casing, tracking, polarity, and six brand worlds.' },
  { id: 'ch07_poster', num: '09', short: 'Post', title: 'Poster Gallery', subtitle: 'Four balanced poster layouts — identical grids, spacing, and scale.' },
  { id: 'ch08_usecase', num: '10', short: 'Use', title: 'Twelve Briefs', subtitle: 'How each typeface shifts from horror to finance to minimalism.' },
  { id: 'ch09_ui', num: '11', short: 'UI', title: 'Interface Kit', subtitle: 'Nav bars, KPIs, errors, toasts, pricing, and buttons.' },
  { id: 'ch_mockups', num: '12', short: 'Mock', title: 'Mockups', subtitle: 'Lock screens, magazine pull-quotes, book pages, film titles, and code terminals.' },
  { id: 'ch_pairing', num: '13', short: 'Pair', title: 'Pairing Preview', subtitle: 'See how both fonts work together — heading plus body in both directions.' },
  { id: 'ch10_impression', num: '14', short: 'Info', title: 'Identities & Dossier', subtitle: 'Unmask both corners and inspect their metadata.' },
  { id: 'ch11_auto', num: '15', short: 'Lab', title: 'Automated Optical Check', subtitle: 'Objective geometry and pixel measurements computed live in your browser.' },
];

export function renderShowcaseReadability(body) {
  clear(body);
  body.appendChild(
    h('div', { className: 'compare-grid compare-grid--tight' },
      ['A', 'B'].map((slot) =>
        h('div', { className: `read-box panel--${slot.toLowerCase()} cmp-${slot.toLowerCase()}`, style: { border: 'none' } },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' } },
            h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot)),
            h('span', { className: 'mono muted', style: { fontSize: '0.66rem' } }, '16px / 1.68 + 13.5px dense')
          ),
          h('div', { className: `font-slot-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.9rem' } },
            h('h4', null, READABILITY_COPY.heading),
            h('p', null, READABILITY_COPY.shortPara),
            h('p', { className: 'long' }, READABILITY_COPY.longPara),
            h('p', { className: 'dense', style: { background: '#fff', border: '1px solid var(--rule)', padding: '0.75rem' } }, READABILITY_COPY.densePara)
          ),
          h('div', { className: 'mono muted', style: { fontSize: '0.64rem', borderTop: '1px solid var(--rule)', paddingTop: '0.5rem' } },
            `Public domain: ${READABILITY_COPY.headingCredit} · ${READABILITY_COPY.shortCredit} · ${READABILITY_COPY.longCredit}`
          )
        )
      )
    )
  );
}

export function renderShowcaseReadingColumn(body) {
  let idx = 0;
  const rerender = () => {
    clear(body);
    const passage = READING_PASSAGES[idx % READING_PASSAGES.length];

    body.appendChild(
      h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' } },
        h('span', { className: 'mono muted', style: { fontSize: '0.72rem' } }, `PASSAGE ${idx + 1}/${READING_PASSAGES.length} · “${passage.title}” · ${passage.wordCount} WORDS`),
        h('div', { className: 'cat-chips' },
          READING_PASSAGES.map((p, i) =>
            h('button', {
              type: 'button',
              className: 'chip',
              'aria-pressed': String(i === idx),
              onClick: () => { idx = i; rerender(); },
            }, p.title)
          )
        )
      )
    );

    body.appendChild(
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('article', { className: `panel panel--${slot.toLowerCase()} cmp-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.8rem', alignContent: 'start' } },
            h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } }, getDisplayLabel(slot)),
            h('div', { className: `font-slot-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.65rem' } },
              h('h3', { style: { margin: '0', fontSize: '1.5rem', lineHeight: '1.12' } }, passage.title),
              h('p', { style: { margin: '0', fontSize: '18px', lineHeight: '1.65', maxWidth: '58ch' } }, passage.text)
            ),
            passage.author
              ? h('div', { className: 'mono muted', style: { fontSize: '0.68rem', borderTop: '1px solid var(--rule)', paddingTop: '0.5rem' } },
                  `— ${passage.author}, ${passage.title} (${passage.year}) · Public domain`
                )
              : null
          )
        )
      )
    );
  };
  rerender();
}

export function renderShowcaseTinyText(body) {
  clear(body);
  body.appendChild(
    h('p', { className: 'muted', style: { margin: '0', fontSize: '0.9rem' } },
      'Identical copy, line-height, and CSS pixel sizes from 18px down to 8px. Screen DPI and zoom affect real-world sharpness.'
    )
  );
  const ladder = h('div', { className: 'size-ladder' });
  TINY_SIZES.forEach((px) => {
    ladder.appendChild(
      h('div', { className: 'size-step' },
        h('div', { className: 'size-step__label' }, `${px}px`),
        h('div', { className: 'size-step__cell size-step__cell--a font-slot-a cmp-a', style: { fontSize: `${px}px` } }, TINY_LADDER_COPY),
        h('div', { className: 'size-step__cell size-step__cell--b font-slot-b cmp-b', style: { fontSize: `${px}px` } }, TINY_LADDER_COPY)
      )
    );
  });
  body.appendChild(ladder);
}

export function renderShowcaseNumbers(body) {
  const nt = state.responses.ch04_numbers;
  const rerender = () => {
    clear(body);
    const tabCls = nt.tabularMode ? 'tabular-on' : 'tabular-off';

    body.appendChild(
      h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' } },
        h('span', { className: 'muted', style: { fontSize: '0.9rem' } }, 'Compare lookalike characters and switch between tabular lining and proportional/oldstyle numerals.'),
        h('div', { className: 'vote-bar' },
          h('button', {
            type: 'button',
            className: 'vote-btn vote-btn--n',
            'aria-pressed': String(Boolean(nt.tabularMode)),
            onClick: () => { nt.tabularMode = true; persistSession(); rerender(); },
          }, 'Tabular Lining'),
          h('button', {
            type: 'button',
            className: 'vote-btn vote-btn--n',
            'aria-pressed': String(!nt.tabularMode),
            onClick: () => { nt.tabularMode = false; persistSession(); rerender(); },
          }, 'Proportional / Oldstyle')
        )
      )
    );

    const matrix = h('div', { className: 'glyph-matrix' });
    CONFUSABLE_GROUPS.forEach((g) => {
      matrix.appendChild(
        h('div', { className: 'glyph-card' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' } },
            h('strong', { className: 'mono', style: { fontSize: '0.82rem' } }, g.label),
            h('span', { className: 'muted', style: { fontSize: '0.74rem' } }, g.note)
          ),
          h('div', { className: `glyph-card__pair ${tabCls}` },
            h('div', { className: 'font-slot-a cmp-a', style: { borderRight: '1px dashed var(--rule)', color: 'var(--a-deep)' } }, g.sample.split(' ')[0]),
            h('div', { className: 'font-slot-b cmp-b', style: { color: 'var(--b-deep)' } }, g.sample.split(' ')[0])
          )
        )
      );
    });
    body.appendChild(matrix);

    const realGrid = h('div', { className: 'compare-grid' });
    ['A', 'B'].forEach((slot) => {
      const box = h('div', { className: `panel panel--${slot.toLowerCase()} cmp-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.8rem' } },
        h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } }, getDisplayLabel(slot))
      );

      const kv = h('div', { className: `font-slot-${slot.toLowerCase()} ${tabCls}`, style: { display: 'grid', gap: '0.35rem' } });
      NUMBER_REAL_EXAMPLES.forEach((ex) => {
        kv.appendChild(
          h('div', { style: { display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--rule)', paddingBottom: '0.28rem', gap: '0.5rem' } },
            h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, ex.label),
            h('span', { style: { fontSize: '1.02rem' } }, ex.value)
          )
        );
      });
      box.appendChild(kv);

      const tbl = h('table', { className: `data-table font-slot-${slot.toLowerCase()} ${tabCls}` },
        h('thead', null,
          h('tr', null, h('th', null, 'Code'), h('th', null, 'Item'), h('th', { style: { textAlign: 'right' } }, 'Qty'), h('th', { style: { textAlign: 'right' } }, 'Amount'))
        ),
        h('tbody', null,
          NUMBER_LEDGER_ROWS.map((row) =>
            h('tr', null,
              h('td', null, row.code),
              h('td', null, row.desc),
              h('td', { className: 'num' }, row.qty),
              h('td', { className: 'num' }, row.amount)
            )
          )
        )
      );
      box.appendChild(h('div', { className: 'table-scroll' }, tbl));
      realGrid.appendChild(box);
    });
    body.appendChild(realGrid);
  };
  rerender();
}

export function renderShowcasePersonality(body) {
  clear(body);
  let samplePhrase = 'Quiet confidence speaks louder than volume.';

  const preview = h('div', { className: 'compare-grid compare-grid--tight' },
    ['A', 'B'].map((slot) =>
      h('div', { className: `cmp-${slot.toLowerCase()}`, style: { padding: '1rem' } },
        h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot)),
        h('div', { className: `font-slot-${slot.toLowerCase()} pers-sc-copy`, style: { fontSize: 'clamp(1.25rem, 2.2vw, 1.85rem)', lineHeight: '1.2', marginTop: '0.6rem' } }, samplePhrase)
      )
    )
  );

  body.appendChild(
    h('div', { className: 'field' },
      h('label', null, 'Try your own phrase'),
      h('input', {
        type: 'text',
        className: 'input',
        value: samplePhrase,
        placeholder: 'Type any phrase to compare tone…',
        onInput: (e) => {
          samplePhrase = e.target.value || 'Quiet confidence speaks louder than volume.';
          body.querySelectorAll('.pers-sc-copy').forEach((el) => (el.textContent = samplePhrase));
        },
      })
    )
  );
  body.appendChild(preview);

  const wall = h('div', { className: 'mood-wall' });
  PERSONALITY_TRAITS.forEach((trait) => {
    wall.appendChild(
      h('div', { className: 'mood-wall__row' },
        h('span', { className: 'mood-wall__word mood-wall__word--a font-slot-a cmp-a' }, trait.label),
        h('span', { className: 'mood-wall__word mood-wall__word--b font-slot-b cmp-b' }, trait.label)
      )
    );
  });
  body.appendChild(wall);
}

export function renderShowcaseLogos(body) {
  const logo = state.responses.ch06_logo;
  let tracking = 0.04;
  let caseMode = 'upper';
  let darkBg = false;

  const formatWord = (w) => {
    if (caseMode === 'upper') return w.toUpperCase();
    if (caseMode === 'lower') return w.toLowerCase();
    return w.replace(/\w\S*/g, (t) => t[0].toUpperCase() + t.slice(1).toLowerCase());
  };

  const rerender = () => {
    clear(body);
    body.appendChild(
      h('div', { className: 'panel', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', alignItems: 'end' } },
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
              body.querySelectorAll('.logo-sc-mark').forEach((el) => (el.textContent = formatWord(logo.customBrand)));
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
              body.querySelectorAll('.logo-sc-mark').forEach((el) => (el.style.letterSpacing = `${tracking}em`));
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
      )
    );

    body.appendChild(
      h('div', { className: 'cat-chips' },
        BRAND_NAMES.map((bn) =>
          h('button', {
            type: 'button',
            className: 'chip',
            'aria-pressed': String(logo.customBrand.toUpperCase() === bn),
            onClick: () => { logo.customBrand = bn; persistSession(); rerender(); },
          }, bn)
        )
      )
    );

    body.appendChild(
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('div', { className: `cmp-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.35rem' } },
            h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } }, getDisplayLabel(slot)),
            h('div', {
              className: `wordmark-card font-slot-${slot.toLowerCase()} logo-sc-mark ${darkBg ? 'wordmark-card--dark' : ''}`,
              style: { letterSpacing: `${tracking}em` },
            }, formatWord(logo.customBrand))
          )
        )
      )
    );

    const ctxGrid = h('div', { className: 'brand-context-grid' });
    BRAND_CONTEXTS.forEach((ctx) => {
      ctxGrid.appendChild(
        h('div', { className: 'context-card' },
          h('div', { className: 'mono muted', style: { fontSize: '0.68rem', letterSpacing: '0.08em', textTransform: 'uppercase' } }, ctx.label),
          h('div', { className: 'compare-grid', style: { gap: '0.5rem' } },
            ['A', 'B'].map((slot) =>
              h('div', {
                className: `font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}`,
                style: { border: '1px solid var(--rule)', background: '#fff', padding: '0.85rem 0.5rem', textAlign: 'center', fontSize: '1.15rem', letterSpacing: '0.04em', overflowWrap: 'anywhere' },
              }, ctx.word)
            )
          )
        )
      );
    });
    body.appendChild(ctxGrid);
  };
  rerender();
}

export function renderShowcasePosters(body) {
  clear(body);
  const wrap = h('div', { style: { display: 'grid', gap: '2rem' } });
  POSTERS.forEach((p) => {
    wrap.appendChild(
      h('div', { className: 'poster-block' },
        h('strong', { style: { fontSize: '1.05rem' } }, p.label),
        h('div', { className: 'poster-pair' },
          ['A', 'B'].map((slot) =>
            h('article', { className: `poster ${p.cls} font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
              h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' } },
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
      )
    );
  });
  body.appendChild(wrap);
}

export function renderShowcaseUseCases(body) {
  clear(body);
  const grid = h('div', { className: 'usecase-grid' });
  USE_CASES.forEach((item) => {
    grid.appendChild(
      h('div', { className: 'usecase-card' },
        h('strong', { style: { fontSize: '0.96rem' } }, item.label),
        h('div', { className: 'compare-grid', style: { gap: '0.5rem' } },
          ['A', 'B'].map((slot) =>
            h('div', { className: `usecase-preview usecase-preview--${item.tone} font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
              h('div', { style: { fontSize: '1.25rem', lineHeight: '1.1', fontWeight: '700' } }, item.headline),
              h('div', { style: { fontSize: '0.78rem', opacity: '0.82' } }, item.sub)
            )
          )
        )
      )
    );
  });
  body.appendChild(grid);
}

export function renderShowcaseUI(body) {
  clear(body);
  body.appendChild(
    h('div', { className: 'compare-grid' },
      ['A', 'B'].map((slot) =>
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
      )
    )
  );
}

export function renderShowcaseReveal(body, { onReveal }) {
  const rerender = () => {
    clear(body);
    if (!isRevealed()) {
      body.appendChild(
        h('div', { className: 'blind-stage', style: { textAlign: 'center', justifyItems: 'center' } },
          h('div', { className: 'mono', style: { fontSize: '0.72rem', letterSpacing: '0.14em', color: 'var(--lime)' } }, 'BLIND MODE ACTIVE'),
          h('h3', { style: { margin: '0', fontSize: 'clamp(1.5rem, 3vw, 2.35rem)' } }, 'Ready to see which two typefaces you just compared?'),
          h('button', {
            type: 'button',
            className: 'btn btn--lime btn--lg',
            onClick: () => {
              state.responses.ch10_impression.revealed = true;
              persistSession();
              if (onReveal) onReveal();
              rerender();
            },
          }, icon('eye'), 'Reveal Identities')
        )
      );
      refreshIcons(body);
      return;
    }

    body.appendChild(
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) => {
          const f = slot === 'A' ? state.contestantA : state.contestantB;
          const name = f.displayName || f.family || 'Unknown';
          return h('div', { className: `panel panel--${slot.toLowerCase()} cmp-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.55rem' } },
            h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } }, `Corner ${slot}`),
            h('h3', { className: `font-slot-${slot.toLowerCase()}`, style: { margin: '0', fontSize: 'clamp(1.7rem, 3vw, 2.5rem)', lineHeight: '1.05' } }, name),
            h('div', { className: 'mono muted', style: { fontSize: '0.72rem' } },
              `${f.source === 'upload' ? 'Local Upload' : f.source === 'url' ? 'Direct URL' : 'Google Fonts'} · ${f.category || 'typeface'}${f.variable ? ' · Variable' : ''}`
            ),
            h('div', { className: 'muted', style: { fontSize: '0.84rem' } },
              `Weights: ${f.weights?.length ? f.weights.join(', ') : 'Standard'}${f.italic ? ' · Italics available' : ''}`
            ),
            f.variable && f.axes?.length
              ? h('div', { className: 'mono muted', style: { fontSize: '0.68rem' } },
                  `Axes: ${f.axes.map((a) => `${a.tag} (${a.min}–${a.max})`).join(', ')}`
                )
              : null,
            f.source === 'google' && f.family
              ? h('a', {
                  href: googleFontsPageUrl(f.family),
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'btn btn--ghost btn--sm',
                  style: { justifySelf: 'start', marginTop: '0.25rem' },
                }, icon('external-link'), 'View on Google Fonts')
              : null
          );
        })
      )
    );
    refreshIcons(body);
  };
  rerender();
}

export function renderShowcaseAutoMetrics(body) {
  let activeRun = 0;
  const run = async () => {
    const token = ++activeRun;
    clear(body);
    body.appendChild(h('p', { className: 'mono muted', style: { margin: '0', fontSize: '0.76rem' } }, 'Loading exact cuts & measuring rendered glyphs on canvas…'));

    const [loadedA, loadedB] = await Promise.all([
      ensureFontReadyForMetrics(state.contestantA),
      ensureFontReadyForMetrics(state.contestantB),
    ]);
    if (token !== activeRun) return;

    const mA = measureFontMetrics(state.contestantA, { isLoaded: loadedA });
    const mB = measureFontMetrics(state.contestantB, { isLoaded: loadedB });
    const nameA = getDisplayLabel('A');
    const nameB = getDisplayLabel('B');
    const verdict = scoreAutomatedMetrics(mA, mB);
    const labelFor = (w) => (w === 'A' ? nameA : w === 'B' ? nameB : null);

    const winPill = (winner, { prefix = 'Winner', neutralText = null, tieText = 'Tie' } = {}) => {
      if (neutralText) {
        return h('span', { className: 'optical-win-pill optical-win-pill--neutral' }, neutralText);
      }
      if (winner === 'tie' || !winner) {
        return h('span', { className: 'optical-win-pill optical-win-pill--tie' }, tieText);
      }
      return h(
        'span',
        { className: `optical-win-pill optical-win-pill--${winner.toLowerCase()}` },
        `${prefix}: ${labelFor(winner)}`
      );
    };

    const wonLabels = (side) =>
      verdict.categories.filter((c) => c.winner === side).map((c) => c.label.toLowerCase());

    const formatList = (items) => {
      if (items.length === 0) return '';
      if (items.length === 1) return items[0];
      if (items.length === 2) return `${items[0]} and ${items[1]}`;
      return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
    };

    const verdictSummary = verdict.winner === 'tie'
      ? `Dead heat within ${verdict.diff} points (${verdict.winsA}–${verdict.winsB}, ${verdict.ties} ${verdict.ties === 1 ? 'tie' : 'ties'}). Pick whichever voice fits your layout.`
      : (() => {
          const lead = wonLabels(verdict.winner);
          const leadText = lead.length ? `Leads on ${formatList(lead)}.` : 'Edges ahead on the weighted optical total.';
          return `${leadText} Vertical span and ink density are style traits and not scored.`;
        })();

    clear(body);

    // Fallback notice if either font isn't genuinely loaded in document.fonts
    if (!mA.isLoaded || !mB.isLoaded) {
      const missing = [];
      if (!mA.isLoaded) missing.push(nameA);
      if (!mB.isLoaded) missing.push(nameB);
      body.appendChild(
        h('div', { className: 'callout callout--err' },
          `${missing.join(' and ')} did not report as loaded in the browser, so this verdict reflects the fallback face in that slot.`
        )
      );
    }

    // Automated Optical Winner Banner
    body.appendChild(
      h('div', { className: 'optical-verdict' },
        h('div', { className: 'optical-verdict__main' },
          h('div', { style: { minWidth: '0' } },
            h('span', { className: 'optical-verdict__stamp' },
              verdict.winner === 'tie' ? 'OPTICAL DRAW' : '★ AUTOMATED WINNER'
            ),
            h('h3', { className: 'optical-verdict__title' },
              verdict.winner === 'tie' ? `${nameA} & ${nameB}` : labelFor(verdict.winner)
            ),
            h('p', { className: 'optical-verdict__reason' }, verdictSummary)
          ),
          h('div', { className: 'optical-verdict__scores' },
            h('div', { className: `optical-vscore optical-vscore--a ${verdict.winner === 'A' ? 'is-winner' : ''}` },
              h('span', { className: 'optical-vscore__name' }, nameA),
              h('strong', { className: 'mono' }, `${verdict.totalA}`),
              h('small', { className: 'mono' }, `${verdict.winsA} won`)
            ),
            h('div', { className: `optical-vscore optical-vscore--b ${verdict.winner === 'B' ? 'is-winner' : ''}` },
              h('span', { className: 'optical-vscore__name' }, nameB),
              h('strong', { className: 'mono' }, `${verdict.totalB}`),
              h('small', { className: 'mono' }, `${verdict.winsB} won`)
            )
          )
        ),
        h('div', { className: 'optical-verdict__breakdown' },
          verdict.categories.map((cat) =>
            h('div', { className: 'optical-bchip' },
              h('div', { className: 'optical-bchip__top' },
                h('span', { className: 'mono' }, `${cat.label} (${cat.weight}%)`),
                h('strong', {
                  className: `mono optical-bchip__win ${cat.winner === 'A' ? 'is-a' : cat.winner === 'B' ? 'is-b' : ''}`,
                }, cat.winner === 'tie' ? 'Tie' : labelFor(cat.winner))
              ),
              h('div', { className: 'optical-bchip__vals mono' },
                h('span', null, `${cat.scoreA} vs ${cat.scoreB}`),
                h('span', { style: { opacity: '0.72' } }, `${cat.rawA} / ${cat.rawB}`)
              )
            )
          )
        ),
        h('div', { className: 'optical-verdict__foot' },
          h('span', { className: 'mono', style: { fontSize: '0.68rem', opacity: '0.72' } },
            verdict.winner === 'tie'
              ? 'Weighted score out of 100 · Δ ≤ 1.5 counts as a draw.'
              : `${labelFor(verdict.winner)} leads by ${verdict.diff} pts out of 100 (measured optics only, not aesthetic taste).`
          ),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.45rem' } },
            h('button', {
              type: 'button',
              className: 'btn btn--lime btn--sm',
              onClick: async (e) => {
                const btn = e.currentTarget;
                btn.disabled = true;
                const cardEl = body.querySelector('.share-card');
                if (cardEl) {
                  await downloadShowcaseBattleCardPng(cardEl, nameA, nameB);
                } else {
                  const temp = buildShowcaseBattleCard({ mA, mB, verdict, nameA, nameB });
                  temp.style.position = 'fixed';
                  temp.style.left = '-99999px';
                  document.body.appendChild(temp);
                  await downloadShowcaseBattleCardPng(temp, nameA, nameB);
                  temp.remove();
                }
                btn.disabled = false;
              },
            }, icon('download'), 'Card PNG'),
            h('button', {
              type: 'button',
              className: 'btn btn--ghost btn--sm',
              style: { color: 'var(--paper)', borderColor: 'rgba(244,239,230,0.4)' },
              onClick: () => run(),
            }, icon('refresh-cw'), 'Re-run')
          )
        )
      )
    );

    const cardsWrap = h('div', { className: 'optical-grid' });

    const metricCard = (title, desc, valA, valB, visualNode, { fullWidth = false, footnote = null, badge = null } = {}) =>
      h('article', { className: `optical-card ${fullWidth ? 'optical-card--full' : ''}` },
        h('div', { className: 'optical-card__head' },
          h('div', { style: { minWidth: '0', display: 'grid', gap: '0.3rem', justifyItems: 'start' } },
            h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' } },
              h('h3', { className: 'optical-card__title' }, title),
              badge
            ),
            h('p', { className: 'optical-card__desc' }, desc)
          ),
          h('div', { className: 'optical-card__stats' },
            h('div', { className: 'optical-stat optical-stat--a' },
              h('span', { className: 'optical-stat__label' }, nameA),
              h('strong', { className: 'mono' }, valA)
            ),
            h('div', { className: 'optical-stat optical-stat--b' },
              h('span', { className: 'optical-stat__label' }, nameB),
              h('strong', { className: 'mono' }, valB)
            )
          )
        ),
        visualNode,
        footnote ? h('div', { className: 'mono muted', style: { fontSize: '0.66rem' } }, footnote) : null
      );

    // 1. x-Height Ratio — true measured Canvas guides on shared baseline & scale
    const xHeightNote = (mA.isAllCapsLike || mB.isAllCapsLike)
      ? `Note: ${[mA.isAllCapsLike ? nameA : null, mB.isAllCapsLike ? nameB : null].filter(Boolean).join(' & ')} ${mA.isAllCapsLike && mB.isAllCapsLike ? 'appear' : 'appears'} all-caps or unicase (x ≈ H).`
      : null;

    cardsWrap.appendChild(
      metricCard(
        'x-Height Ratio',
        'Height of lowercase “x” compared to capital “H”. Both stages share the exact same scale and baseline.',
        mA.xHeightRatio != null ? `${mA.xHeightRatio}%` : '—',
        mB.xHeightRatio != null ? `${mB.xHeightRatio}%` : '—',
        h('div', { className: 'optical-visual optical-pair-row' },
          ['A', 'B'].map((slot) => {
            const isA = slot === 'A';
            const f = isA ? state.contestantA : state.contestantB;
            const otherF = isA ? state.contestantB : state.contestantA;
            const m = isA ? mA : mB;
            const om = isA ? mB : mA;
            const accent = isA ? '#E63B1E' : '#1B4DFF';
            return h('div', { className: `optical-guide-stage cmp-${slot.toLowerCase()}` },
              h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
              renderMetricGuideCanvas(f, otherF, m, om, { mode: 'xheight', accent })
            );
          })
        ),
        { footnote: xHeightNote, badge: winPill(verdict.byId.xheight?.winner, { prefix: 'Wins' }) }
      )
    );

    // 2. Vertical Span — neutral style trait (compact vs airy)
    const spanBadge = verdict.spanTrait.compact === 'tie'
      ? winPill(null, { neutralText: 'Style trait · Similar span' })
      : winPill(null, { neutralText: `More compact: ${labelFor(verdict.spanTrait.compact)}` });

    cardsWrap.appendChild(
      metricCard(
        'Vertical Span (em)',
        'Distance from the top of “h” to the bottom of “p” relative to font size. Taller spans need more line-height.',
        mA.verticalSpanEm != null ? `${mA.verticalSpanEm} em` : '—',
        mB.verticalSpanEm != null ? `${mB.verticalSpanEm} em` : '—',
        h('div', { className: 'optical-visual optical-pair-row' },
          ['A', 'B'].map((slot) => {
            const isA = slot === 'A';
            const f = isA ? state.contestantA : state.contestantB;
            const otherF = isA ? state.contestantB : state.contestantA;
            const m = isA ? mA : mB;
            const om = isA ? mB : mA;
            const accent = isA ? '#E63B1E' : '#1B4DFF';
            return h('div', { className: `optical-guide-stage cmp-${slot.toLowerCase()}` },
              h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
              renderMetricGuideCanvas(f, otherF, m, om, { mode: 'span', accent })
            );
          })
        ),
        {
          footnote: `Not scored · A: +${(mA.guides.hAscEm).toFixed(2)} / −${(mA.guides.pDescEm).toFixed(2)} em · B: +${(mB.guides.hAscEm).toFixed(2)} / −${(mB.guides.pDescEm).toFixed(2)} em`,
          badge: spanBadge,
        }
      )
    );

    // 3. Horizontal Width — proportional ruler bar + identical 24px pangram lines
    const maxSampleW = Math.max(mA.sampleWidthPx, mB.sampleWidthPx, 1);
    const widthDelta = Math.round(Math.abs(mA.sampleWidthPx - mB.sampleWidthPx) * 10) / 10;
    const widthPctA = Math.round((mA.sampleWidthPx / maxSampleW) * 1000) / 10;
    const widthPctB = Math.round((mB.sampleWidthPx / maxSampleW) * 1000) / 10;
    const widthNote = widthDelta <= 0.5
      ? 'Practically identical horizontal footprint at 24px.'
      : `${mA.sampleWidthPx < mB.sampleWidthPx ? nameA : nameB} is ${widthDelta}px (${Math.round((widthDelta / maxSampleW) * 1000) / 10}%) narrower across this line.`;

    cardsWrap.appendChild(
      metricCard(
        'Horizontal Width (24px)',
        'Total advance width of the same pangram at 24px. Tighter faces fit more words into navbars and narrow columns.',
        `${mA.sampleWidthPx} px`,
        `${mB.sampleWidthPx} px`,
        h('div', { className: 'optical-visual', style: { display: 'grid', gap: '0.65rem' } },
          h('div', { className: 'optical-ruler' },
            [
              { slot: 'A', label: nameA, px: mA.sampleWidthPx, pct: widthPctA },
              { slot: 'B', label: nameB, px: mB.sampleWidthPx, pct: widthPctB },
            ].map((row) =>
              h('div', { className: 'optical-ruler__row' },
                h('span', { className: 'mono muted', style: { fontSize: '0.66rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, row.label),
                h('div', { className: 'score-bar-track' },
                  h('div', { className: `score-bar-fill score-bar-fill--${row.slot.toLowerCase()}`, style: { width: `${row.pct}%` } })
                ),
                h('span', { className: 'mono', style: { fontSize: '0.7rem', textAlign: 'right' } }, `${row.pct}%`)
              )
            )
          ),
          ['A', 'B'].map((slot) =>
            h('div', { className: `optical-width-line cmp-${slot.toLowerCase()}` },
              h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
              h('span', { className: `optical-width-sample font-slot-${slot.toLowerCase()}` }, SAMPLE_PANGRAM)
            )
          )
        ),
        { fullWidth: true, footnote: widthNote, badge: winPill(verdict.byId.width?.winner, { prefix: 'Tighter' }) }
      )
    );

    // 4. Ink Density — neutral style trait (heavier vs lighter)
    const densityNote = (mA.inkDensityPct != null && mB.inkDensityPct != null)
      ? `Not scored · Continuous alpha coverage inside tight ink bounds (48px — A: ${mA.densityBoxW}×${mA.densityBoxH}px, B: ${mB.densityBoxW}×${mB.densityBoxH}px).`
      : null;
    const densityBadge = verdict.densityTrait.heavier === 'tie'
      ? winPill(null, { neutralText: 'Style trait · Similar weight' })
      : winPill(null, { neutralText: `Darker ink: ${labelFor(verdict.densityTrait.heavier)}` });

    cardsWrap.appendChild(
      metricCard(
        'Ink Density',
        'Dark-pixel coverage inside the exact dashed bounding box around “Hamburgefonstiv”. Higher density reads heavier and darker.',
        mA.inkDensityPct != null ? `${mA.inkDensityPct}%` : '—',
        mB.inkDensityPct != null ? `${mB.inkDensityPct}%` : '—',
        h('div', { className: 'optical-visual optical-pair-row' },
          ['A', 'B'].map((slot) => {
            const m = slot === 'A' ? mA : mB;
            return h('div', { className: `optical-density-box cmp-${slot.toLowerCase()}` },
              h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
              m.densityPreviewUrl
                ? h('img', {
                    src: m.densityPreviewUrl,
                    alt: `Measured ink bounding box for ${getDisplayLabel(slot)}`,
                    className: 'optical-density-img',
                  })
                : h('div', { className: `optical-density-word font-slot-${slot.toLowerCase()}` }, 'Hamburgefonstiv'),
              h('div', { className: 'optical-density-meter' },
                h('div', { className: 'score-bar-track' },
                  h('div', { className: `score-bar-fill score-bar-fill--${slot.toLowerCase()}`, style: { width: `${Math.min(100, m.inkDensityPct || 0)}%` } })
                ),
                h('span', { className: 'mono muted', style: { fontSize: '0.64rem' } }, `${m.inkDensityPct ?? '—'}% ink`)
              )
            );
          })
        ),
        { fullWidth: true, footnote: densityNote, badge: densityBadge }
      )
    );

    // 5. Tabular Numerals — LEFT-ALIGNED so width mismatch is unmistakably visible at the right edge!
    const describeTabular = (t) => {
      if (t.inherentlyFixed) return 'Always fixed-width (prop & tabular match)';
      if (t.switchedFromProp) return `Prop Δ ${t.propDiffPx}px → Tabular Δ ${t.diffPx}px`;
      return `Prop Δ ${t.propDiffPx}px · Tabular Δ ${t.diffPx}px`;
    };

    cardsWrap.appendChild(
      metricCard(
        'Tabular Numerals',
        'Compares “111111” and “888888” left-aligned with tabular-nums on. Both rows hit the dashed edge when supported.',
        mA.tabular.supported ? 'Aligned' : `Δ ${mA.tabular.diffPx}px`,
        mB.tabular.supported ? 'Aligned' : `Δ ${mB.tabular.diffPx}px`,
        h('div', { className: 'optical-visual optical-pair-row' },
          ['A', 'B'].map((slot) => {
            const t = slot === 'A' ? mA.tabular : mB.tabular;
            return h('div', { className: `optical-tabular-box tabular-on cmp-${slot.toLowerCase()}` },
              h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
              h('div', {
                className: `optical-tabular-stack font-slot-${slot.toLowerCase()} ${t.supported ? 'is-aligned' : 'is-uneven'}`,
              },
                h('span', { className: 'optical-tab-row' }, '111111'),
                h('span', { className: 'optical-tab-row' }, '888888')
              ),
              h('span', { className: 'mono muted', style: { fontSize: '0.62rem', marginTop: '0.2rem', textAlign: 'center' } }, describeTabular(t))
            );
          })
        ),
        { badge: winPill(verdict.byId.tabular?.winner, { prefix: 'Wins' }) }
      )
    );

    // 6. Weights / Italics / Variable Axes — reset fontVariationSettings so discrete weights render truthfully
    const axisNote = (mA.hasCustomAxes || mB.hasCustomAxes)
      ? 'Note: Custom variable slider values are active in specimen views; discrete weight chips below show native weight steps.'
      : null;

    cardsWrap.appendChild(
      metricCard(
        'Weights, Italics & VF',
        'Available weights, italic cuts, and variable axes reported for each typeface (single-file uploads list 1 cut).',
        `${mA.weightCount} wt · ${mA.hasItalic ? 'Ital' : 'No ital'}${mA.isVariable ? ` · VF(${mA.axisCount})` : ''}`,
        `${mB.weightCount} wt · ${mB.hasItalic ? 'Ital' : 'No ital'}${mB.isVariable ? ` · VF(${mB.axisCount})` : ''}`,
        h('div', { className: 'optical-visual optical-pair-row' },
          ['A', 'B'].map((slot) => {
            const f = slot === 'A' ? state.contestantA : state.contestantB;
            const wts = Array.isArray(f.weights) && f.weights.length ? f.weights.slice(0, 6) : [400];
            return h('div', { className: `optical-weights-box cmp-${slot.toLowerCase()}` },
              h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
              h('div', { className: 'optical-weight-strip' },
                wts.map((w) =>
                  h('span', { className: `optical-weight-chip font-slot-${slot.toLowerCase()}` },
                    h('span', { style: { fontWeight: String(w), fontStyle: 'normal', fontVariationSettings: 'normal' } }, 'Ag'),
                    h('small', { className: 'mono muted' }, String(w))
                  )
                ),
                f.italic
                  ? h('span', { className: `optical-weight-chip font-slot-${slot.toLowerCase()}` },
                      h('span', { style: { fontWeight: String(f.selectedWeight || 400), fontStyle: 'italic', fontVariationSettings: 'normal' } }, 'Ag'),
                      h('small', { className: 'mono muted' }, 'ital')
                    )
                  : null
              ),
              f.variable && Array.isArray(f.axes) && f.axes.length
                ? h('div', { className: 'mono muted', style: { fontSize: '0.6rem', textAlign: 'center', marginTop: '0.55rem' } },
                    `Axes: ${f.axes.map((a) => `${a.tag} ${a.min}–${a.max}`).join(' · ')}`
                  )
                : null
            );
          })
        ),
        { footnote: axisNote, badge: winPill(verdict.byId.family?.winner, { prefix: 'Wins' }) }
      )
    );

    body.appendChild(cardsWrap);

    // 7. Per-pair Lookalike Pixel Separation with live glyphs + exact normalized pixel-overlap silhouettes
    const pairGrid = h('div', { className: 'metrics-pair-grid' });
    const PAIR_TEXT = {
      '0O': '0O',
      '1Il': '1Il',
      '5S': '5S',
      '8B': '8B',
      '6G': '6G',
      '2Z': '2Z',
    };
    mA.pairScores.forEach((pA, i) => {
      const pB = mB.pairScores[i];
      const glyphTxt = PAIR_TEXT[pA.id] || pA.label;
      const pw = verdict.pairWinners[i];
      pairGrid.appendChild(
        h('div', { className: 'metrics-pair-card' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' } },
            h('strong', { className: 'mono', style: { fontSize: '0.76rem' } }, pA.label),
            winPill(pw, { prefix: 'Clearer', tieText: 'Tie' })
          ),
          h('div', { className: 'metrics-pair-visual' },
            h('div', { className: 'metrics-pair-cell cmp-a', style: { borderRight: '1px dashed var(--rule)' } },
              h('div', { className: 'metrics-pair-glyph font-slot-a', style: { color: 'var(--a-deep)' } }, glyphTxt),
              pA.overlayUrl
                ? h('img', {
                    src: pA.overlayUrl,
                    alt: `Overlap mask for ${pA.label} in ${nameA}`,
                    className: 'metrics-pair-overlay',
                  })
                : null
            ),
            h('div', { className: 'metrics-pair-cell cmp-b' },
              h('div', { className: 'metrics-pair-glyph font-slot-b', style: { color: 'var(--b-deep)' } }, glyphTxt),
              pB.overlayUrl
                ? h('img', {
                    src: pB.overlayUrl,
                    alt: `Overlap mask for ${pB.label} in ${nameB}`,
                    className: 'metrics-pair-overlay',
                  })
                : null
            )
          ),
          h('div', { className: 'metrics-mini-row' },
            h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, nameA),
            h('span', { className: 'mono', style: { fontSize: '0.74rem', fontWeight: '600' } }, `${pA.diffPct}%`)
          ),
          h('div', { className: 'score-bar-track' },
            h('div', { className: 'score-bar-fill score-bar-fill--a', style: { width: `${Math.min(100, pA.diffPct)}%` } })
          ),
          h('div', { className: 'metrics-mini-row', style: { marginTop: '0.2rem' } },
            h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, nameB),
            h('span', { className: 'mono', style: { fontSize: '0.74rem', fontWeight: '600' } }, `${pB.diffPct}%`)
          ),
          h('div', { className: 'score-bar-track' },
            h('div', { className: 'score-bar-fill score-bar-fill--b', style: { width: `${Math.min(100, pB.diffPct)}%` } })
          )
        )
      );
    });

    body.appendChild(
      h('div', { style: { display: 'grid', gap: '0.65rem' } },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.45rem' } },
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' } },
            h('strong', { style: { fontSize: '1.05rem' } }, 'Lookalike Glyph Separation'),
            winPill(verdict.byId.lookalikes?.winner, { prefix: 'Wins' })
          ),
          h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } },
            `${nameA}: ${mA.glyphDistinctionAvg}% avg · ${nameB}: ${mB.glyphDistinctionAvg}% avg (shared baseline & scale · 0% = identical, 100% = disjoint)`
          )
        ),
        h('div', { className: 'overlay-legend mono muted' },
          h('span', null, h('i', { className: 'legend-dot', style: { background: '#1C1C1A' } }), 'overlap'),
          h('span', null, h('i', { className: 'legend-dot', style: { background: '#E63B1E' } }), '1st glyph unique'),
          h('span', null, h('i', { className: 'legend-dot', style: { background: '#1B4DFF' } }), '2nd glyph unique'),
          h('span', null, h('i', { className: 'legend-dot', style: { background: '#137A48' } }), '3rd glyph (l)')
        ),
        pairGrid
      )
    );

    renderShowcaseShareCardSection(body, { mA, mB, verdict, nameA, nameB });

    refreshIcons(body);
  };

  run();
}
