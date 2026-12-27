// DOM arayüzü: HUD, çanta, yetenekler, karakter, tüccar, demirci, sandık, geçit.
import { simge } from './simge.js';
import { BASES, SLOTS, RARITY, AFFIXES } from '../data/items.js';
import { SKILLS, TREES, canLearn, MAX_SKILL } from '../data/skills.js';
import { FLOORS, DIFFICULTY, TRAITS } from '../data/monsters.js';
import { derive, equip, equipError, xpFor, MAX_LEVEL } from '../game/hero.js';
import { Bag, price, drop } from '../game/loot.js';
import { MAX_IKSIR } from '../game/sim.js';
import { FLOOR, WALL } from '../world/grid.js';
const $ = (s, k = document) => k.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const OLUM = v => `Ölümsüzlere +%${v} hasar`;
export const satis = it => Math.max(1, Math.round(price(it) * 0.25));
const YUVA = { baslik: [6.1, 0, 2.8, 2.8, 'Baş'], kolye: [9.7, 1.1, 1.5, 1.5, 'Kolye'], silah: [0.6, 1.6, 3.2, 5.2, 'Silah'], govde: [5.6, 3.3, 3.8, 5, 'Gövde'], eldiven: [0.8, 7.4, 2.8, 2.8, 'El'], kemer: [5.6, 8.7, 3.8, 1.5, 'Kemer'], cizme: [11.4, 7.4, 2.8, 2.8, 'Ayak'], yuzuk1: [4, 10.6, 1.5, 1.5, 'Yüzük'], yuzuk2: [9.6, 10.6, 1.5, 1.5, 'Yüzük'] };

export class Arayuz {
  constructor(oyun) { this.o = oyun; this.sec = null; this.panel = null; this.son = {}; this.iconlar = new Map(); this._hud(); }
  ikon(ad) {
    const c = document.createElement('canvas'), k = this.o.gl.kare[ad]; c.className = 'ik';
    if (!k) { c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = ad.includes('Can') ? '#c02a20' : ad.includes('Mana') ? '#2a55c8' : '#8a7d68'; g.fillRect(4, 3, 8, 11); return c; }
    c.width = k[2]; c.height = k[3]; c.getContext('2d').drawImage(this.o.atlasImg, k[0], k[1], k[2], k[3], 0, 0, k[2], k[3]); c.style.aspectRatio = k[2] + '/' + k[3]; return c;
  }
  _hud() {
    const h = $('#hud'); h.innerHTML = `<canvas id="harita" width="136" height="102"></canvas><div id="kat"></div><div id="etkiler"></div>
      <div id="dusman" hidden><b></b><div><i></i></div><small></small></div>
      <div class="kure" id="kc"><i></i><b></b></div><div class="kure m" id="km"><i></i><b></b></div>
      <button class="iks" id="ic" style="left:50%;margin-left:-15rem"></button><button class="iks" id="im" style="left:50%;margin-left:12.300rem"></button>
      <div id="orta"><div id="ortayazi"></div><div id="xp"><i></i></div></div>
      <button id="etk" class="dg" hidden></button><div id="ders" hidden></div>
      <button class="yuv" id="bv">${simge('vur')}</button>${[0, 1, 2, 3].map(i => `<button class="yuv yet" id="y${i}"></button>`).join('')}
      <button class="yuv men" id="mc">${simge('canta')}</button><button class="yuv men" id="my">${simge('yetenek')}<u hidden></u></button><button class="yuv men" id="mk">${simge('kisi')}<u hidden></u></button><button class="yuv men" id="mm">${simge('menu')}</button><div id="cubuk" hidden><i></i></div>`;
    const tik = (id, f) => $(id).addEventListener('click', () => { this.o.ses.cal('tik'); f(); });
    tik('#mc', () => this.ac('canta')); tik('#my', () => this.ac('yetenek')); tik('#mk', () => this.ac('kisi')); tik('#mm', () => this.ac('menu'));
    for (const [id, k] of [['#ic', 'can'], ['#im', 'mana']]) $(id).addEventListener('pointerdown', () => { this.o.girdi.iksir = k; });
    $('#etk').addEventListener('click', () => this.o.etkiles());
    this.hc = $('#harita').getContext('2d'); this.bar();
  }
  bar() { const h = this.o.h; for (let i = 0; i < 4; i++) { const b = $('#y' + i), id = h?.bar[i]; b.innerHTML = id ? simge(id) + '<em></em>' : ''; b.classList.toggle('bos', !id); } this.son = {}; }
  yaz(k, v, f) { if (this.son[k] !== v) { this.son[k] = v; f(v); } }
  // Her karede çağrılır; yalnız değişen değerler DOM'a yazılır.
  guncelle(w) {
    const h = w.h, d = w.d, p = w.p;
    this.yaz('can', Math.ceil(h.can) + '/' + d.can, v => { $('#kc b').textContent = Math.ceil(h.can); $('#kc i').style.transform = `scaleY(${h.can / d.can})`; });
    this.yaz('mana', Math.floor(h.mana) + '/' + d.mana, v => { $('#km b').textContent = Math.floor(h.mana); $('#km i').style.transform = `scaleY(${h.mana / d.mana})`; });
    for (const [id, k, ad] of [['#ic', 'can', 'e/iksirCan'], ['#im', 'mana', 'e/iksirMana']]) this.yaz(id, h.iksir[k], v => { const b = $(id); b.innerHTML = ''; const c = this.ikon(ad); c.style.cssText += 'width:78%;margin:auto'; b.append(c); b.insertAdjacentHTML('beforeend', `<span>${v}</span>`); b.style.opacity = v ? 1 : 0.4; });
    this.yaz('sv', h.level + '|' + h.xp + '|' + h.altin, () => { $('#xp i').style.transform = `scaleX(${h.level >= MAX_LEVEL ? 1 : h.xp / xpFor(h.level)})`; $('#ortayazi').textContent = `Seviye ${h.level} · ${h.altin} altın`; });
    this.yaz('puan', h.skillPoints + '|' + h.statPoints, () => { for (const [id, n] of [['#my u', h.skillPoints], ['#mk u', h.statPoints]]) { $(id).hidden = !n; $(id).textContent = n; } });
    for (let i = 0; i < 4; i++) { const id = h.bar[i]; if (!id) continue; const s = SKILLS[id], l = h.skills[id] || 0, o = Math.max(0, (p.bekleme[id] || 0) / (s.bekleme || 1)); this.yaz('b' + i, Math.round(o * 30), v => $(`#y${i} em`).style.setProperty('--d', v / 30 * 100 + '%')); this.yaz('m' + i, !l || h.mana < s.mana(l), v => $('#y' + i).classList.toggle('yok', v)); }
    const y = p.olu ? null : w.yakin(); this.yaz('yakin', y ? y.ad + (y.o.esya?.id || '') : '', v => { const b = $('#etk'); b.hidden = !v; if (v) { b.textContent = y.tip === 'esya' ? 'Al: ' + y.ad : y.ad; b.style.color = y.tip === 'esya' ? RARITY[y.o.esya.nadir].renk : ''; } });
    let m = w.boss && w.boss.suru.uyan && !w.boss.olu ? w.boss : null; if (!m) { let b = 7; for (const q of w.mon) if (!q.olu && q.suru.uyan) { const u = Math.hypot(q.x - p.x, q.y - p.y) - (q.rank === 'essiz' ? 4 : 0) - (q === p.hedef ? 3 : 0); if (u < b) { b = u; m = q; } } }
    this.yaz('dus', m ? m.ad + m.sev + m.rank : '', v => { $('#dusman').hidden = !v; if (v) { $('#dusman b').textContent = m.ad; $('#dusman b').style.color = m.boss ? '#ff9a4a' : m.hasim ? '#ff5a4a' : m.rank === 'essiz' ? '#e8b860' : m.rank === 'sampiyon' ? '#8fa6ff' : ''; $('#dusman small').textContent = m.boss ? m.def.unvan : m.hasim ? 'Can Düşmanın · ' + m.huy.map(t => TRAITS[t].ad).join(' · ') : m.huy.length ? m.huy.map(t => TRAITS[t].ad).join(' · ') : m.rank === 'sampiyon' ? 'Şampiyon' : ''; } });
    if (m) this.yaz('dcan', Math.round(m.can / m.canM * 200) + m.ad, () => $('#dusman i').style.transform = `scaleX(${Math.max(0, m.can / m.canM)})`);
    this.yaz('etkiler', h.etkiler.map(e => e.ad + ' ' + Math.ceil(e.kalan)).join('\n') + (p.zehir ? '\nZehirli' : ''), v => { $('#etkiler').innerText = v; });
    this.yaz('kat', w.kat, () => { $('#kat').textContent = w.kat < 0 ? 'Son Ocak Kampı' : `${w.f.ad}${h.zorluk ? ' · ' + DIFFICULTY[h.zorluk].ad : ''}`; });
    this._ders(w);
    if (!(this._ht > performance.now())) { this._ht = performance.now() + 160; this._harita(w); }
    this._etiket(w);
  }
  // İlk oyunda sırayla gösterilen ipuçları; koşul sağlanınca sonrakine geçer.
  _ders(w) {
    const h = w.h, p = w.p, D = [['Sol yarıya dokunup sürükle: yürü', () => (this._yol = (this._yol || 0) + (p.hal === 'yuru' ? 1 : 0)) > 40], ['Yıldıza dokun ve ilk yetenek puanını harca', () => Object.keys(h.skills).length > 0], ['Kuzeydeki demir kapıya git, Mezarlığa gir', () => w.kat >= 0], ['Balta düğmesini basılı tut: saldır. Çevresindekiler yeteneklerin', () => h.xp > 0 || h.level > 1], ['Canın azalınca kırmızı iksire dokun. Yeteneği sürükleyerek nişan alabilirsin', () => h.level > 1]];
    h.ders ??= h.level > 1 ? D.length : 0; if (h.ders < D.length && D[h.ders][1]()) { h.ders++; this.o.ses.cal('kusan'); } this.yaz('ders', h.ders, v => { const e = $('#ders'); e.hidden = v >= D.length; if (v < D.length) e.textContent = D[v][0]; });
  }
  _harita(w) {
    const c = this.hc, g = w.g, p = w.p; c.clearRect(0, 0, 136, 102); const q = 2, X = (x, y) => [68 + (x - y - p.x + p.y) * q, 51 + (x + y - p.x - p.y) * q / 2], R = 38;
    for (let y = Math.max(0, p.y - R | 0); y < Math.min(g.h, p.y + R); y++) for (let x = Math.max(0, p.x - R | 0); x < Math.min(g.w, p.x + R); x++) { const i = g.i(x, y); if (!w.kesif[i]) continue; const t = g.cells[i]; if (t === FLOOR) c.fillStyle = w.vis[i] ? '#8a7a5a66' : '#6a604a38'; else if (t === WALL) c.fillStyle = '#d8b878aa'; else continue; const [a, b] = X(x, y); c.fillRect(a | 0, b | 0, 2, 1.500); }
    const nk = (o, r, s = 3) => { const i = g.i(o.x | 0, o.y | 0); if (!w.kesif[i]) return; const [a, b] = X(o.x, o.y); c.fillStyle = r; c.fillRect(a - 1 | 0, b - 1 | 0, s, s); };
    nk(w.map.exit, '#ffb040', 4); if (w.map.waypoint) nk(w.map.waypoint, '#50a0ff', 4); for (const s of w.map.shrines) if (!s.acik) nk(s, '#50d0ff'); for (const s of w.map.chests) if (!s.acik) nk(s, '#e8d060'); for (const m of w.mon) if (!m.olu && w.vis[g.i(m.x | 0, m.y | 0)]) nk(m, m.rank === 'essiz' || m.boss ? '#ff9a30' : '#e03020', m.boss ? 4 : 2); c.fillStyle = '#fff'; c.fillRect(67, 50, 3, 3);
  }
  // Yerdeki eşyaların adları.
  _etiket(w) {
    const k = $('#etiket'), v = this.o.panelAcik ? [] : w.yer.filter(e => e.esya && w.vis[w.g.i(e.x | 0, e.y | 0)]).slice(-14); while (k.children.length < v.length) k.append(document.createElement('b')); const dolu = [];
    [...k.children].forEach((b, i) => { const e = v[i]; b.hidden = !e; if (!e) return; if (b._e !== e) { b._e = e; b.textContent = e.esya.ad; b.style.color = RARITY[e.esya.nadir].renk; b._w = b.offsetWidth; b._h = b.offsetHeight; } let [x, y] = this.o.sahne.ekran(e.x, e.y, 0.9); x -= b._w / 2; for (let n = 0; n < 8 && dolu.some(q => Math.abs(q[0] - x) < (q[2] + b._w) / 2 + 2 && Math.abs(q[1] - y) < b._h); n++) y -= b._h; dolu.push([x, y, b._w]); b.style.transform = `translate(${x | 0}px,${y | 0}px)`; });
  }
  duyur(a, b = '', t = 2200) { const d = $('#duyuru'); d.innerHTML = esc(a) + (b ? `<small>${esc(b)}</small>` : ''); d.classList.add('a'); clearTimeout(this._dt); this._dt = setTimeout(() => d.classList.remove('a'), t); }

  // --- paneller ---
  ac(p, ek) { $('#duyuru').classList.remove('a'); this.panel = p; this.ek = ek; this.sec = null; this.o.panelAcik = true; $('#panel').hidden = false; this.ciz(); }
  kapat() { this.panel = null; this.o.panelAcik = false; $('#panel').hidden = true; this.o.kaydet(); }
  ciz() {
    const P = $('#panel'), kay = $('.kay', P)?.scrollTop; P.innerHTML = ''; this['p_' + this.panel](P); const x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.onclick = () => { this.o.ses.cal('tik'); this.kapat(); }; if (this.panel !== 'olum') P.lastElementChild.append(x); if (kay && $('.kay', P)) $('.kay', P).scrollTop = kay;
  }
  kutu(P, html, st = '') { const k = document.createElement('div'); k.className = 'kutu'; k.style.cssText = st; k.innerHTML = html; P.append(k); return k; }
  dugme(k, ad, f, s = '', kapali = false) { const b = document.createElement('button'); b.className = 'dg ' + s; b.textContent = ad; b.disabled = kapali; b.onclick = () => { this.o.ses.cal('tik'); f(); }; k.append(b); return b; }
  izgara(k, bag, c, sec) {
    const g = document.createElement('div'); g.className = 'izg'; g.style.cssText = `--c:${c}rem;width:${bag.w * c}rem;height:${bag.h * c}rem`;
    for (const e of bag.items) { const [w, h] = Bag.size(e.it), b = document.createElement('button'); b.className = `es n-${e.it.nadir}` + (this.sec === e.it ? ' sec' : ''); b.style.cssText = `left:${e.x * c}rem;top:${e.y * c}rem;width:${w * c}rem;height:${h * c}rem`; b.append(this.ikon('e/' + e.it.taban)); b.onclick = () => { this.o.ses.cal('tik'); this.sec = e.it; this.secYer = bag; this.ciz(); }; g.append(b); } k.append(g);
  }
  bebek(k) {
    const h = this.o.h, d = document.createElement('div'); d.className = 'bebek';
    for (const [s, [x, y, w, H, ad]] of Object.entries(YUVA)) { const it = h.equip[s], b = document.createElement('button'); b.className = 'yuva' + (it ? ` n-${it.nadir}` : ''); b.style.cssText = `left:${x}rem;top:${y}rem;width:${w}rem;height:${H}rem;` + (it && this.sec === it ? 'outline:1px solid #fff' : ''); if (it) { const c = this.ikon('e/' + it.taban); c.style.cssText += ';max-width:88%;max-height:88%;margin:auto;position:absolute;inset:0'; b.append(c); b.onclick = () => { this.sec = it; this.secYer = s; this.ciz(); }; } else b.innerHTML = `<span>${ad}</span>`; d.append(b); } k.append(d);
  }
  yuvaBul(it) { const y = BASES[it.taban].yer; if (y !== 'yuzuk') return y; const h = this.o.h; return !h.equip.yuzuk1 ? 'yuzuk1' : !h.equip.yuzuk2 ? 'yuzuk2' : price(h.equip.yuzuk1) <= price(h.equip.yuzuk2) ? 'yuzuk1' : 'yuzuk2'; }
  kart(it, kiyas = true) {
    const b = BASES[it.taban], h = this.o.h, R = RARITY[it.nadir]; let s = `<div class="kart"><h3 style="color:${R.renk}">${esc(it.ad)}</h3><div class="kiy">${R.ad} ${b.ad === it.ad ? '' : esc(b.ad)}</div>`;
    const y = it.oz; if (it.hasar) s += `<div>Hasar ${it.hasar.map(v => Math.round(v * (1 + (y.hasarYuzde || 0) / 100))).join('–')} · Hız ${b.hiz.toFixed(2)}</div>`; if (it.zirh) s += `<div>Zırh ${Math.round(it.zirh * (1 + (y.zirhYuzde || 0) / 100))}</div>`; if (b.guc) s += `<div class="${h.guc + 0 < b.guc ? 'az' : 'kiy'}">Gereken Güç ${b.guc}</div>`;
    for (const k in y) if (y[k]) s += `<div class="oz">${esc(k === 'olum' ? OLUM(y[k]) : AFFIXES.find(a => a.id === k).metin(y[k]).replace('+-', '-'))}</div>`; if (it.soz) s += `<div class="soz">“${esc(it.soz)}”</div>`;
    if (kiyas && !Object.values(h.equip).includes(it)) { const yv = this.yuvaBul(it), eski = h.equip[yv], a = derive(h); h.equip[yv] = it; const c = derive(h); h.equip[yv] = eski; const f = [['Hasar', (c.hasar[0] + c.hasar[1] + (c.ates + c.soguk) * 2) / 2 * c.saldiriHizi - (a.hasar[0] + a.hasar[1] + (a.ates + a.soguk) * 2) / 2 * a.saldiriHizi, 1], ['Zırh', c.zirh - a.zirh, 0], ['Can', c.can - a.can, 0], ['Direnç', c.direnc - a.direnc, 0]].filter(q => Math.abs(q[1]) > 0.05); s += `<div class="kiy" style="margin-top:.3rem">${eski ? 'Kuşandığına göre' : 'Kuşanırsan'}</div>` + (f.map(([n, v, o]) => `<div class="${v > 0 ? 'art' : 'az'}">${n}${n === 'Hasar' ? '/sn' : ''} ${v > 0 ? '+' : ''}${v.toFixed(o)}</div>`).join('') || '<div class="kiy">Fark yok</div>'); }
    return s + '</div>';
  }
  p_canta(P) {
    const h = this.o.h, S = this.ek === 'sandik'; if (S) { const k = this.kutu(P, '<h2>Sandık</h2>'); this.izgara(k, h.stash, 1.62); }
    const k = this.kutu(P, S ? '<h2>Çanta</h2>' : ''); if (!S) this.bebek(k); this.izgara(k, h.bag, S ? 1.62 : 1.85);
    const d = this.kutu(P, '<h2>Eşya</h2>', 'width:15.500rem'), g = document.createElement('div'); g.className = 'kay'; d.append(g);
    if (!this.sec) { g.innerHTML = '<div class="kart kiy">Bir eşyaya dokun.<br><br>Mavi büyülü, sarı nadir, bronz eşsizdir. Nadirlerde üç ila beş özellik olur.</div>'; return; }
    const it = this.sec, t = this.secYer; g.innerHTML = this.kart(it); const r = document.createElement('div'); r.className = 'sat'; d.append(r);
    if (typeof t === 'string') this.dugme(r, 'Çıkar', () => { if (h.bag.add(it)) { h.equip[t] = null; this.sec = null; } else this.o.uyar('Çantada yer yok'); this.degisti(); });
    else if (t === h.stash) this.dugme(r, 'Çantaya al', () => { h.stash.take(it); if (!h.bag.add(it)) { h.stash.add(it); this.o.uyar('Çantada yer yok'); } this.sec = null; this.degisti(); });
    else { if (S) this.dugme(r, 'Sandığa koy', () => { h.bag.take(it); if (!h.stash.add(it)) { h.bag.add(it); this.o.uyar('Sandık dolu'); } this.sec = null; this.degisti(); });
      else { const y = this.yuvaBul(it), e = equipError(h, it, y); this.dugme(r, e || 'Kuşan', () => { const s = equip(h, it, y); if (s) this.o.uyar(s); else this.o.ses.cal('kusan'); this.sec = null; this.degisti(); }, '', !!e); this.dugme(r, 'Yere bırak', () => { h.bag.take(it); this.o.w.dok(this.o.w.p, [{ esya: it }]); this.sec = null; this.degisti(); }, 'kir'); } }
  }
  degisti() { this.o.w.tazele(); this.ciz(); }
  p_yetenek(P) {
    const h = this.o.h, k = this.kutu(P, `<h2>Yetenekler <small style="color:var(--sol);font-family:A">${h.skillPoints} puan</small></h2>`, 'flex:1;max-width:37rem'), kay = document.createElement('div'); kay.className = 'kay'; kay.style.cssText = 'display:flex;gap:.6rem'; k.append(kay); this.sec ??= 'agirDarbe';
    for (const t in TREES) { const d = document.createElement('div'); d.className = 'dal'; d.innerHTML = `<h3>${TREES[t]}</h3>`; for (const [id, s] of Object.entries(SKILLS)) { if (s.dal !== t) continue; const l = h.skills[id] || 0, b = document.createElement('button'); b.className = 'yk' + (this.sec === id ? ' sec' : '') + (!l && canLearn({ ...h, skillPoints: 1 }, id) ? ' kap' : ''); b.innerHTML = `<span class="yuv">${simge(id)}</span><span><b>${s.ad}</b><small>${l ? `Seviye ${l}` : `Sv. ${s.sev} gerekir`}</small></span>`; b.onclick = () => { this.o.ses.cal('tik'); this.sec = id; this.ciz(); }; d.append(b); } kay.append(d); }
    const id = this.sec, s = SKILLS[id], l = h.skills[id] || 0, e = canLearn(h, id), d = this.kutu(P, `<h2>${s.ad}</h2><div class="kay kart"><div class="kiy">${s.tip === 'pasif' ? 'Pasif' : `Mana ${s.mana(l || 1).toFixed(0)}${s.bekleme ? ` · Bekleme ${s.bekleme} sn` : ''}`}</div>${l ? `<div>${s.metin(l)}</div>` : ''}${l < MAX_SKILL ? `<div class="oz" style="margin-top:.4rem">${l ? 'Sonraki seviye: ' : ''}${s.metin(l + 1)}</div>` : ''}</div>`, 'width:15rem'), r = document.createElement('div'); r.className = 'sat'; d.append(r);
    this.dugme(r, e || 'Geliştir', () => { h.skills[id] = l + 1; h.skillPoints--; if (!l && s.tip !== 'pasif' && !h.bar.includes(id)) { const i = h.bar.indexOf(null); if (i >= 0) h.bar[i] = id; } this.o.ses.cal('kusan'); this.bar(); this.degisti(); }, '', !!e);
    if (l && s.tip !== 'pasif') { const q = document.createElement('div'); q.className = 'sat'; q.innerHTML = '<small style="width:100%" class="kiy">Düğmeye ata</small>'; d.append(q); for (let i = 0; i < 4; i++) this.dugme(q, h.bar[i] === id ? '●' : String(i + 1), () => { const j = h.bar.indexOf(id); if (j >= 0) h.bar[j] = h.bar[i]; h.bar[i] = id; this.bar(); this.ciz(); }); }
  }
  p_kisi(P) {
    const h = this.o.h, d = this.o.w.d, k = this.kutu(P, `<h2>${esc(h.ad)} · Seviye ${h.level}</h2><div class="kart kiy">Deneyim ${h.xp} / ${xpFor(h.level)} · ${h.olum} kez öldün</div><h3 style="margin:.6rem 0 .3rem;font-size:.9rem">${h.statPoints} özellik puanı</h3>`, 'width:19rem'), g = document.createElement('div'); g.className = 'oz4'; k.append(g);
    for (const [id, ad, ne] of [['guc', 'Güç', 'Hasar ve ağır eşyalar'], ['ceviklik', 'Çeviklik', 'Kritik ve zırh'], ['dirilik', 'Dirilik', 'Can'], ['irade', 'İrade', 'Mana ve yenilenmesi']]) { g.insertAdjacentHTML('beforeend', `<div><b>${ad}</b><br><small style="color:var(--sol)">${ne}</small></div><b>${h[id]}</b>`); this.dugme(g, '+', () => { h[id]++; h.statPoints--; this.degisti(); }, '', !h.statPoints); }
    const hs = (d.hasar[0] + d.hasar[1]) / 2; this.kutu(P, `<h2>Savaş</h2><div class="kay kart oz4" style="grid-template-columns:1fr auto;align-content:start">${[['Hasar', d.hasar.join('–')], ['Element hasarı', d.ates + d.soguk], ['Saldırı / sn', d.saldiriHizi.toFixed(2)], ['Hasar / sn', ((hs + d.ates + d.soguk) * d.saldiriHizi * (1 + d.kritik / 100)).toFixed(1)], ['Kritik şansı', '%' + d.kritik.toFixed(1)], ['Can çalma', '%' + d.canCalma.toFixed(1)], ['Azami can', d.can], ['Azami mana', d.mana], ['Zırh', d.zirh], ['Dirençler', d.direnc], ['Yürüme hızı', d.yuru.toFixed(2)], ['Büyülü eşya bulma', '%' + d.sans]].map(([a, b]) => `<span>${a}</span><b style="text-align:right">${b}</b>`).join('')}</div>`, 'width:18rem');
  }
  p_menu(P) {
    const o = this.o, k = this.kutu(P, '<h2>Duraklatıldı</h2>', 'width:18rem;height:auto;align-self:center;gap:.5rem'); this.dugme(k, 'Devam et', () => this.kapat());
    if (o.w.kat >= 0) this.dugme(k, 'Kamp portalı aç', () => { this.kapat(); o.portal(); }, '', !!o.w.boss?.suru.uyan && !o.w.boss.olu); this.dugme(k, `Ses: ${o.ses.acik ? 'açık' : 'kapalı'}`, () => { o.ses.degistir(); this.ciz(); }); this.dugme(k, 'Kaydet ve ana menüye dön', () => { this.kapat(); o.anaMenu(); });
  }
  p_olum(P) { const o = this.o, k = this.kutu(P, `<h2 style="color:var(--kan);font-size:1.700rem">Öldün</h2><p>Altınının %15'ini ve deneyiminin %10'unu yitirdin.</p>${o.hasimSoz ? `<p style="color:#e8b860">${esc(o.hasimSoz)}</p>` : ''}`, 'width:20rem;height:auto;align-self:center;gap:.7rem;text-align:center'); this.dugme(k, 'Kampta uyan', () => { o.hasimSoz = null; this.panel = null; o.panelAcik = false; $('#panel').hidden = true; o.kampa(); }); }
  p_gecit(P) {
    const o = this.o, h = o.h, k = this.kutu(P, '<h2>Geçit</h2>', 'width:24rem'), z = document.createElement('div'); z.className = 'sat'; k.append(z);
    DIFFICULTY.forEach((D, i) => this.dugme(z, D.ad, () => { h.zorluk = i; h.acikKat = i < h.acikZorluk ? FLOORS.length - 1 : (h.katlar?.[i] ?? 0); this.ciz(); }, i === h.zorluk ? 'kir' : '', i > h.acikZorluk)); const l = document.createElement('div'); l.className = 'kay sat'; l.style.alignContent = 'start'; k.append(l);
    const ac = h.zorluk < h.acikZorluk ? FLOORS.length - 1 : (h.katlar?.[h.zorluk] ?? 0); FLOORS.forEach((f, i) => { const b = this.dugme(l, `${i + 1}. ${f.ad}  ·  Sv. ${f.sev + DIFFICULTY[h.zorluk].sev}`, () => { this.kapat(); o.kataGit(i); }, '', i > ac); b.style.width = '100%'; });
  }
  p_tuccar(P) {
    const o = this.o, h = o.h, k = this.kutu(P, `<h2>Tüccar <small style="color:#e8c050;font-family:A">${h.altin} altın</small></h2>`); this.izgara(k, h.bag, 1.85); const r = document.createElement('div'); r.className = 'sat'; k.append(r);
    for (const [t, ad, f] of [['can', 'Can iksiri', 14 + h.level * 2], ['mana', 'Mana iksiri', 11 + h.level * 2]]) this.dugme(r, `${ad} (${f})`, () => { h.iksir[t]++; h.altin -= f; o.ses.cal('altin'); this.ciz(); }, '', h.altin < f || h.iksir[t] >= MAX_IKSIR);
    const cop = h.bag.items.filter(e => e.it.nadir === 'siradan'), top = cop.reduce((s, e) => s + satis(e.it), 0); this.dugme(r, `Sıradanları sat (${top})`, () => { for (const e of [...cop]) h.bag.take(e.it); h.altin += top; this.sec = null; o.ses.cal('altin'); this.ciz(); }, '', !cop.length);
    const d = this.kutu(P, '<h2>Eşya</h2>', 'width:15.500rem'), g = document.createElement('div'); g.className = 'kay'; d.append(g); if (!this.sec) { g.innerHTML = '<div class="kart kiy">Satmak için çantandan bir eşya seç.</div>'; return; } g.innerHTML = this.kart(this.sec); const q = document.createElement('div'); q.className = 'sat'; d.append(q); this.dugme(q, `Sat (${satis(this.sec)} altın)`, () => { h.bag.take(this.sec); h.altin += satis(this.sec); this.sec = null; o.ses.cal('altin'); this.ciz(); });
  }
  p_demirci(P) {
    const o = this.o, h = o.h, k = this.kutu(P, `<h2>Demirci <small style="color:#e8c050;font-family:A">${h.altin} altın</small></h2><p class="kart kiy">Korkut ne çıkacağını söylemez. Büyülü garanti, nadir ve eşsiz şansa kalmış.</p>`, 'width:19rem;gap:.5rem'), f = 60 + h.level * 22;
    this.dugme(k, `Kör dövme (${f} altın)`, () => { const r = o.w.rng, it = drop(r, h.level + 2, 1, 0, r.chance(0.02) ? 'essiz' : r.chance(0.16) ? 'nadir' : 'buyulu'); if (!h.bag.add(it)) { o.uyar('Çantada yer yok'); return; } h.altin -= f; this.sec = it; o.ses.cal(it.nadir === 'buyulu' ? 'kusan' : 'nadir'); this.ciz(); }, '', h.altin < f); if (this.sec) this.kutu(P, '<h2>Çıkan eşya</h2><div class="kay">' + this.kart(this.sec) + '</div>', 'width:15.500rem');
  }
}
