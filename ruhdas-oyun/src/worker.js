import './poly.js';
import { buildMonster, buildHuman } from './mesh.js';
self.onmessage = e => { const { k, kind, a, res, sh } = e.data; try { const g = kind === 'm' ? buildMonster(a, sh, res) : buildHuman(a, res); self.postMessage({ k, g }, [g.pos.buffer, g.nor.buffer, g.col.buffer, g.si.buffer, g.sw.buffer, g.m.buffer, g.eye.buffer, g.idx.buffer]); } catch (x) { self.postMessage({ k, err: String(x.stack) }); } };
