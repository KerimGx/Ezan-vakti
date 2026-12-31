// Kayıt: tarayıcı deposu + Android köprüsü (uygulama verisi)
import { newAccount, fixUid } from './sim/kahraman.js';
const K = 'son-agit-kayit'; const A = () => window.Kopru;
export function yukle() { let s = null; try { s = A()?.oku() || null; } catch { } if (!s) try { s = localStorage.getItem(K); } catch { } let a = null; if (s) try { a = JSON.parse(s); } catch { try { a = JSON.parse(localStorage.getItem(K + '-yedek')); } catch { } } const n = newAccount(); if (!a) return n; a = { ...n, ...a, town: { ...n.town, ...a.town }, mats: { ...n.mats, ...a.mats }, opt: { ...n.opt, ...a.opt } }; try { fixUid(a); } catch { } return a; }
let son = ''; export function kaydet(a) { let s; try { s = JSON.stringify(a); } catch { return; } if (s === son) return; try { if (A()) A().yaz(s); } catch { } try { if (son) localStorage.setItem(K + '-yedek', son); localStorage.setItem(K, s); } catch { } son = s; }
export const titre = ms => { try { if (A()) A().titre(ms); else navigator.vibrate?.(ms); } catch { } };
