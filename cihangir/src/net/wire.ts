/** Oda kodu, şifreleme, paketleme. Oda kodu hem buluşma adresini hem anahtarı üretir; aracı sunucu içeriği göremez. */
export const CODE_AB = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', CODE_N = 6;
export const newCode = () => { let s = ''; while (s.length < CODE_N) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 248) s += CODE_AB[b % 31]; } return s; };
export const newId = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('');
/** ağdan gelen metin: arayüz '<' ile başlayan metni HTML saydığı için işaretler atılır */
export const clean = (s: unknown, n = 14) => String(s ?? '').replace(/[<>&"'`\\\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
export interface Keys { topic: string; key: CryptoKey }
const T = new TextEncoder(), D = new TextDecoder(); type U8 = Uint8Array<ArrayBuffer>;
export async function derive(code: string): Promise<Keys> { const k = await crypto.subtle.importKey('raw', T.encode(code), 'PBKDF2', false, ['deriveBits']); const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: T.encode('cihangir/oda/1'), iterations: 60000 }, k, 384)); return { topic: [...b.slice(0, 16)].map(v => v.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', b.slice(16, 48), 'AES-GCM', false, ['encrypt', 'decrypt']) }; }
const pipe = async (b: U8, s: any): Promise<U8> => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
export const zip = (s: string) => pipe(T.encode(s) as U8, new CompressionStream('gzip')); export const unzip = async (b: U8) => D.decode(await pipe(b, new DecompressionStream('gzip')));
export async function seal(k: Keys, o: unknown): Promise<U8> { let b = T.encode(JSON.stringify(o)) as U8, f = 0; if (b.length > 700) { const z = await pipe(b, new CompressionStream('gzip')); if (z.length < b.length) { b = z; f = 1; } } const p = new Uint8Array(b.length + 1); p[0] = f; p.set(b, 1); const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k.key, p)); const r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r; }
export async function unseal(k: Keys, b: U8): Promise<any> { const p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k.key, b.slice(12))); return JSON.parse(p[0] ? await unzip(p.slice(1)) : D.decode(p.subarray(1))); }
export const b64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); }; export const unb64 = (s: string): U8 => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; };
/** bir bağlantı yolu: aracı sunucu, doğrudan bağlantı ya da yerel ağ */
export interface Chan { kind: 'mqtt' | 'rtc' | 'lan'; /** yalnız bu kişiye gider; boşsa odadaki herkese yayın yapar */ peer: string; up(): boolean; send(b: Uint8Array, to: string): void; close(): void }
