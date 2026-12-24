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
