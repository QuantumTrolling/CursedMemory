/*:
 * @plugindesc Quiet battle profiler v2: buffers spikes, writes prof_log.txt at battle end.
 * @author helper
 *
 * Ставьте ПОСЛЕДНИМ в списке плагинов. Старый A_profiler отключите.
 * Во время боя ничего не печатает (печать сама вызывала лаги).
 * Лог: файл prof_log.txt в папке игры (NW.js) + команда profDump() в консоли.
 * Лучше играть с ЗАКРЫТЫМ DevTools (F8).
 * Время функций указано включительно (вложенные вызовы считаются и в родителе).
 */
(function() {
  'use strict';
  const THRESHOLD = 28;   // мс между кадрами: больше = спайк
  const TOP = 10;
  const MAX_ENTRIES = 300;
  let acc = {};
  const entries = [];
  let prevTotal = 0;
  let battleStartFrame = 0;

  function add(k, d) {
    const a = acc[k] || (acc[k] = { ms: 0, n: 0 });
    a.ms += d; a.n++;
  }
  function wrap(obj, name, label) {
    const orig = obj[name];
    if (typeof orig !== 'function' || orig.__prof) return;
    const w = function() {
      const t = performance.now();
      try { return orig.apply(this, arguments); }
      finally { add(label, performance.now() - t); }
    };
    w.__prof = true;
    obj[name] = w;
  }

  function install() {
    const re = /^(Window_|Sprite|Spriteset_|Scene_|Game_Battler|Game_Actor|Game_Enemy|Game_Action)/;
    const methods = ['update', 'refresh', 'redraw', 'updateBattler'];
    for (const key of Object.getOwnPropertyNames(window)) {
      if (!re.test(key)) continue;
      let C; try { C = window[key]; } catch (e) { continue; }
      if (typeof C !== 'function' || !C.prototype) continue;
      for (const m of methods) {
        if (Object.prototype.hasOwnProperty.call(C.prototype, m)) wrap(C.prototype, m, key + '.' + m);
      }
    }
    ['initialize', 'drawText', 'clear', 'fillAll', 'fillRect', 'clearRect', 'blt', 'resize']
      .forEach(m => wrap(Bitmap.prototype, m, 'Bitmap.' + m));
    wrap(BattleManager, 'update', 'BattleManager.update');
    ['startTurn', 'endTurn', 'startAction', 'endAction', 'processTurn', 'startInput', 'endBattler']
      .forEach(m => wrap(BattleManager, m, 'BM.' + m));
    ['loadNormalBitmap', 'loadBitmap'].forEach(m => wrap(ImageManager, m, 'ImageManager.' + m));
    ['playSe', 'playBgm', 'playBgs', 'playMe'].forEach(m => wrap(AudioManager, m, 'AudioManager.' + m));
    wrap(Graphics, 'render', '>>> Graphics.render');
  }

  function heap() {
    return (performance.memory && performance.memory.usedJSHeapSize) || 0;
  }

  function dump() {
    if (!entries.length) { console.log('[Prof2] нет записей'); return; }
    const text = entries.map(e =>
      '[' + e.time + '] phase=' + e.phase + ' interval=' + e.interval + 'ms work=' + e.work +
      'ms OUTSIDE(вне JS)=' + e.outside + 'ms render=' + e.render + 'ms ticks=' + e.ticks +
      ' newBitmap=' + e.bmp + (e.gc ? ' GC' : '') + '\n' + e.top.join('\n')
    ).join('\n\n');
    try {
      const fs = require('fs'), path = require('path');
      const dir = path.dirname(process.mainModule.filename);
      fs.writeFileSync(path.join(dir, 'prof_log.txt'), text);
      console.log('[Prof2] записано ' + entries.length + ' записей в ' + path.join(dir, 'prof_log.txt'));
    } catch (e) {
      console.log(text);
    }
  }
  window.profDump = dump;

  const _Scene_Boot_start = Scene_Boot.prototype.start;
  Scene_Boot.prototype.start = function() {
    _Scene_Boot_start.call(this);
    install();
  };

  const _SB_start = Scene_Battle.prototype.start;
  Scene_Battle.prototype.start = function() {
    battleStartFrame = Graphics.frameCount;
    _SB_start.call(this);
  };
  const _SB_terminate = Scene_Battle.prototype.terminate;
  Scene_Battle.prototype.terminate = function() {
    _SB_terminate.call(this);
    dump();
  };

  let last = performance.now();
  const _SM_update = SceneManager.update;
  SceneManager.update = function() {
    const start = performance.now();
    const interval = start - last;
    last = start;
    acc = {};
    const h0 = heap();
    _SM_update.apply(this, arguments);
    const total = performance.now() - start;
    const h1 = heap();
    const outside = interval - prevTotal;
    prevTotal = total;
    if (this._scene instanceof Scene_Battle && interval > THRESHOLD &&
        Graphics.frameCount - battleStartFrame > 120) {
      const top = Object.keys(acc)
        .map(k => ({ k: k, ms: acc[k].ms, n: acc[k].n }))
        .sort((a, b) => b.ms - a.ms)
        .slice(0, TOP)
        .map(r => '    ' + r.ms.toFixed(1).padStart(7) + ' ms  x' + String(r.n).padStart(4) + '  ' + r.k);
      entries.push({
        time: new Date().toLocaleTimeString(),
        phase: BattleManager._phase,
        interval: interval.toFixed(0),
        work: total.toFixed(0),
        outside: outside.toFixed(0),
        render: acc['>>> Graphics.render'] ? acc['>>> Graphics.render'].ms.toFixed(0) : '?',
        ticks: acc['Scene_Battle.update'] ? acc['Scene_Battle.update'].n : 0,
        bmp: acc['Bitmap.initialize'] ? acc['Bitmap.initialize'].n : 0,
        gc: h1 < h0,
        top: top
      });
      if (entries.length > MAX_ENTRIES) entries.shift();
    }
  };
})();