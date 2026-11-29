/*:
 * @plugindesc Removes redundant actor refreshes while building the battle skill list.
 * @author helper
 *
 * Проблема (по refresh_callers.txt): при открытии списка навыков для КАЖДОГО навыка
 * YEP_X_SelectionControl.hasValidTargets создаёт временный Game_Action, а
 * YEP_BattleStatusWindow в Game_Action.clear/setSkill/setItemObject вызывает
 * Game_Actor.refresh() (~1 мс каждый, из-за AutoPassiveStates и др.).
 * Это сотни лишних refresh на каждый ход героя.
 *
 * 1) Пока выполняется hasValidTargets, Game_Actor.refresh игнорируется
 *    (временный action ничего не меняет в акторе).
 * 2) Повторный Window_SkillList.refresh в том же кадре с тем же актором,
 *    веткой навыков, MP и TP пропускается.
 *
 * ПОСТАВЬТЕ ПОСЛЕДНИМ в списке плагинов.
 */
(function() {
  'use strict';

  // --- 1. подавление refresh во время проверки целей ---
  let skip = 0;
  const _actorRefresh = Game_Actor.prototype.refresh;
  Game_Actor.prototype.refresh = function() {
    if (skip > 0) return;
    _actorRefresh.apply(this, arguments);
  };

  if (Game_BattlerBase.prototype.hasValidTargets) {
    const _hasValidTargets = Game_BattlerBase.prototype.hasValidTargets;
    Game_BattlerBase.prototype.hasValidTargets = function() {
      skip++;
      try { return _hasValidTargets.apply(this, arguments); }
      finally { skip--; }
    };
  }

  // --- 2. дедупликация refresh списка навыков в пределах кадра ---
  const _listRefresh = Window_SkillList.prototype.refresh;
  Window_SkillList.prototype.refresh = function() {
    const a = this._actor;
    const key = a ? [Graphics.frameCount, a.actorId ? a.actorId() : 0, this._stypeId,
                     a.mp, a.tp, a.hp].join('|') : null;
    if (key && this._lastRefreshKey === key) return;
    this._lastRefreshKey = key;
    _listRefresh.apply(this, arguments);
  };
})();
