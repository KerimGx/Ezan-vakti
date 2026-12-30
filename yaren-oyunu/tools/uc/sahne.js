// Sergi sahnesi: stüdyo ışığı (çevre haritası), yumuşak gölgeli güneş, yuvarlak kaide
import * as THREE from 'three';
export function cevre(r) {
  const s = new THREE.Scene(),
    g = new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec3 p; void main(){ float h=p.y; vec3 c=mix(vec3(.62,.72,.86),vec3(.34,.5,.82),smoothstep(0.,.9,h)); c=mix(vec3(.42,.35,.28),c,smoothstep(-.12,.12,h)); gl_FragColor=vec4(c*1.15,1.); }`,
      }),
    ),
    kutu = (x, y, z, w, h, k, c) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  s.add(g);
  kutu(-7, 8, 7, 6, 6, 9, '#fff2dc');
  kutu(9, 4, 3, 3, 7, 3.2, '#ffe0c0');
  kutu(2, 5, -10, 10, 4, 3, '#cfe2ff');
  const pm = new THREE.PMREMGenerator(r),
    t = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return t;
}
export function sahneKur(r, o = {}) {
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene();
  s.environment = cevre(r);
  s.environmentIntensity = 0.62;
  const gun = new THREE.DirectionalLight('#ffeccd', 2.5);
  gun.position.set(-1.8, 3.2, 2.4);
  gun.castShadow = true;
  gun.shadow.mapSize.set(o.golge || 1024, o.golge || 1024);
  Object.assign(gun.shadow.camera, { left: -1.3, right: 1.3, top: 1.5, bottom: -0.9, near: 1, far: 8 });
  gun.shadow.radius = 5;
  gun.shadow.normalBias = 0.018;
  gun.shadow.bias = -0.0004;
  const arka = new THREE.DirectionalLight('#bcd6ff', 1.1);
  arka.position.set(2.4, 2.2, -2.6);
  s.add(gun, gun.target, arka);
  return { s, gun, arka };
}
