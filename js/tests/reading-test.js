// CHALLENGE 02 — Speed Reading (randomized passages, independent timers, comprehension quiz)
import { READING_PASSAGES } from '../challenge-generator.js';
import { getDisplayLabel, persistSession, state } from '../state.js';
import { clear, formatTimeMs, h, icon, refreshIcons, round1, shuffle, toast } from '../utilities.js';

export function renderReadingTest(sectionBody, { onUpdateStatus }) {
  const rd = state.responses.ch02_reading;

  // Ensure randomized assignment persists for this battle session
  if (!rd.assignment) {
    const picked = shuffle(READING_PASSAGES).slice(0, 2);
    const first = Math.random() < 0.5 ? 'A' : 'B';
    rd.assignment = { A: picked[0].id, B: picked[1].id, first };
    persistSession();
  }

  const order = rd.assignment.first === 'A' ? ['A', 'B'] : ['B', 'A'];
  let activeTimer = null;

  const rerender = () => {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    clear(sectionBody);

    const intro = h('p', { className: 'muted', style: { margin: '0' } },
      `Order randomized (${getDisplayLabel(order[0])} first). Each font gets a different passage of roughly equal length so memory won’t bias the second run. Speed only helps if your comprehension holds up.`
    );

    const grid = h('div', { className: 'compare-grid' });

    order.forEach((slot) => {
      const slotData = rd[slot];
      const passage = READING_PASSAGES.find((p) => p.id === rd.assignment[slot]) || READING_PASSAGES[0];
      const isRunning = slotData.startMs && !slotData.endMs;
      const isGraded = slotData.accuracy !== null;
      const label = getDisplayLabel(slot);

      const card = h('div', { className: `reading-stage panel--${slot.toLowerCase()}` });
      card.appendChild(
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' } },
          h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, label),
          h('span', { className: 'mono muted', style: { fontSize: '0.7rem' } }, `${passage.wordCount} words · “${passage.title}”`)
        )
      );

      if (!slotData.startMs && !isGraded) {
        // Ready state
        card.appendChild(
          h('div', { style: { display: 'grid', gap: '0.75rem', padding: '1rem 0' } },
            h('p', { style: { margin: '0' } }, 'Press Start when you’re ready to read this passage naturally from start to finish.'),
            h('button', {
              type: 'button',
              className: `btn btn--${slot.toLowerCase()}`,
              onClick: () => {
                slotData.startMs = Date.now();
                persistSession();
                rerender();
              },
            }, icon('play'), `Start ${label} Passage`)
          )
        );
      } else if (isRunning) {
        // Active reading state
        const timerEl = h('span', { className: 'timer-display' }, formatTimeMs(Date.now() - slotData.startMs));
        activeTimer = setInterval(() => {
          if (!document.body.contains(timerEl)) {
            clearInterval(activeTimer);
            return;
          }
          timerEl.textContent = formatTimeMs(Date.now() - slotData.startMs);
        }, 250);

        card.appendChild(
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            h('span', { className: 'mono', style: { fontSize: '0.72rem' } }, 'READING…'),
            timerEl
          )
        );
        card.appendChild(
          h('div', { className: `reading-passage font-slot-${slot.toLowerCase()}` }, passage.text)
        );
        if (passage.author) {
          card.appendChild(
            h('div', { className: 'mono muted', style: { fontSize: '0.68rem' } }, `— ${passage.author}, ${passage.title} (${passage.year})`)
          );
        }
        card.appendChild(
          h('button', {
            type: 'button',
            className: 'btn btn--primary',
            onClick: () => {
              slotData.endMs = Date.now();
              slotData.durationMs = Math.max(2000, slotData.endMs - slotData.startMs);
              slotData.wpm = Math.round((passage.wordCount / (slotData.durationMs / 60000)));
              persistSession();
              rerender();
            },
          }, icon('check'), 'I Finished Reading')
        );
      } else if (!isGraded) {
        // Quiz state
        card.appendChild(
          h('div', { className: 'mono', style: { fontSize: '0.78rem' } },
            `Recorded time: ${formatTimeMs(slotData.durationMs)} (${slotData.wpm} WPM). Answer 3 quick checks:`
          )
        );

        const qWrap = h('div', { style: { display: 'grid', gap: '0.65rem' } });
        passage.questions.forEach((q, qi) => {
          const box = h('div', { className: 'mcq-card' },
            h('div', { style: { fontWeight: '700', fontSize: '0.92rem' } }, `${qi + 1}. ${q.prompt}`)
          );
          q.options.forEach((opt, oi) => {
            box.appendChild(
              h('label', { className: 'mcq-option' },
                h('input', {
                  type: 'radio',
                  name: `rq_${slot}_${q.id}`,
                  value: oi,
                  checked: slotData.answers[q.id] === oi,
                  onChange: () => {
                    slotData.answers[q.id] = oi;
                    persistSession();
                  },
                }),
                opt
              )
            );
          });
          qWrap.appendChild(box);
        });
        card.appendChild(qWrap);

        card.appendChild(
          h('button', {
            type: 'button',
            className: `btn btn--${slot.toLowerCase()}`,
            onClick: () => {
              const unanswered = passage.questions.filter((q) => slotData.answers[q.id] == null).length;
              if (unanswered > 0) {
                toast(`Answer all ${passage.questions.length} questions first.`, 'info');
                return;
              }
              let correct = 0;
              passage.questions.forEach((q) => {
                if (slotData.answers[q.id] === q.answer) correct++;
              });
              slotData.correct = correct;
              slotData.total = passage.questions.length;
              slotData.accuracy = round1((correct / passage.questions.length) * 100);
              persistSession();
              if (rd.A.accuracy !== null && rd.B.accuracy !== null) {
                onUpdateStatus('ch02_reading', 'done');
              } else {
                onUpdateStatus('ch02_reading', 'pending');
              }
              rerender();
            },
          }, icon('check-circle'), 'Submit Answers')
        );
      } else {
        // Graded summary
        card.appendChild(
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.6rem', alignSelf: 'start', alignContent: 'start' } },
            metricBox('TIME', formatTimeMs(slotData.durationMs)),
            metricBox('SPEED', `${slotData.wpm} WPM`),
            metricBox('ACCURACY', `${slotData.correct}/${slotData.total} (${slotData.accuracy}%)`)
          )
        );
        card.appendChild(
          h('button', {
            type: 'button',
            className: 'btn btn--ghost btn--sm',
            onClick: () => {
              rd[slot] = { startMs: null, endMs: null, durationMs: null, answers: {}, wpm: null, accuracy: null, correct: 0, total: 0 };
              onUpdateStatus('ch02_reading', 'pending');
              persistSession();
              rerender();
            },
          }, icon('rotate-ccw'), 'Redo this passage')
        );
      }

      grid.appendChild(card);
    });

    sectionBody.appendChild(intro);
    sectionBody.appendChild(grid);

    // Inline comparison summary when both are done
    if (rd.A.accuracy !== null && rd.B.accuracy !== null) {
      const maxWpm = Math.max(rd.A.wpm, rd.B.wpm, 1);
      const scoreA = round1(0.7 * rd.A.accuracy + 0.3 * ((rd.A.wpm / maxWpm) * 100));
      const scoreB = round1(0.7 * rd.B.accuracy + 0.3 * ((rd.B.wpm / maxWpm) * 100));
      sectionBody.appendChild(
        h('div', { className: 'panel', style: { display: 'grid', gap: '0.65rem' } },
          h('div', { className: 'mono', style: { fontSize: '0.72rem', fontWeight: '600' } }, 'SPEED READING SCORE (70% COMPREHENSION + 30% RELATIVE WPM)'),
          barRow(getDisplayLabel('A'), scoreA, 'a', `${rd.A.wpm} WPM · ${rd.A.accuracy}% acc`),
          barRow(getDisplayLabel('B'), scoreB, 'b', `${rd.B.wpm} WPM · ${rd.B.accuracy}% acc`)
        )
      );
    }

    refreshIcons(sectionBody);
  };

  rerender();
}

function metricBox(label, val) {
  return h('div', { style: { border: '1px solid var(--rule-strong)', background: '#fff', padding: '0.6rem' } },
    h('div', { className: 'mono muted', style: { fontSize: '0.62rem' } }, label),
    h('div', { className: 'mono', style: { fontSize: '1rem', fontWeight: '600', marginTop: '0.15rem' } }, val)
  );
}

function barRow(label, score, slot, detail) {
  return h('div', { style: { display: 'grid', gap: '0.25rem' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' } },
      h('strong', null, label),
      h('span', { className: 'mono', style: { fontSize: '0.76rem' } }, `${score}/100 · ${detail}`)
    ),
    h('div', { className: 'score-bar-track' },
      h('div', { className: `score-bar-fill score-bar-fill--${slot}`, style: { width: `${score}%` } })
    )
  );
}
