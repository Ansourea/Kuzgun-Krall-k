// Yerdeki işaretler tek çizimde: uzaktaki düşman ve dostun halkası, vuruş uyarısı, ilk görevlerde yol okları
import { T, clamp, uzak } from './cekirdek.js';
import { sahne, zemin, mahzende } from './dunya.js';
import { yolBul } from './yol.js';
const N = 220, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
const at = (ad, n) => { const a = new T.InstancedBufferAttribute(new Float32Array(N * n), n); a.setUsage(T.DynamicDrawUsage); g.setAttribute(ad, a); return a; }, iP = at('iP', 4), iC = at('iC', 4), iS = at('iS', 4); // yer+yarıçap, renk+görünürlük, açı+eğim+tür
const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: 'attribute vec4 iP,iC,iS;varying vec2 q;varying vec4 c;varying float k;void main(){float s=sin(iS.x),o=cos(iS.x);vec2 l=position.xz*iP.w;vec2 w=vec2(l.x*o+l.y*s,-l.x*s+l.y*o);vec4 p=viewMatrix*vec4(iP.x+w.x,iP.y+.09+w.x*iS.y+w.y*iS.z,iP.z+w.y,1.);gl_Position=projectionMatrix*p;p.z+=min(iS.w>0.?.9:.7,-p.z*.3);vec4 o2=projectionMatrix*p;gl_Position.z=o2.z/o2.w*gl_Position.w;/* otun önüne al */q=position.xz;c=iC;k=iS.w;}',
  fragmentShader: `varying vec2 q;varying vec4 c;varying float k;void main(){float r=length(q),a;
    if(k<0.){float y=q.y+abs(q.x)*.75;a=smoothstep(.0,.12,y)*smoothstep(.62,.5,y)*smoothstep(.85,.7,abs(q.x));}
    else if(k==0.)a=smoothstep(.8,.9,r)*smoothstep(1.,.94,r)+.16*smoothstep(1.,.3,r);
    else{float e=abs(atan(q.x,q.y)),d=smoothstep(1.,.96,e)*smoothstep(1.,.97,r);a=d*(.22+.5*smoothstep(k+.02,k-.02,r)+.5*smoothstep(.9,.96,r));}
    if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);\n#include <colorspace_fragment>\n}` });
const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; sahne.add(mesh);
let n = 0; const koy = (x, z, r, R, G, B, a, aci = 0, tur = 0) => { if (n >= N || a < .02) return; const y = zemin(x, z), i = n++; iP.setXYZW(i, x, y, z, r); iC.setXYZW(i, R, G, B, a); iS.setXYZW(i, aci, zemin(x + .5, z) - zemin(x - .5, z), zemin(x, z + .5) - zemin(x, z - .5), tur); };
const yum = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
let yol = null, hx = 0, hz = 0, yt = 0, akis = 0;
export function belirginAdim(dt, G, o, gece, hedef) { // hedef: ilk görevlerin yol gösterdiği nokta ya da null
  n = 0; const k = .55 + .35 * gece;
  for (const b of G.MOBS) { if (!b.m || b.oldu || b.teslim || b.ud > 80) continue; const s = b.sal; if (s && !s.v && s.h === o && s.vur) { if (!b.d.uzak) koy(b.x, b.z, b.d.menzil + 1.1, 1, .16, .04, .6, b.a, clamp(s.t / s.vur, .03, 1)); else koy(b.x, b.z, b.r + .7, 1, .45, .08, .9); continue; } koy(b.x, b.z, b.r + .45, .95, .16, .08, b === o.hedef ? .85 : k * yum(9, 17, b.ud) * (1 - yum(62, 80, b.ud))); }
  for (const p of G.NPC) if (p.m && !p.gizli) { const u = uzak(p, o); if (u < 70) koy(p.x, p.z, .75, 1, .72, .25, k * yum(8, 16, u) * (1 - yum(55, 70, u))); }
  for (const p of G.GANIMET) if (!p.yok) { const u = uzak(p, o); if (u < 70) { const [r, g, b] = p.rk; koy(p.x, p.z, p.sut ? .62 : .45, r, g, b, (p.sut ? .85 : .6) * (1 - yum(55, 70, u))); } } // yere düşenler
  for (const p of G.SEYLER) { const u = uzak(p, o); if (u < 80 && p.isik !== 0) koy(p.x, p.z, p.r + .35, 1, .74, .28, .8 * (1 - yum(62, 80, u))); } // toplanacak ve kullanılacak şeyler
  if (hedef && !mahzende(o.x)) { yt -= dt; akis = (akis + dt * 1.1) % 1.6;
    if (yt <= 0) { let y = 1e9; if (yol) for (let i = 1; i < yol.length; i++) { const [ax, az] = yol[i - 1], [bx, bz] = yol[i], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, u = clamp(((o.x - ax) * (bx - ax) + (o.z - az) * (bz - az)) / l, 0, 1), q = Math.hypot(ax + (bx - ax) * u - o.x, az + (bz - az) * u - o.z); if (q < y) { y = q; yol.i = i; yol.u = u; } } yt = .3; if (y > 6 || Math.hypot(hedef.x - hx, hedef.z - hz) > 7) { hx = hedef.x; hz = hedef.z; yol = [[o.x, o.z], ...yolBul(o.x, o.z, hx, hz)]; yol.i = 1; yol.u = 0; yt = 1.5; } }
    if (yol && Math.hypot(hx - o.x, hz - o.z) > 5) { let s = 1.8 + akis, t = 0; for (let i = yol.i; i < yol.length && s < 20; i++) { let [ax, az] = yol[i - 1]; const [bx, bz] = yol[i]; if (i === yol.i) { ax += (bx - ax) * yol.u; az += (bz - az) * yol.u; } const l = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az); for (; s < t + l && s < 20; s += 1.6) { const u = (s - t) / l; koy(ax + (bx - ax) * u, az + (bz - az) * u, .42, 1, .58, .1, .8 * yum(1.8, 3.4, s) * (1 - yum(13, 20, s)), a, -1); } t += l; } } } else yol = null;
  g.instanceCount = n; iP.needsUpdate = iC.needsUpdate = iS.needsUpdate = true;
}
