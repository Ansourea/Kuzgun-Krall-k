// Dövüş kuralları ne olduğunu buradan duyurur; ses, efekt ve sayılar (tepki.js) dinler. Böylece kurallar görüntüyü bilmez.
// vurus: { o, m, d, kr, del, ek, a } · yara: { o, d, kim } · kacti: { o, sessiz } · yansidi: { kim, d } · oldu: { o, m, tp } · oyuncuOldu: { o, kim }
// tasVuruldu: { t } · tasCagirdi: { t, L } · tasKirildi: { t, tp } · seviye: { o }
const DINLEYEN = new Map();
export function dinle(ad, f) { const L = DINLEYEN.get(ad) ?? DINLEYEN.set(ad, new Set()).get(ad); L.add(f); return () => L.delete(f); }
export function yay(ad, v) { for (const f of DINLEYEN.get(ad) ?? []) try { f(v); } catch (e) { console.error('Olay dinleyicisi:', ad, e); } } // bir efektin hatası dövüşü durdurmaz

export const Z = { t: 0, dur: 0, yavas: 0 }; // oyun saati, darbe duraklaması, ağır çekim
export const OL = { olay() { }, para() { }, kayit() { }, aldi() { }, bildir() { }, yazi() { }, buyuk() { }, gorev() { }, yenile() { }, konus() { }, panel() { }, sars() { }, olum() { } }; // arayüz buraya bağlanır
