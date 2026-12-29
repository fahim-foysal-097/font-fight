// CHALLENGE 03 — Tiny Text Survival (18px -> 8px CSS px ladder + transcription test + decay curve)
import { generateTinyStrings, TINY_LADDER_COPY, TINY_SIZES } from '../challenge-generator.js';
import { getDisplayLabel, persistSession, state } from '../state.js';
import { clear, compareTranscription, h, icon, refreshIcons, toast } from '../utilities.js';
import { renderLineChart } from '../charts.js';

export function renderTinyTextTest(sectionBody, { onUpdateStatus }) {
  const tiny = state.responses.ch03_tiny;
  if (!tiny.rounds || !tiny.rounds.length) {
    tiny.rounds = generateTinyStrings();
    persistSession();
  }

  const rerender = () => {
    clear(sectionBody);

    sectionBody.appendChild(
      h('p', { className: 'muted', style: { margin: '0', fontSize: '0.9rem' } },
        'All sizes below are rendered in CSS pixels with identical line-height and copy. Screen DPI, browser zoom, and subpixel hinting shift how small text looks on your device.'
      )
    );

    // Visual ladder 18px -> 8px
    const ladder = h('div', { className: 'size-ladder' });
    TINY_SIZES.forEach((px) => {
      ladder.appendChild(
        h('div', { className: 'size-step' },
          h('div', { className: 'size-step__label' }, `${px}px`),
          h('div', {
            className: 'size-step__cell size-step__cell--a font-slot-a cmp-a',
            style: { fontSize: `${px}px` },
          }, TINY_LADDER_COPY),
          h('div', {
            className: 'size-step__cell size-step__cell--b font-slot-b cmp-b',
            style: { fontSize: `${px}px` },
          }, TINY_LADDER_COPY)
        )
      );
    });
    sectionBody.appendChild(ladder);

    // Interactive transcription rounds
    const lab = h('div', { className: 'panel', style: { display: 'grid', gap: '1rem' } },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' } },
        h('div', null,
          h('strong', null, 'Transcription Survival Check'),
          h('div', { className: 'muted', style: { fontSize: '0.84rem' } }, 'Type exactly what you see at 12px, 10px, and 8px (include the hyphen).')
        ),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: () => {
            tiny.rounds = generateTinyStrings();
            onUpdateStatus('ch03_tiny', 'pending');
            persistSession();
            rerender();
          },
        }, icon('shuffle'), 'New Strings')
      )
    );

    tiny.rounds.forEach((round, idx) => {
      const row = h('div', { style: { display: 'grid', gap: '0.65rem', borderTop: '1px solid var(--rule)', paddingTop: '0.85rem' } },
        h('div', { className: 'mono', style: { fontSize: '0.7rem', fontWeight: '600' } }, `ROUND ${idx + 1} · ${round.size} CSS PX`)
      );
      const pair = h('div', { className: 'compare-grid' });

      ['A', 'B'].forEach((slot) => {
        const target = slot === 'A' ? round.targetA : round.targetB;
        const typedKey = slot === 'A' ? 'typedA' : 'typedB';
        const accKey = slot === 'A' ? 'accA' : 'accB';
        const input = h('input', {
          type: 'text',
          className: 'input mono',
          placeholder: 'Type characters…',
          value: round[typedKey] || '',
          autocomplete: 'off',
          spellcheck: 'false',
          onInput: (e) => {
            round[typedKey] = e.target.value;
            persistSession();
          },
        });

        const cell = h('div', { className: `cmp-${slot.toLowerCase()}`, style: { display: 'grid', gap: '0.4rem' } },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, getDisplayLabel(slot)),
            round[accKey] !== null
              ? h('span', { className: `tag ${round[accKey] >= 85 ? 'tag--ok' : round[accKey] >= 50 ? 'tag--warn' : 'tag--err'}` }, `${round[accKey]}%`)
              : null
          ),
          h('div', {
            className: `font-slot-${slot.toLowerCase()}`,
            style: {
              fontSize: `${round.size}px`,
              lineHeight: '1.3',
              padding: '0.9rem 0.75rem',
              background: '#fff',
              border: '1px solid var(--rule)',
              userSelect: 'none',
              letterSpacing: '0.02em',
            },
          }, target),
          input
        );
        pair.appendChild(cell);
      });

      row.appendChild(pair);
      lab.appendChild(row);
    });

    lab.appendChild(
      h('div', { style: { display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' } },
        h('button', {
          type: 'button',
          className: 'btn btn--primary',
          onClick: () => {
            const hasAny = tiny.rounds.some((r) => (r.typedA || '').trim() || (r.typedB || '').trim());
            if (!hasAny) {
              toast('Type at least one string before scoring.', 'info');
              return;
            }
            tiny.rounds.forEach((r) => {
              const resA = compareTranscription(r.targetA, r.typedA || '', { caseSensitive: false });
              const resB = compareTranscription(r.targetB, r.typedB || '', { caseSensitive: false });
              r.accA = resA.accuracy;
              r.accB = resB.accuracy;
              r.resA = resA;
              r.resB = resB;
            });
            persistSession();
            onUpdateStatus('ch03_tiny', 'done');
            rerender();
          },
        }, icon('check'), 'Score Tiny Text'),
        hasScores(tiny.rounds)
          ? h('span', { className: 'mono muted', style: { fontSize: '0.76rem' } },
              `Avg — ${getDisplayLabel('A')}: ${avg(tiny.rounds, 'accA')}% · ${getDisplayLabel('B')}: ${avg(tiny.rounds, 'accB')}%`
            )
          : null
      )
    );

    sectionBody.appendChild(lab);

    if (hasScores(tiny.rounds)) {
      const chartBox = h('div', { className: 'chart-wrap' });
      const canvas = h('canvas');
      chartBox.appendChild(canvas);
      sectionBody.appendChild(chartBox);

      renderLineChart(canvas, {
        labels: tiny.rounds.map((r) => `${r.size}px`),
        seriesA: { label: getDisplayLabel('A'), data: tiny.rounds.map((r) => r.accA) },
        seriesB: { label: getDisplayLabel('B'), data: tiny.rounds.map((r) => r.accB) },
        yLabel: 'Recognition Accuracy (%)',
      });
    }

    refreshIcons(sectionBody);
  };

  rerender();
}

function hasScores(rounds) {
  return rounds.some((r) => r.accA !== null && r.accB !== null);
}

function avg(rounds, key) {
  const vals = rounds.map((r) => r[key]).filter((v) => typeof v === 'number');
  if (!vals.length) return 0;
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
}
