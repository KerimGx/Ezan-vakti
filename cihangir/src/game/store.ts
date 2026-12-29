/** Ayarlar, sefer ilerlemesi ve kayıtlı oyun */
export interface Opts { q: string; music: number; sfx: number; vib: boolean; bars: boolean; sens: number; fps: boolean; sky: boolean; /** oyun içi arayüz ölçeği */ ui: number; /** sol el düzeni: harita sağda, düğmeler solda */ sol: boolean; /** ekrandaki öneri düğmesi */ oneri: boolean; /** boşta kalan köylü kendiliğinden işe gider */ oto: boolean }
const get = <X>(k: string, d: X): X => { try { const v = localStorage.getItem('cihangir.' + k); return v ? { ...(d as any), ...JSON.parse(v) } : d; } catch { return d; } }; const put = (k: string, v: any) => { try { localStorage.setItem('cihangir.' + k, JSON.stringify(v)); return true; } catch { return false; } };
const mem = (navigator as any).deviceMemory ?? 4, cores = navigator.hardwareConcurrency ?? 4;
export const opts: Opts = get('opts', { q: mem >= 6 && cores >= 8 ? 'yuksek' : mem >= 3 ? 'orta' : 'dusuk', music: .6, sfx: .8, vib: true, bars: true, sens: 1, fps: false, sky: true, ui: 1, sol: false, oneri: true, oto: true });
export const saveOpts = () => put('opts', opts);
export const prog: Record<string, number> = get('prog', {}); export const saveProg = () => put('prog', prog);
export const saveGame = (d: any) => put('save', d); export const loadGame = (): any => { try { const v = localStorage.getItem('cihangir.save'); return v ? JSON.parse(v) : null; } catch { return null; } }; export const dropSave = () => { try { localStorage.removeItem('cihangir.save'); } catch { } }; export const hasSave = () => { try { return !!localStorage.getItem('cihangir.save'); } catch { return false; } };
export const buzz = (ms: number | number[]) => { if (opts.vib) try { navigator.vibrate?.(ms); } catch { } };
/** çok oyunculu kimliği: rastgele cihaz numarası, seçilen ad, süren maç */
export const who = Object.assign(get('kim', { id: '', name: '', room: null as null | { code: string; at: number } }), { save() { put('kim', { id: who.id, name: who.name, room: who.room }); } });
