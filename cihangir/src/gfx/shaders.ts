/** Bütün GLSL: ortak ışık modeli + nesne / yaprak / çim / arazi / su / efekt gölgelendiricileri ve görüntü hattı.
 *  POST tanımlıysa renkler doğrusal (HDR) yazılır ve ton eşleme sonda yapılır; değilse her gölgelendirici kendi tonlar. */
const TONE = /* glsl */`
vec3 tone(vec3 x){ x *= .98; float l = dot(x, vec3(.25, .62, .13)); x = max(mix(vec3(l), x, .95), 0.); x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); }
/* ekranda c rengini verecek doğrusal değer: işaret halkaları ve silüetler için */
vec3 inv(vec3 c){ c = pow(clamp(c, 0., 1.), vec3(2.2)); return c * .8 / (1.1 - c); }
#ifdef POST
#define FIN(c) (c)
#define UIC(c) inv(c)
#else
#define FIN(c) tone(c)
#define UIC(c) (c)
#endif
`;
/** saydam katman kendi derinlik testini yapar (derinlik dokudan okunur) */
const DEEP = /* glsl */`
#ifdef POST
uniform sampler2D uDepth; uniform vec2 uInv; uniform vec4 uNF;
float lin(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
#endif
`;
export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform vec3 uSunDir, uSunCol, uSky, uGround, uFogCol; uniform highp sampler2DShadow uShadow; uniform mat4 uShadowM; uniform sampler2D uFow, uNoise, uLit; uniform float uMap, uTime, uShadowTexel, uShadowW, uFowOn;
#define SHH 80.
uniform vec4 uHaze, uWx, uLitO; /* uWx: ıslaklık, kar örtüsü, gece; uLitO: ışık haritasının köşesi, ölçeği, gücü */
${TONE}
vec3 haze(vec3 c, float d){ if (uWx.z > 0.) { float l = dot(c, vec3(.3, .59, .11)); c = mix(c, l * vec3(.42, .86, 1.62), uWx.z * .74 * smoothstep(.5, .06, l)); } float k = d * uHaze.w; return mix(c, uHaze.rgb, 1. - exp(-k * k)); }
/* gölge haritasının ızgarası yere sabittir (stage.fitShadow); derinlik yüksekliktir. n: yüzeyin kaba yönü */
float shadowAt(vec3 wp, vec3 n){
  vec4 s = uShadowM * vec4(wp, 1.); vec3 p = s.xyz * .5 + .5; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. || p.z > 1.) return 1.;
  /* pay: bir gölge noktasının yerdeki boyu (uShadowW) × yüzeyin eğimi. Düz zeminde sıfıra yakındır, gölge ayağa yapışır */
  float b = uShadowW * min(length(n.xz) * uSunDir.y / max(dot(n, uSunDir), .06), 4.); float t = uShadowTexel;
  vec2 uv = p.xy / t, bs = floor(uv + .5); vec2 f = uv + .5 - bs; bs -= .5; float r = 0.;
  #define SH(a, c, wa, wc) r += wa * wc * texture(uShadow, vec3((bs + vec2(a, c)) * t, p.z))
  #ifdef HQ
  /* 9 örnekli çadır süzgeci: basamaksız, yumuşak kenar */
  p.z -= (b * 1.8 + uShadowW * .3 + .012) / SHH; vec2 w0 = 4. - 3. * f, w1 = vec2(7.), w2 = 1. + 3. * f; vec2 u0 = (3. - 2. * f) / w0 - 2., u1 = (3. + f) / w1, u2 = f / w2 + 2.;
  SH(u0.x, u0.y, w0.x, w0.y); SH(u1.x, u0.y, w1.x, w0.y); SH(u2.x, u0.y, w2.x, w0.y); SH(u0.x, u1.y, w0.x, w1.y); SH(u1.x, u1.y, w1.x, w1.y); SH(u2.x, u1.y, w2.x, w1.y); SH(u0.x, u2.y, w0.x, w2.y); SH(u1.x, u2.y, w1.x, w2.y); SH(u2.x, u2.y, w2.x, w2.y); r /= 144.;
  #else
  /* 4 örnekli küçük çadır */
  p.z -= (b * 1.2 + uShadowW * .3 + .012) / SHH; vec2 w0 = 3. - 2. * f, w1 = 1. + 2. * f, u0 = (2. - f) / w0 - 1., u1 = f / w1 + 1.; SH(u0.x, u0.y, w0.x, w0.y); SH(u1.x, u0.y, w1.x, w0.y); SH(u0.x, u1.y, w0.x, w1.y); SH(u1.x, u1.y, w1.x, w1.y); r /= 16.;
  #endif
  vec2 e = smoothstep(.5, .44, abs(p.xy - .5)); return mix(1., r, e.x * e.y);
}
float cloud(vec2 xz){ return .8 + .2 * smoothstep(.34, .6, texture(uNoise, xz * .0105 + uTime * vec2(.0021, .0013)).r); }
vec2 fow(vec2 xz){ vec2 f = texture(uFow, xz / uMap).rg; return mix(vec2(1.), f, uFowOn); }
/* görünen yerde sis bulutuna hiç bakılmaz */
vec3 applyFow(vec3 c, vec2 xz, vec2 f){ if (f.r > .75 && f.g > .85) return c; float ex = smoothstep(.08, .75, f.r), vi = smoothstep(.1, .85, f.g); vec3 g = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .55) * vec3(.42, .45, .54); float n = textureLod(uNoise, xz * .021 + vec2(uTime * .004, 0.), 0.).r, n2 = textureLod(uNoise, xz * .06 - vec2(0., uTime * .006), 0.).g; vec3 fc = uFogCol * (.55 + 1.5 * n * n2) + vec3(.004, .010, .030) * n; return mix(fc, mix(g, c, vi), ex); }
vec3 applyFow(vec3 c, vec2 xz){ return applyFow(c, xz, fow(xz)); }
/* meşale, ateş, patlama ışığı: kuşbakışı haritadan; normal yönünde kaydırılmış örnek ışığa bakan yüzü aydınlatır */
vec3 lamp(vec3 p, vec3 n){ if (uLitO.w <= 0.) return vec3(0.); /* gündüz ışık yok */ vec2 u = (p.xz + n.xz * .8 - uLitO.xy) * uLitO.z; vec2 e = smoothstep(.5, .46, abs(u - .5)); vec3 l = texture(uLit, u).rgb; return l * l * (uLitO.w * e.x * e.y * (.6 + .4 * n.y)); }
/* gökyüzü, ufuk, yer ve güneşten kurulan yansıma ortamı */
vec3 envc(vec3 R, float ro, float sh){ vec3 zen = uSky * 1.2, hor = uSky * .72 + uSunCol * .3, gr = uGround * (.45 + .22 * uSunCol.g); float s = .06 + ro * .7; vec3 c = mix(hor, zen, smoothstep(0., .6 + ro * .5, R.y)); c *= .8 + .4 * texture(uNoise, R.xz * .35 + .3).r; c = mix(gr, c, smoothstep(-s, s, R.y)); float d = max(dot(R, uSunDir), 0.); return c + uSunCol * pow(d, mix(220., 5., sqrt(ro))) * mix(2.6, .22, ro) * sh; }
/* GGX parlaması (nl çarpılmış) */
float ggx(float nh, float lh, float nl, float ro){ float a = max(ro * ro, .035), a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (d * d) * nl * .25 / max(lh * lh * (ro + .5), .08); }
`;
export const OBJ_VS = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 projectionMatrix, viewMatrix; uniform float uPS, uTime; uniform vec3 uTeams[9]; uniform vec3 uEye;
in vec4 aP; in vec4 aN; in vec2 aU; in vec4 aC; in vec4 aX; in vec4 iA, iB, iC;
#ifdef KIR
in vec4 aK;
#endif
#ifdef SKIN
uniform sampler2D uAnim; 
/* kareler 2048 satırlık sayfalara dizili: 38 kemik x 3 = 114 sütun */
ivec2 kare(int x, int y){ return ivec2(x + (y >> 11) * 114, y & 2047); }
mat4 bone(float b, float row){ int x = int(b + .5) * 3; int y = int(row); float f = fract(row); vec4 a = texelFetch(uAnim, kare(x, y), 0), c = texelFetch(uAnim, kare(x + 1, y), 0), d = texelFetch(uAnim, kare(x + 2, y), 0); if (f > .002) { a = mix(a, texelFetch(uAnim, kare(x, y + 1), 0), f); c = mix(c, texelFetch(uAnim, kare(x + 1, y + 1), 0), f); d = mix(d, texelFetch(uAnim, kare(x + 2, y + 1), 0), f); } return mat4(a.x, c.x, d.x, 0., a.y, c.y, d.y, 0., a.z, c.z, d.z, 0., a.w, c.w, d.w, 1.); }
/* iC.x: oynayan klibin (kesirli) karesi, iC.y: önceki klip, iC.z: önceki klibin payı, iC.w: yana yatma, iB.z - 1: öne eğilme */
mat4 sk(float b, float w){ mat4 m = bone(b, iC.x); return iC.z > .004 ? m * (1. - iC.z) + bone(b, iC.y) * iC.z : m; }
#endif
#ifdef DEPTH
uniform mat4 uShadowM;
#ifdef CARD
out vec2 vU; flat out float vL;
#endif
#else
out vec3 vW, vN; out vec2 vU; out vec4 vC; out vec3 vTeam; flat out vec4 vF; out float vH; flat out vec2 vB;
#endif
void main(){
  vec3 p = aP.xyz * uPS; vec3 n = aN.xyz; float w0 = aP.w / 255.;
  #ifdef SKIN
  mat4 m = sk(aX.z, w0); if (w0 < .99) m = m * w0 + sk(aX.w, w0) * (1. - w0);
  vec3 b0 = p; p = (m * vec4(p, 1.)).xyz; n = mat3(m) * n;
  /* iki hareketin arasında matrisler doğrusal karışır ve silah büzüşürdü: eldeki parça (aX.w 40+: yaya, atlı, fil) tutma noktası çevresinde boyunu korur */
  if (iC.z > .004 && aX.w > 39.5) { vec3 g = vec3(aX.z < 11.5 ? -.2 : .2, .59, 0.) + (aX.w > 41.5 ? vec3(0., 1.12, -.13) : aX.w > 40.5 ? vec3(0., .45, 0.) : vec3(0.)), h = (m * vec4(g, 1.)).xyz, q = p - h; float L = length(b0 - g); p = h + q * (L / max(length(q), .3 * L + 1e-4)); }
  { float a = iC.w, c = cos(a), s = sin(a); mat2 rz = mat2(c, s, -s, c); p.xy = rz * p.xy; n.xy = rz * n.xy; a = iB.z - 1.; c = cos(a); s = sin(a); mat2 rx = mat2(c, s, -s, c); p.yz = rx * p.yz; n.yz = rx * n.yz; }
  #elif defined(KIR)
  /* yıkılan bina (yikim.ts): her parça kendi merkezi çevresinde dönerek düşer. iC.x: yıkılmadan beri geçen süre, iC.w: bina yüksekliği */
  { vec3 q = aK.xyz * uPS; float sd = mod(aK.w, 256.) / 255., ex = floor(aK.w / 256.) / 30., s2 = fract(sd * 37.7), s3 = fract(sd * 91.3), t = iC.x, R0 = length(q.xz), hy = clamp(q.y / iC.w, 0., 1.);
    /* önce sarsılır ve çöker, sonra çatıdan başlayarak dağılır */
    float dl = .3 + .34 * sd + .26 * (1. - hy), tt = max(0., t - dl), g = 8.5, rs = .05 + .32 * s2 * smoothstep(3., .4, R0), h = max(0., q.y - rs), tl = sqrt(2. * h / g), tc = min(tt, tl), e = tt - tl, vb = g * tl * .2;
    vec2 od = normalize(q.xz + vec2(sd - .5, s3 - .5) * .7 + 1e-3); float sp = (.25 + 1.15 * s2 * s2) * (.35 + hy) * (R0 < .6 ? .7 : 1.), sl = tc + (e > 0. ? .22 * (1. - exp(-e * 5.)) : 0.);
    float an = (1.6 + 4.2 * s3) * sl / (1. + ex * 1.7) * (sd > .5 ? 1. : -1.); vec3 ax = normalize(vec3(-od.y, (s3 - .5) * .7, od.x)); float c = cos(an), s = sin(an); vec3 v = p - q; v = v * c + cross(ax, v) * s + ax * dot(ax, v) * (1. - c); n = n * c + cross(ax, n) * s + ax * dot(ax, n) * (1. - c);
    float sh = smoothstep(0., .25, t) * (1. - step(dl, t)); q.xz += vec2(sin(t * 71. + sd * 9.), cos(t * 63. + s2 * 9.)) * .018 * sh; q.y -= .5 * g * tc * tc + .07 * smoothstep(.05, .45, t) * hy; if (e > 0.) q.y += max(0., vb * e - .5 * g * e * e); q.xz += od * sp * sl; q.y -= smoothstep(2.4 + sd, 4.6, t) * .75;
    p = q + v; if (e > -.1) p.y = max(p.y, .015 - smoothstep(2.4 + sd, 4.6, t) * .8); }
  #else
  if (iC.x != 0. || iC.y != 0.) { float c = cos(iC.y), s = sin(iC.y); mat2 rz = mat2(c, s, -s, c); p.xy = rz * p.xy; n.xy = rz * n.xy; c = cos(iC.x); s = sin(iC.x); mat2 rx = mat2(c, s, -s, c); p.yz = rx * p.yz; n.yz = rx * n.yz; }
  #endif
  float lh = p.y; p *= iB.x; float cy = cos(iA.w), sy = sin(iA.w); mat3 R = mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy); p = R * p; n = R * n;
  float fl = aX.y; if (fl >= 100.) { float sw = (fl - 100.) / 100.; float ph = iA.x * .35 + iA.z * .28; float g = sin(uTime * 1.7 + ph) * .6 + sin(uTime * 3.9 + ph * 2.3 + p.y * 2.) * .3; p.xz += vec2(.8, .5) * g * sw * WIND;
  #ifdef CARD
  p += n * sin(uTime * 5.3 + ph * 9. + aU.x * .013 + aU.y * .017) * .016 * sw;
  #endif
  }
  vec3 wp = p + iA.xyz;
  #ifdef DEPTH
  gl_Position = uShadowM * vec4(wp, 1.);
  #ifdef CARD
  vU = aU / 1024.; vL = aX.x;
  #endif
  #if !defined(SKIN) && !defined(KIR)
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
  #ifdef CARD
  /* bu malzeme iki yüzü de çizer: bayrağın ön ve arka yüzü aynı düzlemde, kameraya sırtı dönük olan kıl payı geride kalsın ki arması öne karışmasın */
  if ((aX.x > 63.5 || aX.x == 17.) && dot(n, uEye - wp) < 0.) gl_Position.z += 1e-4 * gl_Position.w;
  #endif
  #endif
}`;
/** ağaç ya da bina arkasında kalan birliğin gölgesi */
export const XRAY_FS = `precision highp float; ${TONE} uniform vec3 uEye; in vec3 vW, vN; in vec3 vTeam; out vec4 o; void main(){ float r = 1. - abs(dot(normalize(vN), normalize(uEye - vW))); r = smoothstep(.35, .95, r); vec3 c = mix(vTeam, vec3(1.), .1 * r) * (.62 + .45 * r) + .015;
#ifndef POST
c = pow(c, vec3(1. / 2.2));
#endif
o = vec4(c, .16 + .62 * r); }`;
export const DEPTH_FS = /* glsl */`precision highp float; precision highp sampler2DArray; out vec4 o;
#ifdef CARD
uniform sampler2DArray uNrm; in vec2 vU; flat in float vL;
#endif
void main(){
  #ifdef CARD
  if (vL >= 44. && vL < 52. && texture(uNrm, vec3(vU, vL)).b < .42) discard;
  #endif
  o = vec4(1.); }`;
const COTAN = /* glsl */`mat3 cotangent(vec3 N, vec3 p, vec2 uv){ vec3 dp1 = dFdx(p), dp2 = dFdy(p); vec2 d1 = dFdx(uv), d2 = dFdy(uv); vec3 q1 = cross(dp2, N), q0 = cross(N, dp1); vec3 T = q1 * d1.x + q0 * d2.x, B = q1 * d1.y + q0 * d2.y; float m = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return mat3(T * m, B * m, N); }
`;
export const OBJ_FS = COMMON + COTAN + /* glsl */`
uniform sampler2DArray uAlb, uNrm, uArma; uniform vec3 uEye; uniform vec4 uGhost;
in vec3 vW, vN; in vec2 vU; in vec4 vC; in vec3 vTeam; flat in vec4 vF; in float vH; flat in vec2 vB; out vec4 o;
void main(){
  if (vB.x < 1.) { float n = texture(uNoise, vW.xz * .35 + vH * .21).r; float edge = vB.x * vB.y - vH + (n - .5) * .5; if (edge < 0.) discard; }
  /* 64 ve üstü: üstüne devletin arması basılı kumaş (mats.py ARMA) */
  float L = vF.x, cov = 1., La = L - 64.; vec2 uv = vU; if (La > -.5) { L = 17.; uv *= .45; }
  #ifdef CARD
  bool card = L >= 44. && L < 52.; if (card) { vec2 dx = dFdx(vU) * TEXN, dy = dFdy(vU) * TEXN; float mip = max(0., .5 * log2(min(dot(dx, dx), dot(dy, dy)) + 1e-4)); vec3 fn = normalize(cross(dFdx(vW), dFdy(vW))); cov = texture(uNrm, vec3(vU, L)).b * (1. + mip * .24) * smoothstep(.1, .46, abs(dot(fn, normalize(uEye - vW))));
  #ifdef POST
  cov = clamp((cov - .5) / max(fwidth(cov), .001) + .5, 0., 1.); if (cov < .06) discard;
  #else
  if (cov < .5) discard;
  #endif
  }
  #endif
  vec3 tx = texture(uAlb, vec3(uv, L)).rgb, alb = tx * vC.rgb; float lum = dot(alb, vec3(.3, .59, .11));
  float tm = clamp((3. - vTeam.r - vTeam.g - vTeam.b) * 8., 0., 1.); alb = mix(alb, (lum * .8 + alb * .2) * vTeam * 1.3, tm); float sim = 0.;
  #ifndef THIN
  if (La > -.5) { vec4 e = texture(uArma, vec3(vU, La), -.5); alb = alb * (1. - e.a) + e.rgb * 1.4; sim = e.a * smoothstep(.14, .4, e.r - e.b) * step(e.r * .42, e.g); }
  #endif
  #ifdef CARD
  if (card) alb = mix(vec3(dot(alb, vec3(.3, .59, .11))), alb, .86); if (card && vC.b > 2.5) { /* karlı dal: kar dalın ortasında ve üste bakan yüzünde birikir, iğne uçları yeşil kalır */ float g = dot(tx, vec3(.3, .59, .11)), kr = smoothstep(.16, .44, .5 - abs(fract(vU.x) - .5) * 1.7 + (texture(uNoise, vW.xz * .9 + vW.y * .7).r - .5) * 1.1 + (texture(uNoise, vU * 1.7).g - .5) * .5) * smoothstep(.05, .5, normalize(vN).y) * .92; alb = mix(tx * vC.r * vec3(1.05, 1.1, 1.), vec3(.74, .8, .9) * (.4 + 1.5 * sqrt(g)), kr); }
  #endif
  vec3 N0 = normalize(vN), N = N0;
  #ifdef CARD
  float rough = .85; if (!card)
  #endif
  #ifdef THIN
  float rough = .9;
  #else
  #ifndef CARD
  float rough;
  #endif
  { vec3 nt = texture(uNrm, vec3(uv, L)).rgb; rough = nt.b; vec3 q = vec3(nt.xy * 2. - 1., 0.); q.z = sqrt(max(.05, 1. - dot(q.xy, q.xy))); N = normalize(cotangent(N, vW, uv) * q); rough = mix(rough, .42, sim); }
  #endif
  { vec3 ddx = dFdx(N), ddy = dFdy(N); rough = min(1., sqrt(rough * rough + min(.32, .6 * (dot(ddx, ddx) + dot(ddy, ddy))))); }
  #ifdef HQ
  #ifndef THIN
  /* ince taneli yüzey: büyütünce düz durmaz */
  { vec2 dn = texture(uNoise, vU * 5.3 + .17).rg - .5; float m = texture(uNoise, vW.xz * .9 + vW.y * .7).r; alb *= 1. + (dn.x + dn.y) * .22 + (m - .5) * .14; rough = clamp(rough + (m - .5) * .16, .08, 1.); }
  #endif
  #endif
  #ifdef NOAO
  /* ortam gölgelemesi olmayan düzeylerde bitkiler solmasın */
  #ifdef THIN
  alb *= mix(vec3(1.), vec3(.74, .68, .52), .7 + .3 * clamp(1.4 - vH * 2.2, 0., 1.));
  #endif
  #ifdef CARD
  if (card) alb *= .88;
  #endif
  #elif defined(THIN)
  if (vB.y > .5) alb *= mix(.42, .8, smoothstep(0., .4, vH)); /* yabani ot: ekran gölgelemesi görmez, kökü kendinden koyu */
  #endif
  float up = clamp(N0.y, 0., 1.);
  if (uWx.y > 0.) { float sn = uWx.y * smoothstep(.35, .8, up + (texture(uNoise, vW.xz * .45).r - .5) * .5) * step(vF.y, .5);
  #ifdef SKIN
  sn *= .3;
  #endif
  #ifdef THIN
  sn = uWx.y * .5;
  #endif
  alb = mix(alb, vec3(.68, .74, .82), sn * .85); rough = mix(rough, .75, sn); }
  if (vF.y >= 100. && uWx.y > 0.) alb = mix(alb, vec3(.8, .85, .92), uWx.y * .6 * smoothstep(.2, .75, up));
  alb *= 1. - .2 * uWx.x; rough = mix(rough, .3, uWx.x * .6 * up);
  vec3 V = normalize(uEye - vW); float nl0 = dot(N, uSunDir); float leaf = vF.y >= 100. && tm < .5 ? 1. : 0.;
  #ifdef CARD
  float lk = card ? 1. : 0.;
  #else
  float lk = 0.; if (leaf > 0.) alb *= vec3(.7, .66, .6);
  #endif
  float kms = La > -.5 ? 1. : 0.; /* ince bayrak kumaşı: güneş arkadan vurunca da parlar */
  bool skin = L == 18.; float nl = kms > 0. ? (nl0 > 0. ? min(1., nl0 * .62 + .38) : .38 - max(nl0, -1.) * max(0., 1. + nl0) * .5) : leaf > 0. ? clamp(nl0 * .62 + .38, 0., 1.) : skin ? clamp(nl0 * .75 + .25, 0., 1.) : max(nl0, 0.);
  float sh = nl > 0. ? shadowAt(vW + N0 * (.012 + uShadowW * .8) + uSunDir * max(lk, kms) * .12, N0) : 0.; sh *= cloud(vW.xz); float ao = vC.a; ao = mix(.2, 1., ao);
  float mt = L == 14. || L == 15. ? 1. : L == 28. ? .85 : L == 29. ? .4 : L == 27. ? smoothstep(.2, .45, tx.r - tx.b) * .9 : sim * .5; vec3 H = normalize(V + uSunDir); float nh = max(dot(N, H), 0.), lh = max(dot(uSunDir, H), 0.), nv = max(dot(N, V), 0.);
  vec3 amb = mix(uGround, uSky, N.y * .5 + .5) * ao; amb += uSunCol * .05 * ao * max(0., .4 - N.y) * sh;
  #ifdef CARD
  /* ekin: sapların arasında seken ışık gölgede de sarı kalmasını sağlar (yoksa gölgedeki buğday kömür gibi kararır) */
  if (L == 51.) amb = mix(uGround, uSky, .7) * mix(.5, 1., ao) * (.5 + 1.2 * alb / max(alb.r, .02)) + uSunCol * vec3(.05, .04, .02) * ao;
  #endif
  #ifdef SKIN
  amb += vec3(.2, .18, .16) * uWx.z * ao; /* gece birlikler seçilsin */
  #endif
  vec3 sun = uSunCol * sh; vec3 R = reflect(-V, N); float ro = mix(rough, min(rough, .42), mt);
  vec3 F0 = mix(vec3(.04), alb, mt), F = F0 + (max(vec3(1. - ro), F0) - F0) * pow(1. - nv, 5.); vec3 dif = alb * (amb + sun * nl * mix(.75, 1., ao)); vec3 c = dif * (1. - mt * .92);
  if (skin) c += alb * vec3(.55, .18, .1) * sun * smoothstep(.0, .3, nl) * smoothstep(.75, .3, nl) * .5;
  float sp = min(ggx(nh, lh, max(nl0, 0.), ro), 9.); c += sun * F0 * sp * (1. - lk * .7) * step(0., nl0); vec3 env = envc(R, ro, sh * .35) * ao * ao; c += env * F * mix(.55 * (1. - rough * .75), 1.05, mt) * (1. - lk);
  if (leaf > 0.) { float tr = pow(max(dot(-V, uSunDir), 0.), 2.) * .3 + max(-nl0, 0.) * .2 * lk; c += alb * vec3(1.1, 1.02, .55) * sun * tr * mix(.5, 1., ao); }
  float rim = pow(1. - max(dot(N0, V), 0.), 3.); c += alb * uSky * rim * .55 * ao * (1. - mt); c += alb * lamp(vW, N) * mix(.5, 1., ao);
  if (vF.y == 1.) { c = mix(c, alb * (vC.r > 1.05 ? EMI : .9), .55); if (vC.r <= 1.05) c += (vec3(1., .56, .2) * (.25 + lum * 1.6)) * uWx.z * 1.9; else c += alb * uWx.z * 2.; }
  if (vF.w > 0.) c = mix(c, c * vec3(.32, .27, .25), vF.w * smoothstep(.75, .25, texture(uNoise, vW.xz * .3 + vW.y * .23).r) * DMG); if (vF.w * DMG > .22) { float q = texture(uNoise, vec2(vW.x + vW.z, vW.y * 1.2 + (vW.x - vW.z) * .5) * .5).g, fk = texture(uNoise, vW.xz * .13 + uTime * .11).r; c += vec3(1., .2, .025) * EMI * smoothstep(.032, .0, abs(q - .47)) * smoothstep(.22, .75, vF.w) * smoothstep(.35, .8, fk) * .6; } c += vF.z * vec3(1., .85, .6) * (.12 + rim * .7);
  c = min(c, vec3(14.)); c = haze(c, distance(uEye, vW)); c = applyFow(c, vW.xz); c = FIN(c);
  #ifdef GHOST
  c = mix(c, vF.z > .5 ? UIC(vec3(1., .16, .1)) : UIC(uGhost.rgb), .45); o = vec4(c, uGhost.a);
  #else
  o = vec4(c, cov);
  #endif
}`;
/** çim örtüsü: haritaya bağlı hücrelerde binlerce ot; yer, boy, renk ve ışık köşe başına hesaplanır */
export const GRASS_VS = COMMON + /* glsl */`
precision highp sampler2D; uniform mat4 projectionMatrix, viewMatrix; uniform sampler2D uHgt, uCtl, uDyn; uniform sampler2DArray uTAlb; uniform sampler2D uPat; uniform vec4 uBase, uGK, uGO, uGT, uGC[120]; /* uGK: hücre başına tutam (tam, kesirli), hücre kenarı, ot boyu; uGO: bakılan yer x, z, görüş yarıçapı; uGC: görünen hücreler */ uniform vec3 uEye; uniform float uWater;
in vec3 position; out vec3 vC;
void main(){
  int kc = int(uGK.x), ci = gl_InstanceID / kc, j = gl_InstanceID - ci * kc; vec4 cp = uGC[ci >> 1]; vec2 ce = (ci & 1) == 0 ? cp.xy : cp.zw; vec4 aR = texelFetch(uPat, ivec2(j & 31, j >> 5), 0);
  /* her hücre aynı deseni başka kaydırıp çevirir: tekrar gözükmez */
  vec2 h = fract(sin(vec2(dot(ce, vec2(127.1, 311.7)), dot(ce, vec2(269.5, 183.3)))) * 437.585); aR.xy = fract(aR.xy + h); if (h.x > .5) aR.xy = aR.yx; aR.zw = fract(aR.zw + h.yx);
  vec2 g = (ce + aR.xy) * uGK.z; vec2 u = g / uMap; gl_Position = vec4(2., 2., 2., 1.); vC = vec3(0.); if (u.x < .01 || u.y < .01 || u.x > .99 || u.y > .99) return; if (uFowOn > .5 && texture(uFow, u).r < .06) return;
  vec4 c1 = texture(uCtl, u), d = texture(uDyn, u); float m1 = texture(uNoise, g * .021).r, m2 = texture(uNoise, g * .083 + .37).r, m3 = texture(uNoise, g * .31).r;
  float k = 1. - smoothstep(.12, .42, max(c1.r, d.r) + (m3 - .5) * .3) ; k *= 1. - smoothstep(.1, .4, c1.g + (m3 - .5) * .3); k *= 1. - smoothstep(.3, .75, c1.b) * .75; k *= 1. - smoothstep(.15, .5, c1.a + uWx.y * .55); k *= (1. - step(.1, d.b)) * (1. - step(.1, d.a)); k *= smoothstep(uGT.w - .25, uGT.w + .2, m2 * .6 + m3 * .4 + aR.z * .5 - .25);
  float y = texture(uHgt, u).r; k *= smoothstep(uWater + .12, uWater + .4, y); if (k < .18) return;
  float e = 1. / uMap * .5; vec2 sl = vec2(texture(uHgt, u - vec2(e, 0.)).r - texture(uHgt, u + vec2(e, 0.)).r, texture(uHgt, u - vec2(0., e)).r - texture(uHgt, u + vec2(0., e)).r); vec3 N = normalize(vec3(sl.x, 1., sl.y)); if (N.y < .8) return;
  k *= smoothstep(1., .86, distance(g, uGO.xy) / uGO.z) * smoothstep(0., uGK.y * .24 + 3., uGK.y - float(j));
  if (k < .02) return; float H = uGK.w * (.5 + .85 * aR.w) * k * (.7 + .6 * m1), t = position.y, a = aR.z * 6.283 + position.z * 2.1; vec2 dir = vec2(cos(a), sin(a)); vec2 o = g + vec2(cos(position.z * 2.4 + aR.w * 6.), sin(position.z * 2.4 + aR.w * 6.)) * .11 * step(.5, position.z);
  float w = texture(uNoise, g * .022 - uTime * vec2(.05, .032)).r; float gust = smoothstep(.35, .75, w); vec2 wd = vec2(.8, .5) * (gust * .55 + sin(uTime * 3.1 + g.x * 1.7 + g.y * 1.3 + aR.w * 6.) * .1); vec2 bend = (dir.yx * vec2(1., -1.) * (aR.w - .3) * .5 + wd) * t * t * H;
  vec3 p = vec3(o.x, y - .015, o.y) + vec3(dir.x, 0., dir.y) * position.x * (.5 + .5 * k) + vec3(bend.x, t * H * (1. - gust * .12 * t), bend.y);
  float b = smoothstep(.38, .62, m1 * .65 + m2 * .35); vec3 al = mix(textureLod(uTAlb, vec3(g * .23, uBase.x), 4.).rgb, textureLod(uTAlb, vec3(g * .23, uBase.y), 4.).rgb, b) * mix(vec3(.72, .73, .7), vec3(1., .96, .88), m1 * .6 + m2 * .4);
  vec3 tip = al * uGT.rgb * (.85 + .5 * aR.z); vec3 alb = mix(al * .5, tip, t) * (1. - uWx.x * .22); alb = mix(alb, vec3(.8, .85, .92), uWx.y * t * .55);
  vec3 V = normalize(uEye - p); float sh = shadowAt(vec3(g.x, y + .12, g.y), vec3(0., 1., 0.)) * cloud(g); float nl = clamp(dot(N, uSunDir) * .7 + .3, 0., 1.); float ao = mix(.42, 1., t) * (1. - d.g * .7);
  #ifndef NOAO
  /* otların birbirine düşürdüğü gölge: köke indikçe koyulaşır (ekran gölgelemesi çimi görmez) */
  alb *= mix(.4, 1., smoothstep(0., .85, t)) * .78;
  #endif
  vec3 c = alb * (mix(uGround, uSky, .85) * ao + uSunCol * nl * sh * mix(.6, 1.05, t)); c += alb * vec3(1.2, 1.1, .45) * uSunCol * sh * t * (pow(max(dot(-V, uSunDir), 0.), 3.) * .7 + gust * .1); c += alb * lamp(p, vec3(0., 1., 0.)) * mix(.4, 1., t);
  c = haze(c, distance(uEye, p)); vC = applyFow(c, g); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
export const GRASS_FS = /* glsl */`precision highp float; ${TONE} in vec3 vC; out vec4 o; void main(){ o = vec4(FIN(vC), 1.); }`;
export const TER_VS = /* glsl */`
precision highp float; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; in vec3 position; in vec3 normal; out vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const TER_FS = COMMON + /* glsl */`
uniform sampler2DArray uTAlb, uTNrm; uniform sampler2D uCtl, uDyn; uniform vec4 uBase; uniform vec3 uEye; uniform float uWater, uGrid; in vec3 vW, vN; out vec4 o;
vec3 A; vec3 NT; float WS; vec2 dx, dy;
void lay2(float id, float w, vec2 uv, vec2 ax, vec2 ay){ vec3 n = textureGrad(uTNrm, vec3(uv, id), ax, ay).rgb; float k = w * (.25 + n.b * 1.5); k = k * k * w; vec3 a = textureGrad(uTAlb, vec3(uv, id), ax, ay).rgb; A += a * k; NT += vec3(n.xy * 2. - 1., n.b) * k; WS += k; }
/* ağırlık küpüyle karışır: .06 altı katman görünmez, dokusuna bakılmaz */
void lay(float id, float w, float sc){ if (w < .06) return; lay2(id, w, vW.xz * sc, dx * sc, dy * sc); }
/* çayır: iki ölçek ve döndürülmüş örnek karışır, tekrar gözükmez */
void field(float id, float w, float m){ if (w < .06) return; float s = smoothstep(.42, .58, m);
  #ifdef HQ
  if (s < .99) lay2(id, w * (1. - s), vW.xz * .23, dx * .23, dy * .23); if (s > .01) { const mat2 q = mat2(.8, .6, -.6, .8); lay2(id, w * s, q * vW.xz * .17 + .31, q * dx * .17, q * dy * .17); }
  #else
  lay(id, w, .23);
  #endif
}
void main(){
  vec2 xz = vW.xz; vec2 uv = xz / uMap; dx = dFdx(xz); dy = dFdy(xz); vec4 c1 = texture(uCtl, uv), d = texture(uDyn, uv); vec3 N0 = normalize(vN); float m1 = texture(uNoise, xz * .021).r, m2 = texture(uNoise, xz * .083 + .37).r, m3 = texture(uNoise, xz * .31).r;
  /* keşfedilmemiş yer nasılsa sisle örtülür: zemin dokularına hiç bakılmaz */ vec2 fw = fow(xz); if (fw.r < .08) { o = vec4(FIN(applyFow(vec3(0.), xz, fw)), 1.); return; }
  A = vec3(0.); NT = vec3(0.); WS = 0.0001; float slope = 1. - N0.y; float cl = smoothstep(.16, .3, slope + (m3 - .5) * .12);
  float dirt = clamp(max(c1.r, d.r) * 1.35 + (m3 - .5) * .7 * step(.02, max(c1.r, d.r)), 0., 1.); float sand = clamp(c1.g * 1.3 + (m3 - .5) * .5 * step(.02, c1.g), 0., 1.); float forest = c1.b; float cob = d.b; float farm = d.a;
  float rest = 1.; float w; 
  /* yamaç kayası yandan kaplanır: dik yüzde sünmez */
  w = cl; if (w > .06) { bool sx = abs(N0.x) > abs(N0.z); vec2 q = vec2(sx ? vW.z : vW.x, vW.y) * vec2(.2, .24); lay2(4., w, q, dFdx(q), dFdy(q)); } rest *= 1. - w; w = farm * rest; lay(8., w, .5); rest *= 1. - farm; w = cob * rest; lay(7., w, .4); rest *= 1. - cob; w = dirt * rest; lay(2., w, .24); rest *= 1. - w; w = sand * rest; lay(3., w, .2); float sandw = w; rest *= 1. - w;
  float snow = clamp(c1.a * 1.4 + (m3 - .5) * .6 * step(.02, c1.a), 0., 1.); if (uWx.y > 0.) snow = max(snow, smoothstep(uWx.y * .95 + .1, uWx.y * .95 - .14, m3 * .45 + m2 * .55) * .96); w = snow * rest; lay(5., w, .15); rest *= 1. - w; w = clamp(forest + (m3 - .5) * .4 * step(.02, forest), 0., 1.) * rest; lay(6., w, .26); rest *= 1. - w;
  float b = smoothstep(.38, .62, m1 * .65 + m2 * .35); field(uBase.x, rest * (1. - b), m2); field(uBase.y, rest * b, m1);
  vec3 alb = A / WS; vec3 nt = NT / WS; alb *= mix(vec3(.72, .73, .7), vec3(1., .96, .88), m1 * .6 + m2 * .4); float cav = mix(.62, 1.08, smoothstep(.1, .75, nt.z)); alb *= mix(1., cav, .7); alb *= mix(vec3(1.), vec3(.7, .74, .8) * (.86 + .28 * m2), snow);
  float wet = smoothstep(uWater + .42, uWater + .02, vW.y), pud = uWx.x * smoothstep(.36, .28, m2 * .6 + m3 * .4 - (max(c1.r, d.r) - .3) * .06) * smoothstep(.1, .0, slope) * (1. - d.b); alb *= 1. - uWx.x * .26; nt.xy *= 1. - max(pud * .85, wet * .7); wet = max(wet, pud); alb *= mix(vec3(1.), vec3(.84, .8, .74), sandw); alb *= mix(1., .55, wet);
  vec3 N = normalize(N0 + vec3(nt.x, 0., nt.y) * .95); vec3 V = normalize(uEye - vW); float nl = max(dot(N, uSunDir), 0.); float sh = shadowAt(vW, N0) * cloud(xz); float ao = 1. - d.g * .78;
  vec3 c = alb * (mix(uGround, uSky, N.y * .5 + .5) * ao + uSunCol * nl * sh * mix(.7, 1., ao)); vec3 H = normalize(V + uSunDir); float ro = mix(mix(.86, .55, snow), .16, max(pud, wet * .45)); float nh = max(dot(N, H), 0.); c += uSunCol * sh * min(ggx(nh, max(dot(uSunDir, H), 0.), nl, ro), 20.) * (.03 + snow * .03);
  float yans = pud * .75 + wet * .12; if (yans > .002) c = mix(c, envc(reflect(-V, N), .12, sh), yans * (.12 + .88 * pow(1. - max(dot(N, V), 0.), 4.))); c += alb * lamp(vW, N);
  if (snow > .3) { float gl = texture(uNoise, xz * 3.1 + V.xz * .7).r * texture(uNoise, xz * 4.7 - V.zx * .9).g; c += uSunCol * sh * smoothstep(.5, .62, gl) * snow * .5 * smoothstep(.034, .012, length(fwidth(xz))); }
  float dep = max(uWater - vW.y, 0.); if (dep > 0.) { float ca = texture(uNoise, xz * .12 + uTime * .02).r, cb = texture(uNoise, xz * .17 - uTime * .024).g; float q = 1. - abs(ca - cb) * 5.; c *= 1. + max(q, 0.) * max(q, 0.) * .9 * sh * smoothstep(1.6, .1, dep); }
  if (uGrid > 0.) { vec2 g = abs(fract(xz) - .5); float l = smoothstep(.465, .495, max(g.x, g.y)); c = mix(c, vec3(1., .95, .8), l * .16 * uGrid); }
  c = haze(c, distance(uEye, vW)); c = applyFow(c, xz, fw); o = vec4(FIN(c), 1.);
}`;
export const WAT_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; in vec3 position; out vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const WAT_FS = COMMON + DEEP + /* glsl */`
uniform sampler2D uHgt, uOpq; uniform vec3 uEye, uDeep, uShal; uniform float uWater, uIce; uniform mat4 projectionMatrix, viewMatrix; in vec3 vW; out vec4 o;
void main(){
  #ifdef POST
  vec2 su = gl_FragCoord.xy * uInv; float od = texture(uDepth, su).r; if (gl_FragCoord.z > od) discard;
  #endif
  vec2 xz = vW.xz; vec2 u = xz / uMap; float h = texture(uHgt, clamp(u, 0., 1.)).r; float ins = step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); float dep = mix(2.5, uWater - h, ins); if (dep < -.12) discard;
  float t = uTime; vec2 a = texture(uNoise, xz * .065 + vec2(t * .012, t * .008)).rg, b = texture(uNoise, xz * .11 + vec2(-t * .015, t * .011)).rg, e = texture(uNoise, xz * .31 + vec2(t * .03, -t * .02)).rg, e2 = texture(uNoise, xz * .83 + vec2(-t * .05, t * .04)).rg; float calm = smoothstep(-.05, .7, dep); vec2 q = ((a + b - 1.) * .38 + (e - .5) * .62 + (e2 - .5) * .42) * (.45 + .6 * calm); vec3 N = normalize(vec3(q.x, 2.6, q.y)); vec3 V = normalize(uEye - vW);
  float sh = shadowAt(vW, vec3(0., 1., 0.)) * cloud(xz); float nv = max(dot(N, V), 0.), f = .02 + .98 * pow(1. - nv, 5.); vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 sky = envc(R, .05, 0.); float cd = texture(uNoise, R.xz / (R.y + .35) * .16 + t * .002).r; sky = mix(sky, uSky * .6 + uSunCol * .3, smoothstep(.4, .85, cd) * .45);
  vec3 lit = uSky * .75 + uSunCol * sh * .6; vec3 body = mix(uShal, uDeep, smoothstep(.1, 1.7, dep)) * lit * (.85 + .3 * a.x);
  #ifdef POST
  /* dip: kırılarak görünür, derinlikle renge gömülür */
  vec2 ru = su + N.xz * .035 * clamp(dep, 0., 1.) * vec2(1., -1.); float rd = texture(uDepth, ru).r; if (rd < gl_FragCoord.z) ru = su; vec3 bed = texture(uOpq, ru).rgb; vec3 ab = exp(-max(dep, 0.) * vec3(2.6, 1.15, .95)); vec3 col = bed * ab + body * (1. - ab) * 1.05;
  #ifdef HQ
  /* kıyıdaki ağaç ve binaların yansıması: ekran üzerinde ışın yürütme */
  { vec3 Rs = normalize(reflect(-V, normalize(vec3(q.x * .5, 2.6, q.y * .5)))); vec3 p = vW, st = Rs * .3; float hit = 0.; vec2 hu = su;
    for (int i = 0; i < 18; i++) { p += st; vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.); vec3 s = c.xyz / c.w * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) break; float dz = lin(s.z) - lin(texture(uDepth, s.xy).r);
      if (dz > 0.) { if (dz > length(st) * 1.5 + .35) break; vec3 lo = p - st, hi = p; for (int k = 0; k < 4; k++) { vec3 m = (lo + hi) * .5; c = projectionMatrix * viewMatrix * vec4(m, 1.); s = c.xyz / c.w * .5 + .5; if (lin(s.z) > lin(texture(uDepth, s.xy).r)) hi = m; else lo = m; } hu = s.xy; hit = smoothstep(.05, .4, p.y - uWater) * smoothstep(18., 14., float(i)); break; } st *= 1.16; }
    if (hit > 0.) { vec2 ed = smoothstep(vec2(0.), vec2(.08), hu) * smoothstep(vec2(1.), vec2(.92), hu); float hk = hit * ed.x * ed.y; sky = mix(sky, min(texture(uOpq, hu).rgb, vec3(3.)), hk); f = max(f, .22 * hk); } }
  #endif
  float al = smoothstep(-.1, .03, dep);
  #else
  vec3 col = body; float al = smoothstep(-.1, .08, dep) * mix(.42, .95, smoothstep(.0, 1.1, dep));
  #endif
  col = mix(col, sky, clamp(f + .035, 0., 1.)); vec3 H = normalize(V + uSunDir); float nh = max(dot(N, H), 0.); /* güneş pulları: dalga sırtlarına serpilir, geniş sularda ekranı beyaza boğmaz */ float pul = smoothstep(.5, .74, e2.x * .6 + e.y * .4); col += uSunCol * (min(pow(nh, 520.) * 7., 2.6) * pul + pow(nh, 60.) * .035) * sh; col += lamp(vW, vec3(0., 1., 0.)) * (.12 + f);
  float ee = .5 / uMap, sl = length(vec2(texture(uHgt, u + vec2(ee, 0.)).r - h, texture(uHgt, u + vec2(0., ee)).r - h)) * 2., ds = max(dep, 0.) / max(sl, .06); /* kıyıya yatay uzaklık */ float fo = smoothstep(.34, .0, ds + (e.x - .5) * .3 + (e2.x - .5) * .22) * .6 + smoothstep(.9, 1., sin(ds * 3.2 - t * 1.4 + a.x * 7.)) * smoothstep(1.7, .3, ds) * .28 * smoothstep(.5, .72, e.y) * step(.1, sl); fo *= smoothstep(.25, .75, e2.y + .1) * smoothstep(.06, .3, sl); col = mix(col, vec3(.95, .98, 1.) * lit, clamp(fo, 0., .9)); 
  al = max(al, clamp(fo, 0., 1.) * smoothstep(-.12, .02, dep)); col = haze(col, distance(uEye, vW)); col = applyFow(col, xz); o = vec4(FIN(col), al);
}`;
/** yere yapışık halkalar, hedef işaretleri, menzil daireleri */
/* zeminden sonra çizilir: ızgarası araziye oturur ve kameraya doğru azıcık öne alınır; böylece yamaçta toprağa girmez, askerin ve yapının önüne de geçmez */
export const RING_VS = /* glsl */`precision highp float; precision highp sampler2D; uniform mat4 projectionMatrix, viewMatrix; uniform sampler2D uHgt; uniform vec3 uEye; in vec3 position; in vec4 iA, iB, iC; out vec2 vU; out vec4 vC; flat out vec4 vK; void main(){ vec3 p = position * vec3(iB.x, 1., iB.y); float c = cos(iA.w), s = sin(iA.w); p.xz = mat2(c, -s, s, c) * p.xz; vU = position.xz; vC = iC; vK = vec4(iB.zw, iB.xy); vec3 w = p + iA.xyz; w.y = texture(uHgt, (w.xz * 2. + .5) / vec2(textureSize(uHgt, 0))).r + .05; w += normalize(uEye - w) * (.1 + .06 * max(iB.x, iB.y)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
export const RING_FS = /* glsl */`precision highp float; ${TONE} in vec2 vU; in vec4 vC; flat in vec4 vK; out vec4 o; uniform float uTime;
void main(){ float a = 0.; if (vK.x < .5) { float r = length(vU); float w = fwidth(r) * 1.4 + .035 / vK.z; a = smoothstep(1., 1. - w, r) * smoothstep(.93 - w - .05 / vK.z, .93, r); a = max(a, smoothstep(1., .5, r) * .13); } else if (vK.x < 1.5) { vec2 q = abs(vU); float d = max(q.x, q.y); float w = .07 / min(vK.z, vK.w); a = step(d, 1.) * smoothstep(1. - w * 2.2, 1. - w, d); float c = step(.62, min(q.x, q.y) + .0); a *= mix(.45, 1., c); a = max(a, step(d, 1.) * .08); } else if (vK.x < 2.5) { float r = length(vU); float t = vK.y; float R = mix(1., .25, t); a = smoothstep(.09, .0, abs(r - R)) * (1. - t) + smoothstep(.16, .1, r) * (1. - t); } else { float r = length(vU), an = atan(vU.y, vU.x); float w = .06 / vK.z; a = smoothstep(1., 1. - w, r) * smoothstep(1. - w * 3., 1. - w * 2., r) * step(.4, fract(an * vK.z * .5 + uTime * .4)); }
  if (a < .01) discard; o = vec4(UIC(pow(vC.rgb, vec3(.8))), vC.a * a); }`;
/** yerdeki izler: yanık, kan, çatlak (çarpılarak karartır) */
export const DECAL_FS = /* glsl */`precision highp float; uniform sampler2D uNoise; in vec2 vU; in vec4 vC; flat in vec4 vK; out vec4 o; void main(){ float r = length(vU), n = texture(uNoise, vU * .17 + vC.rg * 7.).r, n2 = texture(uNoise, vU * .5 + vC.gr * 5.).g, a; if (vK.x < .5) { a = smoothstep(1., .1, r + (n - .5) * 1.3) * (.55 + .7 * n2); o = vec4(vec3(1.) - vec3(.86, .9, .95) * clamp(a, 0., 1.) * vC.a, 1.); } else { a = smoothstep(.62, .5, r + (n - .5) * 1.5) * .8 + smoothstep(.2, .14, abs(r - .75) + n2 * .3) * .7; o = vec4(vec3(1.) - vec3(.35, .92, .95) * clamp(a, 0., 1.) * vC.a, 1.); } }`;
/** can çubukları (ekrana dönük) */
export const BAR_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform vec2 uRes; in vec3 position; in vec4 iA, iB; out vec2 vU; flat out vec4 vK; flat out float vS; void main(){ vec4 c = projectionMatrix * viewMatrix * vec4(iA.xyz, 1.); vec2 px = iB.w > .5 ? vec2(iA.w * (.5 + iB.w * .5), iA.w) : vec2(iA.w, clamp(iA.w * .11, 4.4, 9.)); c.xy += (position.xz * px + vec2(0., iB.z)) / uRes * c.w; vU = position.xz * .5 + .5; vK = iB; vS = px.x / px.y; gl_Position = c; }`;
export const BAR_FS = /* glsl */`precision highp float; in vec2 vU; flat in vec4 vK; flat in float vS; out vec4 o; void main(){ if (vK.w > .5) { float n = vK.w, x = vU.x * (n + 1.) - .5, i = clamp(floor(x), 0., n - 1.), q = abs(x - i - .5), y = vU.y; float d = y - (.78 - q * .95); float a = step(q, .5) * step(-.34, d) * step(d, 0.), e = step(q, .62) * step(-.48, d) * step(d, .14); if (e < .5) discard; o = vec4(mix(vec3(.1, .06, .02), vec3(1., .8, .3) * (.7 + .5 * y), a), 1.); return; } vec2 b = vec2(.16 / vS, .2); if (vU.x < b.x || vU.x > 1. - b.x || vU.y < b.y || vU.y > 1. - b.y) { o = vec4(.05, .04, .03, .8); return; } float x = (vU.x - b.x) / (1. - 2. * b.x); vec3 g = vK.x > .6 ? vec3(.36, .82, .28) : vK.x > .3 ? vec3(.95, .75, .2) : vec3(.92, .26, .18); g = mix(g, vec3(.35, .68, .98), max(vK.y, 0.)); /* az önce yitirilen can kısa süre açık renkte kalır */ o = x < vK.x ? vec4(g * (.75 + .5 * vU.y), 1.) : x < -vK.y ? vec4(1., .9, .68, 1.) : vec4(.14, .1, .09, .85); }`;
/** parçacıklar: iC = tür, dönüş, en-boy, yaş */
export const PAR_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform float uMap, uFowOn; uniform sampler2D uFow, uLit; uniform vec3 uSunDir, uSunCol, uSky; uniform vec4 uLitO; in vec3 position; in vec4 iA, iB, iC; out vec2 vU; out vec4 vC; out vec3 vS; out vec3 vAmb; flat out vec3 vK; flat out vec2 vR; out float vZ; void main(){ vec4 v = viewMatrix * vec4(iA.xyz, 1.); float c = cos(iC.y), s = sin(iC.y); vec2 p = mat2(c, s, -s, c) * position.xz * vec2(1., iC.z); v.xy += p * iA.w; vZ = -v.z; vU = position.xz; vC = iB; vK = vec3(iC.x, iA.w, iC.w); vR = vec2(c, s); vec3 l = (viewMatrix * vec4(uSunDir, 0.)).xyz; vS = vec3(c * l.x + s * l.y, -s * l.x + c * l.y, l.z); vec2 lu = (iA.xz - uLitO.xy) * uLitO.z; vec3 lt = lu.x > 0. && lu.x < 1. && lu.y > 0. && lu.y < 1. ? texture(uLit, lu).rgb : vec3(0.); vAmb = uSky * .8 + lt * lt * uLitO.w * .8; float f = mix(1., smoothstep(.2, .8, texture(uFow, iA.xz / uMap).g), uFowOn); vC.a *= f; gl_Position = projectionMatrix * v; }`;
export const PAR_FS = /* glsl */`precision highp float; ${TONE} ${DEEP} in vec2 vU; in vec4 vC; in vec3 vS, vAmb; flat in vec3 vK; flat in vec2 vR; in float vZ; out vec4 o; uniform sampler2D uNoise; uniform vec3 uSunCol;
void main(){ float r = length(vU), a, so = 1.;
  #ifdef POST
  { float d = texture(uDepth, gl_FragCoord.xy * uInv).r; if (d < gl_FragCoord.z) discard; if (vK.x < 1.5 || vK.x > 4.5) so = clamp((lin(d) - vZ) / max(vK.y * .7, .06), 0., 1.); }
  #endif
  vec3 c; float al;
  if (vK.x < .5) { /* duman ve toz: topak topak, güneşe bakan yanı aydınlık */
    vec2 q = vU * .2 + vC.rg * 3. + vC.b; float n = texture(uNoise, q + vK.z * .03).r, n2 = texture(uNoise, q * 2.7 - vK.z * .05).g; float e = r + (n - .5) * 1.05 + (n2 - .5) * .42; a = smoothstep(1., .3, e) * smoothstep(1., .74, r); vec2 g = vec2(texture(uNoise, q + vec2(.035, 0.)).r - n, texture(uNoise, q + vec2(0., .035)).r - n); vec3 N = normalize(vec3(vU * .9 - g * 5., .75)); float l = clamp(dot(N, normalize(vS)) * .6 + .45, 0., 1.);
    c = vC.rgb * (vAmb + uSunCol * l * .62); al = vC.a * a * so; c = FIN(c); o = vec4(c * al, al); }
  else if (vK.x < 1.5) { /* alev: çekirdeği beyaz-sarı, ucu kızıl */
    float n = texture(uNoise, vU * .23 + vC.gb * 2. - vec2(0., vK.z * .35)).r; a = smoothstep(.98, .0, r + (n - .5) * .95); float h = a * vC.a * so;
    #ifdef POST
    c = vC.rgb * vC.rgb * (h * h * 9. + h * 1.6) + vec3(1., .75, .4) * smoothstep(.55, 1., h) * 3.; o = vec4(c, h * .3);
    #else
    o = vec4(vC.rgb * vC.a * a * a * 1.6, vC.a * a * .25);
    #endif
  }
  else if (vK.x < 2.5) { a = smoothstep(1., .75, max(abs(vU.x), abs(vU.y))); c = FIN(vC.rgb * (vAmb + uSunCol * .55)); o = vec4(c * vC.a * a, vC.a * a); }
  else if (vK.x < 3.5) { float w = abs(vU.x), f = vC.r * 2. - 1.; float y = vU.y - (w * f * .62 - w * w * (.25 + f * .2)), t = .15 * (1. - w) + .035; a = smoothstep(t, t * .45, abs(y)) * step(w, .98); a = max(a, smoothstep(1., .7, length(vU * vec2(7.5, 3.2)))); o = vec4(vec3(vC.g) * vC.a * a, vC.a * a); }
  else if (vK.x > 4.5) { /* yanan bina alevi: dibi geniş, yukarı akan, dil dil ayrılan */
    float y = clamp(vU.y * .5 + .5, 0., 1.), sd = vC.b * 7.3, t = vK.z; float n = texture(uNoise, vec2(vU.x * .22 + sd, y * .34 - t * .4)).r, n2 = texture(uNoise, vec2(vU.x * .55 - sd, y * .7 - t * .9)).g, n3 = texture(uNoise, vec2(vU.x * 1.1 + sd * 2., y * 1.3 - t * 1.4)).r;
    float w = mix(.95, .3, sqrt(y)) * smoothstep(-.3, .1, y), x = vU.x + (n - .5) * 2.1 * y; float f = 1. - abs(x) / max(w, .001); f = clamp(f * 1.35 - (n2 * .75 + n3 * .55) * (.25 + 1.3 * y) + .16, 0., 1.) * smoothstep(1., .6, y) * smoothstep(.02, .24, y + (n3 - .5) * .22); a = smoothstep(.02, .22, f) * vC.a * so; float h = clamp(f * (1.25 - y * .7), 0., 1.);
    c = mix(vec3(.75, .07, .008), vec3(1., .3, .03), smoothstep(.04, .34, h)); c = mix(c, vec3(1., .54, .12), smoothstep(.36, 1., h));
    #ifdef POST
    c *= .85 + 1.35 * h; o = vec4(c * a, a * .8);
    #else
    o = vec4(c * a * 1.1, a * .7);
    #endif
  }
  else { /* genişleyen sarsıntı halkası */ float w = .22; a = smoothstep(1., 1. - w, r) * smoothstep(1. - w * 2.4, 1. - w, r); o = vec4(vC.rgb * vC.a * a, vC.a * a * .35); }
}`;
/** ışık haritasına düşen lamba: rgb karekökü yazılır, üst üste binen ışıklar toplanır */
export const LIT_VS = /* glsl */`precision highp float; uniform vec4 uLitO; in vec3 position; in vec4 iA, iB, iC; out vec2 vU; out vec4 vC; void main(){ vec2 p = (iA.xz + position.xz * iB.x - uLitO.xy) * uLitO.z * 2. - 1.; vU = position.xz; vC = iC; gl_Position = vec4(p, 0., 1.); }`;
export const LIT_FS = /* glsl */`precision highp float; in vec2 vU; in vec4 vC; out vec4 o; void main(){ float a = max(0., 1. - length(vU)); a = a * (.35 + .65 * a); o = vec4(sqrt(vC.rgb * vC.a) * a, 1.); }`;
/** yağmur, kar, kum: kamera hedefinin çevresinde dönüp duran kutu */
export const RAIN_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform float uTime, uLg, uMap, uFowOn; uniform sampler2D uFow; uniform vec3 uOrg, uVel; uniform vec4 uDim; in vec3 position; in vec4 aR; out vec2 vU; out float vA;
/* uLg: görüş boyunun log2'si; her tane, boyu dünyada sabit bir kutuda döner */
void main(){ float u = fract(aR.w * 7.13 + aR.x * 3.7), l = uLg - u, e = ceil(l), q = e - l; vec3 B = exp2(e + u) * vec3(1., .5, 1.), C = uOrg - B * vec3(.5, 0., .5); vec3 p = aR.xyz * B + uVel * uTime * (.8 + .4 * aR.w); p = mod(p - C, B) + C; vec3 f0 = (p - C) / B;
  p.x += sin(uTime * 1.1 + aR.w * 43.) * uDim.z; p.z += cos(uTime * .9 + aR.w * 71.) * uDim.z; float gr = mix(1., .12 + .88 * smoothstep(.0, .5, textureLod(uFow, p.xz / uMap, 0.).r), uFowOn); vec4 c = viewMatrix * vec4(p, 1.); vec3 d = normalize((viewMatrix * vec4(uVel, 0.)).xyz), s = normalize(cross(d, c.xyz)); float k = .7 + .6 * aR.w; if (uDim.w > .5) { d = vec3(0., 1., 0.); s = vec3(1., 0., 0.); } c.xyz += (s * position.x * uDim.x + d * position.z * uDim.y) * k; vU = position.xz;
  vec3 f = smoothstep(vec3(0.), vec3(.06), f0) * smoothstep(vec3(1.), vec3(.94), f0); vA = f.x * f.y * f.z * smoothstep(2.5, 7., -c.z) * smoothstep(0., .12, q) * smoothstep(1., .88, q) * gr; gl_Position = projectionMatrix * c; }`;
export const RAIN_FS = /* glsl */`precision highp float; ${TONE} ${DEEP} in vec2 vU; in float vA; out vec4 o; uniform vec4 uCol, uDim; void main(){
  #ifdef POST
  if (texture(uDepth, gl_FragCoord.xy * uInv).r < gl_FragCoord.z) discard;
  #endif
  float a = uDim.w > .5 ? smoothstep(1., .35, length(vU)) : (1. - abs(vU.x)) * smoothstep(1., .2, abs(vU.y)); o = vec4(UIC(uCol.rgb), uCol.a * vA * a); }`;
/** gökyüzü: atmosfer, güneş, iki kat bulut ve ufukta sıradağlar */
export const SKY_VS = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; out vec3 vD; void main(){ vec4 p = inverse(projectionMatrix) * vec4(position.xy, 1., 1.); vD = transpose(mat3(viewMatrix)) * (p.xyz / p.w); gl_Position = vec4(position.xy, .9999, 1.); }`;
export const SKY_FS = /* glsl */`precision highp float; ${TONE} in vec3 vD; out vec4 o; uniform vec3 uTop, uHor, uSunDir, uSunCol; uniform sampler2D uNoise; uniform float uTime;
float fb(vec2 p){ return texture(uNoise, p).r * .5 + texture(uNoise, p * 2.3 + .31).g * .27 + texture(uNoise, p * 5.1 + .73).b * .15 + texture(uNoise, p * 11.3).a * .08; }
void main(){ vec3 d = normalize(vD); float y = d.y; float mu = max(dot(d, uSunDir), 0.); vec3 c = mix(uHor * 1.05, uTop, pow(clamp(y * 1.7, 0., 1.), .55)); c += uSunCol * (pow(mu, 6.) * .09 + pow(mu, 48.) * .22 + smoothstep(.99955, .9998, mu) * 6.); 
  if (y > .005) { vec2 p = d.xz / (y + .16); float a = fb(p * .16 + uTime * vec2(.0022, .0011)), b = fb(p * .16 + uTime * vec2(.0022, .0011) + normalize(uSunDir.xz + 1e-4) * .016); float k = smoothstep(.47, .68, a) * smoothstep(.01, .16, y); float l = clamp(.55 + (a - b) * 7., 0., 1.); vec3 cc = mix(uTop * .62 + uHor * .3, uSunCol * .52 + uHor * .25, l); cc += uSunCol * pow(mu, 9.) * (1. - k) * .5; c = mix(c, cc, k * .92); float s = smoothstep(.5, .8, texture(uNoise, p * vec2(.05, .19) + 5. + uTime * .001).r) * smoothstep(.05, .3, y); c = mix(c, uHor * .5 + uSunCol * .33, s * .3 * (1. - k)); }
  float az = atan(d.x, d.z); for (int i = 0; i < 3; i++) { float fi = float(i); float n = texture(uNoise, vec2(az * (.34 + fi * .21) + fi * .37, .13 + fi * .29)).r, n2 = texture(uNoise, vec2(az * (1.4 + fi * .6), .61 + fi * .17)).g; float h = (.125 - fi * .035) * (.35 + n * 1.1) + n2 * .018 - .012; float m = smoothstep(h + .0022, h - .0022, y); float ri = clamp((h - y) * 13., 0., 1.); vec3 mc = mix(uHor * vec3(.72, .78, .92) + uTop * .14, uHor * .98, .72 - fi * .2 + ri * .24); float sn = smoothstep(.62, .75, n) * smoothstep(.028, .0, h - y) * step(fi, .5); mc = mix(mc, vec3(1.1, 1.08, 1.05), sn * .55); c = mix(c, mc, m); }
  o = vec4(FIN(c), 1.); }`;
/* ---- görüntü hattı ---- */
export const FULL_VS = /* glsl */`precision highp float; in vec3 position; out vec2 vU; void main(){ vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
/** gölgelemenin göreceği temiz derinlik: ot ve çiçek yere yatırılır, yoksa binlerce ince yaprak kamera her oynadığında karıncalanan bir gürültü üretir */
const PACK = /* glsl */`vec3 pk(float d){ vec3 e = fract(d * vec3(1., 255., 65025.)); e.xy -= e.yz / 255.; return e; } float up(vec3 c){ return dot(c, vec3(1., 1. / 255., 1. / 65025.)); }
`;
export const LEVEL_FS = /* glsl */`precision highp float; uniform highp sampler2D tD; uniform sampler2D uHgt, uCtl, uDyn; uniform mat4 uP, uPI, uV, uVI; uniform vec2 uPx; uniform float uMap, uOn; in vec2 vU; out vec4 o; ${PACK}
void main(){ vec2 v0 = vU + uPx * .5; float d = min(texture(tD, v0).r, .99999); if (uOn > .5 && d < .9995) { vec4 q = uVI * (uPI * vec4(vec3(v0, d) * 2. - 1., 1.)); vec3 w = q.xyz / q.w, r = normalize(w - uVI[3].xyz); vec2 u = w.xz / uMap; float h = w.y - texture(uHgt, u).r;
    if (h > .0 && h < .8 && r.y < -.05 && u.x > 0. && u.y > 0. && u.x < 1. && u.y < 1.) { vec4 c = texture(uCtl, u), y = texture(uDyn, u); float k = smoothstep(.5, .36, max(max(c.r, y.r), c.g)) * step(y.b, .1) * step(y.a, .1) * smoothstep(.8, .55, h); w += r * (h / -r.y) * k; q = uP * (uV * vec4(w, 1.)); d = clamp(q.z / q.w * .5 + .5, 0., .99999); } }
  o = vec4(pk(d), 1.); }`;
/** derinlikten ortam gölgelemesi: köşe ve temas yerleri kararır */
export const AO_FS = /* glsl */`precision highp float; uniform sampler2D tD; uniform mat4 uP, uPI; uniform vec2 uPx; uniform float uR; in vec2 vU; out vec4 o; ${PACK}
vec3 vp(vec2 u){ u = (floor(u / uPx) + .5) * uPx; float d = up(texture(tD, u).rgb); vec4 p = uPI * vec4(vec3(u, d) * 2. - 1., 1.); return p.xyz / p.w; }
void main(){ vec3 e0 = texture(tD, vU).rgb; if (up(e0) > .9995) { o = vec4(1., e0); return; } vec3 p = vp(vU); vec3 a = vp(vU + vec2(uPx.x, 0.)) - p, b = p - vp(vU - vec2(uPx.x, 0.)), c = vp(vU + vec2(0., uPx.y)) - p, e = p - vp(vU - vec2(0., uPx.y)); vec3 dx = abs(a.z) < abs(b.z) ? a : b, dy = abs(c.z) < abs(e.z) ? c : e; vec3 n = normalize(cross(dx, dy));
  /* 4×4'lük düzende 16 ayrı açı: bulanıklık tam bir düzeni kapladığı için iz kalmaz */
  ivec2 ip = ivec2(gl_FragCoord.xy) & 3; int bx = ip.x ^ ip.y; float ph = float(((bx & 1) << 3) | ((ip.y & 1) << 2) | (bx & 2) | (ip.y >> 1)) / 16. * 6.283; vec2 rs = vec2(uP[0][0], uP[1][1]) * uR / -p.z * .5; float s = 0.;
  for (int i = 0; i < NS; i++) { float f = (float(i) + .6) / float(NS), an = ph + float(i) * 2.399; vec2 u = vU + vec2(cos(an), sin(an)) * rs * f; vec3 v = vp(u) - p; float l2 = dot(v, v); s += max(dot(v, n) - .02 - .0015 * -p.z, 0.) / (l2 + .02) * smoothstep(uR * uR * 1.4, 0., l2); }
  float ao = clamp(1. - s * 1.5 / float(NS), 0., 1.); o = vec4(ao * ao, e0); }`;
/** 4×4 örnekli, derinliğe bakan bulanıklık: gölgeleme ön plandan arkaya taşmaz */
export const BLUR_FS = /* glsl */`precision highp float; uniform sampler2D tA; uniform vec2 uPx, uNF; in vec2 vU; out vec4 o; ${PACK} float li(float d){ return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
void main(){ float z = li(up(texture(tA, vU).gba)), s = 0., w = 0.; for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec4 t = texture(tA, vU + vec2(x - 1, y - 1) * uPx); float k = max(1. - abs(li(up(t.gba)) - z) * 2.2, .002); s += t.r * k; w += k; } o = vec4(s / w); }`;
export const COPY_FS = /* glsl */`precision highp float; uniform sampler2D tA, tAO; uniform float uK; uniform vec2 uPA; in vec2 vU; out vec4 o; void main(){ vec3 c = texture(tA, vU).rgb;
  #ifdef AO
  float a = mix(1., texture(tAO, vU - uPA).r, uK); float l = dot(c, vec3(.3, .59, .11)); a = mix(a, 1., smoothstep(1.2, 3., l)); c *= mix(vec3(a), vec3(1.), vec3(.12, .06, .0) * (1. - a));
  #endif
  o = vec4(min(c, vec3(60.)), 1.); }`;
/** ışıma piramidi */
export const DOWN_FS = /* glsl */`precision highp float; uniform sampler2D tA; uniform vec2 uPx; uniform float uTh; in vec2 vU; out vec4 o;
vec3 pre(vec3 c){ if (uTh < .5) return c; float l = max(c.r, max(c.g, c.b)); c *= .035 + max(l - 1.7, 0.) / max(l, 1e-3); return c / (1. + dot(c, vec3(.2)) * .35); }
void main(){ vec3 s = pre(texture(tA, vU).rgb) * 4.; s += pre(texture(tA, vU + uPx * vec2(-1., -1.)).rgb) + pre(texture(tA, vU + uPx * vec2(1., -1.)).rgb) + pre(texture(tA, vU + uPx * vec2(-1., 1.)).rgb) + pre(texture(tA, vU + uPx).rgb); o = vec4(s / 8., 1.); }`;
export const UP_FS = /* glsl */`precision highp float; uniform sampler2D tA; uniform vec2 uPx; uniform float uK; in vec2 vU; out vec4 o; void main(){ vec3 s = texture(tA, vU).rgb * 4.; s += (texture(tA, vU + uPx * vec2(1., 0.)).rgb + texture(tA, vU - uPx * vec2(1., 0.)).rgb + texture(tA, vU + uPx * vec2(0., 1.)).rgb + texture(tA, vU - uPx * vec2(0., 1.)).rgb) * 2.; s += texture(tA, vU + uPx).rgb + texture(tA, vU - uPx).rgb + texture(tA, vU + uPx * vec2(1., -1.)).rgb + texture(tA, vU + uPx * vec2(-1., 1.)).rgb; o = vec4(s / 16. * uK, 1.); }`;
/** birleştirme: keskinlik, ışıma, ton eşleme, renk düzeni, köşe karartması; uGr: sıcaklık, karşıtlık, doygunluk, gece */
export const COMP_FS = /* glsl */`precision highp float; ${TONE} uniform sampler2D tA, tB; uniform vec2 uPx; uniform float uBl, uVig, uTime, uSh; uniform vec4 uGr; in vec2 vU; out vec4 o;
void main(){ vec3 c = texture(tA, vU).rgb;
  if (uSh > 0.) { vec3 a = texture(tA, vU + vec2(uPx.x, 0.)).rgb, b = texture(tA, vU - vec2(uPx.x, 0.)).rgb, d = texture(tA, vU + vec2(0., uPx.y)).rgb, e = texture(tA, vU - vec2(0., uPx.y)).rgb; vec3 mn = min(c, min(min(a, b), min(d, e))), mx = max(c, max(max(a, b), max(d, e))); c = clamp(c + (c * 4. - a - b - d - e) * uSh, mn * .92, mx * 1.06); }
  vec3 bl = texture(tB, vU).rgb; c += bl * uBl; c *= mix(vec3(1.), vec3(1.05, 1., .93), uGr.x); c = tone(c);
  /* gölgeye serin, ışığa sıcak ton; yumuşak S eğrisi */
  float l = dot(c, vec3(.3, .59, .11)); c = mix(c, c * c * (3. - 2. * c), .1 + uGr.y); c += (vec3(-.012, .0, .022) * (1. - smoothstep(0., .5, l)) + vec3(.02, .008, -.02) * smoothstep(.45, 1., l)) * (1. - uGr.w); l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.02 + uGr.z);
  vec2 q = vU - .5; c *= 1. - dot(q, q) * .42 * uVig; c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; o = vec4(c, 1.); }`;
