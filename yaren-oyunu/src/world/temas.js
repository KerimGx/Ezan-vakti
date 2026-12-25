// Kuş bakışı temas haritası: yere değen eşyanın çevresindeki koyuluk ve ağaç altı gölgesi (A), pencere ve kandillerin gece yere vurduğu ışık (RGB).
// Bölge kurulurken bir kez hesaplanır; gölge haritası kapalıyken bile eşya yere oturmuş görünür.
import * as THREE from 'three';
const P = Math.PI;
/** bir parçanın kendi uzayındaki izleri; aynı parça onlarca kez konduğu için saklanır */
function izler(g, dy) {
  const sakli = Math.abs(dy) < 0.05;
  if (sakli && g._iz) return g._iz;
  const k = [],
    t = [],
    gor = new Set(),
    { p, i: ix, c, a, n } = g,
    alt = 0.32 - dy,
    dip = -0.9 - dy;
  const nokta = (x, z) => {
    const q = Math.round(x * 5) * 4096 + Math.round(z * 5);
    if (gor.has(q)) return;
    gor.add(q);
    k.push(x, z);
  };
  const kenar = (u, v) => {
    const x = p[u * 3],
      z = p[u * 3 + 2],
      dx = p[v * 3] - x,
      dz = p[v * 3 + 2] - z,
      m = Math.min(60, Math.ceil(Math.sqrt(dx * dx + dz * dz) * 4)) || 1;
    for (let q = 0; q <= m; q++) nokta(x + (dx * q) / m, z + (dz * q) / m);
  };
  for (let q = 0; q < ix.length; q += 3) {
    const A = ix[q],
      B = ix[q + 1],
      D = ix[q + 2],
      ya = p[A * 3 + 1],
      yb = p[B * 3 + 1],
      yd = p[D * 3 + 1],
      a1 = ya < alt && ya > dip,
      b1 = yb < alt && yb > dip,
      d1 = yd < alt && yd > dip;
    if (a1 && b1) kenar(A, B);
    if (b1 && d1) kenar(B, D);
    if (d1 && a1) kenar(D, A);
    if (ya + dy > 1.3 && yb + dy > 1.3 && yd + dy > 1.3) {
      const ux = p[B * 3] - p[A * 3],
        uz = p[B * 3 + 2] - p[A * 3 + 2],
        vx = p[D * 3] - p[A * 3],
        vz = p[D * 3 + 2] - p[A * 3 + 2],
        al = Math.abs(ux * vz - uz * vx) * 0.25; // yere izdüşen alan (iki yüzü birden sayılır)
      if (al > 0.002) t.push((p[A * 3] + p[B * 3] + p[D * 3]) / 3, (p[A * 3 + 2] + p[B * 3 + 2] + p[D * 3 + 2]) / 3, al);
    }
  }
  // ışık veren yüzler: gece pencereleri (aux.w) ve kendinden parlayan açık renkler
  const S = new Map();
  for (let v = 0; v < c.length / 4; v++) {
    const pen = a[v * 4 + 3],
      em = c[v * 4 + 3],
      R = c[v * 4],
      G = c[v * 4 + 1],
      B = c[v * 4 + 2];
    if (pen < 0.3 && !(em > 0.5 && Math.max(R, G, B) > 0.62)) continue;
    const x = p[v * 3],
      y = p[v * 3 + 1],
      z = p[v * 3 + 2],
      q = Math.round(x / 1.3) + ',' + Math.round(y / 1.6) + ',' + Math.round(z / 1.3);
    let e = S.get(q);
    if (!e) S.set(q, (e = { x: 0, y: 0, z: 0, nx: 0, nz: 0, r: 0, g: 0, b: 0, m: 0, pen: 0 }));
    e.x += x;
    e.y += y;
    e.z += z;
    e.nx += n[v * 3];
    e.nz += n[v * 3 + 2];
    e.r += pen > 0.3 ? 1 : R;
    e.g += pen > 0.3 ? 0.68 : G;
    e.b += pen > 0.3 ? 0.32 : B;
    e.pen += pen > 0.3 ? 1 : 0;
    e.m++;
  }
  const l = [];
  for (const e of S.values()) {
    const m = e.m,
      L = Math.hypot(e.nx, e.nz) / m;
    l.push({ x: e.x / m, y: e.y / m, z: e.z / m, nx: L > 0.3 ? e.nx / m / L : 0, nz: L > 0.3 ? e.nz / m / L : 0, r: e.r / m, g: e.g / m, b: e.b / m, pen: e.pen / m });
  }
  const r = { k: new Float32Array(k), t: new Float32Array(t), l };
  if (sakli) g._iz = r;
  return r;
}
const bulan = (s, d, n, r) => {
  // yatay + düşey kutu bulanıklığı
  const w = 1 / (2 * r + 1);
  for (let j = 0; j < n; j++) {
    let t = 0;
    const o = j * n;
    for (let i = -r; i <= r; i++) t += s[o + Math.max(0, i)];
    for (let i = 0; i < n; i++) {
      d[o + i] = t * w;
      t += s[o + Math.min(n - 1, i + r + 1)] - s[o + Math.max(0, i - r)];
    }
  }
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let j = -r; j <= r; j++) t += d[Math.max(0, j) * n + i];
    for (let j = 0; j < n; j++) {
      s[j * n + i] = t * w;
      t += d[Math.min(n - 1, j + r + 1) * n + i] - d[Math.max(0, j - r) * n + i];
    }
  }
};
/** L: [parça, matris, yerden yükseklik] listesi; I: ek ışıklar [x,y,z,renk,güç]; B: kenar uzunluğu (m) */
export function temasKur(L, I, B) {
  const n = Math.min(512, Math.round(B * 4)),
    m = n >> 2,
    k = n / B,
    q = m / B,
    A = new Float32Array(n * n),
    T = new Float32Array(m * m),
    R = [0, 1, 2].map(() => new Float32Array(m * m)),
    hale = [];
  const isik = (x, y, z, r, g, b, w, R0) => {
    const c0 = (x + B / 2) * q,
      c1 = (z + B / 2) * q,
      s = R0 * q;
    for (let j = Math.max(0, Math.floor(c1 - s)); j <= Math.min(m - 1, c1 + s); j++)
      for (let i = Math.max(0, Math.floor(c0 - s)); i <= Math.min(m - 1, c0 + s); i++) {
        const u = (i + 0.5 - c0) / s,
          v = (j + 0.5 - c1) / s,
          d = 1 - u * u - v * v;
        if (d <= 0) continue;
        const f = d * d * w,
          o = j * m + i;
        R[0][o] += r * f;
        R[1][o] += g * f;
        R[2][o] += b * f;
      }
  };
  for (const [g, M, dy] of L) {
    const e = M.elements,
      s = Math.hypot(e[4], e[5], e[6]) || 1;
    const Z = izler(g, dy / s);
    for (let i = 0; i < Z.k.length; i += 2) {
      const x = ((e[0] * Z.k[i] + e[8] * Z.k[i + 1] + e[12] + B / 2) * k) | 0,
        z = ((e[2] * Z.k[i] + e[10] * Z.k[i + 1] + e[14] + B / 2) * k) | 0;
      if (x >= 0 && z >= 0 && x < n && z < n) A[z * n + x] = 1;
    }
    for (let i = 0; i < Z.t.length; i += 3) {
      const x = ((e[0] * Z.t[i] + e[8] * Z.t[i + 1] + e[12] + B / 2) * q) | 0,
        z = ((e[2] * Z.t[i] + e[10] * Z.t[i + 1] + e[14] + B / 2) * q) | 0;
      if (x >= 0 && z >= 0 && x < m && z < m) T[z * m + x] += Z.t[i + 2] * s * s;
    }
    for (const l of Z.l) {
      const y = l.y * s + dy,
        nx = e[0] * l.nx + e[8] * l.nz,
        nz = e[2] * l.nx + e[10] * l.nz,
        x = e[0] * l.x + e[4] * l.y + e[8] * l.z + e[12],
        z = e[2] * l.x + e[6] * l.y + e[10] * l.z + e[14];
      if (y > -0.5 && y < 7) isik(x + (nx / s) * 1.1, y, z + (nz / s) * 1.1, l.r, l.g, l.b, (l.pen > 0.5 ? 0.42 : 0.62) * (1 - y * 0.08), 2.4 + y * 0.6);
      hale.push([x + (nx / s) * 0.12, e[13] + l.y * s, z + (nz / s) * 0.12, l.r, l.g, l.b, l.pen > 0.5 ? 0.55 : 0.8]);
    }
  }
  const c = new THREE.Color();
  for (const [x, y, z, r, w] of I) {
    c.set(r);
    isik(x, y, z, c.r ** 0.45, c.g ** 0.45, c.b ** 0.45, 0.6 * Math.min(1.5, w), 3.6 + w);
  }
  const E = new Float32Array(n * n);
  bulan(A, E, n, 1);
  bulan(A, E, n, 1);
  const G = A.slice();
  bulan(G, E, n, 3);
  const Tb = new Float32Array(m * m);
  for (let i = 0; i < T.length; i++) T[i] = 1 - Math.exp(-T[i] * q * q * 0.9);
  bulan(T, Tb, m, 1);
  // sonuç: küçük ızgaralar yumuşak büyütülür
  const d = new Uint8Array(n * n * 4);
  for (let j = 0, o = 0; j < n; j++) {
    const fy = Math.max(0, Math.min(m - 1.001, (j + 0.5) / 4 - 0.5)),
      y0 = fy | 0,
      v = fy - y0;
    for (let i = 0; i < n; i++, o++) {
      const fx = Math.max(0, Math.min(m - 1.001, (i + 0.5) / 4 - 0.5)),
        x0 = fx | 0,
        u = fx - x0,
        a = y0 * m + x0,
        w0 = (1 - u) * (1 - v),
        w1 = u * (1 - v),
        w2 = (1 - u) * v,
        w3 = u * v;
      for (let h = 0; h < 3; h++) {
        const Y = R[h],
          e = Y[a] * w0 + Y[a + 1] * w1 + Y[a + m] * w2 + Y[a + m + 1] * w3;
        d[o * 4 + h] = 255 * (1 - Math.exp(-e));
      }
      const t = T[a] * w0 + T[a + 1] * w1 + T[a + m] * w2 + T[a + m + 1] * w3,
        e = Math.min(1, A[o] * 1.5 + G[o] * 1.1);
      d[o * 4 + 3] = 255 * (1 - (1 - e) * (1 - 0.42 * t));
    }
  }
  const tx = new THREE.DataTexture(d, n, n);
  tx.magFilter = tx.minFilter = THREE.LinearFilter;
  tx.needsUpdate = true;
  return { tex: tx, hale };
}
/** kandil ve pencerelerin gece halesi: hepsi tek çizim */
export function haleKur(L, U) {
  const n = L.length;
  if (!n) return null;
  const p = new Float32Array(n * 3),
    c = new Float32Array(n * 4);
  L.forEach((l, i) => {
    p.set(l.slice(0, 3), i * 3);
    c.set(l.slice(3), i * 4);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('hc', new THREE.BufferAttribute(c, 4));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uGece: U.uGece, uTime: U.uTime, uFogP: U.uFogP, uS: { value: 600 } },
    vertexShader: `attribute vec4 hc; uniform float uGece,uTime,uS; uniform vec4 uFogP; varying vec4 vC;
    void main(){ vec4 v=viewMatrix*vec4(position,1.); v.z+=.35; float d=-v.z; gl_Position=projectionMatrix*v; gl_PointSize=min(uS*(.9+hc.w)/d,uS*.35);
      float t=.9+.1*sin(uTime*5.+position.x*7.+position.z*3.); vC=vec4(hc.rgb,uGece*hc.w*t*smoothstep(1.2,3.5,d)*(1.-smoothstep(uFogP.x,uFogP.y*.9,d))); if(vC.a<.01) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-r); a=a*a*(.35+.65*a); gl_FragColor=vec4(vC.rgb*vec3(1.,.82,.6)*a*vC.a*.62,1.);
      #include <colorspace_fragment>
    }`,
  });
  const o = new THREE.Points(g, m);
  o.frustumCulled = false;
  o.renderOrder = 4;
  o.onBeforeRender = r => (m.uniforms.uS.value = r.domElement.height * 1.24);
  return o;
}
