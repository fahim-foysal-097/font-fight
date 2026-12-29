// Shareable matchup URL encoder / decoder (never leaks or embeds uploaded font files)

export function buildShareUrl({ fontA, fontB, blindMode = true, targetRoute = '/setup' }) {
  const params = new URLSearchParams();

  if (fontA?.source === 'google' && fontA.family) {
    params.set('a', fontA.family);
    if (fontA.selectedWeight && fontA.selectedWeight !== 400) params.set('aw', String(fontA.selectedWeight));
  } else if (fontA?.source === 'upload' || fontA?.source === 'url') {
    params.set('a_local', fontA.displayName || fontA.family || 'Uploaded Font');
  }

  if (fontB?.source === 'google' && fontB.family) {
    params.set('b', fontB.family);
    if (fontB.selectedWeight && fontB.selectedWeight !== 400) params.set('bw', String(fontB.selectedWeight));
  } else if (fontB?.source === 'upload' || fontB?.source === 'url') {
    params.set('b_local', fontB.displayName || fontB.family || 'Uploaded Font');
  }

  params.set('blind', blindMode ? '1' : '0');

  const base = `${window.location.origin}${window.location.pathname}`;
  const hasUpload = Boolean(params.get('a_local') || params.get('b_local'));
  return {
    url: `${base}#${targetRoute}?${params.toString()}`,
    hasUpload,
  };
}

export function parseShareParams(queryString) {
  if (!queryString) return null;
  const params = new URLSearchParams(queryString);
  if (!params.has('a') && !params.has('b') && !params.has('a_local') && !params.has('b_local')) {
    return null;
  }
  const parseWeight = (value) => {
    const weight = Number(value);
    return Number.isInteger(weight) && weight >= 1 && weight <= 1000 ? weight : 400;
  };
  return {
    aFamily: params.get('a'),
    aWeight: params.has('aw') ? parseWeight(params.get('aw')) : 400,
    aLocal: params.get('a_local'),
    bFamily: params.get('b'),
    bWeight: params.has('bw') ? parseWeight(params.get('bw')) : 400,
    bLocal: params.get('b_local'),
    blindMode: params.get('blind') !== '0',
  };
}
