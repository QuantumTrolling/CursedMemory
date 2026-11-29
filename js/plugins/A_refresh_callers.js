/*:
 * @plugindesc Diagnostic: counts who calls Game_Actor.refresh / Window_SkillList.refresh in battle.
 * @author helper
 *
 * Ставьте последним. В конце боя пишет refresh_callers.txt в папку игры.
 * Во время боя ничего не печатает. Включайте только для диагностики.
 */
(function() {
  'use strict';
  const counts = {};
  function track(label) {
    const st = (new Error().stack || '').split('\n').slice(3, 8)
      .map(s => s.trim().replace(/^at /, '').replace(/file:\/\/\/[^)]*\//g, '')).join(' <- ');
    const k = label + ' :: ' + st;
    counts[k] = (counts[k] || 0) + 1;
  }
  function wrap(proto, name, label) {
    const o = proto[name];
    proto[name] = function() {
      if (SceneManager._scene instanceof Scene_Battle) track(label);
      return o.apply(this, arguments);
    };
  }
  const _boot = Scene_Boot.prototype.start;
  Scene_Boot.prototype.start = function() {
    _boot.call(this);
    wrap(Game_Actor.prototype, 'refresh', 'Game_Actor.refresh');
    wrap(Window_SkillList.prototype, 'refresh', 'Window_SkillList.refresh');
    wrap(Window_BattleStatus.prototype, 'refresh', 'Window_BattleStatus.refresh');
  };
  const _term = Scene_Battle.prototype.terminate;
  Scene_Battle.prototype.terminate = function() {
    _term.call(this);
    const text = Object.keys(counts).map(k => [counts[k], k]).sort((a, b) => b[0] - a[0])
      .map(r => r[0] + 'x  ' + r[1]).join('\n\n');
    try {
      const fs = require('fs'), path = require('path');
      fs.writeFileSync(path.join(path.dirname(process.mainModule.filename), 'refresh_callers.txt'), text);
    } catch (e) { console.log(text); }
  };
})();
