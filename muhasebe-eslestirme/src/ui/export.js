import { dl } from '../utils/parsers.js';

export function downloadCSV(results, XLSX) {
  const head = ['Cari Tanim','Cari Kod','Muh Satir','Muh Toplam','Banka Odeme','Banka Toplam','Fark','Puan','Durum','Isim','Kod','Tarih','Tutar'];
  const lines = [head.join(';')];
  function num(n) { return isNaN(n) ? '' : String(Math.round(n * 100) / 100).replace('.', ','); }
  results.forEach(r => {
    function st(k) { return r.stages[k].approved ? 'ONAYLANDI' : (r.stages[k].ok ? 'GECTI' : 'HATA'); }
    const durum = r.status === 'paid' ? 'ODENDI' : (r.status === 'unpaid' ? 'SORUNLU' : 'ESLESMEDI');
    lines.push([
      '"' + String(r.g.name).replace(/"/g, '""') + '"',
      '"' + String(r.g.code || '').replace(/"/g, '""') + '"',
      r.g.rows, num(r.g.total), r.matches.length,
      num(r.matches.length ? r.bankTotal : 0),
      (r.g.hasAmt && r.bankHasAmt) ? num(r.bankTotal - r.g.total) : '',
      '%' + r.score, durum, st('name'), st('code'), st('date'), st('amount'),
    ].join(';'));
  });
  dl('﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8', 'kiramatch_sonuclar.csv');
}

export function downloadXLSX(results, XLSX) {
  const wb = XLSX.utils.book_new();
  const head = ['Cari Tanim','Cari Kod','Muh Satir','Muh Toplam','Banka Odeme','Banka Toplam','Fark','Puan','Durum','Isim Asama','Kod Asama','Tarih Asama','Tutar Asama','Bolunmus Odeme','Bulanik Esleme'];
  function stTxt(k, r) { return r.stages[k].approved ? 'ONAYLANDI' : (r.stages[k].ok ? 'GECTI' : 'HATA'); }
  const data = results.map(r => {
    const durum = r.status === 'paid' ? 'ODENDI' : (r.status === 'unpaid' ? 'SORUNLU' : 'ESLESMEDI');
    const diff = (r.g.hasAmt && r.bankHasAmt) ? Math.round((r.bankTotal - r.g.total) * 100) / 100 : '';
    return [
      r.g.name, r.g.code || '', r.g.rows, r.g.hasAmt ? Math.round(r.g.total * 100) / 100 : '',
      r.matches.length, r.bankHasAmt ? Math.round(r.bankTotal * 100) / 100 : '', diff,
      '%' + r.score, durum, stTxt('name', r), stTxt('code', r), stTxt('date', r), stTxt('amount', r),
      r.stages.amount.partial ? 'EVET' : '', r.stages.name.fuzzy && r.stages.name.ok ? 'EVET' : '',
    ];
  });
  const ws = XLSX.utils.aoa_to_sheet([head].concat(data));
  ws['!cols'] = [{wch:30},{wch:14},{wch:10},{wch:14},{wch:12},{wch:14},{wch:12},{wch:8},{wch:12},{wch:12},{wch:12},{wch:12},{wch:12},{wch:14},{wch:14}];
  XLSX.utils.book_append_sheet(wb, ws, 'Sonuclar');

  const partialRecs = results.filter(r => r.stages.amount.partial);
  if (partialRecs.length) {
    const ph = ['Cari','Kod','Odeme #','Banka Satir Metni','Tutar','Tarih','Esleme Yolu'];
    const pd = [];
    partialRecs.forEach(r => {
      r.matches.forEach((c, idx) => {
        const via = c.nameOk && c.codeOk ? 'isim+kod' : (c.nameOk ? 'isim' : 'kod');
        pd.push([r.g.name, r.g.code || '', idx + 1, c.b.text || '', !isNaN(c.b.amount) ? Math.round(c.b.amount * 100) / 100 : '', c.b.date ? c.b.date.toLocaleDateString('tr-TR') : '', via]);
      });
    });
    const ws2 = XLSX.utils.aoa_to_sheet([ph].concat(pd));
    ws2['!cols'] = [{wch:28},{wch:14},{wch:8},{wch:36},{wch:14},{wch:12},{wch:12}];
    XLSX.utils.book_append_sheet(wb, ws2, 'Bolunmus Odemeler');
  }
  XLSX.writeFile(wb, 'kiramatch_sonuclar.xlsx');
}

export function exportApprovals(approvals) {
  dl(
    JSON.stringify({ app: 'KiraMatch', type: 'approval-db', version: 8, exportedAt: new Date().toISOString(), approvals }, null, 2),
    'application/json', 'kiramatch_onay_veritabani.json'
  );
}

export function exportManualPairs(pairs) {
  const head = ['Muhasebe','Muhasebe Etiket','Banka','Banka Etiket','Tarih'];
  const lines = [head.join(';')];
  pairs.forEach(p => {
    lines.push([
      '"' + (p.mVal || '').replace(/"/g, '""') + '"',
      '"' + (p.mLbl || '').replace(/"/g, '""') + '"',
      '"' + (p.bVal || '').replace(/"/g, '""') + '"',
      '"' + (p.bLbl || '').replace(/"/g, '""') + '"',
      p.createdAt ? p.createdAt.slice(0, 10) : '',
    ].join(';'));
  });
  dl('﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8', 'kiramatch_manuel_eslesme.csv');
}
