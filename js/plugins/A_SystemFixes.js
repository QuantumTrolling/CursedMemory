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
 * 1. fix_backlog: устраняет дубли в YEP_X_MessageBacklog при смене языка
 *    и повторном показе сообщений (учитывает имя говорящего ??? и коды).
 * 2. NoRightClick: полностью отключает правую кнопку мыши во всей игре.
 *    ESC на клавиатуре продолжает работать.
 */

(function() {
    'use strict';

    //=========================================================================
    // 1. fix_backlog — патч YEP_X_MessageBacklog
    //=========================================================================
    if (typeof ConfigManager !== 'undefined' && typeof Game_System !== 'undefined') {

        function toBacklogFormat(sys, str) {
            if (sys && typeof sys.convertMessageBacklogText === 'function') {
                try { return sys.convertMessageBacklogText(str); } catch (e) {}
            }
            return String(str);
        }

        function normalizeForMatch(str) {
            return String(str)
                .replace(/<br\s*\/?>/gi, '')
                .replace(/\\[A-Z]+\[.*?\]/gi, '')
                .replace(/\\[A-Z]+/gi, '')
                .replace(/\x1b./g, '')
                .replace(/[\s\n\r\u3000]+/g, '')
                .trim()
                .toLowerCase();
        }

        // Сравнивает сообщения с учётом префикса говорящего (???<br> и т.п.)
        function isSameMessage(a, b) {
            var na = normalizeForMatch(a);
            var nb = normalizeForMatch(b);
            if (!na || !nb) return false;
            if (na === nb) return true;

            // Разница должна быть только в коротком префиксе (имя говорящего и теги)
            var diff = Math.abs(na.length - nb.length);
            if (diff > 30) return false;

            return na.endsWith(nb) || nb.endsWith(na);
        }

        function findOriginalKey(text) {
            var msgData = ($dataTranslations && $dataTranslations['msg']) || {};
            for (var orig in msgData) {
                if (!msgData.hasOwnProperty(orig)) continue;
                if (isSameMessage(text, orig)) return orig;

                var langMap = msgData[orig];
                for (var lang in langMap) {
                    if (!langMap.hasOwnProperty(lang)) continue;
                    if (isSameMessage(text, langMap[lang])) return orig;
                }
            }
            return null;
        }

        function replaceKeepPrefix(entry, sys, oldCandidates, formattedNew) {
            // 1) Пробуем точно заменить суффикс, сохранив \C[...]???...<br>
            for (var i = 0; i < oldCandidates.length; i++) {
                var oldF = oldCandidates[i];
                if (oldF && entry.length >= oldF.length && entry.slice(-oldF.length) === oldF) {
                    return entry.slice(0, entry.length - oldF.length) + formattedNew;
                }
            }
            // 2) Фолбэк: отрезаем всё до последнего <br> или \n
            var brIdx = entry.lastIndexOf('<br>');
            if (brIdx >= 0) {
                return entry.slice(0, brIdx + 4) + formattedNew;
            }
            var nlIdx = entry.lastIndexOf('\n');
            if (nlIdx >= 0) {
                return entry.slice(0, nlIdx + 1) + formattedNew;
            }
            return formattedNew;
        }

        function convertBacklogLanguage(sys, oldLang, newLang) {
            if (!sys || !sys._messageBacklog || oldLang === newLang) return;
            var msgData = ($dataTranslations && $dataTranslations['msg']) || {};
            var backlog = sys._messageBacklog;

            for (var i = 0; i < backlog.length; i++) {
                var entry = backlog[i];
                if (!entry) continue;

                for (var orig in msgData) {
                    if (!msgData.hasOwnProperty(orig)) continue;
                    var langMap = msgData[orig];
                    var candidates = [orig, toBacklogFormat(sys, orig)];

                    for (var lang in langMap) {
                        if (!langMap.hasOwnProperty(lang)) continue;
                        candidates.push(langMap[lang]);
                        candidates.push(toBacklogFormat(sys, langMap[lang]));
                    }

                    var matched = false;
                    for (var c = 0; c < candidates.length; c++) {
                        if (isSameMessage(entry, candidates[c])) {
                            matched = true;
                            break;
                        }
                    }

                    if (matched) {
                        var newText = (newLang && langMap[newLang]) ? langMap[newLang] : orig;
                        var formattedNew = toBacklogFormat(sys, newText);

                        var oldForms = [toBacklogFormat(sys, orig)];
                        if (oldLang && langMap[oldLang]) {
                            oldForms.unshift(toBacklogFormat(sys, langMap[oldLang]));
                        }

                        backlog[i] = replaceKeepPrefix(entry, sys, oldForms, formattedNew);
                        break;
                    }
                }
            }
        }

        // Перехват ConfigManager.language, если SRD уже загружен
        var langDesc = Object.getOwnPropertyDescriptor(ConfigManager, 'language');
        if (langDesc && typeof langDesc.set === 'function') {
            Object.defineProperty(ConfigManager, 'language', {
                get: langDesc.get,
                set: function(value) {
                    var oldLang = ConfigManager.getLanguage();
                    langDesc.set.call(this, value);
                    var newLang = ConfigManager.getLanguage();
                    if (oldLang !== newLang) {
                        convertBacklogLanguage($gameSystem, oldLang, newLang);
                    }
                },
                configurable: true
            });
        }

        // Перехват смены языка в Options (работает при любом порядке плагинов)
        if (typeof Window_Options !== 'undefined' && Window_Options.prototype.changeValue) {
            var _Window_Options_changeValue = Window_Options.prototype.changeValue;
            Window_Options.prototype.changeValue = function(symbol, value) {
                var oldLang = ConfigManager.getLanguage ? ConfigManager.getLanguage() : null;
                var result = _Window_Options_changeValue.apply(this, arguments);
                if (symbol === 'language' && ConfigManager.getLanguage) {
                    var newLang = ConfigManager.getLanguage();
                    if (oldLang !== newLang) {
                        convertBacklogLanguage($gameSystem, oldLang, newLang);
                    }
                }
                return result;
            };
        }

        // Перехват forceTranslation, если SRD уже загружен
        if (Game_System.prototype.forceTranslation) {
            var _forceTranslation = Game_System.prototype.forceTranslation;
            Game_System.prototype.forceTranslation = function(language) {
                var oldLang = ConfigManager.getLanguage ? ConfigManager.getLanguage() : null;
                var result = _forceTranslation.apply(this, arguments);
                var newLang = ConfigManager.getLanguage ? ConfigManager.getLanguage() : null;
                if (oldLang !== newLang) {
                    convertBacklogLanguage(this, oldLang, newLang);
                }
                return result;
            };
        }

        // Перехват pluginCommand для SetTranslation/RevertTranslation при любом порядке
        if (typeof Game_Interpreter !== 'undefined' && Game_Interpreter.prototype.pluginCommand) {
            var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
            Game_Interpreter.prototype.pluginCommand = function(command, args) {
                var oldLang = ConfigManager.getLanguage ? ConfigManager.getLanguage() : null;
                var result = _pluginCommand.apply(this, arguments);
                if (ConfigManager.getLanguage) {
                    var newLang = ConfigManager.getLanguage();
                    if (oldLang !== newLang) {
                        convertBacklogLanguage($gameSystem, oldLang, newLang);
                    }
                }
                return result;
            };
        }

        // Дедупликация и обновление backlog с учётом языков
        if (typeof Game_System.prototype.addMessageBacklog === 'function') {
            Game_System.prototype.addMessageBacklog = function(text) {
                if (!this.isMessageBacklogLoggingEnabled()) return;

                var rawText = text;
                text = this.convertMessageBacklogText(text);

                var backlog = this._messageBacklog || (this._messageBacklog = []);

                var candidates = [text, rawText];
                var originalKey = findOriginalKey(text) || findOriginalKey(rawText);
                if (originalKey) {
                    var msgData = ($dataTranslations && $dataTranslations['msg']) || {};
                    var langMap = msgData[originalKey] || {};
                    candidates.push(originalKey);
                    candidates.push(this.convertMessageBacklogText(originalKey));
                    for (var lang in langMap) {
                        if (!langMap.hasOwnProperty(lang)) continue;
                        candidates.push(langMap[lang]);
                        candidates.push(this.convertMessageBacklogText(langMap[lang]));
                    }
                }

                // Если такое же сообщение уже есть (на любом языке) — обновляем на месте
                if (backlog && backlog.length > 0) {
                    for (var i = backlog.length - 1; i >= 0; i--) {
                        for (var c = 0; c < candidates.length; c++) {
                            if (isSameMessage(backlog[i], candidates[c])) {
                                backlog[i] = text;
                                return;
                            }
                        }
                    }
                }

                backlog.push(text);

                var maxEntries = 20;
                if (typeof Yanfly !== 'undefined' && Yanfly.Param && Yanfly.Param.MsgBacklogMaxEntries) {
                    maxEntries = Yanfly.Param.MsgBacklogMaxEntries;
                }
                while (backlog.length > maxEntries) backlog.shift();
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