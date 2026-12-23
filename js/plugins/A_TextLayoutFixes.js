//=============================================================================
// A_TextLayoutFixes.js
// ----------------------------------------------------------------------------
// Объединяет text_box_v2 + text_box_v2Addon.
// Исправления:
//   - Принудительное выравнивание по левому краю в help-окнах (обход MOG_SceneEquip).
//   - Сохранение/восстановление состояния колонок при вложенных вызовах drawTextEx
//     (больше не сбрасывается _multiCol после \N, \fb, \i и т.п.).
//   - Корректная высота Window_Help (Window_BattleItem → 6 строк в бою).
//   - Защита setText от null.
//=============================================================================

/*:
 * @plugindesc A_TextLayoutFixes — высота Window_Help по сценам, \col[N], выравнивание
 * @author custom
 * @help
 * Объединяет text_box_v2 + text_box_v2Addon.
 *
 * @param textAlign
 * @text Выравнивание текста в Window_Help
 * @desc Глобальное выравнивание текста в окне помощи.
 * @type select
 * @option Влево
 * @value left
 * @option По центру
 * @value center
 * @option Вправо
 * @value right
 * @default left
 *
 * @help
 * \col[N] — включить режим колонок, разделитель '|'
 * \col[0] или \col[1] — вернуться к обычному тексту
 * \n — перевод строки
 */

(function() {
    'use strict';

    //=========================================================================
    // ПАРАМЕТРЫ
    //=========================================================================
    function readAlign() {
        var names = ['A_TextLayoutFixes', 'text_box_v2Addon', 'HelpColumnsAlign'];
        for (var i = 0; i < names.length; i++) {
            var p = PluginManager.parameters(names[i]);
            if (p && p['textAlign'] !== undefined && p['textAlign'] !== '') {
                return String(p['textAlign']).toLowerCase();
            }
        }
        return 'left';
    }
    var TEXT_ALIGN = readAlign();

    function isInBattle() {
        return $gameParty && $gameParty.inBattle();
    }

    //=========================================================================
    // 1. Window_Help.initialize — высота по сцене
    //=========================================================================
    var _Window_Help_initialize = Window_Help.prototype.initialize;
    Window_Help.prototype.initialize = function(numLines) {
        var scene = SceneManager._scene;
        var height;
        if (scene instanceof Scene_Battle) {
            height = (this instanceof Window_BattleItem) ? this.fittingHeight(6) : this.fittingHeight(5);
        } else if (scene instanceof Scene_Skill) {
            height = this.fittingHeight(5);
        } else if (scene instanceof Scene_Item ||
                   scene instanceof Scene_Shop ||
                   scene instanceof Scene_Equip) {
            height = this.fittingHeight(6);
        } else {
            height = this.fittingHeight(numLines || 2);
        }
        var width = Graphics.boxWidth;
        Window_Base.prototype.initialize.call(this, 0, 0, width, height);
        this._text = '';
    };

    //=========================================================================
    // 2. Window_Help.setText — \n → перевод строки
    //=========================================================================
    var _Window_Help_setText = Window_Help.prototype.setText;
    Window_Help.prototype.setText = function(text) {
        if (this._text !== text) {
            this._text = text ? String(text).replace(/\\n/g, '\n') : '';
            this.refresh();
        }
    };

    //=========================================================================
    // 3. Window_Base.initialize — поля колонок
    //=========================================================================
    var _Window_Base_initialize = Window_Base.prototype.initialize;
    Window_Base.prototype.initialize = function(x, y, width, height) {
        _Window_Base_initialize.call(this, x, y, width, height);
        this._multiCol = false;
        this._colCount = 0;
        this._colIndex = 0;
        this._colBaseX = 0;
        this._colWidth = 0;
        this._inDrawTextEx = false;
    };

    //=========================================================================
    // 4. Window_Base.drawTextEx — с сохранением состояния при вложенных вызовах
    //    + принудительное выравнивание влево для help-окон
    //=========================================================================
        var _Window_Base_drawTextEx = Window_Base.prototype.drawTextEx;
    Window_Base.prototype.drawTextEx = function(text, x, y) {
        // Принудительное выравнивание влево для help-окон — ТОЛЬКО вне боя.
        // В бою help-окно центрируется YEP_BattleEngineCore, и x передаётся
        // уже готовым — его трогать нельзя.
        if (TEXT_ALIGN === 'left' && !isInBattle()) {
            var scene = SceneManager._scene;
            if (this instanceof Window_Help ||
                (scene && scene._helpWindow === this)) {
                x = this.textPadding();
            }
        }

        if (this._inDrawTextEx) {
            // ... (существующая логика сохранения/восстановления колонок без изменений)
            var saved = {
                multiCol: this._multiCol,
                colCount: this._colCount,
                colIndex: this._colIndex,
                colBaseX: this._colBaseX,
                colWidth: this._colWidth
            };
            this._multiCol = false;
            this._colCount = 0;
            this._colIndex = 0;
            this._colBaseX = x;
            this._colWidth = 0;
            try {
                return _Window_Base_drawTextEx.call(this, text, x, y);
            } finally {
                this._multiCol = saved.multiCol;
                this._colCount = saved.colCount;
                this._colIndex = saved.colIndex;
                this._colBaseX = saved.colBaseX;
                this._colWidth = saved.colWidth;
            }
        }

        this._inDrawTextEx = true;
        this._multiCol = false;
        this._colCount = 0;
        this._colIndex = 0;
        this._colBaseX = x;
        this._colWidth = 0;
        try {
            return _Window_Base_drawTextEx.call(this, text, x, y);
        } finally {
            this._inDrawTextEx = false;
            this._multiCol = false;
            this._colCount = 0;
            this._colIndex = 0;
            this._colWidth = 0;
        }
    };

    //=========================================================================
    // 5. processEscapeCharacter — \col[N]
    //=========================================================================
    var _Window_Base_processEscape = Window_Base.prototype.processEscapeCharacter;
    Window_Base.prototype.processEscapeCharacter = function(code, textState) {
        if (!isInBattle() && code.toUpperCase() === 'COL') {
            var param = this.obtainEscapeParam(textState);
            if (param > 1) {
                this._multiCol = true;
                this._colCount = param;
                this._colIndex = 0;
                this._colBaseX = textState.x;
                var totalWidth = this.contentsWidth ? this.contentsWidth() : this.width;
                var padding = this.textPadding ? this.textPadding() : 0;
                this._colWidth = Math.floor((totalWidth - padding * 2) / param);
                textState.x = this._colBaseX;
            } else {
                this._multiCol = false;
            }
            return;
        }
        _Window_Base_processEscape.call(this, code, textState);
    };

    //=========================================================================
    // 6. processNormalCharacter — разделитель '|'
    //=========================================================================
    var _Window_Base_processNormal = Window_Base.prototype.processNormalCharacter;
    Window_Base.prototype.processNormalCharacter = function(textState) {
        if (!isInBattle() && this._multiCol && textState.text[textState.index] === '|') {
            if (this._colIndex < this._colCount - 1) {
                this._colIndex++;
                textState.x = this._colBaseX + this._colIndex * this._colWidth;
            }
            textState.index++;
            return;
        }
        _Window_Base_processNormal.call(this, textState);
    };

    //=========================================================================
    // 7. processNewLine — сброс colIndex
    //=========================================================================
    var _Window_Base_processNewLine = Window_Base.prototype.processNewLine;
    Window_Base.prototype.processNewLine = function(textState) {
        _Window_Base_processNewLine.call(this, textState);
        if (!isInBattle() && this._multiCol) {
            this._colIndex = 0;
            textState.x = this._colBaseX;
        }
    };

    //=========================================================================
    // 8. Window_Help.refresh — выравнивание
    //=========================================================================
    var _Window_Help_refresh = Window_Help.prototype.refresh;
    Window_Help.prototype.refresh = function() {
        if (isInBattle()) {
            _Window_Help_refresh.call(this);
            return;
        }
        this._multiCol = false;
        this.contents.clear();
        var text = this._text;
        var x = this.textPadding();
        if (TEXT_ALIGN !== 'left' && text) {
            var textWidth = this.textSizeEx(text).width;
            var totalWidth = this.contentsWidth();
            if (TEXT_ALIGN === 'center') {
                x = Math.max(0, (totalWidth - textWidth) / 2);
            } else if (TEXT_ALIGN === 'right') {
                x = Math.max(0, totalWidth - textWidth - this.textPadding());
            }
        }
        this.drawTextEx(text, x, 0);
    };

})();