// İlk dakikanın yazısız öğreticisi: yapılacak hareketin tuşu ekranda parlar, oyuncu yapınca kaybolur. Dokunmatikte düğmenin kendisi parlar.
import { uzak } from './cekirdek.js';
import * as G from './oyun.js';
import { sozAcik } from './arayuz.js';
const kut = document.createElement('div'); kut.id = 'ogret'; kut.hidden = true; document.getElementById('hud').append(kut);
const K = (t, s = '') => `<kbd class="${s}">${t}</kbd>`, dusman = (o, r) => G.MOBS.some(m => !m.oldu && m.m && !m.teslim && uzak(m, o) < r);
let ax = null, az = 0, yer = null, sn = '', son = null;
// t: ne zaman gösterilir, b: ne zaman öğrenilmiş sayılır, h: tuş çizimi, d: dokunmatikte parlayan düğme, s: klavyede ayrıca parlayan yer
const ADIM = [
  { t: () => 1, b: o => { ax ??= (az = o.z, o.x); return Math.hypot(o.x - ax, o.z - az) > 4; }, h: `<div class="wasd">${K('W')}<span>${K('A')}${K('S')}${K('D')}</span></div>`, ad: 'Yürü', d: '#cub' },
  { t: (o, e) => e()?.npc, b: o => sozAcik() || o.g.kab, h: '', ad: 'Konuş', d: '#dok [data-b=e]', s: '#etkil' },
  { t: o => (o.g.kab || o.g.i) && dusman(o, 11), b: o => o.oldurme >= 2, h: K('Boşluk', 'uz'), ad: 'Basılı tut, vur', d: '#dok .vur' },
  { t: o => o.oldurme >= 2 && o.bek[0] <= 0 && dusman(o, 7), b: o => o.oldurme >= 2 && o.bek[0] > 1, h: K('1'), ad: 'Beceri', d: '#dok [data-b="0"]', s: '#yuva [data-b="0"]' },
  { t: o => (yer = yer && !yer.yok ? yer : G.GANIMET.find(g => !g.yok && uzak(g, o) < 8)) && !dusman(o, 9) && uzak(yer, o) < 9, b: () => yer?.yok, h: K('Z'), ad: 'Topla', d: '#dok [data-b=e]' },
  { t: o => o.oldurme >= 4 && G.MOBS.some(m => m.sal && !m.sal.v && m.sal.h === o && uzak(m, o) < 4), b: o => o.dod > 0, h: K('Shift', 'uz'), ad: 'Kaçın', d: '#dok [data-b=kac]', kal: 1.2 },
], HEP = (1 << ADIM.length) - 1; let kal = 0;
const kapa = () => { if (sn === '') return; sn = ''; kut.hidden = true; son?.classList.remove('goster'); son = null; };
let kim = null; export function ogretAdim(dt, o, dokun, acik, etk) {
  if (o !== kim) { kim = o; ax = null; yer = null; kapa(); } // karakter değişti
  if (o.ogr === undefined) { o.ogr = o.sure > 30 || o.g.i ? HEP : 0; } document.body.classList.toggle('acemi', !o.g.i && o.ogr !== HEP);
  if (o.ogr === HEP) return kapa(); if (o.sv >= 5) { o.ogr = HEP; return kapa(); }
  let g = -1; for (let i = 0; i < ADIM.length; i++) { if (o.ogr >> i & 1) continue; const a = ADIM[i]; if (a.b(o)) { o.ogr |= 1 << i; if (String(i) === sn) kapa(); continue; } if (g < 0 && a.t(o, etk)) g = i; }
  if (acik || o.oldu) return kapa(); if (g >= 0) kal = ADIM[g].kal || .3; else if ((kal -= dt) > 0) return; if (g < 0) return kapa(); if (String(g) === sn) return;
  kapa(); sn = String(g); const a = ADIM[g]; son = document.querySelector(dokun ? a.d : a.s || '#yok'); son?.classList.add('goster'); if (!dokun && a.h) { kut.innerHTML = a.h + `<b>${a.ad}</b>`; kut.hidden = false; }
}
