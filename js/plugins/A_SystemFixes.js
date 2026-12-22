//=============================================================================
// A_SystemFixes.js
// ----------------------------------------------------------------------------
// Объединяет:
//   - fix_backlog.js (патч YEP_X_MessageBacklog — устранение дублей)
//   - NoRightClick.js (полное отключение правой кнопки мыши)
//
// Заменяет: fix_backlog.js, NoRightClick.js
// Требует (опционально): YEP_X_MessageBacklog — блок активен только если он есть
// Порядок: после YEP_X_MessageBacklog, SDJB_MouseHover и любых
//          плагинов, использующих ПКМ.
//=============================================================================

/*:
 * @plugindesc A_SystemFixes — системные фиксы: backlog + NoRightClick
 * @author custom
 * @help
 * 1. fix_backlog: при смене языка в игре удаляет последнее сообщение из backlog
 *    (устраняет дубли), при повторном показе того же сообщения обновляет запись
 *    вместо создания новой. Нормализует текст (без escape-кодов, пробелов, регистра).
 * 2. NoRightClick: полностью отключает правую кнопку мыши во всей игре.
 *    ESC на клавиатуре продолжает работать.
 */

(function() {
    'use strict';

    //=========================================================================
    // 1. fix_backlog — патч YEP_X_MessageBacklog
    //=========================================================================
    if (typeof ConfigManager !== 'undefined' && typeof Game_System !== 'undefined') {

        var _ConfigManager_setLanguage = ConfigManager.setLanguage;
        ConfigManager.setLanguage = function(lang) {
            if ($gameSystem && $gameSystem._messageBacklog && $gameSystem._messageBacklog.length > 0) {
                $gameSystem._messageBacklog.pop();
            }
            if (typeof _ConfigManager_setLanguage === 'function') {
                _ConfigManager_setLanguage.call(this, lang);
            } else {
                this.language = lang;
            }
        };

        var _Game_System_addMessageBacklog = Game_System.prototype.addMessageBacklog;
        if (typeof _Game_System_addMessageBacklog === 'function') {
            Game_System.prototype.addMessageBacklog = function(text) {
                if (!this.isMessageBacklogLoggingEnabled()) return;
                text = this.convertMessageBacklogText(text);

                var normalize = function(str) {
                    return str
                        .replace(/\\[A-Z]+\[.*?\]/gi, '')
                        .replace(/\\[A-Z]+/gi, '')
                        .replace(/[\s\n\r]+/g, '')
                        .trim()
                        .toLowerCase();
                };

                var backlog = this._messageBacklog;
                var newNorm = normalize(text);

                if (backlog && backlog.length > 0) {
                    for (var i = backlog.length - 1; i >= 0; i--) {
                        var norm = normalize(backlog[i]);
                        if (norm === newNorm) {
                            backlog[i] = text;
                            return;
                        }
                    }
                }

                backlog.push(text);

                var maxEntries = 20;
                if (typeof Yanfly !== 'undefined' && Yanfly.Param && Yanfly.Param.MsgBacklogMaxEntries) {
                    maxEntries = Yanfly.Param.MsgBacklogMaxEntries;
                }
                while (backlog.length > maxEntries) {
                    backlog.shift();
                }
            };
        }
    }

    //=========================================================================
    // 2. NoRightClick — отключение ПКМ
    //=========================================================================
    if (typeof TouchInput !== 'undefined') {
        TouchInput._onRightButtonDown = function() {
            // Правая кнопка игнорируется
        };
        TouchInput._cancelled = false;
        TouchInput._cancelPressed = false;

        var _TouchInput_clear = TouchInput.clear;
        TouchInput.clear = function() {
            _TouchInput_clear.call(this);
            this._cancelled = false;
            this._cancelPressed = false;
        };
    }

    if (typeof window !== 'undefined' && window.addEventListener) {
        var blockRightButton = function(event) {
            if (event.button === 2) {
                event.stopImmediatePropagation();
                event.preventDefault();
                return false;
            }
        };
        var blockContextMenu = function(event) {
            event.stopImmediatePropagation();
            event.preventDefault();
            return false;
        };
        var mouseEvents = [
            'mousedown', 'mouseup', 'click', 'dblclick', 'auxclick',
            'pointerdown', 'pointerup'
        ];
        for (var i = 0; i < mouseEvents.length; i++) {
            window.addEventListener(mouseEvents[i], blockRightButton, true);
        }
        window.addEventListener('contextmenu', blockContextMenu, true);
    }

})();