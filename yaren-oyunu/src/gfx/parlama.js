// Parlama ve film tonu: yalnız en yüksek kalitede. Çizilmiş kareden küçük bir kopya alınır, parlak yerleri yumuşatılıp üstüne eklenir; kenarlar hafifçe koyulur.
import * as THREE from 'three';
let P = null;
const V = 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
function kur() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mal = (u, f, k) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 vU; ' + f, depthTest: false, depthWrite: false, ...k }),
    rt = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.UnsignedByteType }),
    s = new THREE.Scene(),
    o = new THREE.Mesh(g);
  o.frustumCulled = false;
  s.add(o);
  s.matrixWorldAutoUpdate = false;
  P = {
    o,
    s,
    c: new THREE.Camera(),
    a: rt(),
    b: rt(),
    d: rt(),
    w: 0,
    h: 0,
    // parlaklar: eşiğin üstü, komşu dört örnekle yumuşatılmış
    es: mal(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      `uniform sampler2D t; uniform vec2 p; vec3 k(vec2 o){ vec3 c=texture2D(t,vU+o*p).rgb; float m=max(c.r,max(c.g,c.b)); return c*smoothstep(.88,1.,m)/(1.+m); }
      void main(){ vec3 c=k(vec2(-1.,-1.))+k(vec2(1.,-1.))+k(vec2(-1.,1.))+k(vec2(1.,1.)); gl_FragColor=vec4(c*.5,1.); }`,
    ),
    // dokuz örnekli bulanıklık (beş okuma)
    bu: mal(
      { t: { value: null }, p: { value: new THREE.Vector2() } },
      'uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture2D(t,vU).rgb*.227; c+=(texture2D(t,vU+p*1.385).rgb+texture2D(t,vU-p*1.385).rgb)*.316; c+=(texture2D(t,vU+p*3.231).rgb+texture2D(t,vU-p*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }',
    ),
    // ekrana ekle: parlama toplanır, köşeler çarpılarak kısılır (tek harmanlama: kaynak + hedef × kaynak alfası)
    son: mal(
      { t: { value: null }, k: { value: 0.55 } },
      'uniform sampler2D t; uniform float k; void main(){ vec2 q=(vU-.5)*vec2(1.05,.95); float v=1.-smoothstep(.3,.86,length(q))*.3; gl_FragColor=vec4(texture2D(t,vU).rgb*k,v); }',
      {
        transparent: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.SrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneFactor,
        toneMapped: false,
      },
    ),
    kare: null,
    boy: new THREE.Vector2(),
  };
}
/** asıl çizimden hemen sonra çağrılır; k: parlamanın gücü */
export function parlat(r, k = 0.55) {
  if (!P) kur();
  const { x: w, y: h } = r.getDrawingBufferSize(P.boy);
  if (P.w !== w || P.h !== h) {
    P.w = w;
    P.h = h;
    P.kare?.dispose();
    P.kare = new THREE.FramebufferTexture(w, h);
    P.kare.minFilter = P.kare.magFilter = THREE.LinearFilter;
    P.a.setSize(w >> 2, h >> 2);
    P.b.setSize(w >> 3, h >> 3);
    P.d.setSize(w >> 3, h >> 3);
  }
  const ic = r.info.autoReset;
  r.info.autoReset = false;
  r.copyFramebufferToTexture(P.kare);
  const ge = (m, t, x, y, hedef) => {
    P.o.material = m;
    m.uniforms.t.value = t;
    m.uniforms.p?.value.set(x, y);
    r.setRenderTarget(hedef);
    r.render(P.s, P.c);
  };
  const eski = r.autoClear;
  r.autoClear = false;
  ge(P.es, P.kare, 1 / w, 1 / h, P.a);
  const X = 8 / w,
    Y = 8 / h;
  ge(P.bu, P.a.texture, X, 0, P.b);
  ge(P.bu, P.b.texture, 0, Y, P.d);
  ge(P.bu, P.d.texture, X * 2.2, 0, P.b);
  ge(P.bu, P.b.texture, 0, Y * 2.2, P.d);
  P.son.uniforms.k.value = k;
  ge(P.son, P.d.texture, 0, 0, null);
  r.autoClear = eski;
  r.info.autoReset = ic;
}
