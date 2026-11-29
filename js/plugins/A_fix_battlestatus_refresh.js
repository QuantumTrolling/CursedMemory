/*:
 * @plugindesc Coalesces Window_BattleStatus.refresh calls (max 1 redraw per frame).
 * @author helper
 *
 * Причина: BattleManager.endTurn вызывает refreshStatus() для КАЖДОГО бойца,
 * а каждая перерисовка Window_BattleStatus стоит ~10 мс (десятки drawText).
 * Теперь повторные вызовы в одном кадре схлопываются в одну перерисовку.
 *
 * ПОСТАВЬТЕ ПОСЛЕДНИМ в списке плагинов (после YEP_BattleStatusWindow,
 * MOG_BattleHud и всех A_fix_*), чтобы обернуть уже финальную версию refresh.
 */
(function() {
  'use strict';
  const _refresh = Window_BattleStatus.prototype.refresh;
  const _update  = Window_BattleStatus.prototype.update;

  Window_BattleStatus.prototype.refresh = function() {
    this._refreshRequested = true;
  };

  Window_BattleStatus.prototype.update = function() {
    _update.call(this);
    if (this._refreshRequested) {
      this._refreshRequested = false;
      _refresh.call(this);
    }
  };
})();
