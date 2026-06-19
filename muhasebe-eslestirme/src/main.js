import * as XLSX from 'xlsx';

import { loadApprovals, saveApprovals, loadManualPairs, saveManualPairs } from './store/approvals.js';
import { files, loadFile, buildMapping, getMatchingColIdx, getSettings, colVal } from './ui/files.js';
import { runMatching, applyApprovals } from './matching/engine.js';
import { renderStats, renderTable, renderDashboard } from './ui/render.js';
import {
  manState, buildManualSelects, loadManualWorkspace,
  renderManLists, renderManList, toggleManItem, selectManItem,
  updateLinkBar, linkSelected, unlinkPair, toggleManPair, renderManPairs,
} from './ui/manual.js';
import {
  downloadCSV, downloadXLSX, exportApprovals, exportManualPairs,
} from './ui/export.js';

// ---- State ----
let approvals = loadApprovals();
let results = [];

function updateDbBar() {
  const el = document.getElementById('dbCount');
  if (el) el.textContent = Object.keys(approvals).length;
}

// ---- Page / Tab switching ----
document.querySelectorAll('.ptab').forEach(btn => {
  btn.addEventListener('click', () => {
    const page = btn.dataset.page;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.ptab').forEach(t => t.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    btn.classList.add('active');
    if (page === 'manual') renderDashboard(results, manState.pairs);
  });
});

document.querySelectorAll('.mtab').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.mtab;
    document.querySelectorAll('.mpane').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.mtab').forEach(t => t.classList.remove('active'));
    document.getElementById('mpane-' + tab).classList.add('active');
    btn.classList.add('active');
    if (tab === 'dash') renderDashboard(results, manState.pairs);
  });
});

// ---- Advanced Settings ----
document.getElementById('advHead').addEventListener('click', () => {
  const body = document.getElementById('advBody');
  const chev = document.getElementById('advChev');
  const open = body.style.display === 'block';
  body.style.display = open ? 'none' : 'block';
  chev.classList.toggle('open', !open);
});

document.getElementById('dateTolSlider').addEventListener('input', e => {
  document.getElementById('dateTolLabel').textContent = e.target.value + ' gün';
});
document.getElementById('fuzzySlider').addEventListener('input', e => {
  document.getElementById('fuzzyLabel').textContent = '%' + e.target.value;
});

// ---- File loading ----
function onBothLoaded() {
  buildMapping();
  buildManualSelects(files);
}

[0, 1].forEach(i => {
  const input = document.getElementById('file' + i);
  const drop = document.getElementById('drop' + i);

  input.addEventListener('change', () => {
    if (input.files[0]) loadFile(XLSX, i, input.files[0], onBothLoaded);
  });
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('dragover'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragover'));
  drop.addEventListener('drop', e => {
    e.preventDefault(); drop.classList.remove('dragover');
    if (e.dataTransfer.files[0]) loadFile(XLSX, i, e.dataTransfer.files[0], onBothLoaded);
  });
});

// ---- Run matching ----
document.getElementById('btnRun').addEventListener('click', () => {
  const { mi, bi } = getMatchingColIdx();
  if (mi.name < 0 || bi.name < 0) {
    alert('Lütfen her iki dosyada da isim/açıklama sütununu seçin.'); return;
  }
  const settings = getSettings();
  results = runMatching(files, { mi, bi }, settings);
  results.forEach(r => applyApprovals(r, approvals));

  // Update manual state with unmatched items
  const mColSel = document.getElementById('man_m_col');
  const bColSel = document.getElementById('man_b_col');
  if (+mColSel.value < 0) mColSel.value = mi.name;
  if (+bColSel.value < 0) bColSel.value = bi.name;
  document.getElementById('btnManLoad').disabled = false;

  const zeroRecs = results.filter(r => r.status === 'nomatch');
  manState.mItems = zeroRecs.map((r, i) => ({ rowIdx: i, val: r.g.name, lbl: r.g.code }));
  const usedIdxs = {};
  results.forEach(r => r.matches.forEach(c => { usedIdxs[c.b.idx] = true; }));
  manState.bItems = files[1].rows.reduce((acc, r, ri) => {
    if (usedIdxs[ri]) return acc;
    const v = String(r[bi.name] != null ? r[bi.name] : '').trim();
    if (!v) return acc;
    if (!acc.some(x => x.val === v)) acc.push({ rowIdx: ri, val: v, lbl: bi.code >= 0 ? String(r[bi.code] || '').trim() : '' });
    return acc;
  }, []);
  manState.selM = null; manState.selB = null;

  if (manState.mItems.length > 0 || manState.bItems.length > 0) {
    document.getElementById('manWorkspace').classList.add('show');
    renderManLists();
    renderManPairs(files);
  }

  renderStats(results, files);
  document.getElementById('toolbar').classList.add('show');
  ['sh1','sh2','sh3'].forEach(id => { document.getElementById(id).style.display = 'flex'; });
  ['tc1','tc2','tc3'].forEach(id => { document.getElementById(id).classList.add('show'); });
  renderTable(results, document.getElementById('search').value);
  renderDashboard(results, manState.pairs);
});

// ---- Search ----
document.getElementById('search').addEventListener('input', e => {
  renderTable(results, e.target.value);
});

// ---- Table interactions (delegated) ----
document.addEventListener('click', e => {
  // Row toggle
  const row = e.target.closest('tr.row');
  if (row) {
    const prefix = row.dataset.prefix;
    const idx = row.dataset.idx;
    if (prefix && idx !== undefined) {
      row.classList.toggle('open');
      document.getElementById('det' + prefix + idx).classList.toggle('open');
    }
  }

  // Approve / unapprove
  const btnApprove = e.target.closest('.btn-approve');
  if (btnApprove) {
    e.stopPropagation();
    const i = +btnApprove.dataset.rec;
    const r = results[i];
    const ap = approvals[r.key] || {};
    ['A','B','C'].forEach(p => {
      const det = document.getElementById('det' + p + i);
      if (det) det.querySelectorAll('.stage-check').forEach(cb => {
        const s = cb.getAttribute('data-stage');
        if (cb.checked) ap[s] = true; else delete ap[s];
      });
    });
    if (Object.keys(ap).length) approvals[r.key] = ap; else delete approvals[r.key];
    saveApprovals(approvals);
    updateDbBar();
    applyApprovals(r, approvals);
    renderStats(results, files);
    renderTable(results, document.getElementById('search').value);
    renderDashboard(results, manState.pairs);
  }

  const btnUnapprove = e.target.closest('.btn-unapprove');
  if (btnUnapprove) {
    e.stopPropagation();
    const i = +btnUnapprove.dataset.rec;
    const r = results[i];
    delete approvals[r.key];
    saveApprovals(approvals);
    updateDbBar();
    applyApprovals(r, approvals);
    renderStats(results, files);
    renderTable(results, document.getElementById('search').value);
    renderDashboard(results, manState.pairs);
  }
});

// ---- Approvals DB ----
document.getElementById('btnExportApprovals').addEventListener('click', () => exportApprovals(approvals));

document.getElementById('inputImportApprovals').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = ev => {
    try {
      const d = JSON.parse(ev.target.result);
      const inc = (d && d.approvals) ? d.approvals : d;
      if (!inc || typeof inc !== 'object') throw new Error('Geçersiz format');
      let n = 0;
      Object.keys(inc).forEach(k => {
        if (inc[k] && typeof inc[k] === 'object') { approvals[k] = Object.assign({}, approvals[k] || {}, inc[k]); n++; }
      });
      saveApprovals(approvals);
      updateDbBar();
      if (results.length) {
        results.forEach(rec => applyApprovals(rec, approvals));
        renderStats(results, files);
        renderTable(results, document.getElementById('search').value);
      }
      alert(n + ' onay içe aktarıldı.');
    } catch { alert('Geçersiz dosya.'); }
  };
  r.readAsText(file);
  e.target.value = '';
});

document.getElementById('btnClearApprovals').addEventListener('click', () => {
  if (!confirm('Tüm onaylar silinecek?')) return;
  approvals = {};
  saveApprovals(approvals);
  updateDbBar();
  if (results.length) {
    results.forEach(rec => applyApprovals(rec, approvals));
    renderStats(results, files);
    renderTable(results, document.getElementById('search').value);
  }
});

// ---- Export ----
document.getElementById('btnCsv').addEventListener('click', () => downloadCSV(results, XLSX));
document.getElementById('btnXlsx').addEventListener('click', () => downloadXLSX(results, XLSX));

// ---- Manuel matching ----
document.getElementById('btnManLoad').addEventListener('click', () => {
  loadManualWorkspace(files, results);
});

document.getElementById('btnLink').addEventListener('click', () => {
  linkSelected(files);
  renderDashboard(results, manState.pairs);
});

document.getElementById('btnManSave').addEventListener('click', () => {
  saveManualPairs(manState.pairs);
  const n = document.getElementById('manSaveNote');
  n.textContent = manState.pairs.length + ' eşleştirme kaydedildi — ' + new Date().toLocaleTimeString('tr-TR');
  setTimeout(() => { n.textContent = ''; }, 4000);
});

document.getElementById('btnManExport').addEventListener('click', () => exportManualPairs(manState.pairs));

document.getElementById('manMSearch').addEventListener('input', () => renderManList('m'));
document.getElementById('manBSearch').addEventListener('input', () => renderManList('b'));

// Manuel list delegated events
document.getElementById('manMList').addEventListener('click', e => {
  const head = e.target.closest('.mi-head');
  if (head) toggleManItem(head.dataset.side, +head.dataset.idx);
  const selBtn = e.target.closest('.mi-sel-btn');
  if (selBtn) { e.stopPropagation(); selectManItem(selBtn.dataset.side, +selBtn.dataset.idx); }
});
document.getElementById('manBList').addEventListener('click', e => {
  const head = e.target.closest('.mi-head');
  if (head) toggleManItem(head.dataset.side, +head.dataset.idx);
  const selBtn = e.target.closest('.mi-sel-btn');
  if (selBtn) { e.stopPropagation(); selectManItem(selBtn.dataset.side, +selBtn.dataset.idx); }
});

document.getElementById('manPairsList').addEventListener('click', e => {
  const summary = e.target.closest('.mpr-summary');
  if (summary) toggleManPair(+summary.dataset.pair);
  const unlink = e.target.closest('.btn-unlink');
  if (unlink) {
    e.stopPropagation();
    unlinkPair(+unlink.dataset.pair, files);
    renderDashboard(results, manState.pairs);
  }
});

// ---- Init ----
updateDbBar();
try { manState.pairs = loadManualPairs(); } catch { manState.pairs = []; }
