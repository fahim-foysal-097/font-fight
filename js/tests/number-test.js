// CHALLENGE 04 — Number & Glyph Test (confusable pairs, real contexts, tabular toggle, transcription)
import {
  CONFUSABLE_GROUPS,
  generateGlyphTestItems,
  NUMBER_LEDGER_ROWS,
  NUMBER_REAL_EXAMPLES,
} from '../challenge-generator.js';
import { getDisplayLabel, persistSession, state } from '../state.js';
import { clear, compareTranscription, h, icon, refreshIcons, toast } from '../utilities.js';
import { renderBarChart } from '../charts.js';

export function renderNumberTest(sectionBody, { onUpdateStatus }) {
  const nt = state.responses.ch04_numbers;
  if (!nt.items || !nt.items.length) {
    nt.items = generateGlyphTestItems();
    persistSession();
  }

  const rerender = () => {
    clear(sectionBody);

    // Tabular vs Proportional toggle bar
    const tabCls = nt.tabularMode ? 'tabular-on' : 'tabular-off';
    const topBar = h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' } },
      h('span', { className: 'muted', style: { fontSize: '0.9rem' } }, 'Compare lookalike characters and toggle numeric lining/spacing support.'),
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
    );
    sectionBody.appendChild(topBar);

    // Confusable pairs grid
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
    sectionBody.appendChild(matrix);

    // Realistic figures + financial ledger side-by-side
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
    sectionBody.appendChild(realGrid);

    // Interactive case-sensitive glyph transcription
    const quiz = h('div', { className: 'panel', style: { display: 'grid', gap: '0.9rem' } },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' } },
        h('div', null,
          h('strong', null, 'Glyph Distinction Quiz (case-sensitive)'),
          h('div', { className: 'muted', style: { fontSize: '0.84rem' } }, 'Distinguish zero vs O, one vs I vs l, five vs S, eight vs B, six vs G, and two vs Z.')
        ),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: () => {
            nt.items = generateGlyphTestItems();
            onUpdateStatus('ch04_numbers', 'pending');
            persistSession();
            rerender();
          },
        }, icon('rotate-ccw'), 'Reset Quiz')
      )
    );

    const rows = h('div', { style: { display: 'grid', gap: '0.75rem' } });
    nt.items.forEach((it) => {
      rows.appendChild(
        h('div', { style: { borderTop: '1px solid var(--rule)', paddingTop: '0.7rem', display: 'grid', gap: '0.5rem' } },
          h('div', { className: 'mono', style: { fontSize: '0.68rem', fontWeight: '600' } }, it.group),
          h('div', { className: 'compare-grid' },
            ['A', 'B'].map((slot) => {
              const tKey = slot === 'A' ? 'typedA' : 'typedB';
              const aKey = slot === 'A' ? 'accA' : 'accB';
              return h('div', { className: `cmp-${slot.toLowerCase()}`, style: { display: 'flex', alignItems: 'center', gap: '0.65rem' } },
                h('div', {
                  className: `font-slot-${slot.toLowerCase()} ${tabCls}`,
                  style: {
                    fontSize: '1.35rem',
                    padding: '0.35rem 0.65rem',
                    border: '1px solid var(--ink)',
                    background: '#fff',
                    userSelect: 'none',
                    letterSpacing: '0.06em',
                    minWidth: '115px',
                    textAlign: 'center',
                  },
                }, it.target),
                h('input', {
                  type: 'text',
                  className: 'input mono',
                  placeholder: `${getDisplayLabel(slot)}…`,
                  value: it[tKey] || '',
                  autocomplete: 'off',
                  spellcheck: 'false',
                  onInput: (e) => {
                    it[tKey] = e.target.value;
                    persistSession();
                  },
                }),
                it[aKey] !== null
                  ? h('span', { className: `tag ${it[aKey] === 100 ? 'tag--ok' : 'tag--warn'}` }, `${it[aKey]}%`)
                  : null
              );
            })
          )
        )
      );
    });
    quiz.appendChild(rows);

    quiz.appendChild(
      h('button', {
        type: 'button',
        className: 'btn btn--primary',
        style: { justifySelf: 'start' },
        onClick: () => {
          const hasAny = nt.items.some((it) => (it.typedA || '').trim() || (it.typedB || '').trim());
          if (!hasAny) {
            toast('Type at least one glyph sequence before scoring.', 'info');
            return;
          }
          nt.items.forEach((it) => {
            it.resA = compareTranscription(it.target, it.typedA || '', { caseSensitive: true });
            it.resB = compareTranscription(it.target, it.typedB || '', { caseSensitive: true });
            it.accA = it.resA.accuracy;
            it.accB = it.resB.accuracy;
          });
          persistSession();
          onUpdateStatus('ch04_numbers', 'done');
          rerender();
        },
      }, icon('check'), 'Score Glyph Test')
    );

    sectionBody.appendChild(quiz);

    if (nt.items.some((i) => i.accA !== null && i.accB !== null)) {
      const box = h('div', { className: 'chart-wrap' });
      const canvas = h('canvas');
      box.appendChild(canvas);
      sectionBody.appendChild(box);
      renderBarChart(canvas, {
        labels: nt.items.map((i) => i.group),
        seriesA: { label: getDisplayLabel('A'), data: nt.items.map((i) => i.accA) },
        seriesB: { label: getDisplayLabel('B'), data: nt.items.map((i) => i.accB) },
        yLabel: 'Accuracy (%)',
      });
    }

    refreshIcons(sectionBody);
  };

  rerender();
}
