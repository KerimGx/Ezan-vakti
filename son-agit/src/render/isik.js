// Ortak ışık: pişirilmiş meşale haritası + az sayıda hareketli ışık + kasvet (oyuncudan uzaklaştıkça kararma)
import * as THREE from 'three';
export const ND = 6;
const v4 = () => new THREE.Vector4(0, -99, 0, 1), v3 = () => new THREE.Vector3();
export const LU = { uLM: { value: null }, uLMs: { value: 1 }, uLamp: { value: new THREE.Color(1, .6, .3) }, uTorch: { value: new THREE.Color(1, .5, .2) }, uFl: { value: new THREE.Vector2(1, 1) }, uDP: { value: Array.from({ length: ND }, v4) }, uDC: { value: Array.from({ length: ND }, v3) }, uPl: { value: v3() }, uCd: { value: new THREE.Vector3(.5, .7, .5) }, uGl: { value: new THREE.Color(0, 0, 0) }, uGr: { value: new THREE.Vector2(10, 18) } };
export const L_VERT = 'varying vec3 vWP;\n';
export const L_VEND = `{vec4 w4=vec4(transformed,1.);
#ifdef USE_INSTANCING
w4=instanceMatrix*w4;
#endif
vWP=(modelMatrix*w4).xyz;}
`;
export const L_FRAG = `varying vec3 vWP;uniform sampler2D uLM;uniform float uLMs;uniform vec3 uLamp,uTorch,uPl,uCd,uGl;uniform vec2 uFl,uGr;uniform vec4 uDP[${ND}];uniform vec3 uDC[${ND}];
vec3 isik(vec3 n,vec3 wv,vec3 alb,vec3 spc,float gl,vec2 off,vec4 lm){
vec2 dr=lm.ba*2.-1.;vec3 ld=normalize(vec3(dr.x*1.6,.5,dr.y*1.6));float nl=max(0.,dot(n,ld)*.72+.28);vec3 li=uLamp*lm.r*lm.r*uFl.x+uTorch*lm.g*lm.g*uFl.y;float sh=mix(8.,56.,gl);
vec3 c=li*(nl*alb+spc*pow(max(0.,dot(n,normalize(ld+wv))),sh));
for(int i=0;i<${ND};i++){vec3 d=uDP[i].xyz-vWP;float r2=dot(d,d),q=r2*uDP[i].w*uDP[i].w;if(q<1.){float a=1.-q;a=a*a/(1.+q*5.);vec3 l=d*inversesqrt(r2+1e-4);c+=uDC[i]*a*(max(0.,dot(n,l)*.8+.2)*alb+spc*pow(max(0.,dot(n,normalize(l+wv))),sh));}}
float mx=max(c.r,max(c.g,c.b));return c/(1.+.34*max(0.,mx-.5));}
vec3 kasvet(vec3 c){float d=distance(vWP.xz,uPl.xz);return mix(c,uGl,smoothstep(uGr.x,uGr.y,d)*.94);}
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float d4(vec2 a){return b2(.5*a)*.25+b2(a);}
void perde(){vec3 q=vWP-uPl-vec3(0.,.5,0.);float a=dot(q,uCd);if(a>.9){float p=length(q-uCd*a);float k=smoothstep(1.1,2.3,p)+smoothstep(1.6,.9,a);if(d4(gl_FragCoord.xy)>k-.02)discard;}}
`;
export const wnorm = 'normalize((vec4(normal,0.)*viewMatrix).xyz)';
