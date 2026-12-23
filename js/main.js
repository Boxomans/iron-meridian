'use strict';
// ---------- boot & main loop ----------
(function () {
  let last = 0;
  function loop(ts) {
    requestAnimationFrame(loop); // first, so an error in one frame can't stop the game for good
    const realDt = Math.min(0.1, (ts - last) / 1000 || 0);
    last = ts;
    if (G.phase === 'battle' && !G.paused) {
      let simDt = realDt * G.speed();
      // at high speeds with a big battle, stop stepping once 25 ms of this frame is spent: the battle runs a little
      // slower than the chosen speed instead of the screen stuttering
      const t0 = performance.now();
      G.behind = false;
      while (simDt > 1e-6) { const st = Math.min(simDt, 1 / 30); G.step(st); simDt -= st; if (simDt > 1e-6 && performance.now() - t0 > 25) { G.behind = true; break; } }
    } else {
      for (const e of G.effects) e.t += realDt;
      G.effects = G.effects.filter(e => e.t < e.life);
    }
    UI.update(realDt);
    R.draw();
  }
  function boot() {
    document.getElementById('loading').style.display = 'none';
    MENU.show(startGame);
  }
  function startGame(label) {
    Path.init();
    R.init();
    UI.init();
    A.setup();
    G.cam.z = Math.max(0.18, R.H / 4000 * 1.3);
    G.cam.x = G.spectate ? T.WX / 2 : G.west(G.player) ? 1150 : T.WX - 1150; G.cam.y = T.WY / 2;
    if (G.spectate) { G.cam.z = Math.max(0.12, Math.min(R.W / T.WX, R.H / T.WY) * 0.95); document.getElementById('shop').style.display = 'none'; document.getElementById('btnStart').style.display = 'none'; G.startBattle(); }
    UI.mm.width = T.mini.width; UI.mm.height = T.mini.height;
    document.getElementById('tSeed').textContent = label;
    G.msg('Welcome. Press F1 or ? for controls, Esc for the menu.');
    requestAnimationFrame(loop);
  }
  window.addEventListener('load', () => setTimeout(boot, 30));
})();
