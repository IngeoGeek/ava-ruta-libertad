// Código del reto: cinco letras que guardan la semilla y el tema. Con el mismo código, todo el salón juega lo mismo. También la clave de cada resultado.
const AB = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', B = AB.length;   // sin 0, 1, I, L ni O, que se confunden
const suma = (s) => { let c = 7; for (let i = 0; i < s.length; i++) c = (c * 13 + (AB.indexOf(s[i]) + 1) * (i + 3)) % 9973; return c; };
export const MAX = 100000;
export function hazCodigo(sem, tema) { let n = (sem % MAX) * 6 + (tema || 0), s = ''; for (let i = 0; i < 4; i++) { s = AB[n % B] + s; n = Math.floor(n / B); } return s + AB[suma(s) % B]; }
export const limpia = (t) => String(t || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/0/g, 'Q').replace(/O/g, 'Q').replace(/1/g, 'J').replace(/[IL]/g, 'J');
export function leeCodigo(t) { const s = limpia(t); if (s.length !== 5 || [...s].some((c) => !AB.includes(c)) || AB[suma(s.slice(0, 4)) % B] !== s[4]) return null; let n = 0; for (const c of s.slice(0, 4)) n = n * B + AB.indexOf(c); const tema = n % 6, sem = Math.floor(n / 6); return sem < MAX ? { cod: s, sem, tema: tema || null } : null; }
// clave corta para que nadie escriba un puntaje inventado
const llano = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export function clave(cod, apodo, pts, est, bien) { let h = 5381; for (const c of `${cod}|${llano(apodo)}|${pts}|${est}|${bien}|bahia`) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return AB[h % B] + AB[Math.floor(h / B) % B] + AB[Math.floor(h / (B * B)) % B]; }
export const recibo = (x) => `${x.p}-${x.e}-${x.b}-${clave(x.cod, x.a, x.p, x.e, x.b)}`;
export function leeRecibo(cod, apodo, t) { const m = String(t || '').trim().toUpperCase().match(/^(\d{1,5})\D+(\d{1,2})\D+(\d{1,2})[^0-9A-Z]+([0-9A-Z]{3})$/); if (!m) return null; const [p, e, b] = m.slice(1, 4).map(Number); return clave(cod, apodo, p, e, b) === m[4] ? { a: apodo.trim().slice(0, 24), p, e, b, t: Date.now() } : null; }
