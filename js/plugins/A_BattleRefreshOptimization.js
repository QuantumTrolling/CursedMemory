//=============================================================================
// A_BattleRefreshOptimization.js
// ----------------------------------------------------------------------------
// Оптимизация обновлений боевых окон:
//   - Window_BattleStatus.refresh — coalesce (1 перерисовка за кадр)
//   - Game_Actor.refresh — skip во время hasValidTargets (YEP_X_SelectionControl)
//   - Window_SkillList.refresh — дедуп повторных вызовов в одном кадре
//
// Заменяет:
//   - A_fix_battlestatus_refresh.js
//   - A_fix_skillist_refresh.js
//
// Требует: YEP_X_SelectionControl, YEP_BattleEngineCore (для hasValidTargets)
// Ставить ПОСЛЕДНИМ (после YEP_BattleStatusWindow, MOG_BattleHud,
// A_GameplayMechanics, A_BattleHUDSystem, всех A_*_fix).
//=============================================================================

/*:
 * @plugindesc A_BattleRefreshOptimization — coalesce refresh боевых окон
 * @author custom
 * @help
 * Схлопывает лишние вызовы refresh:
 *   - Window_BattleStatus (не более 1 перерисовки за кадр)
 *   - Window_SkillList (повторный refresh с тем же актёром/MP/TP/HP пропускается)
 *   - Game_Actor.refresh (подавляется во время hasValidTargets — временный Game_Action)
 *
 * Ставьте ПОСЛЕДНИМ в списке плагинов.
 */

(function() {
    'use strict';

    //=========================================================================
    // 1. Window_BattleStatus — coalesce refresh (max 1 перерисовка/кадр)
    //=========================================================================
    if (typeof Window_BattleStatus !== 'undefined') {
        var _WBS_refresh = Window_BattleStatus.prototype.refresh;
        var _WBS_update  = Window_BattleStatus.prototype.update;

        Window_BattleStatus.prototype.refresh = function() {
            this._refreshRequested = true;
        };

        Window_BattleStatus.prototype.update = function() {
            _WBS_update.call(this);
            if (this._refreshRequested) {
                this._refreshRequested = false;
                _WBS_refresh.call(this);
            }
        };
    }

    //=========================================================================
    // 2. Game_Actor.refresh — подавление во время hasValidTargets
    //=========================================================================
    var _skipRefreshDepth = 0;

    var _Game_Actor_refresh = Game_Actor.prototype.refresh;
    Game_Actor.prototype.refresh = function() {
        if (_skipRefreshDepth > 0) return;
        _Game_Actor_refresh.apply(this, arguments);
    };

    if (typeof Game_BattlerBase !== 'undefined' &&
        typeof Game_BattlerBase.prototype.hasValidTargets === 'function') {
        var _hasValidTargets = Game_BattlerBase.prototype.hasValidTargets;
        Game_BattlerBase.prototype.hasValidTargets = function() {
            _skipRefreshDepth++;
            try {
                return _hasValidTargets.apply(this, arguments);
            } finally {
                _skipRefreshDepth--;
            }
        };
    }

    //=========================================================================
    // 3. Window_SkillList.refresh — дедуп в пределах кадра
    //=========================================================================
    if (typeof Window_SkillList !== 'undefined') {
        var _WSL_refresh = Window_SkillList.prototype.refresh;
        Window_SkillList.prototype.refresh = function() {
            var a = this._actor;
            if (a) {
                var key = [Graphics.frameCount, a.actorId(), this._stypeId, a.mp, a.tp, a.hp].join('|');
                if (this._lastRefreshKey === key) return;
                this._lastRefreshKey = key;
            }
            _WSL_refresh.apply(this, arguments);
        };
    }

})();