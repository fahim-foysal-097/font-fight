// Additional Showcase-only interactive sections:
// Onion-Skin Overlay, Dark Mode & Contrast Survival, Real-World Mockups, Pairing Preview,
// and Shareable Showcase Battle Card (PNG export).
import { applyContestantCssVars } from './font-loader.js';
import { getDisplayLabel, state } from './state.js';
import { clear, h, icon, refreshIcons, sanitizeCsvOrFilename, toast } from './utilities.js';

const OVERLAY_PRESETS = [
  'Hamburgefonstiv',
  'Typography',
  'agxpH',
  'NOCTURNE',
  '0123456789',
  'AV To Wa',
];

/**
 * Onion-Skin Overlay View: Font A (vermilion) stacked directly on Font B (cobalt)
 * on the exact same baseline, size, and alignment.
 */
export function renderShowcaseOverlay(body) {
  let text = 'Hamburgefonstiv';
  let fontPx = 88;
  let opacity = 0.7;
  let offsetX = 0;
  let mode = 'both'; // 'both' | 'a' | 'b'
  let multiply = true;
  let showBaseline = true;

  clear(body);

  const stage = h('div', { className: 'onion-stage' });
  const layerWrap = h('div', { className: 'onion-layers' });
  const layerA = h('div', { className: 'onion-layer onion-layer--a font-slot-a', 'aria-hidden': 'false' }, text);
  const layerB = h('div', { className: 'onion-layer onion-layer--b font-slot-b', 'aria-hidden': 'false' }, text);
  const baseLine = h('div', { className: 'onion-baseline', 'aria-hidden': 'true' });

  layerWrap.append(baseLine, layerA, layerB);
  stage.appendChild(layerWrap);

  const readoutSize = h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, `${fontPx}px`);
  const readoutOp = h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, `${Math.round(opacity * 100)}%`);
  const readoutX = h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, `${offsetX}px`);

  const sync = () => {
    layerA.textContent = text;
    layerB.textContent = text;
    layerA.style.fontSize = `${fontPx}px`;
    layerB.style.fontSize = `${fontPx}px`;
    layerA.style.opacity = mode === 'b' ? '0' : (mode === 'a' ? '1' : String(opacity));
    layerB.style.opacity = mode === 'a' ? '0' : (mode === 'b' ? '1' : String(opacity));
    layerB.style.transform = `translateX(${offsetX}px)`;
    layerA.style.mixBlendMode = multiply && mode === 'both' ? 'multiply' : 'normal';
    layerB.style.mixBlendMode = multiply && mode === 'both' ? 'multiply' : 'normal';
    baseLine.style.display = showBaseline ? 'block' : 'none';
    readoutSize.textContent = `${fontPx}px`;
    readoutOp.textContent = `${Math.round(opacity * 100)}%`;
    readoutX.textContent = `${offsetX > 0 ? '+' : ''}${offsetX}px`;
  };

  // Controls bar
  const modeBtns = ['both', 'a', 'b'].map((m) =>
    h('button', {
      type: 'button',
      className: 'vote-btn vote-btn--n',
      'aria-pressed': String(mode === m),
      onClick: () => {
        mode = m;
        modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(['both', 'a', 'b'][i] === m)));
        sync();
      },
    }, m === 'both' ? 'Both' : getDisplayLabel(m.toUpperCase()))
  );

  const controls = h('div', { className: 'panel onion-controls' },
    h('div', { className: 'field' },
      h('label', null, 'Overlay text'),
      h('input', {
        type: 'text',
        className: 'input',
        value: text,
        maxlength: 32,
        placeholder: 'Type word or glyphs…',
        onInput: (e) => {
          text = e.target.value || ' ';
          sync();
        },
      })
    ),
    h('div', { className: 'field' },
      h('label', { style: { display: 'flex', justifyContent: 'space-between' } }, 'Size', readoutSize),
      h('input', {
        type: 'range',
        min: '36',
        max: '156',
        step: '2',
        value: String(fontPx),
        onInput: (e) => { fontPx = Number(e.target.value); sync(); },
      })
    ),
    h('div', { className: 'field' },
      h('label', { style: { display: 'flex', justifyContent: 'space-between' } }, 'Opacity', readoutOp),
      h('input', {
        type: 'range',
        min: '0.2',
        max: '1',
        step: '0.05',
        value: String(opacity),
        onInput: (e) => { opacity = Number(e.target.value); sync(); },
      })
    ),
    h('div', { className: 'field' },
      h('label', { style: { display: 'flex', justifyContent: 'space-between' } }, 'Shift B', readoutX),
      h('input', {
        type: 'range',
        min: '-48',
        max: '48',
        step: '1',
        value: String(offsetX),
        onInput: (e) => { offsetX = Number(e.target.value); sync(); },
      })
    )
  );

  const presetBar = h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' } },
    h('div', { className: 'cat-chips' },
      OVERLAY_PRESETS.map((p) =>
        h('button', {
          type: 'button',
          className: 'chip',
          onClick: () => {
            text = p;
            const inp = controls.querySelector('input[type="text"]');
            if (inp) inp.value = p;
            sync();
          },
        }, p)
      )
    ),
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' } },
      h('div', { className: 'vote-bar' }, modeBtns),
      h('button', {
        type: 'button',
        className: 'chip',
        'aria-pressed': String(multiply),
        onClick: (e) => {
          multiply = !multiply;
          e.currentTarget.setAttribute('aria-pressed', String(multiply));
          sync();
        },
      }, 'Multiply'),
      h('button', {
        type: 'button',
        className: 'chip',
        'aria-pressed': String(showBaseline),
        onClick: (e) => {
          showBaseline = !showBaseline;
          e.currentTarget.setAttribute('aria-pressed', String(showBaseline));
          sync();
        },
      }, 'Baseline')
    )
  );

  const legend = h('div', { className: 'overlay-legend mono muted' },
    h('span', null, h('i', { className: 'legend-dot', style: { background: 'var(--a-color)' } }), getDisplayLabel('A')),
    h('span', null, h('i', { className: 'legend-dot', style: { background: 'var(--b-color)' } }), getDisplayLabel('B')),
    h('span', null, h('i', { className: 'legend-dot', style: { background: '#26142A' } }), 'overlap (multiply)'),
    h('span', null, 'Tip: slide “Shift B” to compare stroke width or terminal shapes side by side.')
  );

  body.append(controls, presetBar, stage, legend);
  sync();
}

/**
 * Dark Mode & Contrast Survival: tests light, pure dark, brand color, and low-contrast muted surfaces.
 */
export function renderShowcaseDarkMode(body) {
  clear(body);

  const surfaces = [
    {
      id: 'light',
      label: 'Warm Paper',
      meta: '#FAF7F1 / #111110 · 17.5:1',
      cls: 'contrast-card--light',
    },
    {
      id: 'dark',
      label: 'Pure Dark Mode',
      meta: '#0B0B0A / #F4EFE6 · 17.3:1',
      cls: 'contrast-card--dark',
    },
    {
      id: 'accent',
      label: 'Corner Accent',
      meta: 'White on Vermilion / Cobalt',
      cls: 'contrast-card--accent',
    },
    {
      id: 'muted',
      label: 'Low-Contrast Muted',
      meta: '#EAE5DC / #6B645A · ~4.7:1',
      cls: 'contrast-card--muted',
    },
  ];

  const grid = h('div', { className: 'contrast-grid' });
  surfaces.forEach((surf) => {
    grid.appendChild(
      h('div', { className: 'contrast-block' },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.4rem' } },
          h('strong', { style: { fontSize: '0.98rem' } }, surf.label),
          h('span', { className: 'mono muted', style: { fontSize: '0.64rem' } }, surf.meta)
        ),
        h('div', { className: 'compare-grid', style: { gap: '0.65rem' } },
          ['A', 'B'].map((slot) =>
            h('article', {
              className: `contrast-card ${surf.cls} ${surf.id === 'accent' ? `contrast-card--accent-${slot.toLowerCase()}` : ''} font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}`,
            },
              h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' } },
                h('span', { className: 'contrast-tag' }, getDisplayLabel(slot)),
                h('span', { className: 'contrast-micro' }, '11px CAPTION · 2026')
              ),
              h('h4', { className: 'contrast-head' }, 'Thin hairlines break first in the dark.'),
              h('p', { className: 'contrast-body' },
                'Light-on-dark text glows slightly on OLED screens. Check whether counters stay open, strokes stay crisp, and small buttons remain effortless to scan.'
              ),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' } },
                h('span', { className: 'contrast-btn' }, 'Continue'),
                h('span', { className: 'contrast-btn contrast-btn--ghost' }, 'Details')
              )
            )
          )
        )
      )
    );
  });

  body.append(
    h('p', { className: 'muted', style: { margin: '0', fontSize: '0.9rem' } },
      'Fonts tuned for black ink on white paper often feel heavier, blurry, or fragile when inverted onto dark screens or low-contrast captions.'
    ),
    grid
  );
}

/**
 * Real-World Mockups: 5 art-directed balanced mockups side by side.
 */
export function renderShowcaseMockups(body) {
  clear(body);

  const mockups = [];

  // 1. Phone Lock-Screen Notification
  mockups.push(
    h('div', { className: 'mockup-block' },
      h('div', { className: 'mockup-head' },
        h('strong', null, 'Phone Lock Screen'),
        h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, 'Clock scale + glanceable alert copy')
      ),
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('div', { className: `mock-phone font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
            h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
            h('div', { className: 'mock-phone__top' },
              h('div', { className: 'mock-phone__date' }, 'Tuesday, 30 December'),
              h('div', { className: 'mock-phone__clock tabular-on' }, '09:41')
            ),
            h('div', { className: 'mock-phone__alerts' },
              h('div', { className: 'mock-notif' },
                h('div', { className: 'mock-notif__row' },
                  h('strong', null, 'Design Desk'),
                  h('span', null, '2m ago')
                ),
                h('div', { className: 'mock-notif__msg' }, 'Final print proofs are ready for review before 14:30.')
              ),
              h('div', { className: 'mock-notif' },
                h('div', { className: 'mock-notif__row' },
                  h('strong', null, 'Calendar'),
                  h('span', null, 'now')
                ),
                h('div', { className: 'mock-notif__msg' }, 'Type critique · Room 4B · 10:00–10:45')
              )
            )
          )
        )
      )
    )
  );

  // 2. Magazine Pull-Quote (real public-domain line: Oscar Wilde)
  mockups.push(
    h('div', { className: 'mockup-block' },
      h('div', { className: 'mockup-head' },
        h('strong', null, 'Magazine Pull-Quote'),
        h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, 'Display voice, smart quotes, attribution')
      ),
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('article', { className: `mock-mag font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
            h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
            h('div', { className: 'mock-mag__kicker' }, 'ISSUE 14 · ESSAYS'),
            h('blockquote', { className: 'mock-mag__quote' },
              '“The only way to get rid of a temptation is to yield to it.”'
            ),
            h('div', { className: 'mock-mag__attr' }, '— Oscar Wilde, The Picture of Dorian Gray (1890)')
          )
        )
      )
    )
  );

  // 3. Printed Book Page (Bram Stoker's Dracula excerpt)
  mockups.push(
    h('div', { className: 'mockup-block' },
      h('div', { className: 'mockup-head' },
        h('strong', null, 'Printed Book Page'),
        h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, 'Texture, grey value, reading comfort')
      ),
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('article', { className: `mock-book font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
            h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
            h('div', { className: 'mock-book__runhead' }, 'DRACULA'),
            h('div', { className: 'mock-book__chap' }, 'CHAPTER I'),
            h('p', { className: 'mock-book__body' },
              'Left Munich at 8:35 P.M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late. Buda-Pesth seems a wonderful place, from the glimpse which I got of it from the train and the little I could walk through the streets.'
            ),
            h('div', { className: 'mock-book__folio' }, '— 1 —')
          )
        )
      )
    )
  );

  // 4. Movie / Series Title Card (16:9 widescreen)
  mockups.push(
    h('div', { className: 'mockup-block' },
      h('div', { className: 'mockup-head' },
        h('strong', null, 'Movie Title Card'),
        h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, 'Atmospheric presence on cinema dark')
      ),
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('div', { className: `mock-cinema font-slot-${slot.toLowerCase()} cmp-${slot.toLowerCase()}` },
            h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
            h('span', { className: 'mock-cinema__top' }, 'A FILM BY NORTHLINE PICTURES'),
            h('div', { className: 'mock-cinema__title' }, 'THE LAST HARBOR'),
            h('span', { className: 'mock-cinema__bot' }, 'ONLY IN THEATERS · OCTOBER 2026')
          )
        )
      )
    )
  );

  // 5. Code & Terminal Snippet
  mockups.push(
    h('div', { className: 'mockup-block' },
      h('div', { className: 'mockup-head' },
        h('strong', null, 'Code & Terminal'),
        h('span', { className: 'mono muted', style: { fontSize: '0.68rem' } }, 'Punctuation, 0/O, 1/I/l, and alignment')
      ),
      h('div', { className: 'compare-grid' },
        ['A', 'B'].map((slot) =>
          h('div', { className: `mock-term cmp-${slot.toLowerCase()}` },
            h('span', { className: `optical-corner-tag optical-corner-tag--${slot.toLowerCase()}` }, slot),
            h('div', { className: 'mock-term__bar' },
              h('span', { className: 'term-dot term-dot--r' }),
              h('span', { className: 'term-dot term-dot--y' }),
              h('span', { className: 'term-dot term-dot--g' }),
              h('span', { className: 'mono', style: { fontSize: '0.62rem', opacity: '0.55', marginLeft: '0.35rem' } }, 'server.js')
            ),
            h('pre', { className: `mock-term__pre font-slot-${slot.toLowerCase()}` },
              h('span', { className: 'tk-dim' }, '$ '), h('span', null, 'node build.js --id=0O1Il\n'),
              h('span', { className: 'tk-k' }, 'const '), 'port = ', h('span', { className: 'tk-n' }, '8080'), '; ', h('span', { className: 'tk-c' }, '// local preview\n'),
              h('span', { className: 'tk-k' }, 'if '), '(err != ', h('span', { className: 'tk-n' }, 'null'), ') => ', h('span', { className: 'tk-s' }, '"retry[0]"'), ';\n',
              h('span', { className: 'tk-ok' }, '✓ Built 42 pages in 0.18s')
            )
          )
        )
      )
    )
  );

  body.appendChild(h('div', { style: { display: 'grid', gap: '1.75rem' } }, mockups));
}

/**
 * Pairing Preview ("Heading + Body"): tests whether A & B complement each other.
 */
export function renderShowcasePairing(body) {
  clear(body);

  const combos = [
    { id: 'ab', head: 'a', body: 'b', headLabel: getDisplayLabel('A'), bodyLabel: getDisplayLabel('B'), tag: 'A Heading + B Body' },
    { id: 'ba', head: 'b', body: 'a', headLabel: getDisplayLabel('B'), bodyLabel: getDisplayLabel('A'), tag: 'B Heading + A Body' },
  ];

  body.appendChild(
    h('p', { className: 'muted', style: { margin: '0', fontSize: '0.9rem' } },
      'Instead of pitting the two fonts against each other, test how they work as a team. Compare both directions in an editorial article and a product hero.'
    )
  );

  const grid = h('div', { className: 'compare-grid' });
  combos.forEach((c) => {
    grid.appendChild(
      h('div', { className: 'pairing-col' },
        h('div', { className: 'pairing-head' },
          h('strong', { style: { fontSize: '0.96rem' } }, c.tag),
          h('span', { className: 'mono muted', style: { fontSize: '0.66rem' } }, `H: ${c.headLabel} · B: ${c.bodyLabel}`)
        ),
        // Editorial Article card
        h('article', { className: 'pairing-article' },
          h('div', { className: `pairing-kicker font-slot-${c.body}` }, 'LONG READ · ARCHITECTURE'),
          h('h3', { className: `pairing-title font-slot-${c.head}` }, 'Cities built for walking age better than cities built for speed.'),
          h('p', { className: `pairing-lead font-slot-${c.body}` },
            'Every narrow alley, timber awning, and wide stoop was once an ordinary decision about shade, conversation, and daylight.'
          ),
          h('p', { className: `pairing-body font-slot-${c.body}` },
            'When streets slow down to the pace of footsteps, signage shrinks, doorways become invitations, and small shops can hold their own beside tall glass facades. Good typography follows the exact same rule: the headline draws you in from across the room, and the body lets you stay.'
          ),
          h('div', { className: `pairing-meta font-slot-${c.body}` },
            h('span', null, 'By M. Rahman'),
            h('span', null, '6 min read · Autumn Issue')
          )
        ),
        // Product / Event Hero card
        h('div', { className: 'pairing-hero' },
          h('span', { className: `pairing-hero__eyebrow font-slot-${c.body}` }, 'OPENING NIGHT · 14 NOVEMBER'),
          h('h4', { className: `pairing-hero__title font-slot-${c.head}` }, 'Form, Light & Stillness'),
          h('p', { className: `pairing-hero__sub font-slot-${c.body}` },
            'An independent exhibition of printed posters, specimen books, and kinetic lettering from twenty-four studios.'
          ),
          h('div', { className: 'pairing-hero__actions' },
            h('span', { className: `pairing-hero__btn font-slot-${c.body}` }, 'Reserve Pass'),
            h('span', { className: `pairing-hero__ghost font-slot-${c.body}` }, 'Read Program →')
          )
        )
      )
    );
  });

  body.appendChild(grid);
}

/**
 * 1-Click Shareable Battle Card (PNG) rendered directly inside Showcase Section 11 / Optical Check.
 * Captures cleanly via modern-screenshot at 2x resolution.
 */
export function buildShowcaseBattleCard({ mA, mB, verdict, nameA, nameB }) {
  const winnerLabel = verdict.winner === 'tie' ? 'OPTICAL DRAW' : (verdict.winner === 'A' ? nameA : nameB);
  const card = h('div', { className: 'share-card' });
  applyContestantCssVars(card, state.contestantA, state.contestantB);

  const statRow = (cat) =>
    h('div', { className: 'share-card__stat' },
      h('span', { className: 'share-card__stat-lbl mono' }, cat.label),
      h('div', { className: 'share-card__stat-bar' },
        h('span', { className: 'sc-val-a mono' }, cat.rawA),
        h('span', { className: `sc-win mono ${cat.winner === 'A' ? 'is-a' : cat.winner === 'B' ? 'is-b' : ''}` },
          cat.winner === 'tie' ? 'TIE' : (cat.winner === 'A' ? nameA : nameB)
        ),
        h('span', { className: 'sc-val-b mono' }, cat.rawB)
      )
    );

  card.append(
    h('div', { className: 'share-card__top' },
      h('div', { className: 'share-card__brand' },
        h('span', { className: 'sc-badge-a' }, 'A'),
        h('span', { className: 'sc-badge-b' }, 'B'),
        h('strong', null, 'THE FONT FIGHT')
      ),
      h('span', { className: 'mono share-card__mode' }, 'AUTOMATED OPTICAL CHECK')
    ),
    h('div', { className: 'share-card__versus' },
      h('div', { className: `share-card__fighter share-card__fighter--a ${verdict.winner === 'A' ? 'is-winner' : ''}` },
        h('div', { className: 'share-card__slot mono' }, 'CORNER A'),
        h('div', { className: 'share-card__glyph font-slot-a' }, 'Ag'),
        h('div', { className: 'share-card__name font-slot-a' }, nameA),
        h('div', { className: 'share-card__score mono' }, `${verdict.totalA}`, h('small', null, ' / 100'))
      ),
      h('div', { className: 'share-card__center' },
        h('span', { className: 'share-card__vs' }, 'VS'),
        h('span', { className: 'share-card__stamp mono' },
          verdict.winner === 'tie' ? 'DRAW' : 'WINNER'
        ),
        h('span', { className: 'share-card__winner-name mono' }, winnerLabel)
      ),
      h('div', { className: `share-card__fighter share-card__fighter--b ${verdict.winner === 'B' ? 'is-winner' : ''}` },
        h('div', { className: 'share-card__slot mono' }, 'CORNER B'),
        h('div', { className: 'share-card__glyph font-slot-b' }, 'Ag'),
        h('div', { className: 'share-card__name font-slot-b' }, nameB),
        h('div', { className: 'share-card__score mono' }, `${verdict.totalB}`, h('small', null, ' / 100'))
      )
    ),
    h('div', { className: 'share-card__stats' },
      verdict.categories.map(statRow)
    ),
    h('div', { className: 'share-card__foot mono' },
      h('span', null, `Lookalike avg: ${mA.glyphDistinctionAvg}% vs ${mB.glyphDistinctionAvg}% · x-height: ${mA.xHeightRatio ?? '—'}% vs ${mB.xHeightRatio ?? '—'}%`),
      h('span', null, 'fahimfoysal.pro.bd')
    )
  );

  return card;
}

export async function downloadShowcaseBattleCardPng(cardEl, nameA, nameB) {
  try {
    toast('Rendering battle card PNG…', 'info', 2200);
    const mod = await import('https://esm.run/modern-screenshot');
    const dataUrl = await mod.domToPng(cardEl, { backgroundColor: '#111110', scale: 2 });
    const a = document.createElement('a');
    a.download = `font-fight-card-${sanitizeCsvOrFilename(nameA)}-vs-${sanitizeCsvOrFilename(nameB)}.png`;
    a.href = dataUrl;
    a.click();
    toast('Downloaded battle card.', 'ok');
  } catch {
    toast('PNG export failed — check your connection and try again.', 'err');
  }
}

export function renderShowcaseShareCardSection(body, { mA, mB, verdict, nameA, nameB }) {
  const card = buildShowcaseBattleCard({ mA, mB, verdict, nameA, nameB });
  const btn = h('button', {
    type: 'button',
    className: 'btn btn--lime btn--sm',
    onClick: async () => {
      btn.disabled = true;
      await downloadShowcaseBattleCardPng(card, nameA, nameB);
      btn.disabled = false;
    },
  }, icon('download'), 'Download Battle Card PNG');

  body.appendChild(
    h('div', { className: 'share-card-panel' },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' } },
        h('div', null,
          h('strong', { style: { fontSize: '1.02rem' } }, 'Battle Card'),
          h('p', { className: 'muted', style: { margin: '0.15rem 0 0', fontSize: '0.82rem' } },
            'One-click PNG sized for posts, slide decks, or Discord.'
          )
        ),
        btn
      ),
      h('div', { className: 'share-card-scroll' }, card)
    )
  );
  refreshIcons(body);
}
