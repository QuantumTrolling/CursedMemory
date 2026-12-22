//=============================================================================
// A_TextLayoutFixes.js
// ----------------------------------------------------------------------------
// Объединяет text_box_v2 + text_box_v2Addon.
//
// Исправления по сравнению с оригиналами:
//   - Параметр textAlign читался из неверного имени плагина ('HelpColumnsAlign')
//     → теперь из 'A_TextLayoutFixes' с fallback на 'text_box_v2Addon'
//     и 'HelpColumnsAlign'.
//   - В text_box_v2 недостижимая ветка Window_BattleItem в else if
//     → теперь Window_BattleItem в бою получает fittingHeight(6),
//     остальные боевые окна — fittingHeight(5).
//   - setText защищён от null.
//
// Заменяет: text_box_v2.js, text_box_v2Addon.js
// Требует: YEP_MessageCore (опционально, для \n)
// Порядок: после YEP_* / MOG / прочих, ДО A_Glossary*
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
 *
 * Пример:
 * \col[2]Сила: 10|Магия: 15
 * Ловкость: 20|Удача: 5
 * \col[0]Дополнительное описание.
 *
 * Работает в описании предметов, навыков, в магазине, экипировке и т.д.
 * В бою колонки автоматически отключаются.
 *
 * \n в тексте — перевод строки.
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
    // 1. Window_Help.initialize — высота по сцене (из text_box_v2, исправлено)
    //=========================================================================
    var _Window_Help_initialize = Window_Help.prototype.initialize;
    Window_Help.prototype.initialize = function(numLines) {
        var scene = SceneManager._scene;
        var height;
        if (scene instanceof Scene_Battle) {
            if (this instanceof Window_BattleItem) {
                height = this.fittingHeight(6);
            } else {
                height = this.fittingHeight(5);
            }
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
    // 2. Window_Help.setText — \n → перевод строки (из text_box_v2, защищено от null)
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
    };

    //=========================================================================
    // 4. Window_Base.drawTextEx — сброс колонок перед каждым вызовом
    //=========================================================================
    var _Window_Base_drawTextEx = Window_Base.prototype.drawTextEx;
    Window_Base.prototype.drawTextEx = function(text, x, y) {
        this._multiCol = false;
        this._colCount = 0;
        this._colIndex = 0;
        this._colBaseX = x;
        this._colWidth = 0;
        return _Window_Base_drawTextEx.call(this, text, x, y);
    };

    //=========================================================================
    // 5. Window_Base.processEscapeCharacter — \col[N]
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
    // 6. Window_Base.processNormalCharacter — разделитель '|'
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
    // 7. Window_Base.processNewLine — сброс colIndex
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
    // 8. Window_Help.refresh — выравнивание текста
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