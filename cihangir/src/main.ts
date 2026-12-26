import { snd } from './audio/audio';
import './ui/style.css'; import { App } from './ui/app';
import { icon, iconSize } from './gfx/forge'; import { loadPack, packs } from './gfx/assets';
import { Game } from './sim/sim'; import { View } from './gfx/view';
import { MISSIONS } from './game/campaign'; import { BROKERS } from './net/mqtt';
const app = new App(); if (new URLSearchParams(location.search).has('dbg') || location.port) (window as any).dbg = { icon, iconSize, loadPack, packs, MISSIONS, Game, View, BROKERS, snd }; (window as any).app = app; app.boot().catch(e => { console.error(e); const p = document.querySelector('#load p'); if (p) p.textContent = 'Oyun açılamadı: ' + (e?.message ?? e); });
