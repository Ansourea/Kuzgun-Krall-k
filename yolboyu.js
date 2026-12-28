// Yol boyu: kavşak tabelaları ve küçük hikâye noktaları. Hepsi yolun ağaçsız kenarında durur.
import { T } from './cekirdek.js';
import { sahne, zemin, koy, kutu, silindir, direk, duvar, MESALE } from './dunya.js';
// [x, z, [[yazı, gösterdiği x, z], …]]
const TABELA = [
  [5, 86, [['Köy', 2, 236], ['Batı Ormanı', -160, 110], ['Ork Vadisi', 160, 110]]],
  [-3.6, 145.5, [['Kuzgunhisar', 0, 78], ['Köy', 0, 236], ['Batı Ormanı', -90, 160]]],
  [4.6, 164, [['Köy', 0, 236], ['Ork Vadisi', 90, 150]]],
  [-161, 37.6, [['Kuzgunhisar', -88, 4], ['Haydut Kampı', -215, 52], ['Mezarlık', -190, -40]]],
  [-212, 48, [['Haydut Kampı', -262, 70], ['Kuzgunhisar', -165, 34], ['Köy', -160, 110]]],
  [166, 32.6, [['Kuzgunhisar', 88, 4], ['Ork Kampı', 220, 52], ['İblis Kuleleri', 196, -50]]],
  [217, 47.6, [['Ork Kampı', 268, 78], ['Kuzgunhisar', 170, 30], ['Köy', 160, 110]]],
  [-186.4, -187, [['Yıkık Kilise', -222, -250], ['Mahzen', -160, -208], ['Batı Ormanı', -178, -120]]],
];
const YZ = [...new Set(TABELA.flatMap(t => t[2].map(l => l[0])))], GN = 512, YK = 80;
function tahta() { const c = document.createElement('canvas'); c.width = GN * 2; c.height = 1024; const x = c.getContext('2d'); YZ.forEach((y, i) => { for (const s of [0, 1]) { x.save(); x.translate(s * GN, i * YK); if (s) { x.translate(GN, 0); x.scale(-1, 1); } x.beginPath(); x.moveTo(6, 8); x.lineTo(440, 6); x.lineTo(504, 40); x.lineTo(440, 74); x.lineTo(6, 72); x.closePath(); x.fillStyle = '#7a5836'; x.fill(); x.clip(); for (let k = 0; k < 26; k++) { x.strokeStyle = `rgba(${k % 2 ? '40,24,12' : '190,150,100'},.16)`; x.lineWidth = 1 + k % 3; const q = (k * 37 % 78); x.beginPath(); x.moveTo(0, q); x.bezierCurveTo(150, q + k % 5 - 2, 330, q - k % 7 + 3, 512, q); x.stroke(); } x.restore(); x.font = '700 46px "Alegreya Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1e1108'; x.fillText(y, s * GN + (s ? 250 : 262), i * YK + 42, 350); } }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export function yolBoyuKur() {
  const P = [], N = [], U = [], I = []; for (const [x, z, L] of TABELA) { const y = zemin(x, z); kutu('MI_WoodTrim', x - .09, y - .5, z - .09, x + .09, y + 2.75, z + .09, { uo: .3 }); direk(x, z, .22, 3);
    L.forEach(([yz, hx, hz], k) => { const d = Math.hypot(hx - x, hz - z), a = (hx - x) / d, b = (hz - z) / d, h = y + 2.42 - k * .42, i = YZ.indexOf(yz), v0 = 1 - i * YK / 1024, v1 = 1 - (i + 1) * YK / 1024, w = 1.95, q = .3; for (const s of [1, -1]) { // yazı iki yüzde de düz okunur, ok hep hedefi gösterir
      const nx = -b * s, nz = a * s, o = P.length / 3, A = -.14, B = w - .14, u0 = s > 0 ? 0 : 1, u1 = s > 0 ? .5 : .5; for (const [t, e, u, v] of [[A, -q / 2, u0, v1], [B, -q / 2, u1, v1], [B, q / 2, u1, v0], [A, q / 2, u0, v0]]) { P.push(x + a * t + nx * .02, h + e, z + b * t + nz * .02); N.push(nx, 0, nz); U.push(u, v); } I.push(...(s > 0 ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); } }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tahta(), alphaTest: .5, roughness: .9 })); m.castShadow = true; m.matrixAutoUpdate = false; sahne.add(m); document.fonts?.load('700 46px "Alegreya Sans"').then(() => { m.material.map.dispose(); m.material.map = tahta(); }).catch(() => { }); // yazı tipi geç gelirse yeniden yazılır
  const k = (ad, x, z, a = 0, s = 1, y = 0) => koy(ad, x, zemin(x, z) + y, z, a, s);
  { // soyulmuş kervan: batı yolunda, haydutlara yaklaşırken
    k('Prop_Wagon', -121, 11.4, 2.5); direk(-121, 11.4, 1.3); k('Crate_Wooden', -118.4, 11.8, .4, 1.2); k('Crate_Wooden', -123.8, 11.6, 1.1, 1.2); k('Barrel', -117.2, 11.2, .8); k('Bag', -119.6, 9.8, 2, 1.3); k('Vase_4', -124.6, 10.4, 0, 1.2); }
  { // karakol: doğu yolunda, vadiye girmeden
    const x = 138, z = 10.6; k('WeaponStand', x, z, 2.6, 1.2); k('Crate_Metal', x + 2.4, z + 1.2, .3, 1.2); k('Bench', x - 2.6, z - .6, 2.7, 1.1); k('Dummy', x + 4.6, z + 2.2, 3.4); direk(x, z, .7); direk(x + 4.6, z + 2.2, .4); const y = zemin(x - 4.6, z - 1.6); kutu('MI_WoodTrim', x - 4.7, y - .4, z - 1.7, x - 4.5, y + 4.4, z - 1.5, { uo: .3 }); koy('Banner_1_Cloth', x - 4.6, y + 4.1, z - 1.85, Math.PI, 1.5); direk(x - 4.6, z - 1.6, .25); koy('Torch_Metal', x - 4.6, y + 1.7, z - 1.74, Math.PI, 1.3); MESALE.push([x - 4.6, y + 2.32, z - 2.16]); }
  { // yol sunağı: mezarlığa giderken son dua yeri
    const x = -188.2, z = -76, y = zemin(x, z); kutu('MI_RockTrim', x - .8, y - .5, z - .55, x + .8, y + .55, z + .55, { uo: .3, renk: 0xc0c4bc }); kutu('MI_RockTrim', x - .45, y + .5, z - .3, x + .45, y + 2.1, z + .3, { uo: .3, renk: 0xb0b4ac }); duvar(x, z, .8, .55, 0, 2); for (const [a, b] of [[-1.3, .7], [1.4, .5], [-1.1, -.9]]) k('CandleStick_Stand', x + a, z + b, a, 1); k('Vase_2', x + .6, z + 1, 0, 1); k('Flower_3_Group', x - .3, z + 1.1, 1, .8); }
  { // yanmış ileri karakol: iblis kulelerine giderken
    const g2 = { uo: .36, renk: 0x6a5a54 }, x = 184.6, z = -96; [[-1.6, 2.6], [-.5, 1.5], [.6, .8], [1.7, 1.9]].forEach(([a, h], i) => { const y = zemin(x, z + a * 1.5); kutu('MI_Brick', x - .45, y - .6, z + a * 1.5 - .8, x + .45, y + h, z + a * 1.5 + .8, { ...g2, a: (i % 2 ? .05 : -.04) }); }); duvar(x, z, .5, 3.4, 0, 2.6); k('Cage_Small', x + 1.8, z + 3.6, .5, 1.2); k('Crate_Metal', x + 1.4, z - 3.6, .8, 1.1); }
  { // köy yolunda dinlenme yeri
    k('Bench', 5.4, 121, -1.5, 1.2); k('Barrel_Apples', 5.6, 123.2, 0, 1); k('FarmCrate_Carrot', 5.2, 119, .3, 1.1); direk(5.5, 121, .6); direk(5.6, 123.2, .5); }
}
