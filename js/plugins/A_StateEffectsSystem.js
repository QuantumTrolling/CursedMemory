//=============================================================================
// A_StateEffectsSystem.js
// ----------------------------------------------------------------------------
// Объединяет:
//   - A_fix_dinamycal_scale.js (динамические бонусы параметров)
//   - A_states_heal.js (heal/reaction/on-use/after-action/pre-action)
//   - CustomAfterActionEffect.js (FixForcedActionStateTicks + After Action)
//   - A_remove_on_death_sta.js (remove effects on death + forceAddState)
//
// Требует (загружены раньше):
//   - YEP_BuffsStatesCore, YEP_BattleEngineCore
//   - YEP_BaseParamControl (опционально)
//   - YEP_ElementCore (опционально)
//   - Olivia_OctoBattle (опционально)
//
// Отладка (console.log/trace/warn, обёртки addState/removeState) полностью
// убрана — оставлены только предохранители от бесконечной рекурсии.
//=============================================================================

/*:
 * @plugindesc A_StateEffectsSystem — динамические состояния, heal-триггеры, forced-action, after-action
 * @author custom
 * @help
 * Объединяет A_fix_dinamycal_scale + A_states_heal + CustomAfterActionEffect +
 * A_remove_on_death_sta.
 *
 * Параметры Reaction Groups — перенесите сюда из A_states_heal (или оставьте
 * в старой записи plugins.js — при пустом значении будет прочитано оттуда).
 *
 * @param Reaction Groups
 * @type text[]
 * @default ["with Wind: Fire Swirl, Water Swirl, Cold Swirl, Lightning Swirl","with Water: Vaporize, Frozen, Charged, Water Swirl","with Earth: Combustion, Aggravate","with Ice: Melt, Frozen, Conduct, Cold Swirl","with Fire: Vaporize, Melt, Overload, Fire Swirl, Combustion","with Lightning: Overload, Charged, Conduct, Lightning Swirl, Aggravate","with Any: Fire Swirl, Water Swirl, Cold Swirl, Lightning Swirl, Vaporize, Frozen, Charged, Combustion, Aggravate, Melt, Conduct, Overload"]
 */

var Imported = Imported || {};
Imported.A_StateEffectsSystem = true;

(function() {
    'use strict';

    // =========================================================================
    // ОБЩИЕ ХЕЛПЕРЫ / ПРЕДОХРАНИТЕЛИ
    // =========================================================================
    var _HST_depth = 0;
    var _HST_MAX_DEPTH = 100;
    var _HST_actionEvalCount = 0;
    var _HST_MAX_EVALS_PER_ACTION = 1000;

    function _HST_enter() {
        _HST_depth++;
        if (_HST_depth > _HST_MAX_DEPTH) {
            _HST_depth--;
            throw new Error('A_StateEffectsSystem: infinite recursion guard');
        }
    }
    function _HST_exit() { _HST_depth--; }
    function _HST_countEval() {
        _HST_actionEvalCount++;
        if (_HST_actionEvalCount > _HST_MAX_EVALS_PER_ACTION) {
            throw new Error('A_StateEffectsSystem: runaway evals guard');
        }
    }

    // =========================================================================
    // DYNAMIC PARAMS (A_fix_dinamycal_scale)
    // =========================================================================
    (function() {
        var PARAM_MAP = {
            MHP: 0, MMP: 1, ATK: 2, DEF: 3, MAT: 4, MDF: 5, AGI: 6, LUK: 7
        };
        var _Game_BattlerBase_param = Game_BattlerBase.prototype.param;
        var STANDARD_FORMULA =
            /^\s*\(\s*base\s*\+\s*plus\s*\)\s*\*\s*paramRate\s*\*\s*buffRate\s*\+\s*flat\s*$/;

        function safeGetActor(actorId) {
            if (typeof $gameActors === 'undefined' || !$gameActors._data) return null;
            return $gameActors._data[actorId] || null;
        }
        function safePartyMembers() {
            if (typeof $gameParty === 'undefined' || typeof $gameActors === 'undefined') return [];
            if (!$gameParty._actors || !$gameActors._data) return [];
            var result = [];
            var ids = $gameParty._actors;
            for (var i = 0; i < ids.length; i++) {
                var actor = $gameActors._data[ids[i]];
                if (actor) result.push(actor);
            }
            return result;
        }
        function safeMembers(unit) {
            if (!unit) return [];
            if (typeof $gameParty !== 'undefined' && unit === $gameParty) return safePartyMembers();
            try { return unit.members() || []; } catch (e) { return []; }
        }
        function isReady(battler) {
            if (!battler._states) return false;
            if (!battler.isActor || !battler.isActor()) return true;
            if (!battler._actorId) return false;
            if (typeof $gameActors === 'undefined' || !$gameActors._data) return false;
            return !!$gameActors._data[battler._actorId];
        }
        function computeBaseValue(battler, paramId) {
            var useManual = false;
            if (typeof Yanfly !== 'undefined' && Yanfly.Param && Yanfly.Param.BPCFormula) {
                var f = String(Yanfly.Param.BPCFormula[paramId] || '');
                if (STANDARD_FORMULA.test(f)) useManual = true;
            }
            if (useManual) {
                try {
                    var base = battler.paramBase(paramId);
                    var plus = battler.paramPlus(paramId);
                    var rate = battler.paramRate(paramId);
                    var buff = battler.paramBuffRate(paramId);
                    var flat = battler.paramFlat ? battler.paramFlat(paramId) : 0;
                    var minV = battler.paramMin ? battler.paramMin(paramId) : 1;
                    var maxV = Math.max(minV, battler.paramMax ? battler.paramMax(paramId) : 999999);
                    var raw = (base + plus) * rate * buff + flat;
                    return Math.round(Math.min(Math.max(raw, minV), maxV));
                } catch (e) { /* fallthrough */ }
            }
            return _Game_BattlerBase_param.call(battler, paramId);
        }

        Game_BattlerBase.prototype.param = function(paramId) {
            if (!this._paramCalcSet) this._paramCalcSet = {};
            if (this._paramCalcSet[paramId]) {
                return (this._paramPlus && this._paramPlus[paramId]) || 0;
            }
            this._paramCalcSet[paramId] = true;
            try {
                var baseValue = 0;
                try { baseValue = computeBaseValue(this, paramId); }
                catch (e) {
                    try { baseValue = this.paramBase(paramId) || 0; } catch (e2) { baseValue = 0; }
                }
                if (!isReady(this)) return baseValue;

                // ===== Аура =====
                var auraBonusPercent = 0;
                try {
                    if (this.friendsUnit) {
                        var members = safeMembers(this.friendsUnit());
                        for (var m = 0; m < members.length; m++) {
                            var member = members[m];
                            if (!member || member === this) continue;
                            if (typeof member._hp !== 'number' || member._hp <= 0) continue;
                            var mStates;
                            try { mStates = member.states(); } catch (e) { continue; }
                            if (!mStates) continue;
                            for (var j = 0; j < mStates.length; j++) {
                                var state = mStates[j];
                                if (!state || !state.note) continue;
                                var regexAuraTP = /<(\w+)\s+BONUS\s+FROM\s+AURA\s+TP\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)\s*%?>/gi;
                                var matchAura;
                                while ((matchAura = regexAuraTP.exec(state.note)) !== null) {
                                    var target = matchAura[1].toUpperCase();
                                    var tpStep = Number(matchAura[2]);
                                    var percent = Number(matchAura[3]) / 100;
                                    if ((PARAM_MAP[target] === paramId || target === "ALLSTAT") && tpStep > 0) {
                                        auraBonusPercent += Math.floor((member._tp || 0) / tpStep) * percent;
                                    }
                                }
                            }
                        }
                    }
                } catch (e) {}

                var states = this.states();
                var bonusFlat = 0;
                var bonusPercent = 0;

                for (var i = 0; i < states.length; i++) {
                    var note = states[i].note || "";
                    var regex, m;

                    regex = /<(\w+)\s+BONUS\s+IF\s+WITH\s+STATE\s+(\d+)\s+FROM\s+ACTORS\s+(\w+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var stateId = Number(m[2]);
                        var sourceParam = m[3].toUpperCase();
                        var percent = Number(m[4]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (PARAM_MAP[sourceParam] === undefined) continue;
                        if (!this.isStateAffected(stateId)) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            sum += _Game_BattlerBase_param.call(mm, PARAM_MAP[sourceParam]);
                        }
                        bonusFlat += Math.floor(sum * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+(\w+)\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var sourceParam = m[2].toUpperCase();
                        var stateId = Number(m[3]);
                        var percent = Number(m[4]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (PARAM_MAP[sourceParam] === undefined) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            if (mm.isStateAffected(stateId)) {
                                sum += _Game_BattlerBase_param.call(mm, PARAM_MAP[sourceParam]);
                            }
                        }
                        bonusFlat += Math.floor(sum * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+MISSING\s+HP\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var stateId = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            if (mm.isStateAffected(stateId)) {
                                sum += Math.max(0, (mm.mhp || 0) - mm._hp);
                            }
                        }
                        bonusFlat += Math.floor(sum * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+CURRENT\s+HP\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var stateId = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            if (mm.isStateAffected(stateId)) sum += mm._hp;
                        }
                        bonusFlat += Math.floor(sum * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+MISSING\s+HP\s*%\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var stateId = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            if (mm.isStateAffected(stateId)) {
                                var mhp = mm.mhp || 1;
                                sum += Math.max(0, mhp - mm._hp) / mhp * 100;
                            }
                        }
                        bonusFlat += Math.floor(sum * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+CURRENT\s+HP\s*%\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var stateId = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            if (mm.isStateAffected(stateId)) {
                                var mhp = mm.mhp || 1;
                                sum += mm._hp / mhp * 100;
                            }
                        }
                        bonusFlat += Math.floor(sum * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ALLY\s+MIN\s+HP\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var percent = Number(m[2]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var minHp = Infinity;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            if (mm._hp < minHp) minHp = mm._hp;
                        }
                        if (minHp === Infinity) minHp = 0;
                        bonusFlat += Math.floor(minHp * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+PER\s+ACTORS\s+CURRENT\s+HP\s*%\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var stateId = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            if (mm.isStateAffected(stateId)) {
                                var mhp = mm.mhp || 1;
                                sum += mm._hp / mhp * 100;
                            }
                        }
                        bonusPercent += sum * percent;
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+(\w+)\s+FULL\s+HP\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var sourceParam = m[2].toUpperCase();
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (PARAM_MAP[sourceParam] === undefined) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var sum = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            var mhp = mm.mhp || 0;
                            if (mm._hp >= mhp) {
                                sum += _Game_BattlerBase_param.call(mm, PARAM_MAP[sourceParam]);
                            }
                        }
                        bonusFlat += Math.floor(sum * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ALLIES\s+MISSING\s+HP\s*:\s*(-?\d+\.?\d*)\s*%>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var percent = parseFloat(m[2]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (!this.friendsUnit) continue;
                        var members = safeMembers(this.friendsUnit());
                        var totalMissing = 0;
                        for (var k = 0; k < members.length; k++) {
                            var mm = members[k];
                            if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                            totalMissing += Math.max(0, (mm.mhp || 0) - mm._hp);
                        }
                        bonusFlat += Math.floor(totalMissing * percent);
                    }

                    regex = /<(\w+)[ _]?BONUS[ _]?FROM[ _]?([\w ]+?)(\s*%)?\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var source = m[2].toUpperCase().trim();
                        var isPercent = !!m[3];
                        var mult = parseFloat(m[4]);
                        if (m[0].indexOf('%') >= 0) mult /= 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if ((source === "SHIELD" || source === "CURRENT SHIELD") && this.isStateAffected(157)) continue;
                        if (source === "ALLY MIN HP") continue;
                        bonusFlat += Math.floor(this.getSourceValue(source, isPercent) * mult);
                    }

                    regex = /<(\w+)[ _]?BONUS[ _]?PER[ _]?([\w ]+?)(\s*%)?\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var source = m[2].toUpperCase().trim();
                        var isPercent = !!m[3];
                        var mult = parseFloat(m[4]);
                        if (m[0].indexOf('%') >= 0) mult /= 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if ((source === "SHIELD" || source === "CURRENT SHIELD") && this.isStateAffected(157)) continue;
                        bonusPercent += mult * this.getSourceValue(source, isPercent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTOR\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)%\s*,\s*(\w+)\s*>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var actorId = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        var sourceParam = m[4].toUpperCase();
                        if (PARAM_MAP[target] !== paramId) continue;
                        var actor = safeGetActor(actorId);
                        if (!actor) continue;
                        if (PARAM_MAP[sourceParam] === undefined) continue;
                        var sourceValue = _Game_BattlerBase_param.call(actor, PARAM_MAP[sourceParam]);
                        bonusFlat += Math.floor(sourceValue * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+ACTOR\s+FULL\s+HP\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)%\s*>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var actorId = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (this._hp < this.mhp) continue;
                        var actor = safeGetActor(actorId);
                        if (!actor) continue;
                        var sourceValue = _Game_BattlerBase_param.call(actor, PARAM_MAP[target]);
                        bonusFlat += Math.floor(sourceValue * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+(\w+)\s+FULL\s+HP\s*:\s*(-?\d+\.?\d*)%\s*>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var source = m[2].toUpperCase();
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (PARAM_MAP[source] === undefined) continue;
                        if (this._hp < this.mhp) continue;
                        var sourceValue = _Game_BattlerBase_param.call(this, PARAM_MAP[source]);
                        bonusFlat += Math.floor(sourceValue * percent);
                    }

                    regex = /<ALLSTAT\s+BONUS\s+FROM\s+ACTOR\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)%\s*(?:,\s*ALLSTAT\s*)?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var actorId = Number(m[1]);
                        var percent = Number(m[2]) / 100;
                        var actor = safeGetActor(actorId);
                        if (!actor) continue;
                        var sourceValue = _Game_BattlerBase_param.call(actor, paramId);
                        bonusFlat += Math.floor(sourceValue * percent);
                    }

                    regex = /<(\w+)\s+BONUS\s+PER\s+ACTOR\s+(\w+)\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)\s*%\s+PER\s+(\d+)\s*>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var sourceParam = m[2].toUpperCase();
                        var actorId = Number(m[3]);
                        var percent = Number(m[4]) / 100;
                        var step = Number(m[5]);
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (PARAM_MAP[sourceParam] === undefined) continue;
                        if (step <= 0) continue;
                        var actor = safeGetActor(actorId);
                        if (!actor) continue;
                        var sourceValue = _Game_BattlerBase_param.call(actor, PARAM_MAP[sourceParam]);
                        var units = Math.floor(sourceValue / step);
                        bonusPercent += units * percent;
                    }

                    regex = /<(\w+)\s+BONUS\s+FROM\s+TP\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)\s*%?>/gi;
                    while ((m = regex.exec(note)) !== null) {
                        var target = m[1].toUpperCase();
                        var step = Number(m[2]);
                        var percent = Number(m[3]) / 100;
                        if (PARAM_MAP[target] !== paramId) continue;
                        if (step <= 0) continue;
                        var tp = this._tp || 0;
                        bonusPercent += Math.floor(tp / step) * percent;
                    }
                }

                return (
                    baseValue +
                    Math.floor(baseValue * bonusPercent) +
                    Math.floor(baseValue * auraBonusPercent) +
                    bonusFlat
                );
            } finally {
                this._paramCalcSet[paramId] = false;
            }
        };

        Game_BattlerBase.prototype.getSourceValue = function(source, isPercent) {
            if (PARAM_MAP[source] !== undefined) {
                return _Game_BattlerBase_param.call(this, PARAM_MAP[source]);
            }
            if (source === "CURRENT HP") {
                if (isPercent) {
                    var mhp = this.mhp || 1;
                    return (this._hp || 0) / mhp * 100;
                }
                return this._hp || 0;
            }
            if (source === "MISSING HP") {
                var mhp = this.mhp || 0;
                var missing = Math.max(0, mhp - (this._hp || 0));
                if (isPercent) return mhp > 0 ? missing / mhp * 100 : 0;
                return missing;
            }
            if (source === "CURRENT MP") {
                if (isPercent) {
                    var mmp = this.mmp || 1;
                    return (this._mp || 0) / mmp * 100;
                }
                return this._mp || 0;
            }
            if (source === "CURRENT SHIELD" || source === "SHIELD") {
                if (typeof this.isStateAffected === "function") {
                    var breakStateId = 4;
                    if (typeof Olivia !== 'undefined' && Olivia.OctoBattle && Olivia.OctoBattle.BreakShield) {
                        breakStateId = Olivia.OctoBattle.BreakShield.StunStateId;
                    }
                    if (this.isStateAffected(breakStateId)) return 0;
                }
                if (typeof this.currentBreakShield === "function") {
                    return this.currentBreakShield();
                }
                return 0;
            }
            return 0;
        };

        // Equipment preview fix
        if (typeof Window_EquipStatus !== 'undefined' && Window_EquipStatus.prototype.setTempActor) {
            var _setTempActor = Window_EquipStatus.prototype.setTempActor;
            Window_EquipStatus.prototype.setTempActor = function(tempActor) {
                if (tempActor && tempActor !== this._tempActor) {
                    try {
                        tempActor._paramCalcSet = {};
                        tempActor._baseParamCache = undefined;
                        if (typeof tempActor.refresh === 'function') tempActor.refresh();
                    } catch (e) {}
                }
                _setTempActor.call(this, tempActor);
            };
        }
        if (Game_Actor.prototype.cloneForEquip) {
            var _cloneForEquip = Game_Actor.prototype.cloneForEquip;
            Game_Actor.prototype.cloneForEquip = function(slotId, item) {
                var actor = _cloneForEquip.call(this, slotId, item);
                actor._paramCalcSet = {};
                actor._baseParamCache = undefined;
                try { actor.refresh(); } catch (e) {}
                return actor;
            };
        }
        if (typeof Scene_Equip !== 'undefined' && Scene_Equip.prototype.makeTempActor) {
            var _makeTempActor = Scene_Equip.prototype.makeTempActor;
            Scene_Equip.prototype.makeTempActor = function() {
                var actor = _makeTempActor.call(this);
                if (actor) {
                    try {
                        actor._paramCalcSet = {};
                        actor._baseParamCache = undefined;
                        if (typeof actor.refresh === 'function') actor.refresh();
                    } catch (e) {}
                }
                return actor;
            };
        }
    })();

    // =========================================================================
    // STATE EFFECTS / HEAL / REACTIONS (A_states_heal)
    // =========================================================================
    function parseReactionGroupsParam() {
        var raw = PluginManager.parameters('A_StateEffectsSystem')['Reaction Groups'];
        if ((raw === undefined || raw === '' || raw === '[]') && PluginManager.parameters('A_states_heal')) {
            raw = PluginManager.parameters('A_states_heal')['Reaction Groups'];
        }
        if (typeof raw === 'string') {
            var t = raw.trim();
            if (t) { try { raw = JSON.parse(t); } catch (e) { raw = []; } }
            else raw = [];
        }
        if (!Array.isArray(raw)) raw = [];
        var groups = {};
        for (var i = 0; i < raw.length; i++) {
            var line = String(raw[i] == null ? '' : raw[i]).trim();
            if (!line) continue;
            var sep = line.indexOf(':');
            if (sep < 0) sep = line.indexOf('=');
            if (sep < 0) continue;
            var gName = line.slice(0, sep).trim().toLowerCase();
            if (!gName) continue;
            var members = line.slice(sep + 1).trim().split(',')
                .map(function(s) { return s.trim().toLowerCase(); })
                .filter(function(s) { return s.length > 0; });
            if (!members.length) continue;
            if (!groups[gName]) groups[gName] = [];
            for (var m = 0; m < members.length; m++) {
                if (groups[gName].indexOf(members[m]) < 0) groups[gName].push(members[m]);
            }
        }
        return groups;
    }
    DataManager._reactionGroups = parseReactionGroupsParam();

    function _HST_runTagBlock(block, thisArg, ctx) {
        if (block._fn === undefined) {
            try {
                block._fn = new Function('user', 'stateOwner', 'stateId', 'state', 's', 'v',
                                         'value', 'item', 'target', 'action',
                                         block.code + '\n;return value;');
            } catch (e) { block._fn = null; }
        }
        if (!block._fn) return ctx.value;
        try {
            return block._fn.call(thisArg, ctx.user, ctx.stateOwner, ctx.stateId, ctx.state,
                                   ctx.s, ctx.v, ctx.value, ctx.item, ctx.target, thisArg);
        } catch (e) { return ctx.value; }
    }

    DataManager.processSkillTags = function(group) {
        for (var n = 1; n < group.length; n++) {
            var obj = group[n];
            if (!obj) continue;
            obj.skillTags = [];
            var notedata = obj.note.split(/[\r\n]+/);
            for (var i = 0; i < notedata.length; i++) {
                if (/<Tag:\s*([^>]+)>/i.test(notedata[i])) {
                    obj.skillTags.push(RegExp.$1.trim());
                }
            }
        }
    };

    function parseOnUseSkillTagParams(raw) {
        var parts = raw.split(',').map(function(s) { return s.trim(); });
        var scope = 'ally';
        var tag;
        if (parts.length >= 2 && /^(ally|self|any)$/i.test(parts[0])) {
            scope = parts[0].toLowerCase();
            tag = parts.slice(1).join(',').trim();
        } else {
            tag = raw.trim();
        }
        return { scope: scope, tag: tag };
    }

    function detectValueModifier(code) {
        return /\bvalue\s*(?:[+\-*/]?=(?!=)|\+\+|--)/.test(code);
    }

    DataManager.processHealStateNotetags = function(group) {
        for (var n = 1; n < group.length; n++) {
            var obj = group[n];
            if (!obj) continue;
            obj.customHealEffect = "";
            obj.customAllyHealEffect = "";
            obj.customPartyHealEffect = "";
            obj.customAllyActionEffect = "";
            obj.customAllyPreActionEffect = "";
            obj.allyTriggerSkillIds = [];
            obj.allyTriggerStateId = 0;
            obj.allyPreActionParams = null;
            obj.blockHealing = false;
            obj.onUseSkillWithTag = [];
            obj.onReaction = [];
            var notedata = obj.note.split(/[\r\n]+/);
            var mode = "";
            var currentTagBlock = null;
            var currentReactionBlock = null;
            for (var i = 0; i < notedata.length; i++) {
                var line = notedata[i];

                if (currentReactionBlock) {
                    if (/<\/On Reaction/i.test(line)) { currentReactionBlock = null; continue; }
                    currentReactionBlock.code += line + "\n";
                    continue;
                }
                if (/<On Reaction\s+([^:>]+?)\s*:\s*([^>]+)>/i.test(line)) {
                    var rName = RegExp.$1.trim();
                    var rScope = RegExp.$2.trim().toLowerCase();
                    if (['self', 'ally', 'any'].indexOf(rScope) < 0) rScope = 'self';
                    currentReactionBlock = { name: rName, scope: rScope, code: '' };
                    obj.onReaction.push(currentReactionBlock);
                    continue;
                }

                if (/<On Use Skill with Tag:\s*([^>]+)>/i.test(line)) {
                    var parsed = parseOnUseSkillTagParams(RegExp.$1);
                    currentTagBlock = { scope: parsed.scope, tag: parsed.tag, code: '', isValueModifier: false };
                    obj.onUseSkillWithTag.push(currentTagBlock);
                    continue;
                }
                if (/<\/On Use Skill with Tag:\s*([^>]+)>/i.test(line)) {
                    if (currentTagBlock) {
                        currentTagBlock.isValueModifier = detectValueModifier(currentTagBlock.code);
                    }
                    currentTagBlock = null;
                    continue;
                }
                if (currentTagBlock) { currentTagBlock.code += line + "\n"; continue; }

                if (/<CUSTOM HEAL EFFECT>/i.test(line)) { mode = "heal"; continue; }
                if (/<\/CUSTOM HEAL EFFECT>/i.test(line)) { mode = ""; continue; }
                if (/<CUSTOM ALLY HEAL EFFECT>/i.test(line)) { mode = "allyheal"; continue; }
                if (/<\/CUSTOM ALLY HEAL EFFECT>/i.test(line)) { mode = ""; continue; }
                if (/<CUSTOM PARTY HEAL EFFECT>/i.test(line)) { mode = "partyheal"; continue; }
                if (/<\/CUSTOM PARTY HEAL EFFECT>/i.test(line)) { mode = ""; continue; }
                if (/<CUSTOM ALLY PRE-ACTION EFFECT>/i.test(line)) { mode = "allypreaction"; continue; }
                if (/<\/CUSTOM ALLY PRE-ACTION EFFECT>/i.test(line)) { mode = ""; continue; }
                if (/<CUSTOM ALLY ACTION EFFECT>/i.test(line)) { mode = "allyaction"; continue; }
                if (/<\/CUSTOM ALLY ACTION EFFECT>/i.test(line)) { mode = ""; continue; }

                if (/<BlockHealing>/i.test(line)) obj.blockHealing = true;

                if (/<Ally Pre-Action:\s*([^>]*)>/i.test(line)) {
                    var params = RegExp.$1.split(',').map(function(s) { return s.trim(); });
                    obj.allyPreActionParams = {
                        condResource: params[0] || 'tp',
                        condOperator: params[1] || '<',
                        condValue: Number(params[2]) || 50,
                        costResource: params[3] || 'mp',
                        costPerTarget: Number(params[4]) || 1,
                        rewardResource: params[5] || 'tp',
                        rewardAmount: Number(params[6]) || 50,
                        rewardStateId: Number(params[7]) || 0
                    };
                }

                if (mode === "heal") obj.customHealEffect += line + "\n";
                if (mode === "allyheal") obj.customAllyHealEffect += line + "\n";
                if (mode === "partyheal") obj.customPartyHealEffect += line + "\n";
                if (mode === "allypreaction") obj.customAllyPreActionEffect += line + "\n";
                if (mode === "allyaction") obj.customAllyActionEffect += line + "\n";

                if (/<ALLY TRIGGER SKILLS:\s*(.*)>/i.test(line)) {
                    obj.allyTriggerSkillIds = RegExp.$1.split(',').map(function(s) { return Number(s); });
                }
                if (/<ALLY TRIGGER STATE:\s*(\d+)>/i.test(line)) {
                    obj.allyTriggerStateId = Number(RegExp.$1);
                }
            }

            obj.hasHealEffect = obj.customHealEffect.length > 0;
            obj.hasAllyHealEffect = obj.customAllyHealEffect.length > 0;
            obj.hasPartyHealEffect = obj.customPartyHealEffect.length > 0;
            obj.hasAnyHealEffect = obj.hasHealEffect || obj.hasAllyHealEffect || obj.hasPartyHealEffect;
            obj.hasPreActionEffect = obj.customAllyPreActionEffect.length > 0;
            obj.hasActionEffect = obj.customAllyActionEffect.length > 0;
            obj.hasTagUse = obj.onUseSkillWithTag.length > 0;
            obj.hasReaction = obj.onReaction.length > 0;
            obj.hasPreActionParams = obj.allyPreActionParams !== null;
            obj.hasAllyTrigger = obj.allyTriggerSkillIds.length > 0 && obj.allyTriggerStateId > 0;
        }
    };

    DataManager.buildFastCaches = function() {
        DataManager._hasAnyHealEffectState = false;
        DataManager._hasAnyPartyHealEffectState = false;
        DataManager._hasAnyReactionBlock = false;
        DataManager._hasAnyTagUseState = false;
        DataManager._hasAnyPreActionParams = false;
        DataManager._hasAnyPreActionEffect = false;
        DataManager._hasAnyActionEffect = false;
        DataManager._hasAnyAllyTrigger = false;
        DataManager._reactionMap = {};

        function addEntry(key, stateId, blockIndex) {
            if (!key) return;
            var arr = DataManager._reactionMap[key];
            if (!arr) { arr = DataManager._reactionMap[key] = []; }
            for (var i = 0; i < arr.length; i++) {
                if (arr[i].stateId === stateId && arr[i].blockIndex === blockIndex) return;
            }
            arr.push({ stateId: stateId, blockIndex: blockIndex });
        }

        for (var n = 1; n < $dataStates.length; n++) {
            var st = $dataStates[n];
            if (!st) continue;
            if (st.hasHealEffect) DataManager._hasAnyHealEffectState = true;
            if (st.hasPartyHealEffect || st.hasAllyHealEffect) DataManager._hasAnyPartyHealEffectState = true;
            if (st.hasTagUse) DataManager._hasAnyTagUseState = true;
            if (st.hasPreActionParams) DataManager._hasAnyPreActionParams = true;
            if (st.hasPreActionEffect) DataManager._hasAnyPreActionEffect = true;
            if (st.hasActionEffect) DataManager._hasAnyActionEffect = true;
            if (st.hasAllyTrigger) DataManager._hasAnyAllyTrigger = true;

            if (st.hasReaction) {
                DataManager._hasAnyReactionBlock = true;
                for (var r = 0; r < st.onReaction.length; r++) {
                    var block = st.onReaction[r];
                    var nameLower = String(block.name).trim().toLowerCase();
                    if (!nameLower) continue;
                    addEntry(nameLower, st.id, r);
                    var groupMembers = DataManager._reactionGroups[nameLower];
                    if (groupMembers) {
                        for (var g = 0; g < groupMembers.length; g++) {
                            addEntry(groupMembers[g], st.id, r);
                        }
                    }
                }
            }
        }
    };

    DataManager.installReactionPopupHook = function() {
        if (DataManager._reactionPopupHooked) return;
        if (!DataManager._hasAnyReactionBlock) return;
        if (typeof Game_Battler.prototype.customPopup !== 'function') return;

        var _customPopup = Game_Battler.prototype.customPopup;
        Game_Battler.prototype.customPopup = function(text) {
            _customPopup.apply(this, arguments);
            if (typeof text !== 'string') return;
            if (text.charCodeAt(text.length - 1) !== 33) return;
            var triggerer = BattleManager._subject || BattleManager._healStateSubject;
            if (!triggerer || !triggerer.triggerReaction) return;
            var reactionName = text.replace(/[!\s]+$/, '').trim();
            if (!reactionName) return;
            triggerer.triggerReaction(reactionName, this);
        };
        DataManager._reactionPopupHooked = true;
    };

    Game_Battler.prototype.triggerReaction = function(reactionName, reactionTarget) {
        if (!reactionName) return;
        var nameLower = String(reactionName).trim().toLowerCase();
        if (!nameLower) return;
        var entries = DataManager._reactionMap[nameLower];
        if (!entries || entries.length === 0) return;
        _HST_enter();
        try {
            var triggerer = this;
            var allBattlers = $gameParty.members().concat($gameTroop.members());
            for (var i = 0; i < allBattlers.length; i++) {
                var owner = allBattlers[i];
                if (!owner || !owner.isAlive()) continue;
                for (var e = 0; e < entries.length; e++) {
                    var entry = entries[e];
                    if (!owner.isStateAffected(entry.stateId)) continue;
                    var state = $dataStates[entry.stateId];
                    if (!state || !state.onReaction) continue;
                    var block = state.onReaction[entry.blockIndex];
                    if (!block || !block.code) continue;
                    var scope = block.scope || 'self';
                    if (scope === 'self' && owner !== triggerer) continue;
                    if (scope === 'ally') {
                        if (owner === triggerer) continue;
                        if (owner.isActor() !== triggerer.isActor()) continue;
                    }
                    _HST_countEval();
                    var user = triggerer;
                    var stateOwner = owner;
                    var stateId = state.id;
                    var s = $gameSwitches._data;
                    var v = $gameVariables._data;
                    try { eval(block.code); } catch (err) {}
                }
            }
        } finally { _HST_exit(); }
    };

    Game_BattlerBase.prototype.isHealingBlocked = function() {
        var states = this.states().slice();
        for (var i = 0; i < states.length; i++) {
            if (states[i] && states[i].blockHealing) return true;
        }
        return false;
    };

    var _Game_BattlerBase_setHp = Game_BattlerBase.prototype.setHp;
    Game_BattlerBase.prototype.setHp = function(hp) {
        var oldHp = this.hp;
        if (hp > oldHp && this.isAlive() && this.isHealingBlocked()) hp = oldHp;
        _Game_BattlerBase_setHp.call(this, hp);
        var healAmount = this.hp - oldHp;
        if (healAmount <= 0) return;
        if (!$gameParty.inBattle()) return;
        if (!DataManager._hasAnyHealEffectState) return;
        if (this.processHealStateEffects) {
            var healer = BattleManager._healStateSubject || this;
            this.processHealStateEffects(healAmount, healer);
        }
    };

    var _Game_Battler_gainHp = Game_Battler.prototype.gainHp;
    Game_Battler.prototype.gainHp = function(value) {
        if (value > 0 && this.isAlive() && this.isHealingBlocked()) {
            this._result.hpDamage = 0;
            this._result.hpAffected = true;
            return;
        }
        _Game_Battler_gainHp.call(this, value);
    };

    Game_Battler.prototype.processHealStateEffects = function(value, healer) {
        if (!DataManager._hasAnyHealEffectState) return;
        _HST_enter();
        try {
            var target = this;
            var s = $gameSwitches._data;
            var v = $gameVariables._data;
            var states = target.states().slice();
            for (var i = 0; i < states.length; i++) {
                var state = states[i];
                if (!state || !state.hasHealEffect) continue;
                _HST_countEval();
                var user = target;
                var stateId = state.id;
                try { eval(state.customHealEffect); } catch (e) {}
            }
            if (!DataManager._hasAnyPartyHealEffectState) return;
            var unit = target.isActor() ? $gameParty : $gameTroop;
            var members = unit.members();
            for (var m = 0; m < members.length; m++) {
                var battler = members[m];
                if (!battler) continue;
                var battlerStates = battler.states().slice();
                for (var j = 0; j < battlerStates.length; j++) {
                    var state = battlerStates[j];
                    if (!state || !state.hasAnyHealEffect) continue;
                    _HST_countEval();
                    var user = battler;
                    var stateId = state.id;
                    if (state.hasPartyHealEffect) {
                        try { eval(state.customPartyHealEffect); } catch (e) {}
                    }
                    if (battler !== target && state.hasAllyHealEffect) {
                        try { eval(state.customAllyHealEffect); } catch (e) {}
                    }
                }
            }
        } finally { _HST_exit(); }
    };

    Game_Action.prototype.processTagValueModifiers = function(value, target) {
        var user = this.subject();
        if (!user || !user.isActor() || !user.isAlive()) return value;
        var item = this.item();
        if (!item || !item.skillTags || item.skillTags.length === 0) return value;
        var skillTagsLower = [];
        for (var t = 0; t < item.skillTags.length; t++) {
            skillTagsLower.push(String(item.skillTags[t]).trim().toLowerCase());
        }
        var states = user.states().slice();
        for (var i = 0; i < states.length; i++) {
            var state = states[i];
            if (!state || !state.hasTagUse) continue;
            var blocks = state.onUseSkillWithTag;
            for (var j = 0; j < blocks.length; j++) {
                var block = blocks[j];
                if (!block || !block.tag || !block.code) continue;
                if ((block.scope || 'ally') !== 'self') continue;
                if (!block.isValueModifier) continue;
                if (skillTagsLower.indexOf(String(block.tag).trim().toLowerCase()) < 0) continue;
                _HST_countEval();
                value = _HST_runTagBlock(block, this, {
                    user: user, stateOwner: user, stateId: state.id, state: state,
                    s: $gameSwitches._data, v: $gameVariables._data,
                    value: value, item: item, target: target
                });
            }
        }
        return value;
    };

    Game_Action.prototype.processAllyPreActionAll = function() {
        var user = this.subject();
        if (!user || !user.isActor() || !user.isAlive()) return;
        var targets = this.makeTargets();
        var states = user.states().slice();
        for (var i = 0; i < states.length; i++) {
            var state = states[i];
            if (!state || !state.hasPreActionParams) continue;
            var p = state.allyPreActionParams;
            var eligible = [];
            for (var j = 0; j < targets.length; j++) {
                var t = targets[j];
                if (!t || !t.isActor() || !t.isAlive() || t === user) continue;
                var resValue = t[p.condResource];
                var ok = false;
                switch (p.condOperator) {
                    case '<':  ok = resValue < p.condValue; break;
                    case '>':  ok = resValue > p.condValue; break;
                    case '<=': ok = resValue <= p.condValue; break;
                    case '>=': ok = resValue >= p.condValue; break;
                    case '==': ok = resValue == p.condValue; break;
                }
                if (ok) eligible.push(t);
            }
            var totalCost = eligible.length * p.costPerTarget;
            if (totalCost > 0 && user[p.costResource] >= totalCost) {
                if (p.costResource === 'mp') user.gainMp(-totalCost);
                else if (p.costResource === 'tp') user.gainTp(-totalCost);
                else if (p.costResource === 'hp') user.gainHp(-totalCost);
                for (var k = 0; k < eligible.length; k++) {
                    var ally = eligible[k];
                    if (p.rewardResource === 'mp') ally.gainMp(p.rewardAmount);
                    else if (p.rewardResource === 'tp') ally.gainTp(p.rewardAmount);
                    else if (p.rewardResource === 'hp') ally.gainHp(p.rewardAmount);
                    if (p.rewardStateId > 0) ally.addState(p.rewardStateId);
                }
            }
        }
    };

    Game_Action.prototype.processAllyPreActionEffect = function(target) {
        var user = this.subject();
        if (!user || !target || target === user) return;
        if (user.isActor() !== target.isActor()) return;
        if (!user.isAlive() || !target.isAlive()) return;
        var states = user.states().slice();
        for (var i = 0; i < states.length; i++) {
            var state = states[i];
            if (!state || !state.hasPreActionEffect) continue;
            _HST_countEval();
            var stateId = state.id;
            var s = $gameSwitches._data;
            var v = $gameVariables._data;
            var item = this.item();
            try { eval(state.customAllyPreActionEffect); } catch (e) {}
        }
    };

    Game_Action.prototype.processAllyActionEffect = function(target) {
        var user = this.subject();
        if (!user || !target || target === user) return;
        if (user.isActor() !== target.isActor()) return;
        if (!user.isAlive() || !target.isAlive()) return;
        var states = user.states().slice();
        for (var i = 0; i < states.length; i++) {
            var state = states[i];
            if (!state || !state.hasActionEffect) continue;
            _HST_countEval();
            var stateId = state.id;
            var s = $gameSwitches._data;
            var v = $gameVariables._data;
            var item = this.item();
            try { eval(state.customAllyActionEffect); } catch (e) {}
        }
    };

    Game_Action.prototype.processAllyTriggerEffects = function(target) {
        var user = this.subject();
        if (!user || !user.isActor() || !user.isAlive()) return;
        var item = this.item();
        if (!item || !item.id) return;
        var skillId = item.id;
        var members = $gameParty.aliveMembers();
        for (var i = 0; i < members.length; i++) {
            var battler = members[i];
            if (battler === user) continue;
            var states = battler.states().slice();
            for (var j = 0; j < states.length; j++) {
                var state = states[j];
                if (!state || !state.hasAllyTrigger) continue;
                if (state.allyTriggerSkillIds.indexOf(skillId) >= 0) {
                    battler.addState(state.allyTriggerStateId);
                }
            }
        }
    };

    Game_Action.prototype.processAllyTagUseEffects = function(target) {
        if (this._tagUseDone) return;
        if (this._processingTag) return;
        this._processingTag = true;
        this._tagUseDone = true;
        _HST_enter();
        try {
            var user = this.subject();
            if (!user || !user.isActor() || !user.isAlive()) return;
            var item = this.item();
            if (!item || !item.skillTags || item.skillTags.length === 0) return;
            var skillTagsLower = [];
            for (var t = 0; t < item.skillTags.length; t++) {
                skillTagsLower.push(String(item.skillTags[t]).trim().toLowerCase());
            }
            var members = $gameParty.aliveMembers();
            var queue = [];
            for (var mi = 0; mi < members.length; mi++) {
                var owner = members[mi];
                var ownerStates = owner.states().slice();
                for (var si = 0; si < ownerStates.length; si++) {
                    var st = ownerStates[si];
                    if (!st || !st.hasTagUse) continue;
                    var stBlocks = st.onUseSkillWithTag;
                    for (var bi = 0; bi < stBlocks.length; bi++) {
                        var blk = stBlocks[bi];
                        if (!blk || !blk.tag || !blk.code) continue;
                        var blkScope = blk.scope || 'ally';
                        if (blkScope === 'self') {
                            if (blk.isValueModifier) continue;
                            if (owner !== user) continue;
                        } else if (blkScope === 'ally') {
                            if (owner === user) continue;
                        }
                        if (skillTagsLower.indexOf(String(blk.tag).trim().toLowerCase()) < 0) continue;
                        queue.push({ state: st, owner: owner, block: blk, ownerIdx: mi, blockIdx: bi, scope: blkScope });
                    }
                }
            }
            queue.sort(function(a, b) {
                if (a.state.id !== b.state.id) return a.state.id - b.state.id;
                if (a.ownerIdx !== b.ownerIdx) return a.ownerIdx - b.ownerIdx;
                return a.blockIdx - b.blockIdx;
            });
            for (var qi = 0; qi < queue.length; qi++) {
                var entry = queue[qi];
                _HST_countEval();
                _HST_runTagBlock(entry.block, this, {
                    user: user, stateOwner: entry.owner, stateId: entry.state.id, state: entry.state,
                    s: $gameSwitches._data, v: $gameVariables._data,
                    value: 0, item: item, target: target
                });
            }
        } finally {
            this._processingTag = false;
            _HST_exit();
        }
    };

    Game_Action.prototype.apply = (function() {
        var _apply = Game_Action.prototype.apply;
        return function(target) {
            _HST_enter();
            try {
                if (!this._preActionDone) {
                    this._preActionDone = true;
                    if (DataManager._hasAnyPreActionParams) this.processAllyPreActionAll();
                }
                if (DataManager._hasAnyPreActionEffect) this.processAllyPreActionEffect(target);
                _apply.call(this, target);
                if (DataManager._hasAnyActionEffect) this.processAllyActionEffect(target);
                if (!this._allyTriggerDone && DataManager._hasAnyAllyTrigger) {
                    this._allyTriggerDone = true;
                    this.processAllyTriggerEffects(target);
                }
                if (DataManager._hasAnyTagUseState) this.processAllyTagUseEffects(target);
            } finally { _HST_exit(); }
        };
    })();

    Game_Action.prototype.makeDamageValue = (function() {
        var _makeDamageValue = Game_Action.prototype.makeDamageValue;
        return function(target, critical) {
            var value = _makeDamageValue.call(this, target, critical);
            if (value > 0 && DataManager._hasAnyTagUseState) {
                value = this.processTagValueModifiers(value, target);
            }
            return value;
        };
    })();

    (function() {
        var _isStateRemoved = Game_ActionResult.prototype.isStateRemoved;
        Game_ActionResult.prototype.isStateRemoved = function(stateId) {
            if (typeof BattleManager === 'undefined' || !BattleManager || BattleManager._phase !== 'action') return false;
            return _isStateRemoved.call(this, stateId);
        };
    })();

    // =========================================================================
    // FIX FORCED ACTION TICKS (CustomAfterActionEffect part 1)
    // =========================================================================
    BattleManager._faPendingSubjects = [];
    BattleManager._faCurrentSubject = null;
    BattleManager._faCurrentWasForcedContext = false;
    BattleManager._faInForcedAction = false;
    BattleManager._faChainActive = false;

    function isBattler(obj) {
        return obj && obj._states && obj._stateTurns && obj._buffTurns;
    }

    if (typeof BattleManager.queueForceAction === 'function') {
        var _FA_queueForceAction = BattleManager.queueForceAction;
        BattleManager.queueForceAction = function(subject, skillId, targetIndex) {
            if (isBattler(subject)) {
                var original = this._faOriginalSubjectOverride || this._subject;
                this._faPendingSubjects.push({
                    subject: subject,
                    wasForcedContext: this._faInForcedAction,
                    originalSubject: isBattler(original) ? original : null
                });
                if (!this._faChainActive) this._faChainActive = true;
            }
            return _FA_queueForceAction.apply(this, arguments);
        };
    }

    var _FA_processForcedAction = BattleManager.processForcedAction;
    BattleManager.processForcedAction = function() {
        var forcedSubject = null;
        var wasForcedContext = false;
        var originalSubject = null;
        if (isBattler(this._actionForcedBattler)) {
            forcedSubject = this._actionForcedBattler;
            var idx = this._faPendingSubjects.findIndex(function(e) { return e.subject === forcedSubject; });
            if (idx >= 0) {
                wasForcedContext = this._faPendingSubjects[idx].wasForcedContext;
                originalSubject = this._faPendingSubjects[idx].originalSubject;
                this._faPendingSubjects.splice(idx, 1);
            }
        }
        if (!forcedSubject && this._faPendingSubjects.length > 0) {
            var entry = this._faPendingSubjects.shift();
            forcedSubject = entry.subject;
            wasForcedContext = entry.wasForcedContext;
            originalSubject = entry.originalSubject;
        }
        this._faCurrentSubject = forcedSubject;
        this._faCurrentWasForcedContext = wasForcedContext;
        this._faInForcedAction = isBattler(forcedSubject);
        _FA_processForcedAction.call(this);
        if (!this._faCurrentSubject && isBattler(this._subject)) {
            this._faCurrentSubject = this._subject;
            this._faCurrentWasForcedContext = false;
        }
    };

    var _FA_updateStateTurns = Game_Battler.prototype.updateStateTurns;
    Game_Battler.prototype.updateStateTurns = function() {
        if (BattleManager._faInForcedAction || BattleManager._faChainActive) return;
        _FA_updateStateTurns.call(this);
    };

    var _FA_updateBuffTurns = Game_Battler.prototype.updateBuffTurns;
    Game_Battler.prototype.updateBuffTurns = function() {
        if (BattleManager._faInForcedAction || BattleManager._faChainActive) return;
        _FA_updateBuffTurns.call(this);
    };

    function tickForcedActionDurations(battler) {
        if (!isBattler(battler)) return;
        battler._states.slice().forEach(function(stateId) {
            var turns = battler._stateTurns[stateId];
            if (typeof turns === 'number' && turns > 0) battler._stateTurns[stateId] = turns - 1;
        });
        if (typeof battler.removeStatesAuto === 'function') battler.removeStatesAuto(2);
        for (var i = 0; i < battler._buffTurns.length; i++) {
            if (battler._buffTurns[i] > 0) battler._buffTurns[i]--;
        }
        if (typeof battler.removeBuffsAuto === 'function') battler.removeBuffsAuto();
    }

    // =========================================================================
    // CUSTOM AFTER ACTION EFFECT (part 2)
    // =========================================================================
    DataManager.processAAENotetags = function(group) {
        for (var n = 1; n < group.length; n++) {
            var obj = group[n];
            if (!obj.customEffectEval) obj.customEffectEval = {};
            obj.customEffectEval['afterActionState'] = obj.customEffectEval['afterActionState'] || '';
            var notedata = obj.note.split(/[\r\n]+/);
            var evalMode = 'none';
            for (var i = 0; i < notedata.length; i++) {
                var line = notedata[i];
                if (line.match(/<CUSTOM[ ](AFTER ACTION|POST ACTION)[ ]EFFECT>/i)) evalMode = 'afterActionState';
                else if (line.match(/<\/CUSTOM[ ](AFTER ACTION|POST ACTION)[ ]EFFECT>/i)) evalMode = 'none';
                else if (evalMode === 'afterActionState') obj.customEffectEval['afterActionState'] += line + '\n';
            }
        }
    };

    Game_Battler.prototype.customAfterActionEval = function(stateId, subject) {
        var state = $dataStates[stateId];
        if (!state) return;
        var code = state.customEffectEval['afterActionState'];
        if (!code) return;
        var a = subject, b = this, user = subject, target = this;
        var origin = this.stateOrigin ? this.stateOrigin(stateId) : null;
        var s = $gameSwitches._data;
        var v = $gameVariables._data;
        try { eval(code); }
        catch (e) {
            if (typeof Yanfly !== 'undefined' && Yanfly.Util && Yanfly.Util.displayError) {
                Yanfly.Util.displayError(e, code, 'CUSTOM AFTER ACTION EFFECT ERROR for state ' + stateId);
            }
        }
    };

    Game_Battler.prototype.processAfterActionStateEffects = function(subject) {
        if (!subject) return;
        var states = this.states();
        for (var i = 0; i < states.length; i++) {
            var state = states[i];
            if (state) this.customAfterActionEval(state.id, subject);
        }
    };

    // =========================================================================
    // REMOVE ON DEATH + forceAddState
    // =========================================================================
    var _Game_Battler_die = Game_Battler.prototype.die;
    Game_Battler.prototype.die = function() {
        this._hp = 0;
        var states = this._states.slice();
        for (var i = 0; i < states.length; i++) {
            var stateId = states[i];
            if (stateId !== 1) this.removeState(stateId);
        }
        _Game_Battler_die.call(this);
    };

    Game_BattlerBase.prototype.forceAddState = function(stateId) {
        if (this._states.contains(stateId)) return;
        this._states.push(stateId);
        this._states.sort(function(a, b) { return a - b; });
        var state = $dataStates[stateId];
        var variance = 1 + Math.max(state.maxTurns - state.minTurns, 0);
        this._stateTurns[stateId] = state.minTurns + Math.randomInt(variance);
        this.refresh();
        if (this.onAddState) this.onAddState(stateId);
        if (typeof this.customEffectEval === 'function') this.customEffectEval(stateId, 'addState');
    };

    // =========================================================================
    // ОБЪЕДИНЁННЫЙ DataManager.isDatabaseLoaded
    // =========================================================================
    var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function() {
        if (!_DataManager_isDatabaseLoaded.call(this)) return false;
        if (!DataManager._stateEffectsLoaded) {
            DataManager.processSkillTags($dataSkills);
            DataManager.processHealStateNotetags($dataStates);
            DataManager.buildFastCaches();
            DataManager.installReactionPopupHook();
            DataManager.processAAENotetags($dataStates);
            DataManager._stateEffectsLoaded = true;
        }
        return true;
    };

    // =========================================================================
    // ОБЪЕДИНЁННЫЙ BattleManager.startAction
    // =========================================================================
    var _BM_startAction_prev = BattleManager.startAction;
    BattleManager.startAction = function() {
        // FA
        if (!this._faInForcedAction && this._faChainActive) this._faChainActive = false;
        // HST
        _HST_depth = 0;
        _HST_actionEvalCount = 0;
        this._healStateSubject = this._subject;
        this._tagCheckAction = (this._subject && this._subject.currentAction())
            ? this._subject.currentAction() : null;
        _BM_startAction_prev.call(this);
    };

    // =========================================================================
    // ОБЪЕДИНЁННЫЙ BattleManager.endAction
    // =========================================================================
    var _BM_endAction_prev = BattleManager.endAction;
    BattleManager.endAction = function() {
        // 1. Захват для AAE
        var aaeSubject = this._subject;
        var aaeAllTargets = this._allTargets ? this._allTargets.slice() : [];
        // 2. Захват для FA
        var forcedSubject = this._faCurrentSubject;
        var isForcedAction = isBattler(forcedSubject);
        // 3. A_states_heal: tag-use fallback
        var action = this._tagCheckAction;
        if (action && !action._tagUseDone && DataManager._hasAnyTagUseState) {
            action.processAllyTagUseEffects(null);
        }
        this._tagCheckAction = null;
        // 4. Оригинал
        _BM_endAction_prev.call(this);
        // 5. FA: тики
        if (isForcedAction) {
            forcedSubject._revengeCounterPending = false;
            tickForcedActionDurations(forcedSubject);
            this._faInForcedAction = false;
            if (this._faCurrentSubject === forcedSubject) {
                this._faCurrentSubject = null;
                this._faCurrentWasForcedContext = false;
            }
        }
        // 6. AAE: after action
        if (aaeSubject) {
            var targets = aaeAllTargets.slice();
            var party = $gameParty && $gameParty.battleMembers ? $gameParty.battleMembers() : [];
            var troop = $gameTroop && $gameTroop.members ? $gameTroop.members() : [];
            for (var i = 0; i < party.length; i++) if (targets.indexOf(party[i]) === -1) targets.push(party[i]);
            for (var j = 0; j < troop.length; j++) if (targets.indexOf(troop[j]) === -1) targets.push(troop[j]);
            for (var k = 0; k < targets.length; k++) {
                var target = targets[k];
                if (target && target.processAfterActionStateEffects) {
                    target.processAfterActionStateEffects(aaeSubject);
                }
            }
        }
    };

    // =========================================================================
    // BattleManager.setup (FA reset)
    // =========================================================================
    var _FA_setup = BattleManager.setup;
    BattleManager.setup = function(troopId, canEscape, canLose) {
        this._faPendingSubjects = [];
        this._faCurrentSubject = null;
        this._faCurrentWasForcedContext = false;
        this._faInForcedAction = false;
        this._faChainActive = false;
        this._faOriginalSubjectOverride = null;
        _FA_setup.call(this, troopId, canEscape, canLose);
    };

})();