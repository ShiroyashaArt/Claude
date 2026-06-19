import { normalizeTr } from './text.js';

function jaroSimilarity(s1, s2) {
  if (s1 === s2) return 1;
  const l1 = s1.length, l2 = s2.length;
  if (!l1 || !l2) return 0;
  let matchDist = Math.floor(Math.max(l1, l2) / 2) - 1;
  if (matchDist < 0) matchDist = 0;
  const s1m = new Array(l1).fill(false);
  const s2m = new Array(l2).fill(false);
  let matches = 0, transpositions = 0;
  for (let i = 0; i < l1; i++) {
    const start = Math.max(0, i - matchDist);
    const end = Math.min(i + matchDist + 1, l2);
    for (let j = start; j < end; j++) {
      if (s2m[j] || s1[i] !== s2[j]) continue;
      s1m[i] = s2m[j] = true;
      matches++;
      break;
    }
  }
  if (!matches) return 0;
  let k = 0;
  for (let i = 0; i < l1; i++) {
    if (!s1m[i]) continue;
    while (!s2m[k]) k++;
    if (s1[i] !== s2[k]) transpositions++;
    k++;
  }
  return (matches / l1 + matches / l2 + (matches - transpositions / 2) / matches) / 3;
}

function jaroWinkler(s1, s2) {
  const j = jaroSimilarity(s1, s2);
  let prefix = 0;
  for (let i = 0; i < Math.min(4, s1.length, s2.length); i++) {
    if (s1[i] === s2[i]) prefix++;
    else break;
  }
  return j + prefix * 0.1 * (1 - j);
}

export function fuzzyNameMatch(a, b, fuzzyThreshold) {
  const na = normalizeTr(a), nb = normalizeTr(b);
  if (!na || !nb) return { ok: false, score: 0 };
  if (na === nb) return { ok: true, score: 1 };
  if ((' ' + nb + ' ').indexOf(' ' + na + ' ') !== -1) return { ok: true, score: 1 };
  const ta = na.split(' '), tb = nb.split(' ');
  let bestPair = 0;
  ta.forEach(wa => tb.forEach(wb => {
    if (wa.length >= 2 && wb.length >= 2) {
      const s = jaroWinkler(wa, wb);
      if (s > bestPair) bestPair = s;
    }
  }));
  const full = jaroWinkler(na, nb);
  const score = Math.max(full, bestPair * 0.9);
  const threshold = fuzzyThreshold != null ? fuzzyThreshold : 0.8;
  return { ok: score >= threshold, score, fuzzy: score < 1 };
}
