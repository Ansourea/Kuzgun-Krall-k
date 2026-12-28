// Bölgenin kendi sesleri: seyrek, kısık ve dövüşte susar. [ses, en az bekleme, en çok bekleme (sn)]
import { rnd, sec, TAU } from './cekirdek.js';
import { YER } from './dunya.js';
import { ses } from './ses.js';
const SESLER = { cayir: [['kus1', 5, 13], ['kus2', 9, 22]], orman: [['kus2', 6, 14], ['guguk', 16, 34], ['dal', 12, 26]], sehir: [['orsuzak', 9, 20], ['kus1', 12, 26]], vadi: [['davul', 14, 30]], mezar: [['karga', 9, 22], ['canuzak', 28, 55]], kule: [['gumbur', 10, 24]], mahzen: [['damla', 3, 9], ['gumbur', 22, 45]] };
const GECE = { cayir: [['cirbocek', 3, 8], ['baykus', 14, 32]], orman: [['baykus', 9, 22], ['cirbocek', 6, 14], ['dal', 12, 26]], sehir: [['cirbocek', 7, 16], ['canuzak', 30, 60]] }; // sayılmayan bölgede gündüzkiler sürer
const bek = {};
export function ortamAdim(dt, bolge, o, savas, gun) { if (savas) return; const L = [...(gun.gece > .5 && GECE[bolge] || SESLER[bolge] || [])]; if (Math.hypot(o.x - YER.gol.x, o.z - YER.gol.z) < YER.gol.r + 14) L.push(['kurbaga', 4, 10]); for (const [ad, a, b] of L) { bek[ad] = (bek[ad] ?? rnd(2, b)) - dt; if (bek[ad] <= 0) { bek[ad] = rnd(a, b); const y = rnd(0, TAU), u = rnd(9, 17); ses(ad, { x: o.x + Math.sin(y) * u, z: o.z + Math.cos(y) * u }); } } }
