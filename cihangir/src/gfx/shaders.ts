/** Bütün GLSL: ortak ışık modeli + nesne / arazi / su / efekt gölgelendiricileri */
export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform vec3 uSunDir, uSunCol, uSky, uGround, uFogCol; uniform highp sampler2DShadow uShadow; uniform mat4 uShadowM; uniform sampler2D uFow, uNoise; uniform float uMap, uTime, uShadowTexel, uFowOn; uniform vec4 uHaze, uWx; /* uWx: ıslaklık, kar örtüsü, gece */
vec3 haze(vec3 c, float d){ if (uWx.z > 0.) { float l = dot(c, vec3(.3, .59, .11)); c = mix(c, l * vec3(.62, .86, 1.5), uWx.z * .6 * smoothstep(.75, .12, l)); } float k = d * uHaze.w; return mix(c, uHaze.rgb, 1. - exp(-k * k)); }
float shadowAt(vec3 wp, float nl){
  vec4 s = uShadowM * vec4(wp, 1.); vec3 p = s.xyz * .5 + .5; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. || p.z > 1.) return 1.;
  float b = mix(.0022, .0007, nl); p.z -= b; float t = uShadowTexel;
  #ifdef HQ
  float r = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i & 1, i >> 1) * 1.5 - .75; r += texture(uShadow, vec3(p.xy + o * t, p.z)); } r *= .25;
  #else
  float r = texture(uShadow, p);
  #endif
  vec2 e = smoothstep(.5, .44, abs(p.xy - .5)); return mix(1., r, e.x * e.y);
}
float cloud(vec2 xz){ return .84 + .16 * smoothstep(.36, .6, texture(uNoise, xz * .0105 + uTime * vec2(.0021, .0013)).r); }
vec2 fow(vec2 xz){ vec2 f = texture(uFow, xz / uMap).rg; return mix(vec2(1.), f, uFowOn); }
vec3 applyFow(vec3 c, vec2 xz){ vec2 f = fow(xz); float ex = smoothstep(.08, .75, f.r), vi = smoothstep(.1, .85, f.g); vec3 g = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .55) * vec3(.42, .45, .54); float n = texture(uNoise, xz * .021 + vec2(uTime * .004, 0.)).r, n2 = texture(uNoise, xz * .06 - vec2(0., uTime * .006)).g; vec3 fc = uFogCol * (.55 + 1.5 * n * n2) + vec3(.004, .010, .030) * n; return mix(fc, mix(g, c, vi), ex); }
vec3 tone(vec3 x){ x *= .98; float l = dot(x, vec3(.25, .62, .13)); x = max(mix(vec3(l), x, .93), 0.); x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); }
mat3 cotangent(vec3 N, vec3 p, vec2 uv){ vec3 dp1 = dFdx(p), dp2 = dFdy(p); vec2 d1 = dFdx(uv), d2 = dFdy(uv); vec3 q1 = cross(dp2, N), q0 = cross(N, dp1); vec3 T = q1 * d1.x + q0 * d2.x, B = q1 * d1.y + q0 * d2.y; float m = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return mat3(T * m, B * m, N); }
`;
export const OBJ_VS = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 projectionMatrix, viewMatrix; uniform float uPS, uTime; uniform vec3 uTeams[9]; uniform vec3 uEye;
in vec4 aP; in vec4 aN; in vec2 aU; in vec4 aC; in vec4 aX; in vec4 iA, iB, iC;
#ifdef SKIN
uniform sampler2D uAnim; 
mat4 bone(float b, float row){ int x = int(b + .5) * 3; int y = int(row); float f = fract(row); vec4 a = texelFetch(uAnim, ivec2(x, y), 0), c = texelFetch(uAnim, ivec2(x + 1, y), 0), d = texelFetch(uAnim, ivec2(x + 2, y), 0); if (f > .002) { a = mix(a, texelFetch(uAnim, ivec2(x, y + 1), 0), f); c = mix(c, texelFetch(uAnim, ivec2(x + 1, y + 1), 0), f); d = mix(d, texelFetch(uAnim, ivec2(x + 2, y + 1), 0), f); } return mat4(a.x, c.x, d.x, 0., a.y, c.y, d.y, 0., a.z, c.z, d.z, 0., a.w, c.w, d.w, 1.); }
/* iC.x: oynayan klibin (kesirli) karesi, iC.y: önceki klip, iC.z: önceki klibin payı, iC.w: yana yatma, iB.z - 1: öne eğilme */
mat4 sk(float b, float w){ mat4 m = bone(b, iC.x); return iC.z > .004 ? m * (1. - iC.z) + bone(b, iC.y) * iC.z : m; }
#endif
#ifdef DEPTH
uniform mat4 uShadowM;
#else
out vec3 vW, vN; out vec2 vU; out vec4 vC; out vec3 vTeam; flat out vec4 vF; out float vH; flat out vec2 vB;
#endif
void main(){
  vec3 p = aP.xyz * uPS; vec3 n = aN.xyz; float w0 = aP.w / 255.;
  #ifdef SKIN
  mat4 m = sk(aX.z, w0); if (w0 < .99) m = m * w0 + sk(aX.w, w0) * (1. - w0);
  p = (m * vec4(p, 1.)).xyz; n = mat3(m) * n; { float a = iC.w, c = cos(a), s = sin(a); mat2 rz = mat2(c, s, -s, c); p.xy = rz * p.xy; n.xy = rz * n.xy; a = iB.z - 1.; c = cos(a); s = sin(a); mat2 rx = mat2(c, s, -s, c); p.yz = rx * p.yz; n.yz = rx * n.yz; }
  #else
  if (iC.x != 0. || iC.y != 0.) { float c = cos(iC.y), s = sin(iC.y); mat2 rz = mat2(c, s, -s, c); p.xy = rz * p.xy; n.xy = rz * n.xy; c = cos(iC.x); s = sin(iC.x); mat2 rx = mat2(c, s, -s, c); p.yz = rx * p.yz; n.yz = rx * n.yz; }
  #endif
  float lh = p.y; p *= iB.x; float cy = cos(iA.w), sy = sin(iA.w); mat3 R = mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy); p = R * p; n = R * n;
  float fl = aX.y; if (fl >= 100.) { float sw = (fl - 100.) / 100.; float ph = iA.x * .35 + iA.z * .28; float g = sin(uTime * 1.7 + ph) * .6 + sin(uTime * 3.9 + ph * 2.3 + p.y * 2.) * .3; p.xz += vec2(.8, .5) * g * sw * WIND; }
  vec3 wp = p + iA.xyz;
  #ifdef DEPTH
  gl_Position = uShadowM * vec4(wp, 1.);
  #ifndef SKIN
  if (iB.z < 1. && lh > iB.z * iC.w) gl_Position = vec4(2., 2., 2., 1.);
  #endif
  #else
  vW = wp; vN = n; vU = aU / 1024.; vC = vec4(pow(aC.rgb * 1.6, vec3(2.2)), aC.a); int t = int(iB.y + .5); vTeam = mix(vec3(1.), uTeams[t], aN.w); vF = vec4(aX.x, fl, iB.w, iC.z); vH = lh; vB = vec2(iB.z, iC.w);
  #ifdef SKIN
  vF.w = 0.; vB = vec2(1., 0.);
  #endif
  #ifdef XRAY
  vTeam = uTeams[t]; wp += normalize(uEye - wp) * .5;
  #endif
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.);
  #endif
}`;
/** ağaç ya da bina arkasında kalan birliğin gölgesi */
export const XRAY_FS = `precision highp float; in vec3 vTeam; out vec4 o; void main(){ o = vec4(pow(vTeam * 1.2 + .015, vec3(1. / 2.2)), .44); }`;
export const DEPTH_FS = `precision mediump float; out vec4 o; void main(){ o = vec4(1.); }`;
export const OBJ_FS = COMMON + /* glsl */`
uniform sampler2DArray uAlb, uNrm; uniform vec3 uEye; uniform vec4 uGhost;
in vec3 vW, vN; in vec2 vU; in vec4 vC; in vec3 vTeam; flat in vec4 vF; in float vH; flat in vec2 vB; out vec4 o;
void main(){
  if (vB.x < 1.) { float n = texture(uNoise, vW.xz * .35 + vH * .21).r; float edge = vB.x * vB.y - vH + (n - .5) * .5; if (edge < 0.) discard; }
  float L = vF.x; vec3 alb = texture(uAlb, vec3(vU, L)).rgb * vC.rgb; float lum = dot(alb, vec3(.3, .59, .11));
  float tm = clamp((3. - vTeam.r - vTeam.g - vTeam.b) * 8., 0., 1.); alb = mix(alb, (lum * .75 + alb * .25) * vTeam * 1.35, tm);
  vec3 N = normalize(vN); 
  #ifdef THIN
  float rough = .9; if (!gl_FrontFacing) N = N; 
  #else
  vec3 nt = texture(uNrm, vec3(vU, L)).rgb; float rough = nt.b; vec3 q = vec3(nt.xy * 2. - 1., 0.); q.z = sqrt(max(.05, 1. - dot(q.xy, q.xy))); N = normalize(cotangent(N, vW, vU) * vec3(q.x, q.y, q.z));
  #endif
  float up = clamp(normalize(vN).y, 0., 1.);
  if (uWx.y > 0.) { float sn = uWx.y * smoothstep(.35, .8, up + (texture(uNoise, vW.xz * .45).r - .5) * .5) * step(vF.y, .5);
  #ifdef SKIN
  sn *= .3;
  #endif
  #ifdef THIN
  sn = uWx.y * .5;
  #endif
  alb = mix(alb, vec3(.8, .85, .92), sn * .85); rough = mix(rough, .75, sn); }
  if (vF.y >= 100. && uWx.y > 0.) alb = mix(alb, vec3(.8, .85, .92), uWx.y * .6 * smoothstep(.2, .75, up));
  alb *= 1. - .2 * uWx.x; rough = mix(rough, .42, uWx.x * .55 * up);
  vec3 V = normalize(uEye - vW); float nl0 = dot(N, uSunDir); float leaf = vF.y >= 100. && tm < .5 ? 1. : 0.; if (leaf > 0.) alb *= vec3(.7, .66, .6); float nl = leaf > 0. ? clamp(nl0 * .6 + .4, 0., 1.) : max(nl0, 0.);
  float sh = nl > 0. ? shadowAt(vW + normalize(vN) * .03, nl) : 0.; sh *= cloud(vW.xz); float ao = vC.a; ao = mix(.22, 1., ao);
  bool metal = L == 14. || L == 15. || L == 28.; vec3 H = normalize(V + uSunDir); float nh = max(dot(N, H), 0.); float g = max(1. - rough, .05); float sp = pow(nh, mix(8., 90., g * g)) * g * 1.6;
  vec3 amb = mix(uGround, uSky, N.y * .5 + .5) * ao; vec3 c;
  if (metal) { vec3 R = reflect(-V, N); float e = smoothstep(-.3, .9, R.y); vec3 env = mix(uGround * .8, uSky * 1.7 + vec3(.16), e) + uSunCol * pow(max(dot(R, uSunDir), 0.), 10.) * .5 * sh; c = alb * (env * ao * .95 + uSunCol * nl * sh * .55) + alb * uSunCol * sp * sh * 2.; }
  else { c = alb * (amb + uSunCol * nl * sh * mix(.75, 1., ao)) + uSunCol * sp * sh * .22; if (leaf > 0.) c += alb * uSunCol * sh * pow(max(dot(-V, uSunDir), 0.), 2.) * .3; }
  float rim = pow(1. - max(dot(normalize(vN), V), 0.), 3.); c += alb * uSky * rim * .5 * ao;
  if (vF.y == 1.) { c = mix(c, alb * (vC.r > 1.05 ? 2.6 : .9), .55); if (vC.r <= 1.05) c += (vec3(1., .56, .2) * (.25 + lum * 1.6)) * uWx.z * 1.15; else c += alb * uWx.z * 1.2; }
  c = mix(c, c * vec3(.32, .27, .25), vF.w * smoothstep(.75, .25, texture(uNoise, vW.xz * .3 + vW.y * .23).r) * DMG); c += vF.z * vec3(1., .85, .6) * (.12 + rim * .7);
  c = haze(c, distance(uEye, vW)); c = applyFow(c, vW.xz); c = tone(c);
  #ifdef GHOST
  c = mix(c, vF.z > .5 ? vec3(1., .16, .1) : uGhost.rgb, .45); o = vec4(c, uGhost.a);
  #else
  o = vec4(c, 1.);
  #endif
}`;
export const TER_VS = /* glsl */`
precision highp float; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; in vec3 position; in vec3 normal; out vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const TER_FS = COMMON + /* glsl */`
uniform sampler2DArray uTAlb, uTNrm; uniform sampler2D uCtl, uDyn; uniform vec4 uBase; uniform vec3 uEye; uniform float uWater, uGrid; in vec3 vW, vN; out vec4 o;
vec3 A; vec3 NT; float WS; vec2 dx, dy; float best;
void lay(float id, float w, float sc){ if (w < .015) return; vec2 uv = vW.xz * sc; vec3 n = textureGrad(uTNrm, vec3(uv, id), dx * sc, dy * sc).rgb; float k = w * (.25 + n.b * 1.5); k = k * k * w; vec3 a = textureGrad(uTAlb, vec3(uv, id), dx * sc, dy * sc).rgb; A += a * k; NT += vec3(n.xy * 2. - 1., 0.) * k; WS += k; }
void main(){
  vec2 xz = vW.xz; vec2 uv = xz / uMap; dx = dFdx(xz); dy = dFdy(xz); vec4 c1 = texture(uCtl, uv), d = texture(uDyn, uv); vec3 N0 = normalize(vN); float m1 = texture(uNoise, xz * .021).r, m2 = texture(uNoise, xz * .083 + .37).r, m3 = texture(uNoise, xz * .31).r;
  A = vec3(0.); NT = vec3(0.); WS = 0.0001; float slope = 1. - N0.y; float cl = smoothstep(.16, .3, slope + (m3 - .5) * .12);
  float dirt = clamp(max(c1.r, d.r) * 1.35 + (m3 - .5) * .7 * step(.02, max(c1.r, d.r)), 0., 1.); float sand = clamp(c1.g * 1.3 + (m3 - .5) * .5 * step(.02, c1.g), 0., 1.); float forest = c1.b; float cob = d.b; float farm = d.a;
  float rest = 1.; float w; 
  w = cl; lay(4., w, .16); rest *= 1. - w; w = farm * rest; lay(8., w, .5); rest *= 1. - farm; w = cob * rest; lay(7., w, .4); rest *= 1. - cob; w = dirt * rest; lay(2., w, .24); rest *= 1. - w; w = sand * rest; lay(3., w, .2); rest *= 1. - w;
  float snow = clamp(c1.a * 1.4 + (m3 - .5) * .6 * step(.02, c1.a), 0., 1.); if (uWx.y > 0.) snow = max(snow, smoothstep(uWx.y * .95 + .1, uWx.y * .95 - .14, m3 * .45 + m2 * .55) * .96); w = snow * rest; lay(5., w, .15); rest *= 1. - w; w = clamp(forest + (m3 - .5) * .4 * step(.02, forest), 0., 1.) * rest; lay(6., w, .26); rest *= 1. - w;
  float b = smoothstep(.38, .62, m1 * .65 + m2 * .35); lay(uBase.x, rest * (1. - b), .23); lay(uBase.y, rest * b, .23);
  vec3 alb = A / WS; vec3 nt = NT / WS; alb *= mix(vec3(.72, .73, .7), vec3(1., .96, .88), m1 * .6 + m2 * .4);
  float wet = smoothstep(uWater + .42, uWater + .02, vW.y), pud = uWx.x * smoothstep(.36, .28, m2 * .6 + m3 * .4 - (max(c1.r, d.r) - .3) * .06) * smoothstep(.1, .0, slope) * (1. - d.b); alb *= 1. - uWx.x * .26; nt.xy *= 1. - pud * .85; wet = max(wet, pud); alb *= mix(1., .55, wet);
  vec3 N = normalize(N0 + vec3(nt.x, 0., nt.y) * .75); vec3 V = normalize(uEye - vW); float nl = max(dot(N, uSunDir), 0.); float sh = shadowAt(vW, nl) * cloud(xz); float ao = 1. - d.g * .75;
  vec3 c = alb * (mix(uGround, uSky, N.y * .5 + .5) * ao + uSunCol * nl * sh * mix(.7, 1., ao)); vec3 H = normalize(V + uSunDir); c += uSunCol * pow(max(dot(N, H), 0.), 30.) * sh * (.04 + wet * .35 + snow * .12); c = mix(c, uSky * .75 + uSunCol * .05, pud * (.1 + .4 * pow(1. - max(V.y, 0.), 2.)));
  float dep = max(uWater - vW.y, 0.); if (dep > 0.) { float ca = texture(uNoise, xz * .12 + uTime * .02).r * texture(uNoise, xz * .17 - uTime * .024).g; c *= 1. + smoothstep(.2, .45, ca) * .7 * sh * smoothstep(1.6, .1, dep); }
  if (uGrid > 0.) { vec2 g = abs(fract(xz) - .5); float l = smoothstep(.465, .495, max(g.x, g.y)); c = mix(c, vec3(1., .95, .8), l * .16 * uGrid); }
  c = haze(c, distance(uEye, vW)); c = applyFow(c, xz); o = vec4(tone(c), 1.);
}`;
export const WAT_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; in vec3 position; out vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const WAT_FS = COMMON + /* glsl */`
uniform sampler2D uHgt; uniform vec3 uEye, uDeep, uShal; uniform float uWater, uIce; in vec3 vW; out vec4 o;
void main(){
  vec2 xz = vW.xz; vec2 u = xz / uMap; float h = texture(uHgt, clamp(u, 0., 1.)).r; float ins = step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); float dep = mix(2.5, uWater - h, ins); if (dep < -.12) discard;
  float t = uTime; vec2 a = texture(uNoise, xz * .065 + vec2(t * .012, t * .008)).rg, b = texture(uNoise, xz * .11 + vec2(-t * .015, t * .011)).rg, e = texture(uNoise, xz * .31 + vec2(t * .03, -t * .02)).rg; vec2 q = (a + b + e * .6 - 1.3) * 1.15; vec3 N = normalize(vec3(q.x, 2.1, q.y)); vec3 V = normalize(uEye - vW);
  float sh = shadowAt(vW, 1.) * cloud(xz); float f = pow(1. - max(dot(N, V), 0.), 4.); vec3 R = reflect(-V, N); vec3 sky = mix(uSky * 1.1 + .04, uSky * 1.35 + .05, smoothstep(0., .8, R.y)); vec3 col = mix(uShal, uDeep, smoothstep(.05, 1.5, dep)); col *= .82 + .36 * e.x * b.y * 2.; col = col * (uSky * .7 + uSunCol * sh * .55); col = mix(col, sky, .05 + f * .55);
  vec3 H = normalize(V + uSunDir); col += uSunCol * pow(max(dot(N, H), 0.), 220.) * 2.2 * sh;
  float wv = sin(dep * 9. - t * 1.5 + a.x * 7.); float fo = smoothstep(.1, .0, dep + (e.x - .5) * .16) * .6 + smoothstep(.86, 1., wv) * smoothstep(.5, .1, dep) * .3 * smoothstep(.45, .7, e.y); col = mix(col, vec3(.95, .98, 1.) * (uSky * .6 + uSunCol * sh * .6), clamp(fo, 0., .85)); 
  float al = smoothstep(-.1, .08, dep) * mix(.42, .95, smoothstep(.0, 1.1, dep)); al = max(al, clamp(fo, 0., 1.) * smoothstep(-.12, .02, dep)); col = haze(col, distance(uEye, vW)); col = applyFow(col, xz); o = vec4(tone(col), al);
}`;
/** yere yapışık halkalar, hedef işaretleri, menzil daireleri */
export const RING_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec4 iA, iB, iC; out vec2 vU; out vec4 vC; flat out vec4 vK; void main(){ vec3 p = position * vec3(iB.x, 1., iB.y); float c = cos(iA.w), s = sin(iA.w); p.xz = mat2(c, -s, s, c) * p.xz; vU = position.xz; vC = iC; vK = vec4(iB.zw, iB.xy); gl_Position = projectionMatrix * viewMatrix * vec4(p + iA.xyz, 1.); }`;
export const RING_FS = /* glsl */`precision highp float; in vec2 vU; in vec4 vC; flat in vec4 vK; out vec4 o; uniform float uTime;
void main(){ float a = 0.; if (vK.x < .5) { float r = length(vU); float w = fwidth(r) * 1.4 + .035 / vK.z; a = smoothstep(1., 1. - w, r) * smoothstep(.93 - w - .05 / vK.z, .93, r); a = max(a, smoothstep(1., .5, r) * .13); } else if (vK.x < 1.5) { vec2 q = abs(vU); float d = max(q.x, q.y); float w = .07 / min(vK.z, vK.w); a = step(d, 1.) * smoothstep(1. - w * 2.2, 1. - w, d); float c = step(.62, min(q.x, q.y) + .0); a *= mix(.45, 1., c); a = max(a, step(d, 1.) * .08); } else if (vK.x < 2.5) { float r = length(vU); float t = vK.y; float R = mix(1., .25, t); a = smoothstep(.09, .0, abs(r - R)) * (1. - t) + smoothstep(.16, .1, r) * (1. - t); } else { float r = length(vU), an = atan(vU.y, vU.x); float w = .06 / vK.z; a = smoothstep(1., 1. - w, r) * smoothstep(1. - w * 3., 1. - w * 2., r) * step(.4, fract(an * vK.z * .5 + uTime * .4)); }
  if (a < .01) discard; o = vec4(pow(vC.rgb, vec3(.8)), vC.a * a); }`;
/** can çubukları (ekrana dönük) */
export const BAR_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform vec2 uRes; in vec3 position; in vec4 iA, iB; out vec2 vU; flat out vec4 vK; flat out float vS; void main(){ vec4 c = projectionMatrix * viewMatrix * vec4(iA.xyz, 1.); vec2 px = iB.w > .5 ? vec2(iA.w * (.5 + iB.w * .5), iA.w) : vec2(iA.w, max(4., iA.w * .11)); c.xy += (position.xz * px + vec2(0., iB.w > .5 ? iB.z : 0.)) / uRes * c.w; vU = position.xz * .5 + .5; vK = iB; vS = px.x / px.y; gl_Position = c; }`;
export const BAR_FS = /* glsl */`precision highp float; in vec2 vU; flat in vec4 vK; flat in float vS; out vec4 o; void main(){ if (vK.w > .5) { float n = vK.w, x = vU.x * (n + 1.) - .5, i = clamp(floor(x), 0., n - 1.), q = abs(x - i - .5), y = vU.y; float d = y - (.78 - q * .95); float a = step(q, .5) * step(-.34, d) * step(d, 0.), e = step(q, .62) * step(-.48, d) * step(d, .14); if (e < .5) discard; o = vec4(mix(vec3(.1, .06, .02), vec3(1., .8, .3) * (.7 + .5 * y), a), 1.); return; } vec2 b = vec2(.16 / vS, .2); if (vU.x < b.x || vU.x > 1. - b.x || vU.y < b.y || vU.y > 1. - b.y) { o = vec4(.05, .04, .03, .8); return; } float x = (vU.x - b.x) / (1. - 2. * b.x); vec3 g = vK.x > .6 ? vec3(.36, .82, .28) : vK.x > .3 ? vec3(.95, .75, .2) : vec3(.92, .26, .18); g = mix(g, vec3(.35, .68, .98), vK.y); o = x < vK.x ? vec4(g * (.75 + .5 * vU.y), 1.) : vec4(.14, .1, .09, .85); }`;
/** parçacıklar */
export const PAR_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform float uMap, uFowOn; uniform sampler2D uFow; in vec3 position; in vec4 iA, iB, iC; out vec2 vU; out vec4 vC; flat out float vK; void main(){ vec4 v = viewMatrix * vec4(iA.xyz, 1.); float c = cos(iC.y), s = sin(iC.y); vec2 p = mat2(c, s, -s, c) * position.xz * vec2(1., iC.z); v.xy += p * iA.w; vU = position.xz; vC = iB; vK = iC.x; float f = mix(1., smoothstep(.2, .8, texture(uFow, iA.xz / uMap).g), uFowOn); vC.a *= f; gl_Position = projectionMatrix * v; }`;
export const PAR_FS = /* glsl */`precision highp float; in vec2 vU; in vec4 vC; flat in float vK; out vec4 o; uniform sampler2D uNoise; void main(){ float r = length(vU); float a; if (vK < .5) { float n = texture(uNoise, vU * .22 + vC.rg).r; a = smoothstep(1., .15, r + (n - .5) * .9); o = vec4(vC.rgb * vC.a * a, vC.a * a); } else if (vK < 1.5) { float n = texture(uNoise, vU * .2 + vC.gb).r; a = smoothstep(.95, .0, r + (n - .5) * .7); o = vec4(vC.rgb * vC.a * a * a * 1.6, vC.a * a * .25); } else if (vK < 2.5) { a = smoothstep(1., .75, max(abs(vU.x), abs(vU.y))); o = vec4(vC.rgb * vC.a * a, vC.a * a); } else { float w = abs(vU.x), f = vC.r * 2. - 1.; float y = vU.y - (w * f * .62 - w * w * (.25 + f * .2)), t = .15 * (1. - w) + .035; a = smoothstep(t, t * .45, abs(y)) * step(w, .98); a = max(a, smoothstep(1., .7, length(vU * vec2(7.5, 3.2)))); o = vec4(vec3(vC.g) * vC.a * a, vC.a * a); } }`;
/** gece ışığı: zemini çarparak aydınlatır */
export const GLOW_FS = /* glsl */`precision highp float; in vec2 vU; in vec4 vC; flat in vec4 vK; out vec4 o; void main(){ float r = length(vU); float a = max(0., 1. - r); a = a * a * (3. - 2. * a); o = vec4(vC.rgb * vC.a * a, 1.); }`;
/** yağmur, kar, kum: kamera hedefinin çevresinde dönüp duran kutu */
export const RAIN_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform float uTime; uniform vec3 uOrg, uBox, uVel; uniform vec4 uDim; in vec3 position; in vec4 aR; out vec2 vU; out float vA; void main(){ vec3 p = aR.xyz * uBox + uVel * uTime * (.8 + .4 * aR.w); p = mod(p - uOrg, uBox) + uOrg; p.x += sin(uTime * 1.1 + aR.w * 43.) * uDim.z; p.z += cos(uTime * .9 + aR.w * 71.) * uDim.z; vec4 c = viewMatrix * vec4(p, 1.); vec3 d = normalize((viewMatrix * vec4(uVel, 0.)).xyz), s = normalize(cross(d, c.xyz)); float k = .7 + .6 * aR.w; if (uDim.w > .5) { d = vec3(0., 1., 0.); s = vec3(1., 0., 0.); } c.xyz += (s * position.x * uDim.x + d * position.z * uDim.y) * k; vU = position.xz; vec3 e = (p - uOrg) / uBox; vec3 f = smoothstep(vec3(0.), vec3(.06), e) * smoothstep(vec3(1.), vec3(.94), e); vA = f.x * f.y * f.z * smoothstep(2.5, 7., -c.z); gl_Position = projectionMatrix * c; }`;
export const RAIN_FS = /* glsl */`precision highp float; in vec2 vU; in float vA; out vec4 o; uniform vec4 uCol, uDim; void main(){ float a = uDim.w > .5 ? smoothstep(1., .35, length(vU)) : (1. - abs(vU.x)) * smoothstep(1., .2, abs(vU.y)); o = vec4(uCol.rgb, uCol.a * vA * a); }`;
export const SKY_VS = /* glsl */`precision highp float; in vec3 position; out vec2 vU; void main(){ vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, .9999, 1.); }`;
export const SKY_FS = /* glsl */`precision highp float; in vec2 vU; out vec4 o; uniform vec3 uTop, uHor; uniform sampler2D uNoise; uniform float uTime; vec3 tone(vec3 x){ x *= .98; float l = dot(x, vec3(.25, .62, .13)); x = max(mix(vec3(l), x, .93), 0.); x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); } void main(){ float t = smoothstep(.42, 1.05, vU.y); vec3 c = mix(uHor, uTop, t); float n = texture(uNoise, vec2(vU.x * .35 + uTime * .002, vU.y * .8)).r * .6 + texture(uNoise, vec2(vU.x * .9 - uTime * .003, vU.y * 1.9)).r * .4; c = mix(c, vec3(1., .93, .84), smoothstep(.5, .72, n) * .45 * smoothstep(.4, .7, vU.y)); o = vec4(tone(c), 1.); }`;
