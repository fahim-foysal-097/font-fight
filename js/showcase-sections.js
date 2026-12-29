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
import { getDisplayLabel, isRevealed, persistSession, state } from './state.js';
import { clear, h, icon, refreshIcons } from './utilities.js';

export const SHOWCASE_META = [
  { id: 'ch01_readability', num: '01', short: 'Read', title: 'Readability', subtitle: 'Headings, body rhythm, and dense copy side by side.' },
  { id: 'ch02_reading', num: '02', short: 'Col', title: 'Editorial Column', subtitle: 'The same long-form passage set like a magazine spread.' },
  { id: 'ch03_tiny', num: '03', short: 'Tiny', title: 'Tiny Text Scale', subtitle: 'From 18px down to 8px CSS pixels — watch where counters close up.' },
  { id: 'ch04_numbers', num: '04', short: 'Num', title: 'Numbers & Lookalikes', subtitle: 'Confusable pairs, real figures, ledger alignment, and lining styles.' },
  { id: 'ch05_personality', num: '05', short: 'Mood', title: 'Voice & Mood Wall', subtitle: 'Fourteen personality words set identically in both faces.' },
  { id: 'ch06_logo', num: '06', short: 'Logo', title: 'Wordmark Lab', subtitle: 'Test casing, tracking, polarity, and six brand worlds.' },
  { id: 'ch07_poster', num: '07', short: 'Post', title: 'Poster Gallery', subtitle: 'Four balanced poster layouts — identical grids, spacing, and scale.' },
  { id: 'ch08_usecase', num: '08', short: 'Use', title: 'Twelve Briefs', subtitle: 'How each typeface shifts from horror to finance to minimalism.' },
  { id: 'ch09_ui', num: '09', short: 'UI', title: 'Interface Kit', subtitle: 'Nav bars, KPIs, errors, toasts, pricing, and buttons.' },
  { id: 'ch10_impression', num: '10', short: 'Info', title: 'Identities & Dossier', subtitle: 'Unmask both corners and inspect their metadata.' },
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
