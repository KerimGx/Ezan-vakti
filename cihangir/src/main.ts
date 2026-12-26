import './ui/style.css'; import { App } from './ui/app';
import { icon } from './gfx/forge'; import { loadPack, packs } from './gfx/assets';
const app = new App(); if (new URLSearchParams(location.search).has('dbg') || location.port) (window as any).dbg = { icon, loadPack, packs }; (window as any).app = app; app.boot().catch(e => { console.error(e); const p = document.querySelector('#load p'); if (p) p.textContent = 'Oyun açılamadı: ' + (e?.message ?? e); });
