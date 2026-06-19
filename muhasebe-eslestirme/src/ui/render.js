import { esc } from '../utils/text.js';
import { fmtMoney, fmtDate } from '../utils/parsers.js';
import { WEIGHTS } from '../matching/engine.js';

const SMETA = [
  { k: 'code', t: 'Aşama 2 · Kod', w: WEIGHTS.code },
  { k: 'name', t: 'Aşama 1 · İsim', w: WEIGHTS.name },
  { k: 'date', t: 'Aşama 3 · Tarih', w: WEIGHTS.date },
  { k: 'amount', t: 'Aşama 4 · Toplam Tutar', w: WEIGHTS.amount },
];

export function relColor(s) {
  return s >= 70 ? 'var(--green-m)' : (s >= 40 ? 'var(--warn)' : 'var(--red)');
}

export function statusBadge(r) {
  let badges = '';
  if (r.status === 'paid') badges += '<span class="badge b-g">Ödendi</span>';
  else if (r.status === 'unpaid') badges += '<span class="badge b-w">Sorunlu</span>';
  else badges += '<span class="badge b-r">Eşleşmedi</span>';
  if (r.stages?.amount?.partial) badges += ' <span class="badge b-split">Bölünmüş</span>';
  if (r.stages?.name?.fuzzy && r.stages?.name?.ok) badges += ' <span class="badge" style="background:#fef3dc;color:#9a5c00">~Bulanık</span>';
  return badges;
}

export function rowHTML(r, i, prefix) {
  const bTxt = r.matches.length ? fmtMoney(r.bankTotal) : '0,00 ₺';
  return (
    `<tr class="row" id="row${prefix}${i}" data-prefix="${prefix}" data-idx="${i}">` +
    `<td><span class="chev">▶</span></td>` +
    `<td class="name">${esc(r.g.name)}<div class="sub">${r.g.rows} satır · ${r.matches.length} ödeme</div></td>` +
    `<td class="mono">${esc(r.g.code || '—')}</td>` +
    `<td class="mono">${fmtMoney(r.g.total)} ↔ ${bTxt}</td>` +
    `<td><div class="relbar"><div class="track"><div class="fill" style="width:${r.score}%;background:${relColor(r.score)}"></div></div><span class="pct">%${r.score}</span></div></td>` +
    `<td>${statusBadge(r)}</td>` +
    `</tr><tr class="detail" id="det${prefix}${i}"><td colspan="6">${detailHTML(r, i)}</td></tr>`
  );
}

function detailHTML(r, i) {
  const anyAp = ['code', 'name', 'date', 'amount'].some(s => r.stages[s].approved);
  const pl = r.matches.length
    ? '<ul class="paylist">' + r.matches.map(c => {
        const via = c.nameOk && c.codeOk ? 'isim+kod' : (c.nameOk ? 'isim' : 'kod');
        let t = c.b.text || '—';
        if (t.length > 70) t = t.slice(0, 70) + '…';
        return `<li>• ${fmtDate(c.b.date)} · ${fmtMoney(c.b.amount)} · ${esc(t)} <span style="color:var(--blue)">[${via}]</span></li>`;
      }).join('') + '</ul>'
    : '';

  const sum =
    `<div class="aggsum">` +
    `<span><b>Muhasebe:</b> ${r.g.rows} satır · toplam <b>${fmtMoney(r.g.total)}</b></span>` +
    `<span><b>Banka:</b> ${r.matches.length} ödeme · toplam <b>${fmtMoney(r.matches.length ? r.bankTotal : 0)}</b></span>` +
    (r.g.hasAmt && r.bankHasAmt ? `<span><b>Fark:</b> ${fmtMoney(r.bankTotal - r.g.total)}</span>` : '') +
    pl + '</div>';

  const cards = SMETA.map(sm => {
    const st = r.stages[sm.k];
    const cls = st.approved ? 'appr' : (st.ok ? 'pass' : 'fail');
    const state = st.approved ? '<span class="ap">Onaylandı</span>' : (st.ok ? '<span class="ok">Geçti</span>' : '<span class="no">Hata</span>');
    const chk = !st.ok
      ? `<label class="appr-check"><input type="checkbox" class="stage-check" data-rec="${i}" data-stage="${sm.k}" ${st.approved ? 'checked' : ''}/> Manuel onayla</label>`
      : '';
    return `<div class="scard ${cls}"><div class="t"><b>${sm.t}</b><span class="pts">%${sm.w} · ${state}</span></div><div class="msg">${esc(st.msg)}</div><div class="cmp">${esc(st.cmp)}</div>${chk}</div>`;
  }).join('');

  return sum +
    `<div class="stagecards">${cards}</div>` +
    `<div class="detail-actions">` +
    `<button class="btn-approve" data-rec="${i}">Onayla &amp; Kaydet</button>` +
    (anyAp ? `<button class="btn-unapprove" data-rec="${i}">Onayı Kaldır</button>` : '') +
    ` <span class="appr-note">Onaylar veritabanına yazılır; sonraki taramalarda otomatik uygulanır.</span>` +
    `</div>`;
}

export function renderStats(results, files) {
  const total = results.length;
  const totalRows = files[0]
    ? files[0].rows.filter(r => r.some(c => String(c).trim() !== '')).length : 0;
  const paid = results.filter(r => r.status === 'paid').length;
  const unpaid = results.filter(r => r.status === 'unpaid').length;
  const nomatch = results.filter(r => r.status === 'nomatch').length;
  const avg = total ? Math.round(results.reduce((a, r) => a + r.score, 0) / total) : 0;
  const paidSum = results.filter(r => r.status === 'paid').reduce((a, r) => a + (r.g.hasAmt ? r.g.total : 0), 0);
  const muhSum = results.reduce((a, r) => a + (r.g.hasAmt ? r.g.total : 0), 0);
  const bankSum = results.reduce((a, r) => a + (r.bankHasAmt ? r.bankTotal : 0), 0);
  const nomatchSum = results.filter(r => r.status === 'nomatch').reduce((a, r) => a + (r.g.hasAmt ? r.g.total : 0), 0);

  const el = document.getElementById('stats');
  el.innerHTML =
    `<div class="stat"><div class="n">${totalRows}</div><div class="l">Muhasebe satırı · ${total} cari</div></div>` +
    `<div class="stat g"><div class="n">${paid}</div><div class="l">Ödendi · ${fmtMoney(paidSum)}</div></div>` +
    `<div class="stat w"><div class="n">${unpaid}</div><div class="l">Sorunlu eşleşme</div></div>` +
    `<div class="stat r"><div class="n">${nomatch}</div><div class="l">Eşleşmedi · ${fmtMoney(nomatchSum)}</div></div>` +
    `<div class="stat"><div class="n">%${avg}</div><div class="l">Ort. puan · Banka toplamı ${fmtMoney(bankSum)}</div></div>`;
  el.classList.add('show');
}

export function renderTable(results, searchQuery) {
  const q = searchQuery || '';
  const normQ = q.toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim();
  const all = results.filter(r => {
    if (!normQ) return true;
    const name = r.g.name.toUpperCase().replace(/[^A-Z0-9 ]/g, '');
    const code = (r.g.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return name.includes(normQ) || code.includes(normQ.replace(/ /g, ''));
  });

  const paid = all.filter(r => r.status === 'paid');
  const unpaid = all.filter(r => r.status === 'unpaid');
  const nomatch = all.filter(r => r.status === 'nomatch');

  function fill(tbId, emId, scId, arr, prefix) {
    document.getElementById(scId).textContent = arr.length + ' kayıt';
    document.getElementById(emId).style.display = arr.length ? 'none' : 'block';
    document.getElementById(tbId).innerHTML = arr.map((r, i) => rowHTML(r, results.indexOf(r), prefix)).join('');
  }
  fill('tb1', 'em1', 'sc1', paid, 'A');
  fill('tb2', 'em2', 'sc2', unpaid, 'B');
  fill('tb3', 'em3', 'sc3', nomatch, 'C');
}

export function renderDashboard(results, manPairs) {
  const el = document.getElementById('dashContent');
  if (!results.length && !manPairs.length) {
    el.innerHTML = '<div class="dash-empty"><div class="de-icon">📊</div><p>Otomatik eşleştirmeyi çalıştırın veya manuel eşleştirme yapın.</p></div>';
    return;
  }

  const paid = results.filter(r => r.status === 'paid').length;
  const unpaid = results.filter(r => r.status === 'unpaid').length;
  const nomatch = results.filter(r => r.status === 'nomatch').length;
  const muhTotal = results.reduce((a, r) => a + (r.g.hasAmt ? r.g.total : 0), 0);
  const bankTotal = results.reduce((a, r) => a + (r.bankHasAmt ? r.bankTotal : 0), 0);
  const paidSum = results.filter(r => r.status === 'paid').reduce((a, r) => a + (r.g.hasAmt ? r.g.total : 0), 0);

  const kpi =
    `<div class="dash-kpi-grid">` +
    `<div class="kpi kpi-g"><div class="kv">${paid}</div><div class="kl">Uyuşan cari</div></div>` +
    `<div class="kpi kpi-w"><div class="kv">${unpaid}</div><div class="kl">Sorunlu eşleşme</div></div>` +
    `<div class="kpi kpi-r"><div class="kv">${nomatch}</div><div class="kl">Eşleşmeyen cari</div></div>` +
    `<div class="kpi"><div class="kv">${manPairs.length}</div><div class="kl">Manuel eşleştirme</div></div>` +
    `<div class="kpi kpi-g"><div class="kv">${fmtMoney(paidSum)}</div><div class="kl">Ödenen toplam</div></div>` +
    `<div class="kpi"><div class="kv">${fmtMoney(muhTotal)}</div><div class="kl">Muhasebe toplamı</div></div>` +
    `<div class="kpi"><div class="kv">${fmtMoney(bankTotal)}</div><div class="kl">Banka toplamı</div></div>` +
    `<div class="kpi ${Math.abs(muhTotal - bankTotal) < 0.01 ? 'kpi-g' : 'kpi-r'}"><div class="kv">${fmtMoney(bankTotal - muhTotal)}</div><div class="kl">Net fark</div></div>` +
    `</div>`;

  const donuts = renderDonuts(paid, unpaid, nomatch, paidSum, muhTotal);
  const barChart = renderBarChart(results);
  const manTable = renderManTable(manPairs);
  const autoTable = renderAutoTable(results);

  el.innerHTML = kpi + donuts + barChart + manTable + autoTable;
}

function donutSVG(vals, colors, r = 54) {
  const cx = 60, cy = 60;
  const total = vals.reduce((a, b) => a + b, 0);
  if (!total) return '<svg width="120" height="120"></svg>';
  let start = 0, paths = '';
  vals.forEach((v, i) => {
    const pct = v / total;
    const large = pct > 0.5 ? 1 : 0;
    const a = start * 2 * Math.PI;
    const b2 = (start + pct) * 2 * Math.PI;
    if (pct >= 1) {
      paths += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colors[i]}" />`;
    } else {
      const x1 = cx + r * Math.sin(a), y1 = cy - r * Math.cos(a);
      const x2 = cx + r * Math.sin(b2), y2 = cy - r * Math.cos(b2);
      paths += `<path d="M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${colors[i]}" />`;
    }
    start += pct;
  });
  return `<svg class="donut-svg" width="120" height="120"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="var(--br)" stroke-width="1"/><g>${paths}</g><circle cx="${cx}" cy="${cy}" r="${r * 0.58}" fill="#fff"/></svg>`;
}

function renderDonuts(paid, unpaid, nomatch, paidSum, muhTotal) {
  const d1 = donutSVG([paid, unpaid, nomatch], ['var(--green-m)', 'var(--warn)', 'var(--red)']);
  const d2 = donutSVG(muhTotal > 0 ? [paidSum, muhTotal - paidSum] : [0, 1], ['var(--green-m)', 'var(--paper3)']);
  return `<div class="dash-donut-row">` +
    `<div class="dash-donut-card">${d1}<div class="donut-legend">` +
    `<div class="dl-row"><span class="dl-dot" style="background:var(--green-m)"></span><span class="dl-lbl">Uyuşan</span><span class="dl-val">${paid} cari</span></div>` +
    `<div class="dl-row"><span class="dl-dot" style="background:var(--warn)"></span><span class="dl-lbl">Sorunlu</span><span class="dl-val">${unpaid} cari</span></div>` +
    `<div class="dl-row"><span class="dl-dot" style="background:var(--red)"></span><span class="dl-lbl">Eşleşmedi</span><span class="dl-val">${nomatch} cari</span></div>` +
    `</div></div>` +
    `<div class="dash-donut-card">${d2}<div class="donut-legend">` +
    `<div class="dl-row"><span class="dl-dot" style="background:var(--green-m)"></span><span class="dl-lbl">Ödenen</span><span class="dl-val">${fmtMoney(paidSum)}</span></div>` +
    `<div class="dl-row"><span class="dl-dot" style="background:var(--paper3)"></span><span class="dl-lbl">Kalan</span><span class="dl-val">${fmtMoney(muhTotal - paidSum)}</span></div>` +
    `</div></div>` +
    `</div>`;
}

function renderBarChart(results) {
  const top10 = results.filter(r => r.g.hasAmt).slice(0, 10);
  if (!top10.length) return '';
  const maxAmt = Math.max(...top10.map(r => r.g.total));
  const bars = top10.map(r => {
    const pct = Math.round(r.g.total / maxAmt * 100);
    const color = r.status === 'paid' ? 'var(--green-m)' : (r.status === 'unpaid' ? 'var(--warn)' : 'var(--red)');
    const label = r.g.name.length > 22 ? r.g.name.slice(0, 22) + '…' : r.g.name;
    return `<div class="dash-bar-row"><span class="dbl" title="${esc(r.g.name)}">${esc(label)}</span><div class="dbtrack"><div class="dbfill" style="width:${pct}%;background:${color};"></div></div><span class="dbv">${fmtMoney(r.g.total)}</span></div>`;
  }).join('');
  return `<div class="dash-bar-wrap"><h4>En Yüksek Tutarlı Cariler</h4>${bars}</div>`;
}

function renderManTable(manPairs) {
  if (!manPairs.length) return '';
  const rows = manPairs.map((p, i) => {
    const diff = !isNaN(p.mTotal) && !isNaN(p.bTotal) ? p.bTotal - p.mTotal : NaN;
    const diffStyle = isNaN(diff) ? 'color:var(--ink4)' : (Math.abs(diff) < 0.01 ? 'color:var(--green)' : 'color:var(--red)');
    return `<tr><td class="mono">${i + 1}</td><td>${esc(p.mVal)}<br><small style="color:var(--ink4)">${esc(p.mLbl || '')}</small></td><td class="pair-arrow">↔</td><td>${esc(p.bVal)}<br><small style="color:var(--ink4)">${esc(p.bLbl || '')}</small></td><td class="mono">${fmtMoney(p.mTotal)}</td><td class="mono">${fmtMoney(p.bTotal)}</td><td class="mono" style="${diffStyle}">${fmtMoney(diff)}</td><td class="mono">${p.mDates?.[0] || '—'}</td></tr>`;
  }).join('');
  return `<div class="dash-section"><div class="dash-section-head"><h3>Manuel Eşleştirmeler</h3><span>${manPairs.length} çift</span></div><table class="dash-table"><thead><tr><th>#</th><th>Muhasebe</th><th style="width:30px"></th><th>Banka</th><th>Muh Toplam</th><th>Banka Toplam</th><th>Fark</th><th>Tarih</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderAutoTable(results) {
  const allPairs = results.filter(r => r.matches.length > 0);
  if (!allPairs.length) return '';
  const rows = allPairs.map(r => {
    const diff = r.g.hasAmt && r.bankHasAmt ? r.bankTotal - r.g.total : NaN;
    const diffStyle = isNaN(diff) ? 'color:var(--ink4)' : (Math.abs(diff) < 0.01 ? 'color:var(--green)' : 'color:var(--red)');
    return `<tr><td class="name">${esc(r.g.name)}</td><td class="mono">${esc(r.g.code || '—')}</td><td class="mono">${fmtMoney(r.g.total)}</td><td class="mono">${fmtMoney(r.bankTotal)}</td><td class="mono" style="${diffStyle}">${fmtMoney(diff)}</td><td class="mono">%${r.score}</td><td>${statusBadge(r)}</td></tr>`;
  }).join('');
  return `<div class="dash-section"><div class="dash-section-head"><h3>Otomatik Eşleştirmeler</h3><span>${allPairs.length} cari · yüksekten düşüğe</span></div><table class="dash-table"><thead><tr><th>Cari</th><th>Kod</th><th>Muh Toplam</th><th>Banka Toplam</th><th>Fark</th><th>Puan</th><th>Durum</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
