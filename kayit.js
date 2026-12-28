// Kayıt: sürüm, doğrulama, onarım ve yedek. Three.js ve ekran bilmez; tarayıcısız da çalışır.
// Üç yer kullanılır: asıl kayıt, son sağlam yedek, bozuk bulunan kayıtların ham hali (en çok üç).
import { ESYA, SINIF, MOB, METIN, GOREV, YAN, EFSUN, RUH, BIYO, SV_MAX } from './veri.js';

export const SURUM = 1;
export const ANAHTAR = 'kuzgun2-kayit', YEDEK = 'kuzgun2-kayit-yedek', BOZUK = 'kuzgun2-kayit-bozuk';
const YEDEK_ARA = 5 * 60e3, SINIR = 372, SLOT = ['silah', 'zirh', 'migfer', 'kalkan', 'kolye', 'cizme'];

// GOC[n]: n. sürümdeki karakteri n+1. sürüme çevirir. Sürümü yazılmamış eski kayıtlar 0 sayılır.
const GOC = [k => k];

// ================= ilk haller
export function yeniOyuncu(sinif, ad) {
  return {
    sinif, ad, sv: 1, xp: 0, altin: 100, x: 0, z: 92, a: Math.PI, hp: 1, mp: 1,
    stat: { guc: 3, can: 3, cev: 3, zek: 3 }, puan: 0, bp: 1, bec: [0, 0, 0, 0],
    env: [{ id: 'can', n: 10 }, { id: 'mana', n: 5 }],
    giy: { silah: { id: SINIF[sinif].sil + '0', art: 0 }, zirh: { id: 'zirh0', art: 0 } },
    g: { i: 0, kab: 0, ad: 0, s: 0 }, y: {}, biyo: { i: 0, n: 0 }, kal: {}, av: null, at: 0, olum: 0, oldurme: 0, sure: 0, oto: 1,
  };
}
export const bosDevam = () => ({
  s: { metin: 0, boss: 0, art: 0, gun: 0, seri: 0, satis: 0, ilk: 0, bolge: {} }, al: {}, unvan: '', koz: {}, sans: {},
  gun: { g: 0, L: [] }, yol: { tip: '', ac: {} }, at: 'doru', atlar: ['doru'], pel: '', pelr: [], bas: {},
  vit: { t: -1, L: [] }, tez: [], der: 0, derS: 0,
});
export const bosGunluk = () => ({ sv: {}, ka: {}, ha: {}, ol: {}, bos: 0, olay: [0, 0], dov: [0, 0], ur: 0 });

// ================= parça denetimi
const nesneMi = v => !!v && typeof v === 'object' && !Array.isArray(v);
const sayi = v => typeof v === 'number' && Number.isFinite(v);
const tur = v => Array.isArray(v) ? 'dizi' : v === null ? 'bos' : typeof v;
const tam = (v, a, b, ilk) => sayi(v) ? Math.max(a, Math.min(b, Math.floor(v))) : ilk;
const var_ = (t, k) => typeof k === 'string' && Object.hasOwn(t, k);
const OZ = new Set([...EFSUN, ...RUH].map(e => e[0]));
const ozler = L => (Array.isArray(L) ? L : []).filter(q => Array.isArray(q) && OZ.has(q[0]) && sayi(q[1]));

// Eksik ya da türü yanlış alanları ilk haliyle doldurur; bilmediği fazladan alanlara dokunmaz
export function tamamla(ilk, v) {
  if (!nesneMi(v)) return ilk;
  const r = { ...v };
  for (const k in ilk) {
    if (nesneMi(ilk[k])) r[k] = tamamla(ilk[k], v[k]);
    else if (tur(v[k]) !== tur(ilk[k])) r[k] = ilk[k];
  }
  return r;
}
export function esyaOnar(e) {
  if (!nesneMi(e) || !var_(ESYA, e.id)) return null;
  if (ESYA[e.id].yig) { const n = tam(e.n, 0, 1e6, 1); return n ? { ...e, n } : null; }
  return { ...e, art: tam(e.art, 0, 9, 0), ef: ozler(e.ef), ruh: ozler(e.ruh) };
}
const gorevOnar = (t, adim) => {
  const r = { ...t, kab: t.kab ? 1 : 0, ad: tam(t.ad, 0, 99, 0), s: tam(t.s, 0, 1e6, 0) };
  if ('al' in r && !Array.isArray(r.al)) r.al = [];
  if (!r.bit && r.ad >= adim) r.ad = r.s = 0;
  return r;
};
const sayilar = o => Object.fromEntries(Object.entries(nesneMi(o) ? o : {}).filter(e => sayi(e[1])));

// Dönen: { k: karakter ya da null, not: oyuncuya söylenecekler }
export function onar(ham) {
  const not = [];
  if (!nesneMi(ham) || !var_(SINIF, ham.sinif)) return { k: null, not: ['okunamadı'] };
  let v = ham;
  for (let s = tam(ham.sr, 0, 1e6, 0); s < SURUM; s++) v = GOC[s](v);
  const ilk = yeniOyuncu(v.sinif, 'Kahraman');
  if (['stat', 'bec', 'env', 'giy', 'g', 'sv'].some(a => tur(v[a]) !== tur(ilk[a]))) not.push('eksik bilgiler tamamlandı');
  const k = tamamla({ ...ilk, giy: null, av: null }, { ...v, giy: null, av: null });
  k.ad = k.ad.slice(0, 16) || 'Kahraman';
  k.sv = tam(k.sv, 1, SV_MAX, 1);
  for (const a of ['xp', 'altin', 'puan', 'bp', 'olum', 'oldurme', 'sure', 'hp', 'mp']) k[a] = Math.max(0, k[a]);
  k.bec = ilk.bec.map((_, i) => tam(k.bec[i], 0, 999, 0));
  if (Math.abs(k.x) > SINIR || Math.abs(k.z) > SINIR) { k.x = ilk.x; k.z = ilk.z; }

  let atilan = 0;
  k.env = k.env.map(e => { const y = esyaOnar(e); if (e && !y) atilan++; return y; });
  k.giy = {};
  for (const t of SLOT) {
    const e = nesneMi(v.giy) ? v.giy[t] : null, y = esyaOnar(e);
    if (y && ESYA[y.id].tip === t && (t !== 'silah' || ESYA[y.id].sil === SINIF[k.sinif].sil)) k.giy[t] = y;
    else {
      if (y) k.env.push(y); else if (e) atilan++; // yanlış yere takılı eşya çantaya döner
      if (nesneMi(v.giy) && v.giy[t] === null) k.giy[t] = null; // oyuncu kendisi çıkarmış
      else if (ilk.giy[t]) k.giy[t] = esyaOnar(ilk.giy[t]);
    }
  }

  k.g.i = tam(k.g.i, 0, GOREV.length, 0);
  k.g = gorevOnar(k.g, GOREV[k.g.i]?.adim.length ?? 1);
  k.y = Object.fromEntries(Object.entries(k.y).filter(([id, t]) => nesneMi(t) && YAN.some(y => y.id === id)).map(([id, t]) => [id, gorevOnar(t, YAN.find(y => y.id === id).adim.length)]));
  k.biyo = { ...k.biyo, i: tam(k.biyo.i, 0, BIYO.length, 0), n: tam(k.biyo.n, 0, 1e6, 0) };
  k.kal = sayilar(k.kal);
  const av = v.av;
  k.av = nesneMi(av) && (var_(MOB, av.t) || var_(METIN, av.t)) && ['n', 's', 'xp', 'al'].every(a => sayi(av[a])) ? av : null;
  if (!sayi(k.ogr)) delete k.ogr;

  if (nesneMi(v.dv)) {
    const d = k.dv = tamamla(bosDevam(), v.dv), mal = e => { const y = esyaOnar(e); return y && ESYA[y.id].kad !== undefined ? y : null; };
    d.sans = sayilar(d.sans);
    d.gun.L = d.gun.L.filter(j => nesneMi(j) && typeof j.t === 'string' && ['n', 's', 'sv'].every(a => sayi(j[a])) && (j.t !== 'oldur' || var_(MOB, j.h)));
    d.yol.ac = Object.fromEntries(Object.entries(d.yol.ac).filter(([, a]) => nesneMi(a) && sayi(a.l) && sayi(a.x)));
    d.vit.L = d.vit.L.map(q => { const e = mal(q?.e); return e && sayi(q.f) ? { ...q, e } : null; });
    const n = d.tez.length;
    d.tez = d.tez.map(q => ({ ...q, e: mal(q?.e) })).filter(q => q.e && sayi(q.f) && sayi(q.t));
    atilan += n - d.tez.length;
    if ('log' in d) d.log = tamamla(bosGunluk(), d.log);
    for (const a of ['olT', 'kurak']) if (a in d && !sayi(d[a])) delete d[a];
  } else { if (v.dv !== undefined) not.push('başarım bilgileri sıfırlandı'); delete k.dv; }

  if (atilan) not.push(`${atilan} tanınmayan eşya çıkarıldı`);
  k.sr = Math.max(SURUM, tam(ham.sr, 0, 1e6, 0));
  return { k, not };
}

// ================= okuma ve yazma. depo: localStorage gibi getItem/setItem
const al = (depo, a) => { try { return depo.getItem(a); } catch { return null; } };
const koy = (depo, a, v) => { try { depo.setItem(a, v); return true; } catch { return false; } };
const coz = m => { try { const v = JSON.parse(m); return Array.isArray(v) ? v : null; } catch { return null; } };
function sakla(depo, ham) {
  const L = coz(al(depo, BOZUK)) ?? [];
  if (!L.some(q => q?.ham === ham)) koy(depo, BOZUK, JSON.stringify([...L, { t: Date.now(), ham }].slice(-3)));
}
const yazMetni = L => JSON.stringify(L.map(k => k && { ...k, sr: Math.max(SURUM, k.sr || 0) }));
let yedekT = 0;
const GORULEN = new WeakMap(); // bu sekmenin en son okuduğu ya da yazdığı kayıt metni

// Dönen: { L: karakterler, haber: menüde gösterilecek satırlar }
export function oku(depo) { const r = okuHam(depo); GORULEN.set(depo, al(depo, ANAHTAR)); return r; }
function okuHam(depo) {
  const ham = al(depo, ANAHTAR), yed = coz(al(depo, YEDEK)), haber = [];
  const L = ham === null ? null : coz(ham);
  yedekT = Date.now();
  if (!L) {
    const Y = (yed ?? []).map(k => k && onar(k).k), n = Y.filter(Boolean).length;
    if (ham !== null) { sakla(depo, ham); haber.push(n ? 'Kaydın bozulmuştu, son sağlam yedek geri yüklendi.' : 'Kaydın okunamadı. Bozuk hali silinmedi, bu tarayıcıda saklanıyor.'); }
    else if (n) haber.push('Kaydın bulunamadı, son sağlam yedek geri yüklendi.');
    if (n) koy(depo, ANAHTAR, yazMetni(Y));
    return { L: Y, haber };
  }
  const S = L.map((h, i) => {
    if (h === null) return null;
    const { k, not } = onar(h), y = yed?.[i], ad = typeof h?.ad === 'string' ? h.ad.slice(0, 16) : '';
    if (k) { if (not.length) haber.push(`${k.ad}: ${not.join(', ')}.`); return k; }
    const g = y && (!ad || y.ad === ad) ? onar(y).k : null;
    haber.push(g ? `${g.ad} bozulmuştu, yedekten geri yüklendi.` : `${ad || 'Bir karakter'} okunamadı. Bozuk hali silinmedi, bu tarayıcıda saklanıyor.`);
    return g;
  });
  if (haber.length) { sakla(depo, ham); koy(depo, ANAHTAR, yazMetni(S)); } else koy(depo, YEDEK, ham);
  return { L: S, haber };
}
// Yazabildiyse true, yer yoksa false, kaydı bu arada başka bir sekme değiştirdiyse 'baska' (o zaman yazmaz).
// Beş dakikada bir, üstüne yazmadan önceki kayıt yedeğe geçer.
export function yaz(depo, L) {
  const simdi = al(depo, ANAHTAR), metin = yazMetni(L);
  if (simdi !== null && GORULEN.has(depo) && simdi !== GORULEN.get(depo)) return 'baska';
  if (Date.now() - yedekT > YEDEK_ARA) { if (coz(simdi)) koy(depo, YEDEK, simdi); yedekT = Date.now(); }
  if (!koy(depo, ANAHTAR, metin)) return false;
  GORULEN.set(depo, metin); return true;
}
