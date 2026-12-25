import * as THREE from 'three';
const tc = new Map();
export function tex(kind) {
  if (tc.has(kind)) return tc.get(kind);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.translate(64, 64);
  const rad = st => {
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    st.forEach(([o, a]) => q.addColorStop(o, `rgba(255,255,255,${a})`));
    g.fillStyle = q;
    g.fillRect(-64, -64, 128, 128);
  };
  if (kind === 'glow')
    rad([
      [0, 1],
      [0.12, 0.75],
      [0.35, 0.28],
      [0.7, 0.07],
      [1, 0],
    ]);
  else if (kind === 'dot')
    rad([
      [0, 1],
      [0.55, 1],
      [0.75, 0.5],
      [1, 0],
    ]);
  else if (kind === 'star') {
    rad([
      [0, 0.9],
      [0.2, 0.25],
      [0.6, 0],
      [1, 0],
    ]);
    g.fillStyle = '#fff';
    for (let i = 0; i < 2; i++) {
      g.beginPath();
      g.moveTo(0, -60);
      g.quadraticCurveTo(4, -4, 60, 0);
      g.quadraticCurveTo(4, 4, 0, 60);
      g.quadraticCurveTo(-4, 4, -60, 0);
      g.quadraticCurveTo(-4, -4, 0, -60);
      g.fill();
      g.rotate(0.785);
      g.scale(0.45, 0.45);
    }
  } else if (kind === 'ring') {
    g.lineWidth = 9;
    g.strokeStyle = '#fff';
    g.beginPath();
    g.arc(0, 0, 52, 0, 7);
    g.stroke();
    g.globalAlpha = 0.35;
    g.lineWidth = 20;
    g.beginPath();
    g.arc(0, 0, 50, 0, 7);
    g.stroke();
  } else if (kind === 'smoke') {
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7,
        r = i ? 24 : 0,
        q = g.createRadialGradient(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a) * r, Math.sin(a) * r, 34);
      q.addColorStop(0, 'rgba(255,255,255,.42)');
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q;
      g.fillRect(-64, -64, 128, 128);
    }
  } else if (kind === 'leaf') {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(0, -56);
    g.quadraticCurveTo(40, -8, 0, 56);
    g.quadraticCurveTo(-40, -8, 0, -56);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.22)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, -46);
    g.lineTo(0, 50);
    g.stroke();
  } else if (kind === 'flame') {
    const q = g.createRadialGradient(0, 22, 4, 0, 10, 58);
    q.addColorStop(0, '#fff');
    q.addColorStop(0.5, 'rgba(255,255,255,.75)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(0, -62);
    g.quadraticCurveTo(46, 4, 30, 36);
    g.quadraticCurveTo(0, 66, -30, 36);
    g.quadraticCurveTo(-46, 4, 0, -62);
    g.fill();
  } else if (kind === 'slash') {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(-60, 26);
    g.quadraticCurveTo(6, -52, 60, -30);
    g.quadraticCurveTo(10, -26, -60, 26);
    g.fill();
  } else if (kind === 'heart') {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(0, 46);
    g.bezierCurveTo(-70, -4, -40, -56, 0, -22);
    g.bezierCurveTo(40, -56, 70, -4, 0, 46);
    g.fill();
  } else if (kind === 'flake') {
    g.strokeStyle = '#fff';
    g.lineWidth = 8;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -52);
      g.moveTo(0, -34);
      g.lineTo(14, -46);
      g.moveTo(0, -34);
      g.lineTo(-14, -46);
      g.stroke();
      g.rotate(Math.PI / 3);
    }
  } else if (kind === 'drop') {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(0, -54);
    g.quadraticCurveTo(38, 4, 26, 28);
    g.quadraticCurveTo(0, 58, -26, 28);
    g.quadraticCurveTo(-38, 4, 0, -54);
    g.fill();
  } else if (kind === 'chip') {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(-34, -28);
    g.lineTo(20, -44);
    g.lineTo(44, 8);
    g.lineTo(8, 42);
    g.lineTo(-40, 24);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.2)';
    g.beginPath();
    g.moveTo(-34, -28);
    g.lineTo(8, 42);
    g.lineTo(-40, 24);
    g.fill();
  } else if (kind === 'bolt') {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(12, -62);
    g.lineTo(-30, 8);
    g.lineTo(-4, 6);
    g.lineTo(-14, 62);
    g.lineTo(32, -14);
    g.lineTo(6, -10);
    g.fill();
  } else if (kind === 'shadow') {
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 62);
    q.addColorStop(0, 'rgba(255,255,255,.75)');
    q.addColorStop(0.6, 'rgba(255,255,255,.4)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(-64, -64, 128, 128);
  } else if (kind === 'swirl') {
    g.strokeStyle = '#fff';
    g.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      for (let i = 0; i < 40; i++) {
        const t = i / 40,
          a = t * 4 + k * 2.09,
          r = 8 + t * 50;
        g.lineWidth = 2 + 9 * (1 - t);
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  tc.set(kind, t);
  return t;
}
export function glowSprite(color, s, kind = 'glow') {
  const m = new THREE.SpriteMaterial({ map: tex(kind), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const p = new THREE.Sprite(m);
  p.scale.setScalar(s);
  p.renderOrder = 6;
  return p;
}

/** Işıltılar: bir bölgenin bütün kandil, ateş ve buhar parıltıları tek çizimde. ekle() Sprite gibi kullanılan bir vekil döndürür:
 *  position, scale, visible, material.opacity, material.color, material.blending (1: buhar gibi örten, 2: ışık gibi eklenen) */
export class Isiltilar {
  constructor() {
    this.L = [];
    this.kur(24);
  }
  kur(n) {
    const g = new THREE.InstancedBufferGeometry(),
      q = [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ];
    g.setAttribute('position', new THREE.Float32BufferAttribute(q.map(([x, y]) => [x, y, 0]).flat(), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.y = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute('yer', this.y);
    g.setAttribute('renk', this.c);
    g.instanceCount = 0;
    this.n = n;
    if (this.ag) {
      this.ag.geometry.dispose();
      this.ag.geometry = g;
      return;
    }
    this.ag = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: { t: { value: tex('glow') } },
        vertexShader:
          'attribute vec4 yer,renk; varying vec2 u; varying vec4 c; void main(){ u=position.xy+.5; c=renk; vec4 v=viewMatrix*vec4(yer.xyz,1.); v.xy+=position.xy*yer.w; gl_Position=projectionMatrix*v; }',
        fragmentShader:
          'uniform sampler2D t; varying vec2 u; varying vec4 c; void main(){ vec4 m=texture2D(t,u); float a=m.a*abs(c.a); gl_FragColor=vec4(linearToOutputTexel(vec4(m.rgb*c.rgb,1.)).rgb*a,c.a<0.?a:0.); }',
      }),
    );
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 6;
    this.ag.matrixAutoUpdate = false;
  }
  ekle(renk, s) {
    const o = new THREE.Object3D();
    o.scale.setScalar(s);
    o.material = { opacity: 1, color: new THREE.Color(renk), blending: THREE.AdditiveBlending, dispose() {} };
    this.L.push(o);
    return o;
  }
  /** her çizimden önce: görünenler sıraya yazılır */
  kare(sahne) {
    const L = this.L;
    if (L.length > this.n) this.kur(L.length + 16);
    const y = this.y.array,
      c = this.c.array;
    let n = 0;
    for (const o of L) {
      const m = o.material;
      if (!(m.opacity > 0.004) || !o.visible) continue;
      let p = o.parent;
      while (p && p !== sahne && p.visible) p = p.parent;
      if (p !== sahne) continue;
      const e = o.matrixWorld.elements,
        i = n++ * 4;
      y[i] = e[12];
      y[i + 1] = e[13];
      y[i + 2] = e[14];
      y[i + 3] = Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
      c[i] = m.color.r;
      c[i + 1] = m.color.g;
      c[i + 2] = m.color.b;
      c[i + 3] = m.blending === THREE.NormalBlending ? -m.opacity : m.opacity;
    }
    this.ag.visible = n > 0;
    this.ag.geometry.instanceCount = n;
    this.y.needsUpdate = this.c.needsUpdate = n > 0;
  }
}
