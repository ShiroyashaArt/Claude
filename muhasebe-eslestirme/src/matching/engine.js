import { normalizeTr, normCode } from '../utils/text.js';
import { parseAmount, parseDate, fmtDate, fmtMoney, dayDiff } from '../utils/parsers.js';
import { fuzzyNameMatch } from '../utils/fuzzy.js';

export const WEIGHTS = { code: 40, name: 30, date: 15, amount: 15 };

export function recordKey(name, code) {
  return normCode(code) + '|' + normalizeTr(name);
}

export function runMatching(files, colIdx, settings) {
  const { mi, bi } = colIdx;
  const { fuzzyThreshold, dateTol } = settings;

  const groups = {}, order = [];
  files[0].rows.forEach(r => {
    const name = r[mi.name] != null ? String(r[mi.name]).trim() : '';
    if (!name) return;
    const code = mi.code > -1 ? String(r[mi.code]).trim() : '';
    const key = recordKey(name, code);
    if (!groups[key]) {
      groups[key] = { key, name, code, dates: [], total: 0, hasAmt: false, rows: 0 };
      order.push(key);
    }
    const g = groups[key];
    g.rows++;
    const d = mi.date > -1 ? parseDate(r[mi.date]) : null;
    if (d) g.dates.push(d);
    const a = mi.amount > -1 ? parseAmount(r[mi.amount]) : NaN;
    if (!isNaN(a)) { g.total += a; g.hasAmt = true; }
  });

  const bank = files[1].rows.map((r, i) => ({
    idx: i,
    text: bi.name > -1 ? String(r[bi.name] != null ? r[bi.name] : '').trim() : '',
    text2: bi.name2 > -1 ? String(r[bi.name2] != null ? r[bi.name2] : '').trim() : '',
    code: bi.code > -1 ? String(r[bi.code]).trim() : '',
    date: bi.date > -1 ? parseDate(r[bi.date]) : null,
    amount: bi.amount > -1 ? parseAmount(r[bi.amount]) : NaN,
  }));

  const bankUsedBy = {};
  const recs = order.map(key => {
    const g = groups[key];
    const matches = [];
    bank.forEach(b => {
      const nm = fuzzyNameMatch(g.name, b.text, fuzzyThreshold);
      const nm2 = b.text2 ? fuzzyNameMatch(g.name, b.text2, fuzzyThreshold) : { ok: false, score: 0 };
      const nok = nm.ok || nm2.ok;
      const cok = normCode(g.code) !== '' && normCode(g.code) === normCode(b.code);
      if (!nok && !cok) return;
      if (bankUsedBy[b.idx] && bankUsedBy[b.idx].indexOf(key) === -1) {
        if (!cok) return;
      }
      const fuzzyHit = (nm.fuzzy || nm2.fuzzy) && nok;
      matches.push({ b, nameOk: nok, codeOk: cok, fuzzy: fuzzyHit, nameScore: Math.max(nm.score, nm2.score) });
    });
    matches.forEach(c => {
      if (!bankUsedBy[c.b.idx]) bankUsedBy[c.b.idx] = [];
      if (bankUsedBy[c.b.idx].indexOf(key) === -1) bankUsedBy[c.b.idx].push(key);
    });
    return buildRecord(g, matches, dateTol);
  });

  return recs.sort((a, b) => b.score - a.score);
}

export function buildRecord(g, matches, dateTol) {
  let bankTotal = 0, bankHasAmt = false;
  matches.forEach(c => { if (!isNaN(c.b.amount)) { bankTotal += c.b.amount; bankHasAmt = true; } });
  const noMatch = matches.length === 0;
  const nameOk = matches.some(c => c.nameOk);
  const fuzzyUsed = matches.some(c => c.fuzzy);
  const nameMsg = nameOk
    ? (fuzzyUsed ? 'Bulanık isim eşleşti (yakın benzerlik).' : 'Birebir isim eşleşti.')
    : (noMatch ? 'Banka kaydında isim bulunamadı.' : 'Ödemeler kod üzerinden bağlandı; isim geçmiyor.');

  const stages = {};
  stages.name = {
    ok: nameOk, pts: nameOk ? WEIGHTS.name : 0, msg: nameMsg,
    cmp: 'Muhasebe: "' + g.name + '"' + (matches.length ? '  →  ' + matches.length + ' banka kaydı' : ''),
    fuzzy: fuzzyUsed,
  };

  const codeOk = matches.some(c => c.codeOk);
  stages.code = {
    ok: codeOk, pts: codeOk ? WEIGHTS.code : 0,
    msg: codeOk ? 'Cari Kod eşleşti.' : (noMatch ? 'Eşleşen banka kaydı yok.' : 'Ödemelerde kod eşleşmesi yok.'),
    cmp: '"' + (g.code || '—') + '"',
  };

  let bestDiff = Infinity;
  g.dates.forEach(md => matches.forEach(c => {
    const dd = dayDiff(md, c.b.date);
    if (dd < bestDiff) bestDiff = dd;
  }));
  const dateOk = bestDiff <= dateTol;
  stages.date = {
    ok: dateOk, pts: dateOk ? WEIGHTS.date : 0,
    msg: dateOk
      ? 'Tarihler eşleşti' + (bestDiff > 0 ? ' (' + bestDiff + ' gün fark)' : '.')
      : (noMatch ? 'Eşleşen banka kaydı yok.' : (bestDiff === Infinity ? 'Tarih okunamadı.' : bestDiff + ' gün fark (tolerans: ' + dateTol + ' gün).')),
    cmp: g.dates.length ? g.dates.map(fmtDate).join(', ') : '—',
  };

  let amtOk = g.hasAmt && bankHasAmt && Math.abs(g.total - bankTotal) < 0.01;
  const diff = (g.hasAmt && bankHasAmt) ? (bankTotal - g.total) : NaN;
  const isPartial = !amtOk && matches.length > 1 && bankHasAmt && g.hasAmt && Math.abs(bankTotal - g.total) < g.total * 0.01;
  if (isPartial) amtOk = true;

  stages.amount = {
    ok: amtOk, pts: amtOk ? WEIGHTS.amount : 0,
    msg: amtOk
      ? (isPartial ? 'Bölünmüş ödeme: ' + matches.length + ' parçada tam tutar eşleşti.' : 'Toplam tutarlar eşleşti.')
      : (noMatch ? 'Banka ödemesi yok.' : (!g.hasAmt || !bankHasAmt ? 'Tutar okunamadı.' : (diff < 0 ? 'Eksik: ' + fmtMoney(Math.abs(diff)) : 'Fazla: ' + fmtMoney(diff)))),
    cmp: (noMatch ? 'Muh: ' + fmtMoney(g.total) + '  ↔  Banka: 0,00 ₺' : 'Muh: ' + fmtMoney(g.total) + '  ↔  Banka: ' + fmtMoney(bankTotal)),
    partial: isPartial,
  };

  return { g, matches, bankTotal, bankHasAmt, key: g.key, stages };
}

export function applyApprovals(rec, approvals) {
  const ap = approvals[rec.key] || {};
  let score = 0;
  ['code', 'name', 'date', 'amount'].forEach(s => {
    rec.stages[s].approved = !!ap[s] && !rec.stages[s].ok;
    if (rec.stages[s].ok || rec.stages[s].approved) score += WEIGHTS[s];
  });
  rec.score = score;
  rec.status = score >= 70 ? 'paid' : (rec.matches.length > 0 ? 'unpaid' : 'nomatch');
}
