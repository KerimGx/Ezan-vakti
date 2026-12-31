/** Harita üretiminin ortak araçları: tohumlu rastgele sayı, düzgün gürültü, yumuşak eşik */
export function rng(seed: number) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function vnoise(seed: number) { const R = rng(seed), P = Float32Array.from({ length: 4096 }, R); return (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (a: number, b: number) => P[((a * 73 + b * 1151) % 4096 + 4096) % 4096]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }; }
/** a'dan b'ye yumuşak geçiş (0–1) */
export const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
