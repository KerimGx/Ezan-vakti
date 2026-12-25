// Sınav botları: tepki süresi ve hata oranı ayarlanabilir oyuncular. Sayfaya addScriptTag ile eklenir.
// window.SB.oyna(E, P, dt) her adımda; window.SB.olc(f, profil, n) görüntüsüz ölçüm
(() => {
  const IN = window.__dev.IN,
    hyp = Math.hypot,
    S = Math.sin,
    C = Math.cos,
    PI = Math.PI;
  const PROF = {
    acemi: { tep: 0.62, hata: 0.2, sap: 0.34, hiz: 0.9 },
    orta: { tep: 0.4, hata: 0.09, sap: 0.17, hiz: 1 },
    usta: { tep: 0.24, hata: 0.025, sap: 0.07, hiz: 1 },
    tam: { tep: 0.05, hata: 0, sap: 0, hiz: 1 },
  };
  const fark = (a, b) => ((((a - b + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
  /** dünya yönüne it */
  const yon = (a, m = 1) => {
    const q = a - F.cam.yaw;
    IN.x = S(q) * m;
    IN.y = C(q) * m;
  };
  const dur = () => {
    IN.x = IN.y = 0;
  };
  /** noktaya yürü; varınca true */
  const git = (E, x, z, r = 0.4, m = 1) => {
    const dx = x - E.p.x,
      dz = z - E.p.z,
      d = hyp(dx, dz);
    if (d < r) {
      dur();
      return true;
    }
    yon(Math.atan2(dx, dz), Math.min(m, 0.3 + d));
    return false;
  };
  const yolda = (L, d) => {
    let i = 1;
    while (i < L.length - 1 && L[i][2] < d) i++;
    const a = L[i - 1],
      b = L[i] || a,
      k = Math.max(0, Math.min(1, (d - a[2]) / (b[2] - a[2] || 1)));
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const bas = (E, v) => (v ? E.bas() : E.birak());
  const r = Math.random,
    g = () => (r() + r() + r() - 1.5) / 1.5;
  const BOT = {};
  /** olay k değişince yeni karar: tepki süresi dolunca geçerli olur */
  const karar = (P, E, k) => {
    if (P.k0 !== k) {
      P.k0 = k;
      P.kt = E.zaman + P.tep * (0.7 + r() * 0.8);
      P.kh = r() < P.hata;
      P.ks = g() * P.sap;
    }
    return E.zaman >= P.kt;
  };
  BOT.f_ova = (E, P) => {
    const d = E.d,
      L = d.l,
      teh = d.e !== 'sakin',
      hazir = karar(P, E, d.e + d.sayi + ':' + d.k);
    if (teh && (hazir || P.sip)) {
      P.sip = 1;
      if (P.kh && d.e === 'uyari') {
        bas(E, 0); // dalgın: uyarıyı kaçırdı
        const q = yolda(L, d.u + 2.5);
        git(E, q[0], q[1], 0.2);
        return;
      }
      bas(E, 1);
      yon(d.yon + P.ks * 1.6);
      return;
    }
    if (!teh) P.sip = 0;
    if (!teh && E.basili && !hazir) return dur();
    bas(E, 0);
    // hortum yolun üstündeyse bekle
    for (const h of d.H) {
      const u = hyp(h.X - E.p.x, h.Z - E.p.z);
      if (u < 2.6 && P.hata < r() * 40 && !(h.bek > E.zaman)) {
        const q = yolda(L, d.u + 1);
        if (hyp(h.X - q[0], h.Z - q[1]) < u) {
          const w = yolda(L, Math.max(0, d.u - 2));
          return void (u < 1.7 ? git(E, w[0], w[1], 0.2) : dur());
        }
      }
    }
    const q = yolda(L, d.u + 2.5);
    git(E, q[0], q[1], 0.2, P.hiz);
  };
  BOT.f_teras = (E, P) => {
    const d = E.d,
      M = d.M,
      ot = Math.atan2(1, 0) * 2;
    if (E.basili) bas(E, 0);
    const s = d.M.findIndex((m, i) => {
      const f = Math.abs(fark(m.a, m.dogru));
      return Math.min(f, ot - f) > 0.045;
    });
    if (s < 0) {
      if (d.tut && karar(P, E, 'b' + d.tut.i)) bas(E, 1);
      return dur();
    }
    if (d.tut && d.tut.i !== s) {
      if (karar(P, E, 'b' + d.tut.i)) bas(E, 1);
      return dur();
    }
    if (!d.tut) {
      const m = M[s];
      if (hyp(m.x - E.p.x, m.z - E.p.z) > 1.7) return void git(E, m.x, m.z, 1.5);
      dur();
      if (karar(P, E, 't' + s + E.nokta)) {
        bas(E, 1);
        P.kac = null;
      }
      return;
    }
    // çevir: önce hızlı, yaklaşınca yavaş; nişan hatası sapma kadar, sonra düzeltir
    const m = d.tut;
    if (P.kac !== m) {
      P.kac = m;
      P.he = (r() < 0.5 ? -1 : 1) * (0.1 + P.sap * 1.4); // gözle ayar: ilk çevirişte aşar, düzelte düzelte oturur
      P.bek = 0;
      if (r() < P.hata) P.he += 0.7;
    }
    let f = fark(m.dogru + P.he, m.a);
    if (f > PI / 2) f -= PI;
    if (f < -PI / 2) f += PI;
    if (Math.abs(f) < 0.012 + P.sap * 0.03) {
      dur();
      P.bek += 1 / 30;
      if (P.bek > P.tep + 0.35) {
        P.he = Math.abs(P.he) < 0.03 ? 0 : -P.he * (0.3 + P.sap);
        P.bek = 0;
      }
      return;
    }
    IN.x = -Math.sign(f) * Math.max(0.3, Math.min(1, Math.abs(f) * 3.4));
    IN.y = 0;
  };
  BOT.f_vadi = (E, P) => {
    const d = E.d,
      b = d.b,
      h = d.R[E.nokta][d.i],
      t = E.zaman;
    if (!(P.ps > t)) {
      P.ps = t + P.tep; // algı: tepki süresince eski bilgiyle uçar
      let hy = h.y0 + S(t * 0.8 + d.i) * h.o,
        a = Math.atan2(h.x - b.x, h.z - b.z) + g() * P.sap * 1.5;
      const u = hyp(h.x - b.x, h.z - b.z);
      P.m = u < 5 && hyp(b.vx, b.vz) > 1 && Math.abs(hy - b.y) > 2.2 ? 0 : P.hiz;
      // bacaların çevresinden dolan
      for (const k of d.K) {
        const x = k.x - b.x,
          z = k.z - b.z,
          q = hyp(x, z),
          f = fark(Math.atan2(x, z), a);
        if (q < k.r + 6 && q < u && Math.abs(f) < 0.9 && b.y - 1.6 < k.h + 0.5 && r() > P.hata) a += (f > 0 ? -1 : 1) * (0.95 - Math.abs(f) * 0.5);
      }
      for (const k of d.Q) {
        const q = hyp(k.X - b.x, k.Z - b.z);
        if ((k.dal === 2 || (k.dal === 1 && k.t < 0.55)) && q < 12 && r() > P.hata * 3)
          hy = b.y + (Math.abs(hy - b.y) > 1.5 ? Math.sign(hy - b.y) : k.Y > b.y && b.y > E.W.height(b.x, b.z) + 5 ? -1 : 1) * 3.5;
      }
      P.a = a;
      P.hy = hy + g() * P.sap * 3;
    }
    yon2(E, P.a, P.m);
    bas(E, b.y + b.vy * 0.75 < P.hy);
  };
  const yon2 = (E, a, m) => {
    const q = a - E.d.cy;
    IN.x = S(q) * m;
    IN.y = C(q) * m;
  };
  BOT.f_magara = (E, P) => {
    const d = E.d;
    if (E.basili) bas(E, 0);
    if (d.f === 'dinle') {
      P.az = null;
      return dur();
    }
    const k = d.nh !== d.si || P.az !== d.ez ? null : P.hk;
    if (!k) {
      // hafıza: uzadıkça ve yankı varken karışır
      d.nh = d.si;
      P.az = d.ez;
      const yk = d.ol.some(o => o.y) ? 1.3 : 1,
        ya = r() < P.hata * 0.85 * Math.max(0.2, (d.ez.length - 2) / 3) * yk;
      P.hk = d.K[ya ? (r() * 5) | 0 : d.ez[d.si]];
      P.kt = null;
    }
    if (d.yak === P.hk && hyp(P.hk.x - E.p.x, P.hk.z - E.p.z) < 1.9) {
      dur();
      P.kt = P.kt ?? E.zaman + P.tep;
      if (E.zaman >= P.kt) {
        bas(E, 1);
        P.kt = E.zaman + 0.5;
      }
      return;
    }
    if (d.yak && d.yak !== P.hk && hyp(P.hk.x - E.p.x, P.hk.z - E.p.z) < 1.2) return dur();
    // kristallerin içinden dolaş
    const a = Math.atan2(P.hk.x - E.p.x, P.hk.z - E.p.z);
    if (P.kt == null) P.kt2 = P.kt2 ?? E.zaman + P.tep;
    yon(a + P.sap * 0.3 * S(E.zaman * 2), P.hiz);
  };
  BOT.f_doruk = (E, P) => {
    const d = E.d,
      p = E.p;
    if (E.basili) bas(E, 0);
    const uz = f => hyp(f.x - p.x, f.z - p.z);
    if (!(P.ps > E.zaman)) {
      P.ps = E.zaman + P.tep;
      const firt = d.e !== 'sakin' && r() > P.hata,
        A = [...d.A].sort((a, b) => a.k - b.k),
        yan = d.A.filter(f => f.k > 0.05).sort((a, b) => uz(a) - uz(b))[0],
        cin = d.Q.find(q => hyp(q.x - q.h.x, q.z - q.h.z) < 5);
      if (firt && yan && (E.can < 0.75 || d.e === 'es'))
        P.h = d.odun && A[0].k < 0.55 && uz(A[0]) < 7 ? { x: A[0].x, z: A[0].z, r: 1.9, f: A[0] } : { x: yan.x, z: yan.z, r: 1.9, f: yan };
      else if (cin && r() > P.hata) P.h = { x: cin.x, z: cin.z, r: 0.5 };
      else if (E.can < 0.3 && yan) P.h = { x: yan.x, z: yan.z, r: 1.9, f: yan };
      else if (!d.odun || (P.h?.odun && d.odun < 3)) P.h = { x: d.o[0], z: d.o[1], r: 1.2, odun: 1 };
      else {
        const f = r() < P.hata ? d.A[(r() * 3) | 0] : A[0];
        P.h = { x: f.x, z: f.z, r: 1.9, f };
      }
    }
    const h = P.h;
    if (git(E, h.x, h.z, h.r, P.hiz) && h.f && d.yak === h.f && d.odun && h.f.k < 0.8 && !(P.bt > E.zaman)) {
      bas(E, 1);
      P.bt = E.zaman + 0.25 + P.tep;
    }
  };
  BOT.f_kale = (E, P) => {
    const d = E.d,
      p = E.p,
      m = d.M[E.nokta],
      T = window.__sinavlar.SINAV.f_kale,
      gor = (x, z, q, pay = 0.6) => d.G.some(g => T.gorur(E, g, x, z, q, pay)),
      once = P.kn !== E.nokta + ':' + E.yen;
    if (once) {
      P.kn = E.nokta + ':' + E.yen;
      P.ps = 0;
      P.yol = null;
    }
    if (d.an && hyp(m.x - p.x, m.z - p.z) < 1.4) {
      // mühürde: bakış yaklaşıyorsa kaç
      if (!(P.ps > E.zaman)) {
        P.ps = E.zaman + P.tep;
        P.kac = r() > P.hata * 2 && (gor(p.x, p.z, 0.45) || gor(p.x, p.z, 0));
      }
      if (!P.kac) {
        dur();
        bas(E, 1);
        return;
      }
    }
    bas(E, 0);
    if (P.ps > E.zaman) return;
    P.ps = E.zaman + P.tep * 0.6;
    // sekiz yöne ve durmaya puan ver: hedefe yaklaşsın, bakışa girmesin
    if (P.hh !== d.h) {
      P.hh = d.h;
      P.sb = E.zaman;
      P.en = 1e9;
    }
    const L = window.SB.yolBul(E.W, [p.x, p.z], d.h) || [d.h],
      h = L[Math.min(L.length - 1, 3)];
    if (L.length < P.en - 1) {
      P.en = L.length;
      P.sb = E.zaman;
    }
    // uzun süre ilerleyemezse sabrı taşar, bir süre göze alır
    if (E.zaman - P.sb > 7) {
      P.goze = E.zaman + 1.6;
      P.sb = E.zaman;
    }
    const an = P.goze > E.zaman || r() < P.hata;
    let b = null,
      bs = -1e9;
    for (let i = -1; i < 12; i++) {
      const a = (i / 12) * 2 * PI,
        v = i < 0 ? 0 : Math.min(4.2, Math.max(0.7, hyp(h[0] - p.x, h[1] - p.z) / 0.8)), // hedefin ötesine bakmasın
        x1 = p.x + S(a) * v * 0.35,
        z1 = p.z + C(a) * v * 0.35,
        x2 = p.x + S(a) * v * 0.8,
        z2 = p.z + C(a) * v * 0.8;
      if (i >= 0 && !window.SB.acik(E.W, x1, z1, 0.4)) continue;
      let s = -hyp(h[0] - x2, h[1] - z2) * 0.55;
      if (!an) s -= (gor(x1, z1, 0.35) ? 6 : 0) + (gor(x2, z2, 0.8) ? 4 : 0) + (gor(x2, z2, 1.5) ? 1 : 0);
      if (s > bs) {
        bs = s;
        b = i < 0 ? null : a;
      }
    }
    if (b == null) dur();
    else yon(b + g() * P.sap * 0.6, P.hiz);
  };
  BOT.son = (E, P) => {
    const d = E.d,
      p = E.p,
      o = d.I.find(q => q.T);
    let h = d.git ? d.kapi : o ? [o.x, o.z] : null;
    if (P.kh2 !== (h && h.join())) {
      P.kh2 = h && h.join();
      P.bk = E.zaman + P.tep * 1.6 + (r() < P.hata ? 1.6 : 0);
      P.yol = null;
      P.ps = 0;
    }
    if (!h || P.bk > E.zaman) return dur();
    if (!(P.ps > E.zaman)) {
      P.ps = E.zaman + 0.4 + P.tep;
      const sis = r() < P.hata ? [] : d.Q.map(q => [q.x, q.z]);
      P.yol = window.SB.yolBul(E.W, [p.x, p.z], h, { r: 0.5, bedel: (x, z) => (sis.some(q => hyp(q[0] - x, q[1] - z) < 2.8) ? 9 : 0) }) || [h];
      P.yi = 1;
    }
    while (P.yi < P.yol.length - 1 && hyp(P.yol[P.yi][0] - p.x, P.yol[P.yi][1] - p.z) < 1) P.yi++;
    const q = P.yol[Math.min(P.yi, P.yol.length - 1)];
    git(E, q[0], q[1], 0.35, P.hiz);
  };
  BOT.f_liman = (E, P) => {
    const d = E.d;
    if (E.basili) bas(E, 0);
    if (!(P.ps > E.zaman)) {
      P.ps = E.zaman + P.tep;
      // en tehlikedeki kayık; elindekini bırakmakta biraz isteksiz
      const L = d.B.map(b => ({ b, v: b.s + (b === P.b ? (b.s > 0.06 ? 0.14 : -0.1) : 0) + b.u * 0.05 })).sort((a, b) => b.v - a.v);
      P.b = r() < P.hata ? L[(r() * L.length) | 0]?.b : L[0]?.b;
      P.nx = g() * P.sap * 5;
      P.nz = g() * P.sap * 5;
      if (L.filter(o => o.b.s > 0.7).length > 1 && !d.bekle && r() > P.hata * 3) bas(E, 1);
    }
    if (!P.b || !d.B.includes(P.b)) return dur();
    const dx = P.b.x + P.nx - d.x,
      dz = P.b.z + P.nz - d.z,
      u = hyp(dx, dz);
    if (u < 1) dur();
    else yon(Math.atan2(dx, dz), Math.min(1, 0.2 + u * 0.16));
  };
  BOT.f_orman = (E, P) => {
    const d = E.d,
      L = d.l;
    if (E.basili) bas(E, 0);
    if (d.f === 'goster') {
      P.of = 0;
      P.om = E.nokta;
      return dur();
    }
    // hafıza: yol akılda uzadıkça kayar; dikene girince toparlar
    const z = 1 + E.nokta * 0.35;
    if (!(P.ps > E.zaman)) {
      P.ps = E.zaman + 0.5;
      P.of += g() * P.sap * 3 * z + (r() < P.hata * 0.3 ? (r() < 0.5 ? -2.6 : 2.6) : 0);
      P.of *= 0.93;
    }
    if (d.dis && karar(P, E, 'd' + ((d.iyi * 2) | 0))) P.of *= 0.93;
    const q = yolda(L, d.u + 2.2),
      q2 = yolda(L, d.u + 2.6),
      a = Math.atan2(q2[0] - q[0], q2[1] - q[1]);
    const k = d.K[E.nokta].find(k => !k.ok && k.u > d.u - 0.5);
    if (k && k.u - d.u < 1.5) {
      if (P.kk !== k) {
        P.kk = k;
        P.ka = r() < P.hata * 1.6;
        P.ku = 1.15 + g() * P.sap * 2.4;
      }
      if (!P.ka && k.u - d.u < P.ku && E.yz < 0.02) bas(E, 1);
    }
    git(E, q[0] + C(a) * P.of, q[1] - S(a) * P.of, 0.15, P.hiz);
  };
  BOT.f_bozkir = (E, P) => {
    const d = E.d;
    if (P.no !== d.no || !d.G.includes(P.g)) {
      P.no = d.no;
      const ya = r() < P.hata * (1.1 + E.nokta * 0.65) + E.nokta * 0.015;
      P.g = d.G.filter(g => g.dogru !== ya)[ya ? (r() * 2) | 0 : 0];
      P.dus = (1.1 + E.nokta * 0.5) * (1 + P.tep * 2.2) * (0.7 + r() * 0.7);
    }
    if (d.gor < P.dus) return dur();
    git(E, P.g.x - S(P.g.a) * 0.9, P.g.z - C(P.g.a) * 0.9, 0.1, P.hiz);
  };
  BOT.f_ada = (E, P) => {
    const d = E.d,
      Y = d.Y;
    if (E.basili) bas(E, 0);
    // esintinin varacağı yelkenden başlayıp uyumamış bütün çanları gezen yol
    const uf = P.hata > 0.15 ? 3 : P.hata > 0.05 ? 5 : 9; // kaç yelken ilerisini görebilir
    const ara = (i, G, L) => {
      if (Y.every(y => G.has(y.i)) || L.length > uf) return L;
      for (const j of Y[i].N)
        if (!G.has(j)) {
          const q = ara(j, new Set([...G, j]), [...L, j]);
          if (q) return q;
        }
      return null;
    };
    const G0 = new Set([d.p.h, ...Y.filter(y => y.can).map(y => y.i)]);
    const L =
      ara(d.p.h, G0, [d.p.h]) ||
      (() => {
        // çıkmaz: en yakın uyuyan çana git
        const K = [[d.p.h]],
          g0 = new Set([d.p.h]);
        while (K.length) {
          const q = K.shift(),
            a = q[q.length - 1];
          if (!Y[a].can && q.length > 1) return q;
          for (const j of Y[a].N) if (!g0.has(j)) (g0.add(j), K.push([...q, j]));
        }
        return [d.p.h];
      })();
    let h = null;
    for (let k = 0; k < L.length - 1 && !h; k++) if (Y[L[k]].N[Y[L[k]].s] !== L[k + 1]) h = [Y[L[k]], L[k + 1]];
    if (!h) return dur();
    const [y, hd] = h;
    if (P.hy !== y.i) {
      P.hy = y.i;
      P.mt = E.zaman + P.tep * 1.4;
    }
    if (E.zaman < P.mt) return dur();
    if (hyp(y.x - E.p.x, y.z - E.p.z) < 1.8) {
      dur();
      if (E.zaman > (P.bt || 0)) {
        P.bt = E.zaman + 0.16 + P.tep * 0.55;
        bas(E, 1);
        if (r() < P.hata * 0.7 && y.N[(y.s + 1) % y.N.length] === hd)
          P.bt += 0.1; // fazladan dokunur
        else if (r() < P.hata) P.mt = E.zaman + 0.9; // dalar
      }
    } else git(E, y.x + S(E.zaman) * 0.1, y.z, 1.2, P.hiz);
  };
  BOT.f_derin = (E, P) => {
    const d = E.d,
      sP = d.sP,
      p = d.p,
      k = d.K.find(k => !k.gec);
    let w = 0.42,
      hp = p - 0.03;
    // taş: karşı şeride kaç
    const T = d.T.filter(o => !o.vur && o.p < p + 0.012 && p - o.p < 0.1).sort((a, b) => b.p - a.p)[0];
    if (T) {
      if (P.T !== T) {
        P.T = T;
        P.Tt = E.zaman + P.tep * 1.4;
        P.Tk = r() < P.hata * 1.2;
      }
      if (E.zaman > P.Tt && !P.Tk) w = T.w > 0.4 ? 0.17 : 0.64;
    }
    if (k) {
      const u = (p - k.p) * 6.283 * (9 + 6.5 * (p + 0.42)); // kapıya metre
      if (k.tur === 't') {
        if (P.k !== k) {
          P.k = k;
          P.pay = 0.1 + g() * P.sap * 1.6 + P.tep * 0.5;
        }
        const s = (u + 1.2) / 4.7;
        const gec = k.k < 0.4 && k.kal > s + P.pay - 0.12;
        if (gec !== P.g0) {
          P.g0 = gec;
          P.gt = E.zaman + (gec ? P.tep * 0.45 : 0.05);
        }
        const gir = E.zaman > P.gt ? gec : !gec;
        if (!gir && u < 2.6) {
          if (E.basili) bas(E, 0);
          return void (T && w !== 0.42 ? git(E, sP(p, w)[0], sP(p, w)[1], 0.2, 1) : dur());
        }
      } else {
        const c = hyp(k.cx - E.p.x, k.cz - E.p.z);
        if (P.c !== k) {
          P.c = k;
          P.kos = 0;
        }
        if (P.kos && k.ac < 0.35 && u > 1) P.kos = 0;
        if (!P.kos) {
          if (k.ac >= 1) {
            P.kt = P.kt || E.zaman + P.tep * 0.8;
            if (E.zaman > P.kt) {
              P.kos = 1;
              P.kt = 0;
              bas(E, 0);
            }
            return dur();
          }
          P.kt = 0;
          if (c < 1.25) {
            bas(E, 1);
            return dur();
          }
          if (E.basili) bas(E, 0);
          if (u < 9 && !(T && w !== 0.42 && c > 3)) return void git(E, k.cx, k.cz, 0.5, P.hiz);
        }
      }
    }
    if (E.basili) bas(E, 0);
    git(E, sP(hp, w)[0], sP(hp, w)[1], 0.2, P.hiz);
  };
  BOT.f_yayla = (E, P) => {
    const d = E.d,
      p = E.p;
    if (E.basili) bas(E, 0);
    if (d.n === 1) {
      // gecikmeli denge
      P.H = P.H || [];
      P.H.push([d.a, d.v]);
      const g0 = Math.round((P.tep * 0.42 + 0.04) * 30),
        [a, v] = P.H[Math.max(0, P.H.length - 1 - g0)];
      if (P.H.length > 60) P.H.shift();
      if (!(P.nt > E.zaman)) {
        P.nt = E.zaman + 0.4;
        P.no = g() * P.sap * 1.6;
        P.dl = r() < P.hata * 0.7 ? E.zaman + 0.5 : 0; // dalgınlık
      }
      IN.y = 0;
      IN.x = P.dl > E.zaman ? 0 : Math.max(-1, Math.min(1, -(a * 3.2 + v * 1.1) + P.no));
      if (Math.abs(IN.x) < 0.13) IN.x = 0;
      return;
    }
    P.H = null;
    const L = d.K.filter(k => !k.ic);
    if (!L.length) return dur();
    if (!L.includes(P.k) || E.zaman > (P.kt || 0)) {
      P.kt = E.zaman + 5;
      P.k = L.map(k => [k, hyp(k.x - p.x, k.z - p.z) * 0.6 + hyp(k.x - d.f[0], k.z - d.f[1])]).sort((a, b) => a[1] - b[1])[0][0];
      P.bk = E.zaman + P.tep;
    }
    if (E.zaman < P.bk) return dur();
    const k = P.k,
      a = Math.atan2(k.x - d.f[0], k.z - d.f[1]),
      ou = hyp(k.x - d.o[0], k.z - d.o[1]);
    // kenara sıkışan: ıslık
    if (ou > 9.6 && !d.is && hyp(k.x - p.x, k.z - p.z) < 7) bas(E, 1);
    if (!(P.nt > E.zaman)) {
      P.nt = E.zaman + 0.5;
      P.no = g() * P.sap * 2.2;
    }
    const hx = k.x + S(a + P.no) * 1.9,
      hz = k.z + C(a + P.no) * 1.9,
      b = Math.atan2(p.x - k.x, p.z - k.z),
      f = fark(b, a);
    // önünde kalmışsa çevresinden dolan
    if (Math.abs(f) > 1) {
      const y = a + f - Math.sign(f) * 0.75;
      return void git(E, k.x + S(y) * 3.9, k.z + C(y) * 3.9, 0.2, P.hiz);
    }
    git(E, hx, hz, 0.15, P.hiz);
  };
  BOT.f_kaf = (E, P) => {
    const d = E.d;
    IN.x = IN.y = 0;
    if (d.zp || d.gos) return void (E.basili && bas(E, 0));
    // bellek: bölüm başında hangi sıraların unutulduğu belli olur (ortalama insan 5-6 adımlık diziyi hatasız tutar)
    const an = d.B;
    if (P.an !== an) {
      P.an = an;
      P.un = d.dog.map((_, i) => r() < P.hata * [1.45, 1.4, 1.5, 1.1][d.n] * (0.55 + i * 0.16));
      P.at = E.zaman + P.tep;
      P.te = 0;
      P.j = -2;
    }
    if (d.te) {
      if (!P.te) {
        P.te = 1;
        P.tr = E.zaman + P.tep * 1.15 + (r() < P.hata * 0.6 ? 0.5 : 0);
      }
      if (E.zaman > P.tr) {
        if (d.te === 1) bas(E, 1);
        P.at = E.zaman + P.tep * 0.6;
        return;
      }
      if (d.te === 1) return void (E.basili && bas(E, 0));
    } else {
      if (P.te && E.basili) bas(E, 0);
      P.te = 0;
    }
    if (E.basili) bas(E, 0);
    const j = d.i + 1;
    if (P.j !== j) {
      P.j = j;
      P.at = E.zaman + P.tep * (d.n === 3 ? 2.2 : d.n ? 1.5 : 1.1);
      P.se = null;
    }
    if (P.se == null || d.B[j][P.se + 1].yok) {
      if (P.se != null) P.at = E.zaman + P.tep * 1.6;
      const K = [-1, 0, 1].filter(k => !d.B[j][k + 1].yok);
      P.se = P.un[j] ? K[(r() * K.length) | 0] : d.dog[j];
    }
    if (d.sec !== P.se) {
      if (P.se) IN.x = P.se;
      else IN.y = -1;
    }
    if (E.zaman > P.at && d.sec === P.se) {
      bas(E, 1);
      P.at = E.zaman + 0.5;
    }
  };
  // ---- hazırlık adımları ----
  BOT.h_mesale = (E, P) => {
    const d = E.d;
    IN.y = 0;
    if (d.f === 'sakin') {
      IN.x = 0;
      bas(E, 1);
      return;
    }
    if (karar(P, E, d.f === 'haber' ? 'h' + E.sure.toFixed(0) * 0 + d.yon : 'h' + 0 + d.yon)) IN.x = P.kh && d.f === 'haber' ? 0 : d.yon;
    bas(E, d.sip || d.f === 'haber' ? 1 : 0);
  };
  BOT.h_iz = (E, P) => {
    const d = E.d,
      q = yolda(d.L, (d.u || 0) + 1.6),
      c = d.C.find(c => Math.abs(c.u - (d.u || 0)) < 0.8 && !c.g);
    if (c) {
      c.g = 1;
      if (r() < P.hata * 3) P.sp = c;
    }
    if (P.sp) {
      if (P.sp.b) P.sp = null;
      else if (P.t0 == null) P.t0 = E.zaman;
      else if (E.zaman - P.t0 > 6) P.sp = P.t0 = null;
    }
    if (P.sp) return void git(E, P.sp.x + S(P.sp.a) * (P.sp.m - 1), P.sp.z + C(P.sp.a) * (P.sp.m - 1), 0.2, P.hiz);
    git(E, q[0], q[1], 0.2, P.hiz);
  };
  BOT.h_kova = (E, P) => {
    const d = E.d,
      q = yolda(d.L, (d.u || 0) + 1.7),
      q2 = yolda(d.L, (d.u || 0) + 3),
      k = d.K.find(k => !k.ok && k.u > (d.u || 0) - 0.3),
      a = Math.abs(fark(Math.atan2(q2[0] - q[0], q2[1] - q[1]), F.ry));
    const y = (k && k.u - d.u < 1.3) || d.w > 0.3 || a > 0.7;
    if (y !== P.y0) {
      P.y0 = y;
      P.yt = E.zaman + P.tep * 0.7;
    }
    if (E.zaman > P.yt) bas(E, y ? 1 : 0);
    git(E, q[0], q[1], 0.2, P.hiz);
  };
  const M = {
    tas: (O, P) => {
      if (O.son || O.t < (P.mt || 0)) return;
      P.mt = O.t + 0.5 + P.tep * 1.5;
      if (O.es && r() > P.hata) return;
      const V = O.T.map((t, k) => k).filter(k => O.T[k].var),
        B = V.filter(k => O.bos(k));
      O.cek(r() < P.hata * 1.6 ? V[(r() * V.length) | 0] : B[0]);
    },
    dalis: (O, P) => {
      if (O.son) return;
      const asagi = !O.inci,
        b = O.B.filter(b => (asagi ? b.y > O.y + 8 : b.y < O.y - 8)).sort((a, c) => (asagi ? a.y - c.y : c.y - a.y))[0],
        u = b ? Math.abs(b.y - O.y) : 99,
        gir = !b || (!b.on && b.f > (u + 14) / 50 + 0.1 - P.hata);
      let tut = asagi;
      if (b && u < 26 && u > 13 && !gir) tut = asagi ? O.y < b.y - 20 : O.y < b.y + 20;
      if (!P.mt || O.t > P.mt) {
        P.mt = O.t + 0.05 + P.tep * 0.2;
        tut ? O.bas() : O.birak();
      }
    },
    ezgi: (O, P) => {
      if (O.f !== 'sen' || O.son) return void (P.mt = O.t + P.tep + 0.3);
      if (O.t < P.mt) return;
      P.mt = O.t + 0.35 + P.tep;
      O.sec(r() < P.hata * 0.6 ? (r() * 4) | 0 : O.E[O.j]);
    },
    can: (O, P) => {
      if (O.son) return;
      if (P.v0 !== O.h) {
        P.v0 = O.h;
        P.kay = g() * P.sap * 0.9;
        P.mt = O.t + P.tep + 0.3;
      }
      if (O.t > P.mt && Math.abs(O.a - O.h - P.kay) < 0.06) {
        O.bas();
        P.kay = g() * P.sap * 0.9;
        P.mt = O.t + 0.4;
      }
    },
  };
  window.SB = { M, yolBul: window.__sinavlar.yolBul, acik: window.__sinavlar.acik, BOT, PROF, git, yon, dur, bas, karar, yolda, fark, g, IN };
  SB.oyna = (E, P, dt) => BOT[E.t.f]?.(E, P, dt);
  /** görüntüsüz n deneme: { ilk: ilk denemede geçme oranı, uc: üç denemede geçme, sure, hata, yildiz } */
  SB.olc = (f, prof, n, o = {}) => {
    const { Sinav, SINAV } = window.__sinavlar,
      t = SINAV[f],
      p0 = F.p.clone(),
      ry = F.ry,
      yaw = F.cam.yaw,
      R = { ilk: 0, uc: 0, son: 0, sure: 0, hata: 0, y3: 0, takil: 0, bol: Array(t.ara).fill(0), neden: {} },
      dt = 1 / 30;
    for (let i = 0; i < n; i++) {
      const E = new Sinav(t, { hizli: 1, zor: o.zor ?? 1, kay: { k: 0 }, yar: o.yar ? { sp: 'x' } : null, tohum: (o.tohum || 1) * 977 + i * 31 });
      E.once = { x: p0.x, z: p0.z, ry };
      E.kenaraAl();
      t.kur(E);
      let den = 1;
      const P = { ...PROF[prof] };
      for (;;) {
        E.can = 1;
        E.kilit = 0;
        E.vk = 1;
        E.yalnizDon = false;
        E.basili = E.basildi = false;
        t.basla(E, E.nokta);
        E.on = true;
        E.son = null;
        P.k0 = null;
        P.bas = 1;
        const T = E.sure + (o.sinir || 420);
        while (E.on && E.sure < T) {
          SB.oyna(E, P, dt);
          E.adim(dt);
        }
        if (E.son === 'basar') break;
        if (E.on) {
          R.takil++;
          R.yer = [E.nokta, +E.p.x.toFixed(1), +E.p.z.toFixed(1)];
          break;
        }
        R.bol[E.nokta]++;
        R.neden[E.neden] = (R.neden[E.neden] || 0) + 1;
        E.yen++;
        E.hata++;
        if (++den > 8) break;
      }
      if (E.son === 'basar') {
        R.son++;
        if (den === 1) R.ilk++;
        if (den <= 3) R.uc++;
        R.sure += E.sure;
        R.hata += E.hata;
        if (E.sure <= t.sure && E.hata <= t.hata) R.y3++;
      }
      t.sil?.(E);
      E.temizle();
      dur();
    }
    F.p.copy(p0);
    F.ry = ry;
    F.cam.yaw = yaw;
    const k = R.son || 1;
    return {
      f,
      prof,
      n,
      ilk: +(R.ilk / n).toFixed(2),
      uc: +(R.uc / n).toFixed(2),
      gec: +(R.son / n).toFixed(2),
      sure: Math.round(R.sure / k),
      hata: +(R.hata / k).toFixed(1),
      y3: +(R.y3 / n).toFixed(2),
      takil: R.takil,
      yer: R.yer,
      bol: R.bol,
      neden: R.neden,
    };
  };
  SB.yaz = q =>
    `${q.f} ${q.prof.padEnd(6)} ilk ${(q.ilk * 100).toFixed(0)}% üç ${(q.uc * 100).toFixed(0)}% süre ${q.sure}s hata ${q.hata} y3 ${(q.y3 * 100).toFixed(0)}% ${q.takil ? 'TAKILDI ' + q.takil + ' ' + q.yer : ''} düşüş ${q.bol}`;
})();
