/*:
 * @plugindesc Состояния: динамические бонусы от параметров, HP и щита (оптимизировано)
 * @author Помощник
 *
 * @help
 * ============================================================================
 * Теги (примеры):
 *  1. <DEF Bonus from Current Shield: 10%>
 *     <MAT Bonus from DEF: 50%>
 *  2. <DEF Bonus per Shield: 10%>
 *     <ATK Bonus per Missing HP: 2%>
 *  3. <DEF Bonus per Missing HP%: -1%>
 *     <MAT Bonus per Current HP%: 0.5%>
 *  4. <ATK Bonus from Actor: 3, 50%, MDF>
 *     <DEF Bonus from Actor: 1, 100%, ATK>
 *  5. <LUK Bonus from Actor Full HP: 3, 50%>
 *  6. <ATK Bonus from Actors ATK with state 5: 50%>
 *     <DEF Bonus from Actors MDF with state 8: 30%>
 *  7. <ATK Bonus from Actors ATK Full HP: 50%>
 *  8. <MAT Bonus from Allies Missing HP: 5%>
 *  9. <ALLSTAT Bonus from Actor: 3, 50%>
 * 10. <MDF Bonus from Actors Missing HP with state 292: 50%>
 *     <MDF Bonus from Actors Current HP with state 292: 25%>
 *     <MDF Bonus from Actors Missing HP% with state 292: 50%>
 *     <MDF Bonus from Actors Current HP% with state 292: 30%>
 * 11. <ATK Bonus per Actors Current HP% with state 310: 1%>
 * 12. <MDF Bonus from Ally Min HP: 5%>
 *
 * Источники: ATK, DEF, MAT, MDF, AGI, LUK, Current HP, Missing HP,
 * Current MP, Current Shield, Shield, ALLSTAT
 * Процентные: Current HP%, Missing HP%
 * ============================================================================
 *
 * [PERF] В отличие от версии 1.0:
 *   • Регулярные выражения вынесены на уровень модуля (компилируются 1 раз).
 *   • Разбор state.note кэшируется в WeakMap<State, Effect[]>.
 *   • Внутри одного param() кэшируются: mhp, список союзников, mhp союзников.
 *   • Проверка формулы Yanfly BPCFormula кэшируется по paramId.
 *   • states() больше не аллоцируется — итерация по _states напрямую.
 * ============================================================================
 */

(function() {

    const PARAM_MAP = {
        MHP: 0, MMP: 1, ATK: 2, DEF: 3, MAT: 4, MDF: 5, AGI: 6, LUK: 7
    };

    const _Game_BattlerBase_param = Game_BattlerBase.prototype.param;

    const STANDARD_FORMULA =
        /^\s*\(\s*base\s*\+\s*plus\s*\)\s*\*\s*paramRate\s*\*\s*buffRate\s*\+\s*flat\s*$/;

    // =========================================================================
    // Скомпилированные регулярки (один раз на игру)
    // =========================================================================
    const RE_AURA_TP                         = /<(\w+)\s+BONUS\s+FROM\s+AURA\s+TP\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_IF_WITH_STATE_FROM_ACTORS       = /<(\w+)\s+BONUS\s+IF\s+WITH\s+STATE\s+(\d+)\s+FROM\s+ACTORS\s+(\w+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ACTORS_PARAM_STATE         = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+(\w+)\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ACTORS_MISSING_HP_ST       = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+MISSING\s+HP\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ACTORS_CURRENT_HP_ST       = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+CURRENT\s+HP\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ACTORS_MISSING_HP_PCT_ST   = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+MISSING\s+HP\s*%\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ACTORS_CURRENT_HP_PCT_ST   = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+CURRENT\s+HP\s*%\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ALLY_MIN_HP                = /<(\w+)\s+BONUS\s+FROM\s+ALLY\s+MIN\s+HP\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_PER_ACTORS_CURRENT_HP_PCT_ST    = /<(\w+)\s+BONUS\s+PER\s+ACTORS\s+CURRENT\s+HP\s*%\s+WITH\s+STATE\s+(\d+)\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ACTORS_PARAM_FULL_HP       = /<(\w+)\s+BONUS\s+FROM\s+ACTORS\s+(\w+)\s+FULL\s+HP\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ALLIES_MISSING_HP          = /<(\w+)\s+BONUS\s+FROM\s+ALLIES\s+MISSING\s+HP\s*:\s*(-?\d+\.?\d*)\s*%>/gi;
    const RE_FROM_SRC                        = /<(\w+)[ _]?BONUS[ _]?FROM[ _]?([\w ]+?)(\s*%)?\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_PER_SRC                         = /<(\w+)[ _]?BONUS[ _]?PER[ _]?([\w ]+?)(\s*%)?\s*:\s*(-?\d+\.?\d*)\s*%?>/gi;
    const RE_FROM_ACTOR                      = /<(\w+)\s+BONUS\s+FROM\s+ACTOR\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)%\s*,\s*(\w+)\s*>/gi;
    const RE_FROM_ACTOR_FULL_HP              = /<(\w+)\s+BONUS\s+FROM\s+ACTOR\s+FULL\s+HP\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)%\s*>/gi;
    const RE_FROM_SRC_FULL_HP                = /<(\w+)\s+BONUS\s+FROM\s+(\w+)\s+FULL\s+HP\s*:\s*(-?\d+\.?\d*)%\s*>/gi;
    const RE_ALLSTAT_FROM_ACTOR              = /<ALLSTAT\s+BONUS\s+FROM\s+ACTOR\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)%\s*(?:,\s*ALLSTAT\s*)?>/gi;
    const RE_PER_ACTOR_PARAM                 = /<(\w+)\s+BONUS\s+PER\s+ACTOR\s+(\w+)\s*:\s*(\d+)\s*,\s*(-?\d+\.?\d*)\s*%\s+PER\s+(\d+)\s*>/gi;

    // =========================================================================
    // Кэш разбора state.note -> массив эффектов
    // =========================================================================
    const _stateEffectsCache = new WeakMap();

    function parseStateEffects(state) {
        let effects = _stateEffectsCache.get(state);
        if (effects !== undefined) return effects;

        effects = [];
        const note = state.note || '';
        if (note.indexOf('<') === -1) {
            _stateEffectsCache.set(state, effects);
            return effects;
        }

        let m;

        RE_AURA_TP.lastIndex = 0;
        while ((m = RE_AURA_TP.exec(note)) !== null) {
            effects.push({
                type: 'aura',
                target: m[1].toUpperCase(),
                tpStep: Number(m[2]),
                percent: Number(m[3]) / 100
            });
        }

        RE_IF_WITH_STATE_FROM_ACTORS.lastIndex = 0;
        while ((m = RE_IF_WITH_STATE_FROM_ACTORS.exec(note)) !== null) {
            effects.push({
                type: 'ifStateFromActorsParam',
                target: m[1].toUpperCase(),
                stateId: Number(m[2]),
                sourceParam: m[3].toUpperCase(),
                percent: Number(m[4]) / 100
            });
        }

        RE_FROM_ACTORS_PARAM_STATE.lastIndex = 0;
        while ((m = RE_FROM_ACTORS_PARAM_STATE.exec(note)) !== null) {
            effects.push({
                type: 'fromActorsParamWithState',
                target: m[1].toUpperCase(),
                sourceParam: m[2].toUpperCase(),
                stateId: Number(m[3]),
                percent: Number(m[4]) / 100
            });
        }

        RE_FROM_ACTORS_MISSING_HP_ST.lastIndex = 0;
        while ((m = RE_FROM_ACTORS_MISSING_HP_ST.exec(note)) !== null) {
            effects.push({
                type: 'fromActorsMissingHpWithState',
                target: m[1].toUpperCase(),
                stateId: Number(m[2]),
                percent: Number(m[3]) / 100
            });
        }

        RE_FROM_ACTORS_CURRENT_HP_ST.lastIndex = 0;
        while ((m = RE_FROM_ACTORS_CURRENT_HP_ST.exec(note)) !== null) {
            effects.push({
                type: 'fromActorsCurrentHpWithState',
                target: m[1].toUpperCase(),
                stateId: Number(m[2]),
                percent: Number(m[3]) / 100
            });
        }

        RE_FROM_ACTORS_MISSING_HP_PCT_ST.lastIndex = 0;
        while ((m = RE_FROM_ACTORS_MISSING_HP_PCT_ST.exec(note)) !== null) {
            effects.push({
                type: 'fromActorsMissingHpPctWithState',
                target: m[1].toUpperCase(),
                stateId: Number(m[2]),
                percent: Number(m[3]) / 100
            });
        }

        RE_FROM_ACTORS_CURRENT_HP_PCT_ST.lastIndex = 0;
        while ((m = RE_FROM_ACTORS_CURRENT_HP_PCT_ST.exec(note)) !== null) {
            effects.push({
                type: 'fromActorsCurrentHpPctWithState',
                target: m[1].toUpperCase(),
                stateId: Number(m[2]),
                percent: Number(m[3]) / 100
            });
        }

        RE_FROM_ALLY_MIN_HP.lastIndex = 0;
        while ((m = RE_FROM_ALLY_MIN_HP.exec(note)) !== null) {
            effects.push({
                type: 'fromAllyMinHp',
                target: m[1].toUpperCase(),
                percent: Number(m[2]) / 100
            });
        }

        RE_PER_ACTORS_CURRENT_HP_PCT_ST.lastIndex = 0;
        while ((m = RE_PER_ACTORS_CURRENT_HP_PCT_ST.exec(note)) !== null) {
            effects.push({
                type: 'perActorsCurrentHpPctWithState',
                target: m[1].toUpperCase(),
                stateId: Number(m[2]),
                percent: Number(m[3]) / 100
            });
        }

        RE_FROM_ACTORS_PARAM_FULL_HP.lastIndex = 0;
        while ((m = RE_FROM_ACTORS_PARAM_FULL_HP.exec(note)) !== null) {
            effects.push({
                type: 'fromActorsParamFullHp',
                target: m[1].toUpperCase(),
                sourceParam: m[2].toUpperCase(),
                percent: Number(m[3]) / 100
            });
        }

        RE_FROM_ALLIES_MISSING_HP.lastIndex = 0;
        while ((m = RE_FROM_ALLIES_MISSING_HP.exec(note)) !== null) {
            effects.push({
                type: 'fromAlliesMissingHp',
                target: m[1].toUpperCase(),
                percent: parseFloat(m[2]) / 100
            });
        }

        RE_FROM_SRC.lastIndex = 0;
        while ((m = RE_FROM_SRC.exec(note)) !== null) {
            const raw = m[0];
            let mult = parseFloat(m[4]);
            if (raw.indexOf('%') !== -1) mult /= 100;
            effects.push({
                type: 'fromSource',
                target: m[1].toUpperCase(),
                source: m[2].toUpperCase().trim(),
                isPercent: !!m[3],
                mult: mult
            });
        }

        RE_PER_SRC.lastIndex = 0;
        while ((m = RE_PER_SRC.exec(note)) !== null) {
            const raw = m[0];
            let mult = parseFloat(m[4]);
            if (raw.indexOf('%') !== -1) mult /= 100;
            effects.push({
                type: 'perSource',
                target: m[1].toUpperCase(),
                source: m[2].toUpperCase().trim(),
                isPercent: !!m[3],
                mult: mult
            });
        }

        RE_FROM_ACTOR.lastIndex = 0;
        while ((m = RE_FROM_ACTOR.exec(note)) !== null) {
            effects.push({
                type: 'fromActor',
                target: m[1].toUpperCase(),
                actorId: Number(m[2]),
                percent: Number(m[3]) / 100,
                sourceParam: m[4].toUpperCase()
            });
        }

        RE_FROM_ACTOR_FULL_HP.lastIndex = 0;
        while ((m = RE_FROM_ACTOR_FULL_HP.exec(note)) !== null) {
            effects.push({
                type: 'fromActorFullHp',
                target: m[1].toUpperCase(),
                actorId: Number(m[2]),
                percent: Number(m[3]) / 100
            });
        }

        RE_FROM_SRC_FULL_HP.lastIndex = 0;
        while ((m = RE_FROM_SRC_FULL_HP.exec(note)) !== null) {
            effects.push({
                type: 'fromSourceFullHp',
                target: m[1].toUpperCase(),
                source: m[2].toUpperCase(),
                percent: Number(m[3]) / 100
            });
        }

        RE_ALLSTAT_FROM_ACTOR.lastIndex = 0;
        while ((m = RE_ALLSTAT_FROM_ACTOR.exec(note)) !== null) {
            effects.push({
                type: 'allstatFromActor',
                actorId: Number(m[1]),
                percent: Number(m[2]) / 100
            });
        }

        RE_PER_ACTOR_PARAM.lastIndex = 0;
        while ((m = RE_PER_ACTOR_PARAM.exec(note)) !== null) {
            effects.push({
                type: 'perActorParam',
                target: m[1].toUpperCase(),
                sourceParam: m[2].toUpperCase(),
                actorId: Number(m[3]),
                percent: Number(m[4]) / 100,
                step: Number(m[5])
            });
        }

        _stateEffectsCache.set(state, effects);
        return effects;
    }

    // =========================================================================
    // Безопасные хелперы
    // =========================================================================
    function safeGetActor(actorId) {
        if (typeof $gameActors === 'undefined' || !$gameActors._data) return null;
        return $gameActors._data[actorId] || null;
    }

    function safePartyMembers() {
        if (typeof $gameParty === 'undefined' || typeof $gameActors === 'undefined') return [];
        if (!$gameParty._actors || !$gameActors._data) return [];
        const result = [];
        const ids = $gameParty._actors;
        for (let i = 0; i < ids.length; i++) {
            const actor = $gameActors._data[ids[i]];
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

    // Кэш проверки Yanfly BPCFormula (настройки не меняются в рантайме)
    const _yanflyStandardCache = [];

    function computeBaseValue(battler, paramId) {
        let useManual = _yanflyStandardCache[paramId];
        if (useManual === undefined) {
            useManual = false;
            if (typeof Yanfly !== 'undefined' && Yanfly.Param && Yanfly.Param.BPCFormula) {
                const f = String(Yanfly.Param.BPCFormula[paramId] || '');
                if (STANDARD_FORMULA.test(f)) useManual = true;
            }
            _yanflyStandardCache[paramId] = useManual;
        }
        if (useManual) {
            try {
                const base = battler.paramBase(paramId);
                const plus = battler.paramPlus(paramId);
                const rate = battler.paramRate(paramId);
                const buff = battler.paramBuffRate(paramId);
                const flat = battler.paramFlat ? battler.paramFlat(paramId) : 0;
                const minV = battler.paramMin ? battler.paramMin(paramId) : 1;
                const maxV = Math.max(minV, battler.paramMax ? battler.paramMax(paramId) : 999999);
                const raw = (base + plus) * rate * buff + flat;
                return Math.round(Math.min(Math.max(raw, minV), maxV));
            } catch (e) { /* fallthrough */ }
        }
        return _Game_BattlerBase_param.call(battler, paramId);
    }

    // =========================================================================
    // Основная функция
    // =========================================================================
    Game_BattlerBase.prototype.param = function(paramId) {
        if (!this._paramCalcSet) this._paramCalcSet = {};
        if (this._paramCalcSet[paramId]) {
            return (this._paramPlus && this._paramPlus[paramId]) || 0;
        }
        this._paramCalcSet[paramId] = true;

        try {
            let baseValue = 0;
            try {
                baseValue = computeBaseValue(this, paramId);
            } catch (e) {
                try { baseValue = this.paramBase(paramId) || 0; } catch (e2) { baseValue = 0; }
            }

            if (!isReady(this)) return baseValue;

            // --- Внутрипараметрические кэши -------------------------------
            let cachedMhp = null;
            const getMhp = () => {
                if (cachedMhp === null) cachedMhp = this.mhp || 0;
                return cachedMhp;
            };

            let cachedMembers = null;
            const getMembers = () => {
                if (cachedMembers === null) {
                    cachedMembers = this.friendsUnit ? safeMembers(this.friendsUnit()) : [];
                }
                return cachedMembers;
            };

            const memberMhpCache = new WeakMap();
            const getMemberMhp = (m) => {
                let v = memberMhpCache.get(m);
                if (v === undefined) {
                    v = m.mhp || 0;
                    memberMhpCache.set(m, v);
                }
                return v;
            };
            // -------------------------------------------------------------

            // ===== Аура =====
            let auraBonusPercent = 0;
            try {
                if (this.friendsUnit) {
                    const members = getMembers();
                    for (let mi = 0; mi < members.length; mi++) {
                        const member = members[mi];
                        if (!member || member === this) continue;
                        if (typeof member._hp !== 'number' || member._hp <= 0) continue;
                        const mStateIds = member._states;
                        if (!mStateIds) continue;
                        for (let sj = 0; sj < mStateIds.length; sj++) {
                            const st = $dataStates[mStateIds[sj]];
                            if (!st) continue;
                            const effects = parseStateEffects(st);
                            for (let ei = 0; ei < effects.length; ei++) {
                                const eff = effects[ei];
                                if (eff.type !== 'aura') continue;
                                if ((PARAM_MAP[eff.target] === paramId || eff.target === 'ALLSTAT') && eff.tpStep > 0) {
                                    auraBonusPercent += Math.floor((member._tp || 0) / eff.tpStep) * eff.percent;
                                }
                            }
                        }
                    }
                }
            } catch (e) {
            }

            const stateIds = this._states;
            const stateLen = stateIds ? stateIds.length : 0;

            let bonusFlat = 0;
            let bonusPercent = 0;

            for (let i = 0; i < stateLen; i++) {
                const state = $dataStates[stateIds[i]];
                if (!state) continue;
                const effects = parseStateEffects(state);
                if (effects.length === 0) continue;

                for (let e = 0; e < effects.length; e++) {
                    const eff = effects[e];
                    const tgt = eff.target;

                    switch (eff.type) {

                        case 'aura':
                            continue; // обработано выше

                        case 'ifStateFromActorsParam': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (PARAM_MAP[eff.sourceParam] === undefined) continue;
                            if (!this.isStateAffected(eff.stateId)) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                sum += _Game_BattlerBase_param.call(mm, PARAM_MAP[eff.sourceParam]);
                            }
                            bonusFlat += Math.floor(sum * eff.percent);
                            break;
                        }

                        case 'fromActorsParamWithState': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (PARAM_MAP[eff.sourceParam] === undefined) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm.isStateAffected(eff.stateId)) {
                                    sum += _Game_BattlerBase_param.call(mm, PARAM_MAP[eff.sourceParam]);
                                }
                            }
                            bonusFlat += Math.floor(sum * eff.percent);
                            break;
                        }

                        case 'fromActorsMissingHpWithState': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm.isStateAffected(eff.stateId)) {
                                    sum += Math.max(0, getMemberMhp(mm) - mm._hp);
                                }
                            }
                            bonusFlat += Math.floor(sum * eff.percent);
                            break;
                        }

                        case 'fromActorsCurrentHpWithState': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm.isStateAffected(eff.stateId)) sum += mm._hp;
                            }
                            bonusFlat += Math.floor(sum * eff.percent);
                            break;
                        }

                        case 'fromActorsMissingHpPctWithState': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm.isStateAffected(eff.stateId)) {
                                    const mhp = getMemberMhp(mm) || 1;
                                    sum += Math.max(0, mhp - mm._hp) / mhp * 100;
                                }
                            }
                            bonusFlat += Math.floor(sum * eff.percent);
                            break;
                        }

                        case 'fromActorsCurrentHpPctWithState': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm.isStateAffected(eff.stateId)) {
                                    const mhp = getMemberMhp(mm) || 1;
                                    sum += mm._hp / mhp * 100;
                                }
                            }
                            bonusFlat += Math.floor(sum * eff.percent);
                            break;
                        }

                        case 'fromAllyMinHp': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let minHp = Infinity;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm._hp < minHp) minHp = mm._hp;
                            }
                            if (minHp === Infinity) minHp = 0;
                            bonusFlat += Math.floor(minHp * eff.percent);
                            break;
                        }

                        case 'perActorsCurrentHpPctWithState': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm.isStateAffected(eff.stateId)) {
                                    const mhp = getMemberMhp(mm) || 1;
                                    sum += mm._hp / mhp * 100;
                                }
                            }
                            bonusPercent += sum * eff.percent;
                            break;
                        }

                        case 'fromActorsParamFullHp': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (PARAM_MAP[eff.sourceParam] === undefined) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let sum = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                if (mm._hp >= getMemberMhp(mm)) {
                                    sum += _Game_BattlerBase_param.call(mm, PARAM_MAP[eff.sourceParam]);
                                }
                            }
                            bonusFlat += Math.floor(sum * eff.percent);
                            break;
                        }

                        case 'fromAlliesMissingHp': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (!this.friendsUnit) continue;
                            const members = getMembers();
                            let totalMissing = 0;
                            for (let k = 0; k < members.length; k++) {
                                const mm = members[k];
                                if (!mm || typeof mm._hp !== 'number' || mm._hp <= 0) continue;
                                totalMissing += Math.max(0, getMemberMhp(mm) - mm._hp);
                            }
                            bonusFlat += Math.floor(totalMissing * eff.percent);
                            break;
                        }

                        case 'fromSource': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            const src = eff.source;
                            if ((src === "SHIELD" || src === "CURRENT SHIELD") && this.isStateAffected(157)) continue;
                            if (src === "ALLY MIN HP") continue;
                            bonusFlat += Math.floor(this.getSourceValue(src, eff.isPercent, getMhp) * eff.mult);
                            break;
                        }

                        case 'perSource': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            const src = eff.source;
                            if ((src === "SHIELD" || src === "CURRENT SHIELD") && this.isStateAffected(157)) continue;
                            bonusPercent += eff.mult * this.getSourceValue(src, eff.isPercent, getMhp);
                            break;
                        }

                        case 'fromActor': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            const actor = safeGetActor(eff.actorId);
                            if (!actor) continue;
                            if (PARAM_MAP[eff.sourceParam] === undefined) continue;
                            const sourceValue = _Game_BattlerBase_param.call(actor, PARAM_MAP[eff.sourceParam]);
                            bonusFlat += Math.floor(sourceValue * eff.percent);
                            break;
                        }

                        case 'fromActorFullHp': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (this._hp < getMhp()) continue;
                            const actor = safeGetActor(eff.actorId);
                            if (!actor) continue;
                            const sourceValue = _Game_BattlerBase_param.call(actor, PARAM_MAP[tgt]);
                            bonusFlat += Math.floor(sourceValue * eff.percent);
                            break;
                        }

                        case 'fromSourceFullHp': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (PARAM_MAP[eff.source] === undefined) continue;
                            if (this._hp < getMhp()) continue;
                            const sourceValue = _Game_BattlerBase_param.call(this, PARAM_MAP[eff.source]);
                            bonusFlat += Math.floor(sourceValue * eff.percent);
                            break;
                        }

                        case 'allstatFromActor': {
                            const actor = safeGetActor(eff.actorId);
                            if (!actor) continue;
                            const sourceValue = _Game_BattlerBase_param.call(actor, paramId);
                            bonusFlat += Math.floor(sourceValue * eff.percent);
                            break;
                        }

                        case 'perActorParam': {
                            if (PARAM_MAP[tgt] !== paramId) continue;
                            if (PARAM_MAP[eff.sourceParam] === undefined) continue;
                            if (eff.step <= 0) continue;
                            const actor = safeGetActor(eff.actorId);
                            if (!actor) continue;
                            const sourceValue = _Game_BattlerBase_param.call(actor, PARAM_MAP[eff.sourceParam]);
                            const units = Math.floor(sourceValue / eff.step);
                            bonusPercent += units * eff.percent;
                            break;
                        }
                    }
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

    // =========================================================================
    // getSourceValue: необязательный параметр getMhp — ленивый кэш mhp.
    // =========================================================================
    Game_BattlerBase.prototype.getSourceValue = function(source, isPercent, getMhp) {
        if (PARAM_MAP[source] !== undefined) {
            return _Game_BattlerBase_param.call(this, PARAM_MAP[source]);
        }

        if (source === "CURRENT HP") {
            if (isPercent) {
                const mhp = (getMhp ? getMhp() : this.mhp) || 1;
                return (this._hp || 0) / mhp * 100;
            }
            return this._hp || 0;
        }

        if (source === "MISSING HP") {
            const mhp = (getMhp ? getMhp() : this.mhp) || 0;
            const missing = Math.max(0, mhp - (this._hp || 0));
            if (isPercent) return mhp > 0 ? missing / mhp * 100 : 0;
            return missing;
        }

        if (source === "CURRENT MP") {
            if (isPercent) {
                const mmp = this.mmp || 1;
                return (this._mp || 0) / mmp * 100;
            }
            return this._mp || 0;
        }

        if (source === "CURRENT SHIELD" || source === "SHIELD") {
            if (typeof this.isStateAffected === "function") {
                const breakStateId =
                    (typeof Olivia !== 'undefined') && Olivia.OctoBattle && Olivia.OctoBattle.BreakShield ?
                    Olivia.OctoBattle.BreakShield.StunStateId : 4;
                if (this.isStateAffected(breakStateId)) return 0;
            }
            if (typeof this.currentBreakShield === "function") {
                return this.currentBreakShield();
            }
            return 0;
        }

        return 0;
    };

    // =========================================================================
    // ФИКС ПРЕВЬЮ В SCENE_EQUIP (без изменений)
    // =========================================================================
    if (typeof Window_EquipStatus !== 'undefined' && Window_EquipStatus.prototype.setTempActor) {
        const _setTempActor = Window_EquipStatus.prototype.setTempActor;
        Window_EquipStatus.prototype.setTempActor = function(tempActor) {
            if (tempActor && tempActor !== this._tempActor) {
                try {
                    tempActor._paramCalcSet = {};
                    tempActor._baseParamCache = undefined;
                    if (typeof tempActor.refresh === 'function') {
                        tempActor.refresh();
                    }
                } catch (e) {
                }
            }
            _setTempActor.call(this, tempActor);
        };
    }

    if (Game_Actor.prototype.cloneForEquip) {
        const _cloneForEquip = Game_Actor.prototype.cloneForEquip;
        Game_Actor.prototype.cloneForEquip = function(slotId, item) {
            const actor = _cloneForEquip.call(this, slotId, item);
            actor._paramCalcSet = {};
            actor._baseParamCache = undefined;
            try { actor.refresh(); } catch (e) { /* ignore */ }
            return actor;
        };
    }

    if (typeof Scene_Equip !== 'undefined' && Scene_Equip.prototype.makeTempActor) {
        const _makeTempActor = Scene_Equip.prototype.makeTempActor;
        Scene_Equip.prototype.makeTempActor = function() {
            const actor = _makeTempActor.call(this);
            if (actor) {
                try {
                    actor._paramCalcSet = {};
                    actor._baseParamCache = undefined;
                    if (typeof actor.refresh === 'function') actor.refresh();
                } catch (e) { /* ignore */ }
            }
            return actor;
        };
    }

})();