/** Her cihazda bit bit aynı sonucu veren matematik. Yalnız + - * / ve karekök kullanır; çok oyunculu oyunda iki telefon aynı savaşı görmek zorunda. */
const PI = 3.141592653589793, TAU = 6.283185307179586, H = 1.5707963267948966;
export const hyp = (x: number, y: number) => Math.sqrt(x * x + y * y);
export function dsin(x: number): number { x -= Math.round(x / TAU) * TAU; if (x > H) x = PI - x; else if (x < -H) x = -PI - x; const q = x * x; return x * (1 + q * (-1 / 6 + q * (1 / 120 + q * (-1 / 5040 + q * (1 / 362880 + q * (-1 / 39916800 + q / 6227020800)))))); }
export const dcos = (x: number) => dsin(x + H);
function at(z: number): number { let b = 0; if (z > .2679491924311227) { b = .5235987755982989; z = (z * 1.7320508075688772 - 1) / (1.7320508075688772 + z); } const q = z * z; return b + z * (1 + q * (-1 / 3 + q * (1 / 5 + q * (-1 / 7 + q * (1 / 9 + q * (-1 / 11 + q * (1 / 13 - q / 15))))))); }
export function datan2(y: number, x: number): number { const a = Math.abs(x), b = Math.abs(y); if (a === 0 && b === 0) return 0; let r = a > b ? at(b / a) : H - at(a / b); if (x < 0) r = PI - r; return y < 0 ? -r : r; }
/** n^-0,32: birlikte çalışan köylülerin azalan verimi */
export const CREW = [1, 1.0, 0.80106987759, 0.703592495263, 0.641712948781, 0.59748856587, 0.563626754053, 0.536498642235, 0.514056913328, 0.49504239939, 0.478630092323, 0.46425259584, 0.451504414876, 0.440086581898];
