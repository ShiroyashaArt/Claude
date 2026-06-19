const DB_KEY = 'kiramatch_approvals';
const MAN_KEY = 'kiramatch_manual_pairs';

const mem = {};

function storeGet(k) {
  try { return localStorage.getItem(k); } catch { return mem[k] || null; }
}

function storeSet(k, v) {
  try { localStorage.setItem(k, v); } catch { mem[k] = v; }
}

export function loadApprovals() {
  try { return JSON.parse(storeGet(DB_KEY) || '{}'); } catch { return {}; }
}

export function saveApprovals(approvals) {
  storeSet(DB_KEY, JSON.stringify(approvals));
}

export function loadManualPairs() {
  try { return JSON.parse(storeGet(MAN_KEY) || '[]'); } catch { return []; }
}

export function saveManualPairs(pairs) {
  storeSet(MAN_KEY, JSON.stringify(pairs));
}
