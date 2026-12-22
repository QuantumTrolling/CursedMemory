//=============================================================================
// A_GameplayMechanics.js
// ----------------------------------------------------------------------------
// Игровая логика боя:
//   - self-скиллы (scope 11) не требуют выбора цели (MOG HUD target list)
//   - Any Ally: таргет мёртвых союзников по <Any Ally>
//   - Авто-пропуск Party Command (Fight/Escape) и Actor Command (Attack/Guard/Item)
//   - Команды актёра: только Skill + Escape
//   - Отключение retreat-анимации спрайта
//   - CTB: запрет возврата в Party Command (при cancel)
//   - Общий SP отряда: <sp cost: X>, списание, isEnabled, сброс в начале боя
//
// Заменяет:
//   - Battle_Hud_Fix_Select.js
//   - dakota disable battle commands.js
//   - Replace Item With Escape + No Retreat Movement
//   - Any Ally.js
//   - A_SP_Mechanic.js (логика; отображение — в A_BattleHUDSystem)
//
// Требует (загружены раньше):
//   - YEP_BattleEngineCore, YEP_SkillCore, YEP_X_BattleSysCTB (для CTB-fix)
//   - (опционально) любой плагин, задающий skillHpCost/skillMpCost/skillTpCost
//=============================================================================

/*:
 * @plugindesc A_GameplayMechanics — правки логики боя (SP, команды, таргеты)
 * @author custom
 * @help
 * Объединяет: Battle_Hud_Fix_Select, dakota disable battle commands,
 * Replace Item With Escape, Any Ally, SP-логику из A_SP_Mechanic.
 *
 * Параметры SP-логики:
 *   Initial SP         — старт SP в начале боя
 *   Max SP             — максимум SP
 *   Required Actor IDs — список ID через запятую (пусто = для всех)
 * 
 * @param Shield SE Name
 * @text [Shield SE] Файл звука при снятии щита
 * @default M_shield_damage
 *
 * @param Shield SE Volume
 * @text [Shield SE] Громкость
 * @type number
 * @min 0
 * @max 100
 * @default 70
 *
 * @param Shield SE Pitch
 * @text [Shield SE] Высота тона
 * @type number
 * @min 50
 * @max 150
 * @default 100
 *
 * @param Shield SE Pan
 * @text [Shield SE] Панорама
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * Отображение SP (плашка, стоимость под иконкой) — в A_BattleHUDSystem.js.
 *
 * @param Initial SP
 * @text Начальное SP
 * @type number
 * @default 4
 *
 * @param Max SP
 * @text Максимум SP
 * @type number
 * @default 4
 *
 * @param Required Actor IDs
 * @text ID актёров (через запятую)
 * @desc Список ID персонажей, для которых работает SP. Пусто = для всех.
 * @default 8,12,13,16
 */

(function() {
    'use strict';

    //=========================================================================
    // ПАРАМЕТРЫ
    //=========================================================================
    var params = PluginManager.parameters('A_GameplayMechanics') || {};
    var INIT_SP  = Number(params['Initial SP'] || 4);
    var MAX_SP   = Number(params['Max SP'] || 4);
    var REQ_IDS_STR = String(params['Required Actor IDs'] || '8,12,13,16');
    var REQUIRED_ACTOR_IDS = REQ_IDS_STR.split(',').map(function(id) {
        return parseInt(id.trim(), 10);
    }).filter(function(id) { return !isNaN(id) && id > 0; });

    var SHIELD_SE_NAME    = String(params['Shield SE Name'] || 'M_shield_damage');
    var SHIELD_SE_VOLUME  = Number(params['Shield SE Volume'] || 60);
    var SHIELD_SE_PITCH   = Number(params['Shield SE Pitch'] || 100);
    var SHIELD_SE_PAN     = Number(params['Shield SE Pan'] || 0);

    //=========================================================================
    // 1. Game_Action.needsSelection (self-skill, scope 11)
    //=========================================================================
    var _Game_Action_needsSelection = Game_Action.prototype.needsSelection;
    Game_Action.prototype.needsSelection = function() {
        var item = this.item();
        if (!item) return _Game_Action_needsSelection.call(this);
        if (item.scope === 11) return false;
        return _Game_Action_needsSelection.call(this);
    };

    //=========================================================================
    // 2. Any Ally — таргет мёртвых союзников
    //=========================================================================
    var _Game_Action_makeTargets = Game_Action.prototype.makeTargets;
    Game_Action.prototype.makeTargets = function() {
        var item = this.item();
        if (item && item.meta['Any Ally']) {
            var unit = this.friendsUnit();
            var idx = this._targetIndex;
            if (idx < 0) idx = 0;
            var member = unit.members()[idx];
            return member ? [member] : [];
        }
        return _Game_Action_makeTargets.call(this);
    };

    var _Window_BattleActor_isOk = Window_BattleActor.prototype.isOk;
    Window_BattleActor.prototype.isOk = function() {
        var action = BattleManager.inputtingAction();
        if (action && action.item() && action.item().meta['Any Ally']) {
            if (!action.needsSelection()) return false;
            if (action.isForOpponent()) return false;
            return true;
        }
        return _Window_BattleActor_isOk.call(this);
    };

    //=========================================================================
    // 3. Пропуск Party Command (Fight/Escape)
    //=========================================================================
    Scene_Battle.prototype.startPartyCommandSelection = function() {
        this.refreshStatus();
        this.selectNextCommand();
    };

    //=========================================================================
    // 4. Команды актёра: только Skill + Escape
    //=========================================================================
    Window_ActorCommand.prototype.makeCommandList = function() {
        if (!this._actor) return;
        this.addCommand($dataSystem.skillTypes[1] || TextManager.skill, 'skill', true, 1);
        this.addCommand(TextManager.escape, 'escape', BattleManager.canEscape());
    };

    //=========================================================================
    // 5. Обработчик 'escape'
    //=========================================================================
    var _createActorCommandWindow = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function() {
        _createActorCommandWindow.call(this);
        this._actorCommandWindow.setHandler('escape', this.commandEscape.bind(this));
    };

    //=========================================================================
    // 6. Отключение retreat-анимации
    //=========================================================================
    Sprite_Actor.prototype.retreat = function() {};

    //=========================================================================
    // 7. CTB: запрет возврата в Party Command (при Cancel)
    //=========================================================================
    if (typeof Imported !== 'undefined' && Imported.YEP_BattleEngineCore) {
        Scene_Battle.prototype.selectPreviousCommand = function() {
            if (this.isStartActorCommand()) {
                BattleManager.selectPreviousCommand();
                if (!BattleManager.actor() && BattleManager.isInputting()) {
                    var members = $gameParty.battleMembers();
                    for (var i = 0; i < members.length; i++) {
                        if (members[i].canInput()) {
                            BattleManager._actorIndex = i;
                            this.startActorCommandSelection();
                            return;
                        }
                    }
                }
            } else {
                Yanfly.BEC.Scene_Battle_selectPreviousCommand.call(this);
            }
        };
    }

    //=========================================================================
    // 8. Авто-пропуск Actor Command → сразу Skill
    //=========================================================================
    var _Scene_Battle_startActorCommandSelection = Scene_Battle.prototype.startActorCommandSelection;
    Scene_Battle.prototype.startActorCommandSelection = function() {
        _Scene_Battle_startActorCommandSelection.call(this);
        if (this._actorCommandWindow) {
            this._actorCommandWindow.hide();
            this._actorCommandWindow.deactivate();
        }
        this.commandSkill();
    };

    //=========================================================================
    // 9. SP — хранение, проверки, нотеги
    //=========================================================================
    var _Game_Party_initMembers = Game_Party.prototype.initMembers;
    Game_Party.prototype.initMembers = function() {
        _Game_Party_initMembers.call(this);
        this._sp = 0;
    };

    Game_Party.prototype.sp = function() { return this._sp; };
    Game_Party.prototype.maxSp = function() { return MAX_SP; };
    Game_Party.prototype.setSp = function(value) {
        this._sp = value.clamp(0, MAX_SP);
    };
    Game_Party.prototype.gainSp = function(value) {
        this.setSp(this._sp + value);
    };

    // Проверка: в текущей битве есть нужный актёр (или список пуст)
    Game_Party.prototype.isSPAvailable = function() {
        if (REQUIRED_ACTOR_IDS.length === 0) return true;
        var members = this.battleMembers();
        for (var i = 0; i < members.length; i++) {
            if (REQUIRED_ACTOR_IDS.indexOf(members[i].actorId()) >= 0) return true;
        }
        return false;
    };

    //=========================================================================
    // 10. DataManager — парсинг <sp cost: X>
    //=========================================================================
    var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function() {
        if (!_DataManager_isDatabaseLoaded.call(this)) return false;
        if (!DataManager._agmParsed) {
            DataManager._agmParsed = true;
            processSPNotetags();
            processMPCostFlatNotetags($dataStates);
            processTargetRestrictionActions($dataSkills);
            processTargetRestrictionActions($dataItems);
            processTargetRestrictionStates($dataStates);
        }
        return true;
    };

    function processSPNotetags() {
        if (!$dataSkills) return;
        for (var i = 1; i < $dataSkills.length; i++) {
            var skill = $dataSkills[i];
            if (!skill) continue;
            skill.spCost = 0;
            var lines = skill.note.split(/[\r\n]+/);
            for (var j = 0; j < lines.length; j++) {
                if (lines[j].match(/<sp\s*cost:\s*(\d+)>/i)) {
                    skill.spCost = parseInt(RegExp.$1, 10);
                }
            }
        }
    }

    function processMPCostFlatNotetags(group) {
        if (!group) return;
        var regex = /<(?:MP COST FLAT):\s*([+\-]?\d+)>/i;
        for (var i = 1; i < group.length; i++) {
            var obj = group[i];
            if (!obj) continue;
            obj.mpCostFlat = 0;
            var lines = obj.note.split(/[\r\n]+/);
            for (var j = 0; j < lines.length; j++) {
                if (lines[j].match(regex)) {
                    obj.mpCostFlat = parseInt(RegExp.$1, 10);
                }
            }
        }
    }

    //=========================================================================
    // 11. Game_Actor.paySkillCost — списание SP
    //=========================================================================
    var _Game_Actor_paySkillCost = Game_Actor.prototype.paySkillCost;
    Game_Actor.prototype.paySkillCost = function(skill) {
        _Game_Actor_paySkillCost.call(this, skill);
        if (skill.spCost > 0 && $gameParty.isSPAvailable()) {
            $gameParty.gainSp(-skill.spCost);
        }
    };

    //=========================================================================
    // 12. Window_BattleSkill.isEnabled — недоступность при нехватке SP
    //=========================================================================
    var _Window_BattleSkill_isEnabled = Window_BattleSkill.prototype.isEnabled;
    Window_BattleSkill.prototype.isEnabled = function(item) {
        if (!_Window_BattleSkill_isEnabled.call(this, item)) return false;
        if (item && item.spCost > 0) {
            if (!$gameParty.isSPAvailable() || $gameParty.sp() < item.spCost) {
                return false;
            }
        }
        return true;
    };

    //=========================================================================
    // 13. BattleManager.startBattle — сброс SP (учитывая ConsecutiveBattles)
    //=========================================================================
    var _BattleManager_startBattle = BattleManager.startBattle;
    BattleManager.startBattle = function() {
        _BattleManager_startBattle.call(this);
        // Не сбрасываем при переходе на следующую волну последовательных битв
        if (!$gameSystem._consBat || $gameSystem._consBat.index === 0) {
            $gameParty.setSp(INIT_SP);
        }
    };

        //=========================================================================
    // Olivia_OctoBattle: Break Shield — уменьшение только если элемент уязвим
    //=========================================================================
    if (typeof Imported !== 'undefined' && Imported.Olivia_OctoBattle) {
        Game_Action.prototype.executeBreakShieldReduction = function(target, value) {
            if (!target.isBreakStunned()) {
                var elements = [];
                if (typeof Imported !== 'undefined' && Imported.YEP_ElementCore) {
                    elements = this.getItemElements();
                } else {
                    var elementId = this.item().damage.elementId;
                    if (elementId < 0) elements = this.subject().attackElements();
                    else elements = [elementId];
                }
                var weakRate = Olivia.OctoBattle.BreakShield.WeakRate;
                var reached = elements.some(function(elId) {
                    if (elId <= 0) return false;
                    return target.elementRate(elId) >= weakRate;
                });
                if (reached) {
                    var reduction = -1 * this.itemBreakShieldReduction(target);
                    target.startBreakShieldReduceAnimation();
                    target.alterBreakShield(reduction);
                }
            }
        };
    }

    //=========================================================================
    // Escape: отключение анимации + гарантированный Custom Remove Effect
    // (замена Sprite_Actor.performEscape и Game_Actor.performEscapeSuccess)
    //=========================================================================
    var _Sprite_Actor_performEscape = Sprite_Actor.prototype.performEscape;
    Sprite_Actor.prototype.performEscape = function() {
        // Ничего — персонаж остаётся на месте
    };

    var _Game_Actor_performEscapeSuccess = Game_Actor.prototype.performEscapeSuccess;
    Game_Actor.prototype.performEscapeSuccess = function() {
        // Вместо startMove(300, 0, 60) — принудительное снятие состояний,
        // чтобы сработал <Custom Remove Effect> (YEP_BuffsStatesCore).
        this.removeBattleStates();
    };

    //=========================================================================
    // MP Cost Flat State — <MP Cost Flat: ±x> на состояниях
    // Полная замена Game_BattlerBase.skillMpCost (совместимо с YEP_SkillCore).
    // ВАЖНО: плагин должен грузиться ПОСЛЕ YEP_SkillCore.
    //=========================================================================
    Game_BattlerBase.prototype.skillMpCost = function(skill) {
        var cost = skill.mpCost;
        var item = skill;
        var a = this;
        var user = this;
        var subject = this;
        var s = $gameSwitches._data;
        var v = $gameVariables._data;
        cost += this.mmp * skill.mpCostPer;

        var code = skill.mpCostEval;
        if (code) {
            try {
                eval(code);
            } catch (e) {
                if (typeof Yanfly !== 'undefined' && Yanfly.Util && Yanfly.Util.displayError) {
                    Yanfly.Util.displayError(e, code, 'SKILL CUSTOM MP COST ERROR');
                } else {
                    throw e;
                }
            }
        }

        var baseCost = cost;
        var flatBonus = 0;
        var states = this.states();
        for (var i = 0; i < states.length; i++) {
            if (states[i].mpCostFlat) flatBonus += states[i].mpCostFlat;
        }
        if (baseCost > 0) cost += flatBonus;

        return Math.max(0, Math.floor(cost * this.mcr));
    };

    //=========================================================================
    // MOG / CTB bugfix: onTurnStart вызывается дважды
    //=========================================================================
    var _Game_Battler_onTurnStart = Game_Battler.prototype.onTurnStart;
    Game_Battler.prototype.onTurnStart = function() {
        if (this._bscTurnStartDone) return;
        this._bscTurnStartDone = true;
        _Game_Battler_onTurnStart.call(this);
    };

    var _Game_Battler_onTurnEnd = Game_Battler.prototype.onTurnEnd;
    Game_Battler.prototype.onTurnEnd = function() {
        this._bscTurnStartDone = false;
        _Game_Battler_onTurnEnd.call(this);
    };

    //=========================================================================
    // TP Cost Multiplier state
    //=========================================================================
    var _Game_BattlerBase_skillTpCost = Game_BattlerBase.prototype.skillTpCost;
    Game_BattlerBase.prototype.skillTpCost = function(skill) {
        var cost = _Game_BattlerBase_skillTpCost.call(this, skill);
        if (this.states) {
            var states = this.states();
            for (var i = 0; i < states.length; i++) {
                var note = states[i].note;
                var match = note.match(/<TP[ _]?COST[ _]?MULTIPLIER:[ _]?(\d+\.?\d*)\s*%?>/i);
                if (match) {
                    var mult = parseFloat(match[1]);
                    if (match[0].indexOf('%') >= 0) mult /= 100;
                    cost = Math.ceil(cost * mult);
                }
            }
        }
        return cost;
    };

    //=========================================================================
    // TargetRestrictions
    //=========================================================================
    DataManager._trAnyStateNoEnemy = false;
    DataManager._trAnyStateNoActor = false;

    function processTargetRestrictionActions(group) {
        if (!group) return;
        for (var i = 1; i < group.length; i++) {
            var obj = group[i];
            if (!obj) continue;
            var mask = 0;
            var onlyActor = 0;
            if (obj.note && obj.note.indexOf('<') >= 0) {
                var lines = obj.note.split(/[\r\n]+/);
                for (var j = 0; j < lines.length; j++) {
                    var line = lines[j];
                    if (line.indexOf('<') < 0) continue;
                    if (line.match(/<No Self Target>/i))                mask |= 1;
                    else if (line.match(/<No Ally Target>/i))           mask |= 2;
                    else if (line.match(/<No Self and Ally Target>/i))  mask |= 4;
                    else if (line.match(/<No Self and Enemy Target>/i)) mask |= 8;
                    else if (line.match(/<No Enemy Target>/i))          mask |= 16;
                    else if (line.match(/<Only (?:Ally )?Actor[:\s]+(\d+)>/i)) {
                        onlyActor = parseInt(RegExp.$1, 10) || 0;
                    }
                }
            }
            obj._trMask = mask;
            obj._trOnlyActor = onlyActor;
        }
    }

    function processTargetRestrictionStates(group) {
        if (!group) return;
        DataManager._trAnyStateNoEnemy = false;
        DataManager._trAnyStateNoActor = false;
        for (var i = 1; i < group.length; i++) {
            var obj = group[i];
            if (!obj) continue;
            var noEnemy = false;
            var noActor = false;
            if (obj.note && obj.note.indexOf('<') >= 0) {
                var lines = obj.note.split(/[\r\n]+/);
                for (var j = 0; j < lines.length; j++) {
                    if (lines[j].match(/<No Enemy Target>/i)) {
                        noEnemy = true;
                        DataManager._trAnyStateNoEnemy = true;
                    }
                    if (lines[j].match(/<No Actor Target>/i)) {
                        noActor = true;
                        DataManager._trAnyStateNoActor = true;
                    }
                }
            }
            obj._trNoEnemy = noEnemy;
            obj._trNoActor = noActor;
        }
    }

    function _trHasStateFlag(battler, flag) {
        var states = battler._states;
        if (states && states.length > 0) {
            for (var i = 0; i < states.length; i++) {
                var state = $dataStates[states[i]];
                if (state && state[flag]) return true;
            }
        }
        return false;
    }

    var _Game_Battler_isSelectable = Game_Battler.prototype.isSelectable;
    if (typeof _Game_Battler_isSelectable === 'function') {
        Game_Battler.prototype.isSelectable = function(action) {
            if (!_Game_Battler_isSelectable.call(this, action)) return false;
            if (!action) return true;
            var item = action.item();
            if (!item) return true;
            var mask = item._trMask;
            var onlyActor = item._trOnlyActor;
            var isSkill = (item === $dataSkills[item.id]);
            var needState = DataManager._trAnyStateNoEnemy && isSkill;
            var needStateNoActor = DataManager._trAnyStateNoActor && isSkill;
            if (!mask && !onlyActor && !needState && !needStateNoActor) return true;
            var subject = action.subject();
            if (!subject) return true;
            var isSelf = (this === subject);
            if (onlyActor) {
                if (!this.isActor() || this.actorId() !== onlyActor) return false;
                if (!subject.isActor()) return false;
            }
            var isAlly = !isSelf && (this.isActor() === subject.isActor());
            var isEnemy = !isSelf && !isAlly;
            if (mask) {
                if ((mask & 1)  && isSelf)              return false;
                if ((mask & 2)  && isAlly)              return false;
                if ((mask & 4)  && (isSelf || isAlly))  return false;
                if ((mask & 8)  && (isSelf || isEnemy)) return false;
                if ((mask & 16) && isEnemy)             return false;
            }
            if (needState && isEnemy) {
                if (_trHasStateFlag(this, '_trNoEnemy')) return false;
            }
            if (needStateNoActor && subject.isActor()) {
                if (_trHasStateFlag(this, '_trNoActor')) return false;
            }
            return true;
        };
    }

    //=========================================================================
    // OctoBattle ShieldSE
    //=========================================================================
    var _Game_Battler_setBreakShield = Game_Battler.prototype.setBreakShield;
    if (typeof _Game_Battler_setBreakShield === 'function') {
        Game_Battler.prototype.setBreakShield = function(value, skipSE) {
            var oldShield = this._currentBreakShield;
            _Game_Battler_setBreakShield.call(this, value);
            if (this.isEnemy() && this._currentBreakShield < oldShield && !skipSE) {
                AudioManager.playSe({
                    name: SHIELD_SE_NAME,
                    volume: SHIELD_SE_VOLUME,
                    pitch: SHIELD_SE_PITCH,
                    pan: SHIELD_SE_PAN
                });
            }
        };
    }

    //=========================================================================
    // YEP_X_BattleSysCTB ChargeFix
    //=========================================================================
    if (typeof Yanfly !== 'undefined' && Yanfly.CTB) {

        Game_Battler.prototype.ctbTicksToReady = function() {
            if (this._ctbTicksToReady !== undefined) return this._ctbTicksToReady;
            var goal = BattleManager.ctbTarget() - this.ctbSpeed();
            if (this.isCTBCharging()) {
                goal = this.ctbChargeDestination() - this.ctbCharge();
            }
            var item = this.ctbTicksToReadyActionCheck();
            if (item && item.speed < 0) goal -= item.speed;
            this._ctbTicksToReady = goal / Math.max(1, this.ctbSpeedTick());
            return this._ctbTicksToReady;
        };

        BattleManager.isBattlerCTBCharged = function(battler) {
            if (!battler.isCTBCharging()) return false;
            if (battler.isConfused()) {
                battler.makeActions();
                if (battler.isActor()) battler.makeConfusionActions();
            }
            if (battler.ctbTicksToReady() > 0) return false;
            if (battler.ctbTurnOrder() > 0) return false;
            return battler.currentAction() && battler.currentAction().item();
        };

        BattleManager.isBattlerCTBReady = function(battler) {
            if (battler.isCTBCharging()) return false;
            if (battler.ctbTicksToReady() > 0) return false;
            if (battler.ctbTurnOrder() > 0) return false;
            if (battler.currentAction() && battler.currentAction().item()) {
                this._subject = battler;
                battler.makeActions();
                battler.setupCTBCharge();
                return true;
            }
            return true;
        };

        var _CTB_origGetCharged = BattleManager.getChargedCTBBattler;
        BattleManager.getChargedCTBBattler = function() {
            this.ctbTicksToReadyClear();
            return _CTB_origGetCharged.call(this);
        };

        var _CTB_origGetReady = BattleManager.getReadyCTBBattler;
        BattleManager.getReadyCTBBattler = function() {
            this.ctbTicksToReadyClear();
            return _CTB_origGetReady.call(this);
        };

        var _CTB_origApplyItemCTB = Game_Action.prototype.applyItemCTBEffect;
        if (typeof _CTB_origApplyItemCTB === 'function') {
            Game_Action.prototype.applyItemCTBEffect = function(target) {
                _CTB_origApplyItemCTB.call(this, target);
                BattleManager.ctbTicksToReadyClear();
            };
        }

        Game_Battler.prototype.ctbAlterTurnOrder = function(value) {
            if (!value) return;
            var sign = (value > 0) ? 1 : -1;
            BattleManager.ctbTicksToReadyClear();
            var order = BattleManager.ctbTurnOrder();
            var index = order.indexOf(this);
            if (index < 0) return;
            index = (index + value).clamp(0, order.length - 1);
            var battler = order[index] || this;
            var change = battler.ctbTicksToReady() - this.ctbTicksToReady();
            change += sign * Math.abs(this.minorCTBOffset());
            var delta = this.ctbSpeedTick() * change;
            if (this.isCTBCharging()) {
                this._ctbCharge -= delta;
            } else {
                this._ctbSpeed -= delta;
            }
            BattleManager.ctbTicksToReadyClear();
        };
    }

})();