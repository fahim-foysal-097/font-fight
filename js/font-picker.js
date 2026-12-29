// Step 2: Asymmetric Contestant A vs Contestant B Setup View
import { CATEGORIES, loadCatalogue, pickRandomFont, pickRandomPair, searchFonts } from './font-catalogue.js';
import {
  applyContestantCssVars,
  getSessionFontBlob,
  loadFontFromDirectUrl,
  loadGoogleFontFull,
  loadGoogleFontPreview,
  loadUploadedFontFile,
} from './font-loader.js';
import { createEmptySlot, persistSession, resetBattleProgress, savePrefs, state, swapContestantsState } from './state.js';
import { fontDB, localStore } from './storage.js';
import { buildShareUrl } from './sharing.js';
import { chooseBattleModeDialog, clear, debounce, h, icon, refreshIcons, toast } from './utilities.js';

const panelTabs = { A: 'google', B: 'google' };
const panelSearch = { A: '', B: '' };
const panelCategory = { A: 'all', B: 'all' };

function isCurrentSelection(key, selection) {
  return state[key] === selection;
}

export async function renderSetupView(container, { navigate, shareNotice = null }) {
  clear(container);

  const page = h('div', { className: 'setup-page view-enter' });
  container.appendChild(page);

  // Loading catalogue shell
  page.appendChild(h('p', { className: 'mono muted' }, 'Loading font catalogue…'));

  try {
    await loadCatalogue();
  } catch {
    clear(page);
    page.appendChild(
      h('div', { className: 'callout callout--err' },
        'Could not load the bundled Google Fonts catalogue. You can still upload your own font files (.woff2, .woff, .ttf, .otf) below.'
      )
    );
  }

  const draw = () => {
    clear(page);
    applyContestantCssVars(page, state.contestantA, state.contestantB);

    // Page header
    page.appendChild(
      h('div', { className: 'page-head' },
        h('div', null,
          h('div', { className: 'mono muted', style: { fontSize: '0.72rem', letterSpacing: '0.12em' } }, 'MATCHUP SETUP'),
          h('h1', null, 'Choose both corners.')
        ),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' } },
          h('label', { className: 'toggle-row', title: 'Hides real font names until Challenge 10 / Verdict' },
            h('input', {
              type: 'checkbox',
              checked: state.blindMode,
              onChange: (e) => {
                state.blindMode = e.target.checked;
                savePrefs();
                persistSession();
                draw();
              },
            }),
            'Blind Mode'
          )
        )
      )
    );

    if (shareNotice) {
      page.appendChild(h('div', { className: 'callout' }, shareNotice));
    }

    // Toolbar
    page.appendChild(
      h('div', { className: 'setup-toolbar' },
        h('button', {
          type: 'button',
          className: 'btn btn--lime btn--sm',
          onClick: async () => {
            const [fa, fb] = pickRandomPair();
            await Promise.all([selectGoogleFont('A', fa), selectGoogleFont('B', fb)]);
            toast('Fresh random pairing loaded.', 'ok');
            draw();
          },
        }, icon('shuffle'), 'Randomize Both'),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: () => {
            swapContestantsState();
            draw();
          },
        }, icon('arrow-left-right'), 'Swap A ↔ B'),
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          onClick: async () => {
            const { url, hasUpload } = buildShareUrl({
              fontA: state.contestantA,
              fontB: state.contestantB,
              blindMode: state.blindMode,
            });
            try {
              await navigator.clipboard.writeText(url);
              toast(
                hasUpload
                  ? 'Link copied. Uploaded fonts stay private — recipients will need their own copy.'
                  : 'Shareable matchup link copied!',
                hasUpload ? 'info' : 'ok',
                4200
              );
            } catch {
              window.prompt('Copy this matchup link:', url);
            }
          },
        }, icon('share-2'), 'Copy Matchup Link')
      )
    );

    // Same-font warning
    const isDuplicate =
      (state.contestantA.source === 'google' && state.contestantB.source === 'google' && state.contestantA.family && state.contestantA.family === state.contestantB.family) ||
      (state.contestantA.hash && state.contestantB.hash && state.contestantA.hash === state.contestantB.hash);

    if (isDuplicate) {
      page.appendChild(
        h('div', { className: 'callout', style: { marginBottom: '1rem' } },
          'Both corners currently have the exact same font. Swap one out unless you really want a mirror match.'
        )
      );
    }

    // Asymmetric grid: Panel A | VS | Panel B
    const grid = h('div', { className: 'setup-grid' });
    grid.appendChild(buildContestantPanel('A', draw));
    grid.appendChild(
      h('div', { className: 'setup-vs' },
        h('span', { className: 'setup-vs__label' }, 'vs'),
        h('button', {
          type: 'button',
          className: 'setup-vs__swap',
          title: 'Swap Contestant A and B',
          'aria-label': 'Swap Contestant A and B',
          onClick: () => { swapContestantsState(); draw(); },
        }, icon('arrow-left-right'), 'Swap')
      )
    );
    grid.appendChild(buildContestantPanel('B', draw));
    page.appendChild(grid);

    // Shared live specimen preview bar
    const previewInput = h('input', {
      type: 'text',
      className: 'input',
      value: state.setupSampleText,
      placeholder: 'Edit shared preview sentence…',
      onInput: (e) => {
        state.setupSampleText = e.target.value;
        savePrefs();
        page.querySelectorAll('.shared-preview-line').forEach((el) => {
          el.textContent = state.setupSampleText || 'The quick brown fox jumps over the lazy dog.';
        });
      },
    });
    page.appendChild(
      h('div', { className: 'setup-preview-bar' },
        h('div', { className: 'field' },
          h('label', null, 'Shared live preview text'),
          previewInput
        ),
        h('div', { className: 'compare-grid' },
          ['A', 'B'].map((slot) =>
            h('div', { className: `slot-preview panel--${slot.toLowerCase()}` },
              h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}`, style: { justifySelf: 'start' } },
                state.blindMode ? `Font ${slot}` : ((slot === 'A' ? state.contestantA : state.contestantB).displayName || `Font ${slot}`)
              ),
              h('div', { className: `slot-preview__text shared-preview-line font-slot-${slot.toLowerCase()}` },
                state.setupSampleText || 'The quick brown fox jumps over the lazy dog.'
              )
            )
          )
        )
      )
    );

    // Launch bar
    const readyA = state.contestantA.status === 'loaded' || state.contestantA.status === 'error';
    const readyB = state.contestantB.status === 'loaded' || state.contestantB.status === 'error';
    const bothChosen = Boolean(state.contestantA.family && state.contestantB.family && readyA && readyB);

    page.appendChild(
      h('div', { className: 'setup-launch-bar' },
        h('div', null,
          h('div', { className: 'mono', style: { fontSize: '0.7rem', color: 'var(--lime)', letterSpacing: '0.1em' } },
            bothChosen ? 'ALL 10 CHALLENGES READY' : 'PICK TWO FONTS TO BEGIN'
          ),
          h('div', { style: { fontSize: '0.95rem', marginTop: '0.15rem', opacity: '0.88' } },
            bothChosen
              ? 'Readability, speed reading, tiny text, glyphs, personality, logos, posters, use-cases, UI & blind reveal — one continuous page.'
              : 'Mix any sources: Google Fonts, local uploads (.woff2/.woff/.ttf/.otf), or random picks.'
          )
        ),
        h('button', {
          type: 'button',
          className: 'btn btn--lime btn--lg',
          disabled: !bothChosen,
          onClick: async () => {
            const chosenMode = await chooseBattleModeDialog('showcase');
            if (!chosenMode) return;
            state.mode = chosenMode;
            resetBattleProgress({ keepFonts: true, newBattleId: true });
            pushRecentSlot(state.contestantA);
            pushRecentSlot(state.contestantB);
            navigate('/battle');
          },
        }, icon('swords'), 'Let the Fight Begin')
      )
    );

    refreshIcons(page);
  };

  draw();
}

function buildContestantPanel(slot, redraw) {
  const key = slot === 'A' ? 'contestantA' : 'contestantB';
  const otherKey = slot === 'A' ? 'contestantB' : 'contestantA';
  const font = state[key];
  const activeTab = panelTabs[slot];

  const panel = h('section', { className: `contestant-panel contestant-panel--${slot.toLowerCase()}`, 'aria-label': `Contestant ${slot}` });

  // Header
  const statusTag =
    font.status === 'loaded' ? h('span', { className: 'tag tag--ok' }, 'Loaded')
    : font.status === 'loading' ? h('span', { className: 'tag tag--warn' }, 'Loading…')
    : font.status === 'error' ? h('span', { className: 'tag tag--err' }, 'Fallback')
    : h('span', { className: 'tag' }, 'Empty');

  panel.appendChild(
    h('div', { className: 'picker-head' },
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '0' } },
        h('span', { className: `corner-badge corner-badge--${slot.toLowerCase()}` }, `Contestant ${slot}`),
        statusTag
      ),
      h('div', { style: { display: 'flex', gap: '0.35rem' } },
        h('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          title: `Randomize Corner ${slot}`,
          onClick: async () => {
            const pick = pickRandomFont({ excludeFamilies: [state[otherKey].family] });
            if (pick) {
              await selectGoogleFont(slot, pick);
              redraw();
            }
          },
        }, icon('dices'), 'Random'),
        h('button', {
          type: 'button',
          className: 'icon-btn',
          title: `Reset Corner ${slot}`,
          'aria-label': `Reset Corner ${slot}`,
          onClick: () => {
            state[key] = createEmptySlot(slot);
            persistSession();
            redraw();
          },
        }, icon('x'))
      )
    )
  );

  const body = h('div', { className: 'picker-body' });

  // Current font summary & error
  if (font.family) {
    body.appendChild(
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' } },
        h('div', null,
          h('strong', { style: { fontSize: '1.15rem' } }, state.blindMode ? `Font ${slot} (identity hidden)` : (font.displayName || font.family)),
          h('div', { className: 'mono muted', style: { fontSize: '0.68rem' } },
            font.source === 'upload'
              ? `Local upload · ${font.format || 'FONT'} · ${font.fileName || ''}`
              : font.source === 'url'
                ? `Direct URL · ${font.format || 'FONT'}`
                : `${font.category || 'google'}${font.variable ? ' · variable' : ''} · Google Fonts`
          )
        ),
        font.source === 'google' && !state.blindMode
          ? h('button', {
              type: 'button',
              className: 'btn btn--ghost btn--sm',
              onClick: () => {
                localStore.saveGoogle(font);
                toast(`Saved ${font.family} to your collection.`, 'ok');
              },
            }, icon('bookmark'), 'Save')
          : null
      )
    );
  }

  if (font.error) {
    body.appendChild(h('div', { className: 'callout callout--err', style: { fontSize: '0.82rem' } }, font.error));
  }

  // Source tabs
  const tabs = h('div', { className: 'picker-tabs', role: 'tablist' },
    [
      { id: 'google', label: 'Google Fonts' },
      { id: 'upload', label: 'Upload File' },
      { id: 'url', label: 'Font URL' },
    ].map((t) =>
      h('button', {
        type: 'button',
        role: 'tab',
        'aria-selected': String(activeTab === t.id),
        onClick: () => { panelTabs[slot] = t.id; redraw(); },
      }, t.label)
    )
  );
  body.appendChild(tabs);

  // Tab content
  if (activeTab === 'google') {
    body.appendChild(buildGoogleTab(slot, redraw));
  } else if (activeTab === 'upload') {
    body.appendChild(buildUploadTab(slot, redraw));
  } else {
    body.appendChild(buildUrlTab(slot, redraw));
  }

  // Weight / Style / Variable Axes controls (when loaded)
  if (font.status === 'loaded') {
    body.appendChild(buildStyleControls(slot, redraw));
  }

  panel.appendChild(body);
  return panel;
}

function buildGoogleTab(slot, redraw) {
  const key = slot === 'A' ? 'contestantA' : 'contestantB';
  const wrap = h('div', { style: { display: 'grid', gap: '0.65rem' } });

  const listEl = h('div', { className: 'catalogue-list', role: 'listbox', 'aria-label': `Google Fonts for corner ${slot}` });

  const populateList = () => {
    clear(listEl);
    const query = panelSearch[slot].trim();
    const matches = searchFonts({ query, category: panelCategory[slot], limit: 90 });
    const hasExactMatch = query && matches.some((f) => f.family.toLowerCase() === query.toLowerCase());

    if (!matches.length && !query) {
      listEl.appendChild(h('div', { className: 'muted', style: { padding: '1rem', fontSize: '0.85rem' } }, 'No fonts match that filter.'));
      return;
    }

    if (query && !hasExactMatch && query.length >= 2) {
      // Preserve mixed-case names like "EB Garamond", title-case pure lowercase input
      const displayQuery = query === query.toLowerCase()
        ? query.replace(/\b\w/g, (c) => c.toUpperCase())
        : query;
      listEl.appendChild(
        h('button', {
          type: 'button',
          className: 'catalogue-item',
          style: { background: 'var(--paper)', borderBottom: '1.5px solid var(--ink)' },
          onClick: async () => {
            await selectGoogleFont(slot, {
              family: displayQuery,
              category: 'google',
              weights: [400],
              italic: false,
              variable: false,
              isCustomGoogle: true,
            });
            if (state[key].status === 'loaded') {
              toast(`Loaded "${displayQuery}" from Google Fonts.`, 'ok');
            } else {
              toast(`Couldn’t find "${displayQuery}" on Google Fonts.`, 'err');
            }
            redraw();
          },
        },
          h('span', { className: 'catalogue-item__name', style: { fontWeight: '600' } }, `Try “${displayQuery}” from Google Fonts`),
          h('span', { className: 'catalogue-item__meta' }, h('span', { className: 'tag' }, 'Direct'))
        )
      );
    }

    if (!matches.length) {
      listEl.appendChild(h('div', { className: 'muted', style: { padding: '0.75rem 1rem', fontSize: '0.82rem' } }, 'Not in the bundled 520 — use the direct button above to load any exact Google Fonts family.'));
      return;
    }

    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const btn = entry.target;
              const fam = btn.dataset.family;
              obs.unobserve(btn);
              loadGoogleFontPreview({ family: fam }).then((ok) => {
                if (ok) {
                  const nameSpan = btn.querySelector('.catalogue-item__name');
                  if (nameSpan) nameSpan.style.fontFamily = `"${fam}", var(--font-display)`;
                }
              });
            }
          });
        }, { root: listEl, rootMargin: '80px' })
      : null;

    matches.forEach((f) => {
      // Avoid leaking the hidden identity when Blind Mode is enabled
      const selected = !state.blindMode && state[key].source === 'google' && state[key].family === f.family;
      const btn = h('button', {
        type: 'button',
        className: `catalogue-item ${selected ? 'is-selected' : ''}`,
        dataset: { family: f.family },
        onClick: async () => {
          await selectGoogleFont(slot, f);
          redraw();
        },
      },
        h('span', { className: 'catalogue-item__name' }, f.family),
        h('span', { className: 'catalogue-item__meta' },
          f.variable ? h('span', { className: 'tag tag--var', style: { fontSize: '0.56rem', padding: '0.1rem 0.3rem' } }, 'VF') : null,
          f.category
        )
      );
      listEl.appendChild(btn);
      if (observer) observer.observe(btn);
    });
  };

  const searchInput = h('input', {
    type: 'search',
    className: 'input',
    placeholder: 'Search 500+ Google Fonts…',
    value: panelSearch[slot],
    onInput: debounce((e) => {
      panelSearch[slot] = e.target.value;
      populateList();
    }, 120),
  });

  const chips = h('div', { className: 'cat-chips' },
    CATEGORIES.map((c) =>
      h('button', {
        type: 'button',
        className: 'chip',
        'aria-pressed': String(panelCategory[slot] === c.id),
        onClick: () => {
          panelCategory[slot] = c.id;
          redraw();
        },
      }, c.label)
    )
  );

  wrap.appendChild(searchInput);
  wrap.appendChild(chips);
  wrap.appendChild(listEl);
  populateList();
  return wrap;
}

function buildUploadTab(slot, redraw) {
  const key = slot === 'A' ? 'contestantA' : 'contestantB';
  const otherKey = slot === 'A' ? 'contestantB' : 'contestantA';
  const font = state[key];
  const wrap = h('div', { style: { display: 'grid', gap: '0.75rem' } });

  const fileInput = h('input', {
    type: 'file',
    accept: '.woff2,.woff,.ttf,.otf',
    className: 'sr-only',
    id: `file-input-${slot}`,
  });

  const handleFile = async (file) => {
    if (!file) return;
    const selection = { ...createEmptySlot(slot), source: 'upload', status: 'loading', fileName: file.name };
    state[key] = selection;
    redraw();
    try {
      const loaded = await loadUploadedFontFile(file, { otherHash: state[otherKey].hash });
      if (!isCurrentSelection(key, selection)) return;
      state[key] = {
        ...createEmptySlot(slot),
        ...loaded,
        slot,
      };
      if (loaded.duplicateOfOther) {
        toast('Heads up: that exact file is already loaded in the other corner.', 'info', 4200);
      } else {
        toast(`Loaded ${loaded.displayName} locally.`, 'ok');
      }
      persistSession();
    } catch (err) {
      if (!isCurrentSelection(key, selection)) return;
      state[key] = {
        ...createEmptySlot(slot),
        source: 'upload',
        fileName: file.name,
        status: 'error',
        error: err.message || 'Failed to load font file.',
      };
      toast(err.message || 'Could not load font.', 'err');
    }
    redraw();
  };

  fileInput.addEventListener('change', (e) => handleFile(e.target.files?.[0]));

  const dz = h('div', {
    className: 'dropzone',
    onDragover: (e) => { e.preventDefault(); dz.classList.add('is-dragover'); },
    onDragleave: () => dz.classList.remove('is-dragover'),
    onDrop: (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      handleFile(e.dataTransfer?.files?.[0]);
    },
  },
    icon('upload'),
    h('strong', null, 'Drop a .woff2, .woff, .ttf, or .otf file'),
    h('span', { className: 'muted', style: { fontSize: '0.78rem' } }, 'Stays 100% local in your browser.'),
    fileInput,
    h('label', { for: `file-input-${slot}`, className: 'btn btn--ghost btn--sm', style: { cursor: 'pointer' } }, 'Browse Files')
  );
  wrap.appendChild(dz);

  if (font.source === 'upload' && font.status === 'loaded') {
    const renameInput = h('input', {
      type: 'text',
      className: 'input',
      value: font.displayName || font.family,
      onInput: (e) => {
        font.displayName = e.target.value;
        font.family = e.target.value;
        persistSession();
      },
    });
    wrap.appendChild(h('div', { className: 'field' }, h('label', null, 'Display name'), renameInput));

    wrap.appendChild(
      h('button', {
        type: 'button',
        className: 'btn btn--ghost btn--sm',
        style: { justifySelf: 'start' },
        onClick: async () => {
          const blob = getSessionFontBlob(font.id);
          if (!blob) {
            toast('No local binary found for this font.', 'err');
            return;
          }
          try {
            await fontDB.put({
              id: font.id,
              displayName: font.displayName || font.family,
              fileName: blob.fileName,
              ext: blob.ext,
              hash: blob.hash,
              buffer: blob.buffer,
              savedAt: new Date().toISOString(),
            });
            toast('Saved locally in IndexedDB for future battles.', 'ok');
          } catch {
            toast('Could not save to IndexedDB (storage full or restricted).', 'err');
          }
        },
      }, icon('hard-drive'), 'Save to My Collection (Local)')
    );
  }

  return wrap;
}

function buildUrlTab(slot, redraw) {
  const key = slot === 'A' ? 'contestantA' : 'contestantB';
  const wrap = h('div', { style: { display: 'grid', gap: '0.7rem' } });

  const urlInput = h('input', { type: 'url', className: 'input', placeholder: 'https://example.com/font.woff2' });
  const nameInput = h('input', { type: 'text', className: 'input', placeholder: 'Optional display name' });

  wrap.appendChild(h('div', { className: 'field' }, h('label', null, 'Direct font file URL (requires CORS)'), urlInput));
  wrap.appendChild(h('div', { className: 'field' }, h('label', null, 'Display name'), nameInput));
  wrap.appendChild(
    h('button', {
      type: 'button',
      className: 'btn btn--ghost btn--sm',
      style: { justifySelf: 'start' },
      onClick: async () => {
        const val = urlInput.value.trim();
        if (!val) return;
        const selection = { ...createEmptySlot(slot), source: 'url', status: 'loading' };
        state[key] = selection;
        redraw();
        try {
          const loaded = await loadFontFromDirectUrl(val, nameInput.value);
          if (!isCurrentSelection(key, selection)) return;
          state[key] = { ...createEmptySlot(slot), ...loaded, slot };
          persistSession();
          toast(`Loaded ${loaded.displayName}.`, 'ok');
        } catch (err) {
          if (!isCurrentSelection(key, selection)) return;
          state[key] = { ...createEmptySlot(slot), source: 'url', status: 'error', error: err.message };
          toast(err.message, 'err', 4200);
        }
        redraw();
      },
    }, icon('link'), 'Load Font URL')
  );
  wrap.appendChild(
    h('p', { className: 'muted', style: { fontSize: '0.76rem', margin: '0' } },
      'Many servers block cross-origin font downloads. If a URL fails with CORS, download the file and use Upload File instead.'
    )
  );
  return wrap;
}

function buildStyleControls(slot, redraw) {
  const font = slot === 'A' ? state.contestantA : state.contestantB;
  const wrap = h('div', { className: 'axis-controls' });

  if (font.weights && font.weights.length > 1) {
    wrap.appendChild(
      h('div', { style: { display: 'grid', gridTemplateColumns: font.italic ? '1fr 1fr' : '1fr', gap: '0.5rem' } },
        h('div', { className: 'field' },
          h('label', null, 'Weight'),
          h('select', {
            className: 'select',
            value: String(font.selectedWeight || 400),
            onChange: (e) => {
              font.selectedWeight = Number(e.target.value);
              persistSession();
              redraw();
            },
          }, font.weights.map((w) => h('option', { value: String(w), selected: w === font.selectedWeight }, String(w))))
        ),
        font.italic
          ? h('div', { className: 'field' },
              h('label', null, 'Style'),
              h('select', {
                className: 'select',
                value: font.selectedStyle || 'normal',
                onChange: (e) => {
                  font.selectedStyle = e.target.value;
                  persistSession();
                  redraw();
                },
              },
                h('option', { value: 'normal', selected: font.selectedStyle === 'normal' }, 'Roman'),
                h('option', { value: 'italic', selected: font.selectedStyle === 'italic' }, 'Italic')
              )
            )
          : null
      )
    );
  }

  if (font.variable && Array.isArray(font.axes) && font.axes.length > 0) {
    const editableAxes = font.axes.filter((a) => a.tag !== 'wght' && a.tag !== 'ital' && a.min !== a.max).slice(0, 4);
    editableAxes.forEach((axis) => {
      const current = font.axisValues[axis.tag] ?? axis.default ?? axis.min;
      const valSpan = h('span', null, String(current));
      wrap.appendChild(
        h('div', { className: 'axis-row' },
          h('span', null, axis.tag.toUpperCase()),
          h('input', {
            type: 'range',
            min: axis.min,
            max: axis.max,
            step: Math.abs(axis.max - axis.min) <= 10 ? 0.1 : 1,
            value: current,
            onInput: (e) => {
              const v = Number(e.target.value);
              font.axisValues[axis.tag] = v;
              valSpan.textContent = String(v);
              const root = document.querySelector('.setup-page');
              applyContestantCssVars(root, state.contestantA, state.contestantB);
              persistSession();
            },
          }),
          valSpan
        )
      );
    });
  }

  return wrap;
}

export async function selectGoogleFont(slot, fontMeta) {
  if (!fontMeta) return;
  const key = slot === 'A' ? 'contestantA' : 'contestantB';
  const defaultWeight = fontMeta.weights?.includes(400) ? 400 : (fontMeta.weights?.[0] || 400);

  const selection = {
    ...createEmptySlot(slot),
    id: `gf:${fontMeta.family}`,
    source: 'google',
    family: fontMeta.family,
    displayName: fontMeta.family,
    category: fontMeta.category,
    weights: fontMeta.weights || [400],
    italic: Boolean(fontMeta.italic),
    variable: Boolean(fontMeta.variable),
    axes: fontMeta.axes || null,
    selectedWeight: defaultWeight,
    selectedStyle: 'normal',
    axisValues: {},
    status: 'loading',
  };
  state[key] = selection;

  const res = await loadGoogleFontFull(fontMeta);
  if (!isCurrentSelection(key, selection)) return;
  if (res.ok) {
    state[key].cssFamily = res.cssFamily;
    state[key].status = 'loaded';
    state[key].error = null;
  } else {
    state[key].status = 'error';
    state[key].error = res.error;
  }
  persistSession();
}

function pushRecentSlot(font) {
  if (!font?.family || font.source !== 'google') return;
  localStore.pushRecent({
    id: `gf:${font.family}`,
    family: font.family,
    source: 'google',
    category: font.category,
    weights: font.weights,
    italic: font.italic,
    variable: font.variable,
    axes: font.axes,
  });
}
