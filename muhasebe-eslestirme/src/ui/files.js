import { normalizeTr, esc } from '../utils/text.js';

export const files = [null, null];

export function guessColumn(headers, keywords) {
  const H = headers.map(h => normalizeTr(h));
  for (const kw of keywords.map(k => normalizeTr(k))) {
    for (let i = 0; i < H.length; i++) { if (H[i] === kw) return i; }
  }
  for (const kw of keywords.map(k => normalizeTr(k))) {
    for (let i = 0; i < H.length; i++) { if (H[i].indexOf(kw) !== -1) return i; }
  }
  return -1;
}

export function fillSelect(id, headers, gi) {
  const sel = document.getElementById(id);
  sel.innerHTML = '<option value="-1">— seçilmedi —</option>' +
    headers.map((h, i) => `<option value="${i}"${i === gi ? ' selected' : ''}>${esc(h)}</option>`).join('');
}

export function buildMapping() {
  const mh = files[0].headers, bh = files[1].headers;
  fillSelect('m_name', mh, guessColumn(mh, ['cari tanim','cari tanım','tanim','unvan','isim','ad soyad','kiraci','musteri']));
  fillSelect('m_code', mh, guessColumn(mh, ['cari kod','cari kodu','kod','hesap kodu']));
  fillSelect('m_date', mh, guessColumn(mh, ['tarih','vade','islem tarihi','date']));
  fillSelect('m_amount', mh, guessColumn(mh, ['tutar','borc','alacak','kira','amount','bedel']));
  fillSelect('b_name', bh, guessColumn(bh, ['sender','gonderen','description']));
  fillSelect('b_name2', bh, guessColumn(bh, ['aciklama','açıklama','islem aciklama','detay']));
  fillSelect('b_code', bh, guessColumn(bh, ['account code','hesap kodu','account','referans']));
  fillSelect('b_date', bh, guessColumn(bh, ['tarih','islem tarihi','date','valor']));
  fillSelect('b_amount', bh, guessColumn(bh, ['tutar','amount','credit','alacak','miktar']));
  document.getElementById('mapping').classList.add('show');
  document.getElementById('advSettings').classList.add('show');
  const btn = document.getElementById('btnRun');
  btn.classList.add('show');
  btn.disabled = false;
}

export function loadFile(XLSX, idx, file, onBothLoaded) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const wb = XLSX.read(e.target.result, { type: 'array', cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
      let hi = 0, best = -1;
      for (let i = 0; i < Math.min(rows.length, 10); i++) {
        const f = rows[i].filter(c => String(c).trim() !== '').length;
        if (f > best) { best = f; hi = i; }
      }
      const headers = rows[hi].map((h, j) => String(h).trim() || ('Sütun ' + (j + 1)));
      const data = rows.slice(hi + 1).filter(r => r.some(c => String(c).trim() !== ''));
      files[idx] = { name: file.name, headers, rows: data };
      document.getElementById('drop' + idx).classList.add('loaded');
      document.getElementById('fname' + idx).textContent = file.name;
      document.getElementById('fcount' + idx).textContent = data.length + ' satır · ' + headers.length + ' sütun';
      if (files[0] && files[1]) onBothLoaded();
    } catch (err) {
      alert('Dosya okunamadı: ' + err.message);
    }
  };
  reader.readAsArrayBuffer(file);
}

export function colVal(id) {
  return +document.getElementById(id).value;
}

export function getMatchingColIdx() {
  return {
    mi: {
      name: colVal('m_name'), code: colVal('m_code'),
      date: colVal('m_date'), amount: colVal('m_amount'),
    },
    bi: {
      name: colVal('b_name'), name2: colVal('b_name2'),
      code: colVal('b_code'), date: colVal('b_date'), amount: colVal('b_amount'),
    },
  };
}

export function getSettings() {
  return {
    dateTol: +document.getElementById('dateTolSlider').value,
    fuzzyThreshold: +document.getElementById('fuzzySlider').value / 100,
  };
}
