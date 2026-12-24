// Savaş deneme sayfası
import { initCore, G, step } from '../../src/core.js';
import { initModels } from '../../src/gfx/models.js';
import { setPortraits } from '../../src/ui/dom.js';
import { PORTRAITS } from '../../src/data/portraits.js';
import { S, newGame, SET } from '../../src/game/state.js';
import { make } from '../../src/game/rules.js';
import { runBattle } from '../../src/game/battle.js';
import { TR, teamOf } from '../../src/data/trainers.js';
window.__manual = true;
window.G = G;
window.S = S;
window.SET = SET;
window.mk = make;
window.boot = async () => {
  initModels(await (await fetch('models.bin')).arrayBuffer());
  setPortraits(PORTRAITS);
  initCore(document.getElementById('c'));
  newGame('Defne', 'hero4');
};
window.fight = o => {
  if (o.tr) {
    o.trainer = TR[o.tr];
    o.foes = teamOf(o.trainer, 'kozkuzu', make);
  }
  window.res = null;
  runBattle(o).then(r => (window.res = r));
};
window.run = (sec, f = 30) => {
  for (let i = 0; i < sec * f; i++) step(1 / f, i >= sec * f - 1);
};
// zamanı parça parça ilerlet; vaatler çözülebilsin
window.adv = async (sec, o = {}) => {
  const f = 30;
  for (let i = 0; i < sec * f; i++) {
    step(1 / f, false);
    if (window.__ring && o.hit !== false) {
      const d = window.__ring.r() - window.__ring.T0;
      if (d < (o.good ? 18 : 6)) window.__ring.hit();
    }
    await new Promise(r => {
      const c = new MessageChannel();
      c.port1.onmessage = r;
      c.port2.postMessage(0);
    });
  }
  step(1 / 60);
};
import { clearJobs } from '../../src/core.js';
import { MOVES } from '../../src/data/moves.js';
Object.assign(window, {
  STP: step,
  JOBS: clearJobs,
  MOVES,
  OLAY: async (b, ad, s, ek) => {
    if (ad === 'enter') return b.enter(s);
    if (ad === 'faint') return b.e_faint({ s });
    if (ad === 'evolve') return b.evolveScene(window.S.team[0], ek);
    if (ad === 'zafer') {
      b.shot('yakin', 0);
      b.A[0].anim.play('happy');
      b.hero.anim.play('wave');
      return;
    }
    if (b['e_' + ad]) return b['e_' + ad]({ s, ...JSON.parse(ek || '{}') });
    b.A[s].anim.play(ad);
  },
});
