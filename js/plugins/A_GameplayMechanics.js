//=============================================================================
// A_GameplayMechanics.js
// ----------------------------------------------------------------------------
// Игровая логика боя:
//   - self-скиллы (scope 11) не требуют выбора цели (для MOG HUD target list)
//   - авто-пропуск окна команд → сразу окно навыков
//
// Заменяет: Battle_Hud_Fix_Select.js, dakota disable battle commands.js
// Требует: YEP_BattleEngineCore, MOG_BattleHud (загружены раньше)
//=============================================================================

/*:
 * @plugindesc A_GameplayMechanics — правки логики боя (self-скиллы, авто-пропуск команд)
 * @author custom
 * @help
 * Объединяет:
 *   - Battle_Hud_Fix_Select (needsSelection для scope 11)
 *   - dakota disable battle commands (авто-пропуск окна команд)
 * Дубль startActorCommandSelection устранён — вызывается один раз.
 */

(function() {
    'use strict';

    //---------------------------------------------------------------------------
    // Game_Action.needsSelection
    // Self-only skills (scope 11) не требуют выбора цели.
    //---------------------------------------------------------------------------
    var _Game_Action_needsSelection = Game_Action.prototype.needsSelection;
    Game_Action.prototype.needsSelection = function() {
        var item = this.item();
        if (!item) return _Game_Action_needsSelection.call(this);
        if (item.scope === 11) return false;
        return _Game_Action_needsSelection.call(this);
    };

    //---------------------------------------------------------------------------
    // Scene_Battle.startActorCommandSelection
    // Авто-пропуск окна команд: сразу открываем окно навыков.
    // В исходниках эта логика была продублирована в двух плагинах — теперь один раз.
    //---------------------------------------------------------------------------
    var _Scene_Battle_startActorCommandSelection = Scene_Battle.prototype.startActorCommandSelection;
    Scene_Battle.prototype.startActorCommandSelection = function() {
        _Scene_Battle_startActorCommandSelection.call(this);
        if (this._actorCommandWindow) {
            this._actorCommandWindow.hide();
            this._actorCommandWindow.deactivate();
        }
        this.commandSkill();
    };

})();