// Gün döngüsü ve fener ışığı: soğuk taş, sıcak kor. Saat oynama süresinden gelir, kayda bir şey yazılmaz.
import { T, clamp, lerp, RUZGAR } from './cekirdek.js';
import { sahne, MESALE, mahzende } from './dunya.js';
// dakika olarak: gündüz, akşam, gece, sabah
const EVRE = [7.5, 1.6, 3.2, 1.7], TUR = EVRE.reduce((a, b) => a + b), BAS = 1;
export const GUN = { gece: 0, alaca: 0, cam: null };
const yum = u => u * u * (3 - 2 * u);
export function gunAdim(sure, ic) { // sure: saniye; null = menü (akşamüstü)
  if (sure === null) { GUN.gece = .42; GUN.alaca = .5; return; }
  let d = (sure / 60 + BAS) % TUR, g = 0, a = 0; if (d < EVRE[0]) g = 0; else if ((d -= EVRE[0]) < EVRE[1]) { g = yum(d / EVRE[1]); a = Math.sin(d / EVRE[1] * Math.PI); } else if ((d -= EVRE[1]) < EVRE[2]) g = 1; else { d = (d - EVRE[2]) / EVRE[3]; g = 1 - yum(d); a = Math.sin(d * Math.PI) * .8; }
  GUN.gece = ic ? 0 : g; GUN.alaca = ic ? 0 : a;
}
// En yakın iki meşale gerçekten aydınlatır; sayı sabit kalır ki boyalar yeniden derlenmesin
const FEN = [0, 1].map(() => { const l = new T.PointLight(0xff9440, 0, 19, 1.5); l.k = null; l.g = 0; sahne.add(l); return l; });
const N = 160, P = new Float32Array(N * 3), B = new Float32Array(N), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('b', new T.BufferAttribute(B, 1)); geo.setDrawRange(0, 0);
const hm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { g: { value: 0 }, h: { value: 700 }, t: RUZGAR.t }, vertexShader: 'attribute float b;uniform float h,t,g;varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float u=-p.z;p.xyz*=1.-min(.5,u*.2)/max(u,.1);gl_Position=projectionMatrix*p;gl_PointSize=clamp(b*3.4*h/u,3.,h*.45);a=(.93+.07*sin(t*9.+position.x*7.))*smoothstep(1.,5.,u)*exp(-u*.006);}', fragmentShader: 'uniform float g;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-r),2.6);gl_FragColor=vec4(vec3(1.,.5,.17)*k*a*(.16+.52*g),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
const hal = new T.Points(geo, hm); hal.frustumCulled = false; hal.renderOrder = 4; sahne.add(hal);
let bt = 0;
export function fenerAdim(dt, x, z, yuk, acik) {
  const ic = mahzende(x), g = ic ? .8 : GUN.gece; hm.uniforms.g.value = g; hm.uniforms.h.value = yuk; if (GUN.cam) GUN.cam.emissiveIntensity = 2.7 * GUN.gece;
  if ((bt -= dt) < 0) { bt = .4; const n = Math.min(N, MESALE.length); for (let i = 0; i < n; i++) { const m = MESALE[i]; P[i * 3] = m[0]; P[i * 3 + 1] = m[1] + .15; P[i * 3 + 2] = m[2]; B[i] = .7 + (m[3] || 1) * .35; } geo.setDrawRange(0, n); geo.attributes.position.needsUpdate = geo.attributes.b.needsUpdate = true;
    const L = MESALE.map(m => [Math.hypot(m[0] - x, m[2] - z), m]).filter(m => m[0] < 34).sort((a, b) => a[0] - b[0]).slice(0, 2).map(m => m[1]); fenerAdim.L = L; }
  const L = fenerAdim.L || []; FEN.forEach((l, i) => { l.visible = acik; const tut = l.k && L.includes(l.k); l.g = clamp(l.g + (tut ? dt : -dt) * 1.8, 0, 1); if (!tut && l.g <= 0) { l.k = L.find(m => m !== FEN[1 - i].k) || null; if (l.k) l.position.set(l.k[0], l.k[1] + .5, l.k[2]); }
    l.intensity = l.g * lerp(5, 32, g) * (.92 + .08 * Math.sin(RUZGAR.t.value * 11 + i * 2) * Math.sin(RUZGAR.t.value * 5.3)); });
}
