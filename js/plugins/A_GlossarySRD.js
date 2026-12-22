//=============================================================================
// A_GlossarySRD.js
// Интеграция с SRD Translation Engine: stub TranslationManager, перевод
// SG-тегов и имён в бою. Порядок загрузки относительно SRD не важен —
// все проверки отложены до рантайма.
// Загружать ПОСЛЕ A_GlossaryCore.js (для стабильности).
//=============================================================================

/*:
 * @plugindesc A_GlossarySRD — перевод SG-тегов и имён через SRD Translation Engine
 * @author custom
 * @help
 * Требует: SRD_TranslationEngine.js (может грузиться раньше или позже).
 * A_GlossaryCore.js желательно загружать раньше.
 */

(function() {
    'use strict';

    //---------------------------------------------------------------------------
    // TranslationManager stub (если SRD ещё не определил)
    //---------------------------------------------------------------------------
    if (typeof TranslationManager === 'undefined') window.TranslationManager = {};

    if (typeof TranslationManager.translateIfNeed !== 'function') {
        TranslationManager.translateIfNeed = function(text) {
            if (typeof SRD !== 'undefined' && SRD.TranslationEngine && SRD.TranslationEngine.translate) {
                return SRD.TranslationEngine.translate(text);
            }
            return text;
        };
    }
    if (typeof TranslationManager.getTranslatePromise !== 'function') {
        TranslationManager.getTranslatePromise = function(text) {
            return Promise.resolve(TranslationManager.translateIfNeed(text));
        };
    }

    //---------------------------------------------------------------------------
    // SRD: динамический перевод SGDescription* и SGCategory
    // Проверка SRD отложена до isDatabaseLoaded.
    //---------------------------------------------------------------------------
    var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function() {
        if (!_DataManager_isDatabaseLoaded.call(this)) return false;
        if (!DataManager._glossaryTranslationPatched) {
            if (typeof SRD !== 'undefined' && SRD.TranslationEngine) {
                patchGlossaryItems($dataItems);
                patchGlossaryItems($dataWeapons);
                patchGlossaryItems($dataArmors);
                DataManager._glossaryTranslationPatched = true;
            }
        }
        return true;
    };

    function patchGlossaryItems(dataArray) {
        if (!dataArray) return;
        var defaultLang = SRD.TranslationEngine.sourceName || 'English';
        for (var idx = 0; idx < dataArray.length; idx++) {
            (function(item) {
                if (!item || !item.note) return;
                var translations = parseGlossaryTranslations(item.note);
                var tagsToTranslate = [];
                for (var key in item.meta) {
                    if (key.indexOf('SGDescription') === 0 || key === 'SGCategory') tagsToTranslate.push(key);
                }
                tagsToTranslate.forEach(function(tag) {
                    if (!(tag in item.meta)) return;
                    var originalValue = item.meta[tag];
                    Object.defineProperty(item.meta, tag, {
                        get: function() {
                            var lang = ConfigManager.getLanguage ? ConfigManager.getLanguage() : null;
                            if (!lang || lang === defaultLang || !translations[lang]) return originalValue;
                            return translations[lang][tag] || originalValue;
                        },
                        configurable: true
                    });
                });
            })(dataArray[idx]);
        }
    }

    function parseGlossaryTranslations(note) {
        var allTranslations = {};
        var blockRegex = /<(\w+)\s+Translation>([\s\S]*?)<\/\1\s+Translation>/gi;
        var blockMatch;
        while ((blockMatch = blockRegex.exec(note)) !== null) {
            var lang = blockMatch[1];
            var body = blockMatch[2];
            var fields = {};
            var fieldRegex = /\[([^\]\r\n]+)\]:([\s\S]*?)(?=\r?\n\[|$)/g;
            var fieldMatch;
            while ((fieldMatch = fieldRegex.exec(body)) !== null) {
                var key = fieldMatch[1].trim();
                var value = fieldMatch[2].replace(/[\r\n]+$/, '');
                fields[key] = value;
            }
            allTranslations[lang] = fields;
        }
        return allTranslations;
    }

    //---------------------------------------------------------------------------
    // SRD: перевод имён врагов, состояний, навыков в бою
    //---------------------------------------------------------------------------
    var _srdLang = function() { return ConfigManager.getLanguage ? ConfigManager.getLanguage() : null; };
    function _srdTranslateField(data, field) {
        if (!data || !data._tt_translations || !_srdLang()) return data ? data[field] : undefined;
        var trans = data._tt_translations[_srdLang()];
        return (trans && trans[field]) || data[field];
    }

    Game_Enemy.prototype.letterForDuplicate = function() {
        var enemies = $gameTroop.members().filter(function(e) {
            return e.enemyId() === this.enemyId();
        }, this);
        if (enemies.length <= 1) return '';
        var indexAmong = enemies.indexOf(this);
        return String.fromCharCode(65 + indexAmong);
    };

    var _enemyName = Game_Enemy.prototype.name;
    Game_Enemy.prototype.name = function() {
        var base = _srdTranslateField(this.enemy(), 'name') || _enemyName.call(this);
        if (!$gameParty.inBattle()) return base;
        var letter = this.letterForDuplicate();
        return letter ? base + ' ' + letter : base;
    };

    var _stateName = Game_Battler.prototype.stateText;
    Game_Battler.prototype.stateText = function(stateId) {
        var state = $dataStates[stateId];
        if (!state || !state.autoRemovalTiming) return '';
        var name = _srdTranslateField(state, 'name');
        return name || _stateName.call(this, stateId);
    };

    var _getStateText = Game_BattlerBase.prototype.allIcons;
    Game_BattlerBase.prototype.allIcons = function() {
        var icons = _getStateText.call(this);
        if (!this.isActor && this._states) {
            this._states.forEach(function(stateId) {
                var state = $dataStates[stateId];
                if (state && state.iconIndex > 0) {
                    var name = _srdTranslateField(state, 'name');
                    if (name) state.name = name;
                }
            });
        }
        return icons;
    };

    var _displayAction = Window_BattleLog.prototype.displayAction;
    Window_BattleLog.prototype.displayAction = function(subject, item) {
        var originalName = item.name;
        var translated = _srdTranslateField(item, 'name');
        if (translated) item.name = translated;
        _displayAction.call(this, subject, item);
        item.name = originalName;
    };

})();