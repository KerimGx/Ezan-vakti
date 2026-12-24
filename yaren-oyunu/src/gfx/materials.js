// Oyunun ortak görünümü: yumuşak rampalı ışık, kenar ışığı, boyalı gölge, renk dalgası, yönlü sis
import * as THREE from 'three';
export const U = {
  uTime: { value: 0 },
  uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
  uSunCol: { value: new THREE.Color(1, 0.95, 0.85) },
  uFogA: { value: new THREE.Color('#cfe6f2') },
  uFogB: { value: new THREE.Color('#ffe2b8') },
  uFogP: { value: new THREE.Vector4(18, 90, 2, 0.12) }, // yakın, uzak, taban yükseklik, yükseklik yoğunluğu
  uRim: { value: new THREE.Color('#fff2d8') },
  uRimP: { value: 0.38 },
  uWave: { value: new THREE.Vector4(0, 0, 9999, 1) }, // merkez xz, yarıçap (renkli bölge), dışarıdaki doygunluk kaybı
  uPlayer: { value: new THREE.Vector3() },
  uSer: { value: new THREE.Vector4(0, 0, 0, 0) },
  uWind: { value: 1 },
  uGece: { value: 0 },
  uLamp: { value: new THREE.Vector4(0, 0, 0, 0) },
  uLampCol: { value: new THREE.Color('#ffc873') },
};
export const glCommon = /* glsl */ `
uniform float uTime; uniform vec3 uSun, uSunCol, uFogA, uFogB, uRim, uLampCol; uniform float uRimP, uGece; uniform vec4 uFogP, uWave, uLamp;
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }
vec3 waveSat(vec3 c, vec3 wp){
  float d=length(wp.xz-uWave.xy), n=vnoise(wp.xz*.35)*3.;
  float k=smoothstep(uWave.z-3.,uWave.z+1.,d+n)*uWave.w; if(k<=0.) return c;
  float l=dot(c,vec3(.3,.59,.11)); vec3 g=mix(vec3(l),vec3(.42,.43,.55)*(l*1.55+.05),.6);
  c=mix(c,g,k*.86); float ring=smoothstep(2.2,0.,abs(d+n-uWave.z))*step(uWave.z,900.)*step(.5,uWave.z); return c+uLampCol*ring*mix(.1,1.1,smoothstep(9.,16.,uWave.z));
}
vec3 atmos(vec3 c, vec3 wp, vec3 cam){
  vec3 v=wp-cam; float d=length(v); v/=d; float f=smoothstep(uFogP.x,uFogP.y,d); f*=f*.35+.65;
  float h=exp(-max(wp.y-uFogP.z,0.)*.35)*uFogP.w*smoothstep(4.,40.,d);
  float s=pow(max(dot(v,uSun),0.),5.); vec3 fc=mix(uFogA,uFogB,s*.85); return mix(c,fc,clamp(max(f,h),0.,1.));
}
vec3 lampLight(vec3 base, vec3 wp, vec3 n){ if(uLamp.w<=0.) return vec3(0.); vec3 l=uLamp.xyz-wp; float d=length(l); float a=max(0.,1.-d/uLamp.w); return base*uLampCol*a*a*(.35+.65*max(0.,dot(n,l/d)))*2.6; }
`;
let keyN = 0;
/** Ortak malzeme. o: { attr:'acol' | 'vcol' | null, map, inst, sway, extraV, extraF, side, transparent, creature } */
export function toon(o = {}) {
  const m = new THREE.MeshLambertMaterial({
    color: o.color || '#ffffff',
    map: o.map || null,
    side: o.side ?? THREE.FrontSide,
    transparent: !!o.transparent,
    alphaTest: o.alphaTest || 0,
    vertexColors: false,
    depthWrite: o.depthWrite ?? true,
  });
  const L = (m.userData.u = {
    uFlash: { value: new THREE.Vector4(1, 1, 1, 0) },
    uHue: { value: 0 },
    uMist: { value: 0 },
    uDiss: { value: 0 },
    uGlow: { value: 1 },
    ...(o.uniforms || {}),
  });
  const key = 'toon' + JSON.stringify([o.attr, !!o.map, o.sway, o.creature, o.key || 0, o.decal, o.flatN]) + (o.extraV || '').length + (o.extraF || '').length;
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, L);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
      varying vec3 vWP; varying vec3 vWN; ${o.attr ? 'attribute vec4 acol; attribute vec4 aux; varying vec4 vCol; varying vec4 vAux;' : ''}
      uniform float uTime; uniform float uWind; uniform vec3 uPlayer; ${o.declV || ''}
      ${o.decal ? 'attribute vec2 dcell; attribute vec2 duv; uniform vec4 uCells; varying vec2 vDuv;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      ${o.attr ? 'vCol=acol; vAux=aux;' : ''}
      ${o.decal ? 'float dc=dcell.y<.5?uCells.x:(dcell.y<1.5?uCells.y:0.); vDuv=vec2((dc+.02+duv.x*.96)/5.,1.-(dcell.x+1.-(.02+duv.y*.96))/uCells.z);' : ''}
      ${
        o.sway
          ? `{ vec3 ip=vec3(0.);
        #ifdef USE_INSTANCING
          ip=instanceMatrix[3].xyz;
        #endif
        float w=${o.sway === 'aux' ? 'aux.z' : 'max(0.,position.y)'}; float ph=ip.x*.5+ip.z*.37+position.x*.6; transformed.x+=(sin(uTime*1.7+ph)*.06+sin(uTime*3.1+ph*2.)*.025)*w*uWind; transformed.z+=cos(uTime*1.4+ph)*.045*w*uWind; }`
          : ''
      }
      ${o.extraV || ''}`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      { vec4 wpp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wpp=instanceMatrix*wpp;
        #endif
        vWP=(modelMatrix*wpp).xyz; vWN=inverseTransformDirection(transformedNormal,viewMatrix); }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      ${glCommon} varying vec3 vWP; varying vec3 vWN; uniform vec4 uFlash; uniform float uHue,uMist,uDiss,uGlow; ${o.attr ? 'varying vec4 vCol; varying vec4 vAux;' : ''} ${o.declF || ''}
      ${o.decal ? 'uniform sampler2D uAtlas; varying vec2 vDuv;' : ''}
      vec3 hueRot(vec3 c,float a){ const vec3 k=vec3(.57735); float ca=cos(a); return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca); }`,
      )
      .replace(
        '#include <lights_lambert_pars_fragment>',
        THREE.ShaderChunk.lights_lambert_pars_fragment.replace(
          'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
          'float dotNL = smoothstep(-.28,.62,dot( geometryNormal, directLight.direction ));',
        ),
      )
      .replace(
        '#include <color_fragment>',
        `
      ${o.attr ? 'vec3 vc=pow(max(vCol.rgb,0.),vec3(2.2)); diffuseColor.rgb*=vc;' : ''}
      ${o.decal ? 'vec4 dt=texture2D(uAtlas,vDuv); if(dt.a<.02) discard; diffuseColor=vec4(dt.rgb/max(dt.a,.001),dt.a);' : ''}
      ${o.extraF || ''}
      ${
        o.creature
          ? `if(uHue!=0.) diffuseColor.rgb=max(hueRot(diffuseColor.rgb,uHue),0.);
      if(uDiss>0.){ float n=vnoise(vWP.xz*9.+vWP.y*7.)*.6+vnoise(vWP.xy*17.)*.4; if(n<uDiss) discard; }`
          : ''
      }`,
      )
      .replace('#include <normal_fragment_begin>', o.upN ? 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;' : '#include <normal_fragment_begin>')
      .replace(
        '#include <opaque_fragment>',
        `
      { vec3 N=normalize(vWN), V=normalize(cameraPosition-vWP); ${o.upN ? '' : 'if(!gl_FrontFacing) N=-N;'} vec3 base=diffuseColor.rgb;
        ${
          o.attr
            ? `float ao=vAux.x; outgoingLight*=mix(vec3(.42,.34,.5),vec3(1.),ao);
        float gl=vAux.y; if(gl>.01){ vec3 H=normalize(V+uSun); float sp=pow(max(dot(N,H),0.),mix(18.,90.,gl)); outgoingLight+=uSunCol*sp*gl*.75; outgoingLight+=mix(uFogA,uFogB,N.y*.5+.5)*gl*.1; }`
            : 'float ao=1.;'
        }
        outgoingLight+=lampLight(base,vWP,N);
        ${o.noRim ? '' : 'float rim=pow(1.-max(dot(N,V),0.),2.6)*smoothstep(-.35,.6,N.y+dot(N,uSun)*.5); outgoingLight+=uRim*rim*uRimP*(base*.75+.25)*ao;'}
        ${o.attr ? 'outgoingLight=mix(outgoingLight,base*1.35+base*base*.5,vCol.a*uGlow);' + (o.creature ? '' : ' if(vAux.w>.01) outgoingLight=mix(outgoingLight,mix(base*1.15,vec3(1.,.56,.16),.66)*1.25,vAux.w*uGece);') : ''}
        ${
          o.creature
            ? `if(uMist>0.){ float n=vnoise(vWP.xy*4.+vec2(uTime*.35,uTime*.5))*.6+vnoise(vWP.zy*7.-uTime*.4)*.4; float l=dot(outgoingLight,vec3(.33)); vec3 mc=mix(vec3(.05,.02,.12),vec3(.42,.2,.72),l*1.3); outgoingLight=mix(outgoingLight,mc,uMist*(.52+.4*n)); outgoingLight+=vec3(.55,.2,1.)*pow(1.-max(dot(N,V),0.),3.)*uMist*.9; }
        if(uDiss>0.) outgoingLight+=uLampCol*2.*uDiss;`
            : ''
        }
        ${o.noWave ? '' : 'outgoingLight=waveSat(outgoingLight,vWP);'}
        outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
        ${o.finalF || ''}
        ${o.noFog ? '' : 'outgoingLight=atmos(outgoingLight,vWP,cameraPosition);'}
      }
      #include <opaque_fragment>`,
      );
  };
  return m;
}
