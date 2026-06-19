export function normalizeTr(s) {
  s = String(s == null ? '' : s);
  const m = {
    'ş':'s','Ş':'S','ç':'c','Ç':'C','ğ':'g','Ğ':'G',
    'ü':'u','Ü':'U','ö':'o','Ö':'O','ı':'i','İ':'I',
    'â':'a','Â':'A','î':'i','Î':'I','û':'u','Û':'U',
  };
  s = s.replace(/[şŞçÇğĞüÜöÖıİâÂîÎûÛ]/g, c => m[c] || c);
  return s.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function normCode(s) {
  return String(s == null ? '' : s).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
  })[c]);
}
