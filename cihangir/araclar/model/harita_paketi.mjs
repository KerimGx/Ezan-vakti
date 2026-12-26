// Şehir paketlerinden haritada görünen parçaları tek pakete toplar: varlik/model/s_harita.bin
import fs from 'node:fs'; const K = new URL('../../varlik/model/', import.meta.url).pathname, AL = ['merkez1', 'merkez2', 'merkez3', 'ev1', 'ev2', 'sur', 'surkule', 'surkapi'];
const B = {}, V = []; let o = 0; const F = [];
for (const m of ['osmanli', 'gokturk', 'roma', 'cin', 'viking', 'memluk', 'frenk']) { const b = fs.readFileSync(K + `s_${m}.bin`), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)), t = 4 + n; for (const a of AL) { const q = h[a], v = b.subarray(t + q.o, t + q.o + q.n * 22); B[m + '/' + a] = { ...q, o }; V.push(v); o += v.length; F.push([m + '/' + a, b.subarray(t + q.fo, t + q.fo + q.fn * 2)]); } }
if (o % 2) { V.push(Buffer.alloc(1)); o++; } for (const [a, f] of F) { B[a].fo = o; V.push(f); o += f.length; }
let j = JSON.stringify(B); while ((4 + Buffer.byteLength(j)) % 4) j += ' '; const L = Buffer.alloc(4); L.writeUInt32LE(Buffer.byteLength(j)); fs.writeFileSync(K + 's_harita.bin', Buffer.concat([L, Buffer.from(j), ...V])); console.log('s_harita', o / 1e6 | 0, 'MB');
