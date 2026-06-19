import { normalizeTr, esc } from '../utils/text.js';
import { parseAmount, parseDate, fmtDate, fmtMoney } from '../utils/parsers.js';
import { colVal } from './files.js';

export const manState = { mItems: [], bItems: [], selM: null, selB: null, pairs: [] };

export function buildManualSelects(files) {
  if (!files[0] || !files[1]) return;
  ['m', 'b'].forEach(side => {
    const fIdx = side === 'm' ? 0 : 1;
    const h = files[fIdx].headers;
    const colId = 'man_' + side + '_col', lblId = 'man_' + side + '_lbl';
    const old = +document.getElementById(colId).value;
    document.getElementById(colId).innerHTML =
      '<option value="-1">— seçin —</option>' +
      h.map((hh, i) => `<option value="${i}"${i === old ? ' selected' : ''}>${esc(hh)}</option>`).join('');
    document.getElementById(lblId).innerHTML =
      '<option value="-1">— yok —</option>' +
      h.map((hh, i) => `<option value="${i}">${esc(hh)}</option>`).join('');
  });
  document.getElementById('btnManLoad').disabled = false;
}

export function loadManualWorkspace(files, results) {
  const mCol = +document.getElementById('man_m_col').value;
  const bCol = +document.getElementById('man_b_col').value;
  const mLbl = +document.getElementById('man_m_lbl').value;
  const bLbl = +document.getElementById('man_b_lbl').value;
  if (mCol < 0 || bCol < 0) { alert('Lütfen her iki taraf için sütun seçin.'); return; }

  const mAmtI = colVal('m_amount'), mDateI = colVal('m_date'), mCodeI = colVal('m_code');
  const bAmtI = colVal('b_amount'), bDateI = colVal('b_date'), bCodeI = colVal('b_code');
  const hdrM = files[0].headers, hdrB = files[1].headers;

  if (results.length > 0) {
    const nomatchNames = {};
    results.filter(r => r.status === 'nomatch').forEach(r => { nomatchNames[r.g.name] = true; });
    const usedBankIdxs = {};
    results.forEach(r => r.matches.forEach(c => { usedBankIdxs[c.b.idx] = true; }));

    const seenM = {}, mItems = [];
    files[0].rows.forEach((r, ri) => {
      const v = String(r[mCol] != null ? r[mCol] : '').trim();
      if (!v || !nomatchNames[v]) return;
      if (!seenM[v]) {
        seenM[v] = { rowIdx: ri, val: v, lbl: mLbl > -1 ? String(r[mLbl] != null ? r[mLbl] : '').trim() : '',
          total: 0, hasAmt: false, dates: [], rows: [], amtI: mAmtI, dateI: mDateI, codeI: mCodeI,
          colsToShow: [mCol, mAmtI, mDateI, mCodeI].filter((c, i, a) => c >= 0 && a.indexOf(c) === i),
          headers: hdrM };
        mItems.push(seenM[v]);
      }
      const it = seenM[v];
      it.rows.push(Array.from(r));
      if (mAmtI >= 0) { const a = parseAmount(r[mAmtI]); if (!isNaN(a)) { it.total += a; it.hasAmt = true; } }
      if (mDateI >= 0) { const d = parseDate(r[mDateI]); if (d) it.dates.push(fmtDate(d)); }
    });

    const seenB = {}, bItems = [];
    files[1].rows.forEach((r, ri) => {
      if (usedBankIdxs[ri]) return;
      const v = String(r[bCol] != null ? r[bCol] : '').trim();
      if (!v) return;
      if (!seenB[v]) {
        seenB[v] = { rowIdx: ri, val: v, lbl: bLbl > -1 ? String(r[bLbl] != null ? r[bLbl] : '').trim() : '',
          total: 0, hasAmt: false, dates: [], rows: [], amtI: bAmtI, dateI: bDateI, codeI: bCodeI,
          colsToShow: [bCol, bAmtI, bDateI, bCodeI].filter((c, i, a) => c >= 0 && a.indexOf(c) === i),
          headers: hdrB };
        bItems.push(seenB[v]);
      }
      const it = seenB[v];
      it.rows.push(Array.from(r));
      if (bAmtI >= 0) { const a = parseAmount(r[bAmtI]); if (!isNaN(a)) { it.total += a; it.hasAmt = true; } }
      if (bDateI >= 0) { const d = parseDate(r[bDateI]); if (d) it.dates.push(fmtDate(d)); }
    });

    manState.mItems = mItems;
    manState.bItems = bItems;
  } else {
    function buildItems(fIdx, valCol, lblCol, amtI, dateI, codeI) {
      const seen = {}, items = [], hdr = files[fIdx].headers;
      files[fIdx].rows.forEach((r, ri) => {
        const v = String(r[valCol] != null ? r[valCol] : '').trim();
        if (!v) return;
        if (!seen[v]) {
          seen[v] = { rowIdx: ri, val: v, lbl: lblCol > -1 ? String(r[lblCol] != null ? r[lblCol] : '').trim() : '',
            total: 0, hasAmt: false, dates: [], rows: [], amtI, dateI, codeI,
            colsToShow: [valCol, amtI, dateI, codeI].filter((c, i, a) => c >= 0 && a.indexOf(c) === i),
            headers: hdr };
          items.push(seen[v]);
        }
        const it = seen[v];
        it.rows.push(Array.from(r));
        if (amtI >= 0) { const a = parseAmount(r[amtI]); if (!isNaN(a)) { it.total += a; it.hasAmt = true; } }
        if (dateI >= 0) { const d = parseDate(r[dateI]); if (d) it.dates.push(fmtDate(d)); }
      });
      return items;
    }
    const mAmtI2 = colVal('m_amount'), mDateI2 = colVal('m_date'), mCodeI2 = colVal('m_code');
    const bAmtI2 = colVal('b_amount'), bDateI2 = colVal('b_date'), bCodeI2 = colVal('b_code');
    manState.mItems = buildItems(0, mCol, mLbl, mAmtI2, mDateI2, mCodeI2);
    manState.bItems = buildItems(1, bCol, bLbl, bAmtI2, bDateI2, bCodeI2);
  }

  manState.selM = null; manState.selB = null;
  document.getElementById('manWorkspace').classList.add('show');
  renderManLists();
  renderManPairs();
}

function linkedMVals() { return manState.pairs.map(p => p.mVal); }
function linkedBVals() { return manState.pairs.map(p => p.bVal); }

export function renderManLists() { renderManList('m'); renderManList('b'); }

export function renderManList(side) {
  const items = side === 'm' ? manState.mItems : manState.bItems;
  const rawQ = document.getElementById('man' + (side === 'm' ? 'M' : 'B') + 'Search').value;
  const q = normalizeTr(rawQ);
  const linked = side === 'm' ? linkedMVals() : linkedBVals();
  const sel = side === 'm' ? manState.selM : manState.selB;
  const listEl = document.getElementById('man' + (side === 'm' ? 'M' : 'B') + 'List');
  const countEl = document.getElementById('man' + (side === 'm' ? 'M' : 'B') + 'Count');

  const unlinkedCount = items.filter(it => !linked.includes(it.val)).length;
  countEl.textContent = unlinkedCount + ' eşleşmemiş / ' + items.length + ' toplam';

  const vis = items.filter(it =>
    !q || normalizeTr(it.val).includes(q) || (it.lbl && normalizeTr(it.lbl).includes(q))
  );

  listEl.innerHTML = vis.map(it => {
    const realIdx = items.indexOf(it);
    const isLinked = linked.includes(it.val);
    const isSel = sel !== null && items[sel] && items[sel].val === it.val;
    const badge = isLinked ? '<span class="mi-badge">eşleşti</span>' : '';
    const lbl = it.lbl ? `<span class="mi-sub">${esc(it.lbl)}</span>` : '';
    const amtTxt = it.hasAmt ? fmtMoney(it.total) : '—';
    const rowCnt = it.rows ? it.rows.length : 1;
    const cls = 'man-item' + (isSel ? ' selected' : '') + (isLinked ? ' linked' : '');

    const head = `<div class="mi-head" data-side="${side}" data-idx="${realIdx}">` +
      `<span class="mi-chev">▶</span><span class="mi-val">${esc(it.val)}${badge}</span>${lbl}</div>`;

    const kpis = `<div class="mi-kpis">` +
      `<div class="mi-kpi"><div class="kv">${amtTxt}</div><div class="kl">Toplam tutar</div></div>` +
      `<div class="mi-kpi"><div class="kv">${rowCnt}</div><div class="kl">Satır sayısı</div></div>` +
      (it.dates?.length ? `<div class="mi-kpi"><div class="kv" style="font-size:13px">${it.dates.slice(0, 2).join('<br>')}${it.dates.length > 2 ? ' …' : ''}</div><div class="kl">Tarih(ler)</div></div>` : '') +
      `</div>`;

    let tbl = '';
    if (it.rows?.length && it.colsToShow && it.headers) {
      const cols = it.colsToShow;
      tbl = `<div class="mi-rows"><table><thead><tr>${cols.map(c => `<th>${esc(it.headers[c] || '')}</th>`).join('')}</tr></thead><tbody>` +
        it.rows.slice(0, 10).map(r => `<tr>${cols.map(c => `<td>${esc(r[c] != null ? String(r[c]) : '')}</td>`).join('')}</tr>`).join('') +
        (it.rows.length > 10 ? `<tr><td colspan="${cols.length}" style="text-align:center;color:var(--ink3);font-size:10.5px">… ${it.rows.length - 10} satır daha</td></tr>` : '') +
        `</tbody></table></div>`;
    }

    const selBtn = isLinked ? '' :
      `<button class="mi-sel-btn${isSel ? ' is-selected' : ''}" data-side="${side}" data-idx="${realIdx}">${isSel ? '✓ Seçildi — tıkla seçimi kaldır' : 'Bu satırı seç'}</button>`;

    const detail = `<div class="mi-detail">${kpis}${tbl}${selBtn}</div>`;
    return `<div class="${cls}" id="mirow-${side}-${realIdx}">${head}${detail}</div>`;
  }).join('');

  if (!vis.length) listEl.innerHTML = '<div class="man-pairs-empty" style="padding:18px">Sonuç yok.</div>';
}

export function toggleManItem(side, itemIdx) {
  const el = document.getElementById('mirow-' + side + '-' + itemIdx);
  if (el) el.classList.toggle('open');
}

export function selectManItem(side, idx) {
  const items = side === 'm' ? manState.mItems : manState.bItems;
  const linked = side === 'm' ? linkedMVals() : linkedBVals();
  if (linked.includes(items[idx].val)) return;
  if (side === 'm') manState.selM = (manState.selM === idx ? null : idx);
  else manState.selB = (manState.selB === idx ? null : idx);
  renderManLists();
  const el = document.getElementById('mirow-' + side + '-' + idx);
  if (el) el.classList.add('open');
  updateLinkBar();
}

export function updateLinkBar() {
  const sm = manState.selM, sb = manState.selB;
  const btn = document.getElementById('btnLink');
  const hint = document.getElementById('linkHint');
  if (sm !== null && sb !== null) {
    btn.disabled = false;
    hint.textContent = '"' + manState.mItems[sm].val + '" ↔ "' + manState.bItems[sb].val + '"';
  } else {
    btn.disabled = true;
    if (sm === null && sb === null) hint.textContent = 'Önce sol, sonra sağ listeden birer satır seçin';
    else if (sm === null) hint.textContent = 'Sol listeden bir satır seçin';
    else hint.textContent = 'Sağ listeden bir satır seçin';
  }
}

export function linkSelected(files) {
  const sm = manState.selM, sb = manState.selB;
  if (sm === null || sb === null) return;
  const mi = manState.mItems[sm], bi = manState.bItems[sb];
  if (manState.pairs.some(p => p.mVal === mi.val && p.bVal === bi.val)) {
    alert('Bu eşleştirme zaten var.'); return;
  }

  const mColIdx = +document.getElementById('man_m_col').value;
  const bColIdx = +document.getElementById('man_b_col').value;
  const mAmtIdx = colVal('m_amount'), mDateIdx = colVal('m_date'), mCodeIdx = colVal('m_code');
  const bAmtIdx = colVal('b_amount'), bDateIdx = colVal('b_date'), bCodeIdx = colVal('b_code');

  const mRows = [], bRows = [];
  if (files[0] && mColIdx >= 0) {
    files[0].rows.forEach(r => { if (String(r[mColIdx] != null ? r[mColIdx] : '').trim() === mi.val) mRows.push(r); });
  }
  if (files[1] && bColIdx >= 0) {
    files[1].rows.forEach(r => { if (String(r[bColIdx] != null ? r[bColIdx] : '').trim() === bi.val) bRows.push(r); });
  }

  function sumAmt(rows, col) {
    if (col < 0) return NaN;
    let t = 0, ok = false;
    rows.forEach(r => { const a = parseAmount(r[col]); if (!isNaN(a)) { t += a; ok = true; } });
    return ok ? t : NaN;
  }
  function getDates(rows, col) {
    if (col < 0) return [];
    const ds = [];
    rows.forEach(r => { const d = parseDate(r[col]); if (d) ds.push(d); });
    return ds;
  }

  const pair = {
    mVal: mi.val, mLbl: mi.lbl, bVal: bi.val, bLbl: bi.lbl,
    createdAt: new Date().toISOString(),
    mTotal: sumAmt(mRows, mAmtIdx),
    mDates: getDates(mRows, mDateIdx).map(fmtDate),
    mRows: mRows.length,
    bTotal: sumAmt(bRows, bAmtIdx),
    bDates: getDates(bRows, bDateIdx).map(fmtDate),
    bRows: bRows.length,
    mColIdx, bColIdx, mAmtIdx, bAmtIdx, mDateIdx, bDateIdx, mCodeIdx, bCodeIdx,
    mRawRows: mRows.map(r => Array.from(r)),
    bRawRows: bRows.map(r => Array.from(r)),
  };

  manState.pairs.push(pair);
  manState.selM = null; manState.selB = null;
  renderManLists();
  renderManPairs(files);
  updateLinkBar();
}

export function unlinkPair(idx, files) {
  manState.pairs.splice(idx, 1);
  renderManLists();
  renderManPairs(files);
  updateLinkBar();
}

export function toggleManPair(i) {
  const row = document.getElementById('mpr' + i);
  if (row) row.classList.toggle('open');
}

export function renderManPairs(files) {
  const list = document.getElementById('manPairsList');
  const cnt = document.getElementById('manPairsCount');
  cnt.textContent = manState.pairs.length + ' eşleşme';
  if (!manState.pairs.length) {
    list.innerHTML = '<div class="man-pairs-empty">Henüz eşleştirme yapılmadı.</div>';
    return;
  }

  const mh = files?.[0]?.headers || [];
  const bh = files?.[1]?.headers || [];

  list.innerHTML = manState.pairs.map((p, i) => {
    const mAmt = !isNaN(p.mTotal) ? p.mTotal : NaN;
    const bAmt = !isNaN(p.bTotal) ? p.bTotal : NaN;
    const hasAmts = !isNaN(mAmt) && !isNaN(bAmt);
    const amtMatch = hasAmts && Math.abs(mAmt - bAmt) < 0.01;
    const amtBadge = hasAmts
      ? `<span style="font-family:var(--fm);font-size:11px;padding:2px 8px;border-radius:99px;margin-left:6px;background:${amtMatch ? 'var(--green-l)' : 'var(--warn-l)'};color:${amtMatch ? 'var(--green)' : 'var(--warn)'};">${amtMatch ? '✓ Tutar uyuştu' : '⚠ Tutar farkı'}</span>`
      : '';
    const ml = p.mLbl ? `<div class="mpr-sub">${esc(p.mLbl)}</div>` : '';
    const bl = p.bLbl ? `<div class="mpr-sub">${esc(p.bLbl)}</div>` : '';

    const summary =
      `<div class="mpr-summary" data-pair="${i}">` +
      `<span class="mpr-chev">▶</span>` +
      `<div class="mpr-left"><div class="mpr-val">${esc(p.mVal)}${amtBadge}</div>${ml}</div>` +
      `<div class="mpr-arrow">↔</div>` +
      `<div class="mpr-right"><div class="mpr-val">${esc(p.bVal)}</div>${bl}</div>` +
      `<button class="btn-unlink" data-pair="${i}">Kaldır</button>` +
      `</div>`;

    const cards =
      `<div class="mpr-cards">` +
      `<div class="mpr-card"><h5>Muhasebe</h5><div class="mcv">${fmtMoney(mAmt)}</div>` +
      `<div class="mcl">${p.mRows || 0} satır${p.mDates?.length ? ' · ' + p.mDates.slice(0, 3).join(', ') + (p.mDates.length > 3 ? ' …' : '') : ''}</div></div>` +
      `<div class="mpr-card"><h5>Banka</h5><div class="mcv">${fmtMoney(bAmt)}</div>` +
      `<div class="mcl">${p.bRows || 0} satır${p.bDates?.length ? ' · ' + p.bDates.slice(0, 3).join(', ') + (p.bDates.length > 3 ? ' …' : '') : ''}</div></div>` +
      `</div>`;

    let diffStr = '';
    if (hasAmts) {
      const diff = bAmt - mAmt;
      const cls = Math.abs(diff) < 0.01 ? 'diff-ok' : (diff < 0 ? 'diff-bad' : 'diff-warn');
      const msg = Math.abs(diff) < 0.01 ? 'Tutarlar tam eşleşti' : (diff < 0 ? 'Eksik ödeme: ' + fmtMoney(Math.abs(diff)) : 'Fazla ödeme: ' + fmtMoney(diff));
      diffStr = `<div class="mpr-diff"><span class="${cls}">${msg}</span><span style="color:var(--ink3);font-size:12px">Muhasebe: ${fmtMoney(mAmt)} &nbsp;·&nbsp; Banka: ${fmtMoney(bAmt)}</span></div>`;
    }

    let mTable = '', bTable = '';
    if (p.mRawRows?.length && mh.length) {
      const cols = [p.mColIdx, p.mAmtIdx, p.mDateIdx, p.mCodeIdx].filter(c => c >= 0);
      const unique = cols.filter((c, i) => cols.indexOf(c) === i);
      mTable = `<div class="mpr-rows"><table><thead><tr>${unique.map(c => `<th>${esc(mh[c] || '')}</th>`).join('')}</tr></thead><tbody>` +
        p.mRawRows.slice(0, 20).map(r => `<tr>${unique.map(c => `<td>${esc(r[c] != null ? String(r[c]) : '')}</td>`).join('')}</tr>`).join('') +
        (p.mRawRows.length > 20 ? `<tr><td colspan="${unique.length}" style="text-align:center;color:var(--ink3)">… ve ${p.mRawRows.length - 20} satır daha</td></tr>` : '') +
        `</tbody></table></div>`;
    }
    if (p.bRawRows?.length && bh.length) {
      const cols = [p.bColIdx, p.bAmtIdx, p.bDateIdx, p.bCodeIdx].filter(c => c >= 0);
      const unique = cols.filter((c, i) => cols.indexOf(c) === i);
      bTable = `<div class="mpr-rows" style="margin-top:8px"><table><thead><tr>${unique.map(c => `<th>${esc(bh[c] || '')}</th>`).join('')}</tr></thead><tbody>` +
        p.bRawRows.slice(0, 20).map(r => `<tr>${unique.map(c => `<td>${esc(r[c] != null ? String(r[c]) : '')}</td>`).join('')}</tr>`).join('') +
        (p.bRawRows.length > 20 ? `<tr><td colspan="${unique.length}" style="text-align:center;color:var(--ink3)">… ve ${p.bRawRows.length - 20} satır daha</td></tr>` : '') +
        `</tbody></table></div>`;
    }

    const detail =
      `<div class="mpr-detail">${cards}${diffStr}` +
      (mTable ? `<div style="margin-top:10px;font-size:11.5px;font-weight:600;color:var(--ink2);margin-bottom:4px">Muhasebe Satırları</div>${mTable}` : '') +
      (bTable ? `<div style="margin-top:10px;font-size:11.5px;font-weight:600;color:var(--ink2);margin-bottom:4px">Banka Satırları</div>${bTable}` : '') +
      `</div>`;

    return `<div class="man-pair-row" id="mpr${i}">${summary}${detail}</div>`;
  }).join('');
}
