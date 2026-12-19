// =============================================================================
// Heal State Triggers (Extended) — with Reaction Groups + Diagnostics
// For RPG Maker MV
// Requires YEP_BuffsStatesCore
// =============================================================================

var Imported = Imported || {};
Imported.HealStateTriggers = true;

/*:
 * @title Heal State Triggers — Reaction Groups + Diagnostics
 * @filename A_states_heal
 * @plugindesc Extends state triggers with reaction groups. Requires YEP_BuffsStatesCore.
 *
 * @param ---Reaction Groups---
 * @default
 *
 * @param Reaction Groups
 * @parent ---Reaction Groups---
 * @desc One entry per group. Format: "GroupName: Reaction1, Reaction2, ..."
 * @type text[]
 * @default ["with Water: Charged, Water Swirl, Frozen"]
 *
 * @help
 * Reaction groups & scopes — see previous documentation.
 * Diagnostics: open browser DevTools Console while reproducing the hang.
 * Look for the LAST [HST d=N] line — that's where the flow got stuck.
 * If you see depth climbing to 20+, a console.trace will show the recursion chain.
 * ============================================================================
 */

(function() {

  //=============================================================================
  // DEBUG / DIAGNOSTICS
  //=============================================================================
  var _HST_enabled = true;
  var _HST_depth = 0;
  var _HST_MAX_DEPTH = 100;
  var _HST_actionEvalCount = 0;
  var _HST_MAX_EVALS_PER_ACTION = 1000;
  var _HST_traceShownAtDepth20 = false;

  function _HST_log(msg) {
    if (!_HST_enabled) return;
    var pad = new Array(Math.min(_HST_depth, 20) + 1).join('  ');
    console.log('[HST d=' + _HST_depth + ']' + pad + msg);
  }

  function _HST_enter(msg) {
    _HST_depth++;
    _HST_log('>>> ' + msg);
    if (_HST_depth === 20 && !_HST_traceShownAtDepth20) {
      _HST_traceShownAtDepth20 = true;
      console.log('[HST] === DEPTH 20 — STACK TRACE ===');
      console.trace();
    }
    if (_HST_depth > _HST_MAX_DEPTH) {
      console.error('[HST] DEPTH EXCEEDED (' + _HST_MAX_DEPTH + ') at: ' + msg);
      console.trace();
      _HST_depth--;
      throw new Error('[HST] Infinite recursion at: ' + msg);
    }
  }

  function _HST_exit(msg) {
    _HST_log('<<< ' + msg);
    _HST_depth--;
  }

  function _HST_countEval(label) {
    _HST_actionEvalCount++;
    if (_HST_actionEvalCount % 100 === 0) {
      console.warn('[HST] eval count for this action: ' + _HST_actionEvalCount + ' (last: ' + label + ')');
    }
    if (_HST_actionEvalCount > _HST_MAX_EVALS_PER_ACTION) {
      console.error('[HST] EVAL COUNT EXCEEDED (' + _HST_MAX_EVALS_PER_ACTION + ')');
      console.trace();
      throw new Error('[HST] Runaway evals in one action');
    }
  }


  //=============================================================================
  // Изолированный запуск кода из нотетегов.
  // Код компилируется в отдельную функцию, поэтому его var/let/for не могут
  // перезаписать переменные плагина (i, j, k, state, states и т.д.) — это и
  // было причиной бесконечного цикла. Функция кэшируется в блоке.
  //=============================================================================
  function _HST_runTagBlock(block, thisArg, ctx) {
    if (block._fn === undefined) {
      try {
        block._fn = new Function('user', 'stateOwner', 'stateId', 'state', 's', 'v',
                                 'value', 'item', 'target', 'action',
                                 block.code + '\n;return value;');
      } catch (e) {
        console.error('[HealStateTriggers] tag block syntax error (state ' + ctx.stateId + ')', e);
        block._fn = null;
      }
    }
    if (!block._fn) return ctx.value;
    try {
      return block._fn.call(thisArg, ctx.user, ctx.stateOwner, ctx.stateId, ctx.state,
                            ctx.s, ctx.v, ctx.value, ctx.item, ctx.target, thisArg);
    } catch (e) {
      console.error('[HealStateTriggers] tag block', e);
      return ctx.value;
    }
  }

  function _HST_logStateChange(battler, stateId, op) {
    var st = $dataStates[stateId];
    if (!st) return;
    if (!(st.hasReaction || st.hasTagUse || st.hasHealEffect ||
          st.hasPartyHealEffect || st.hasAllyHealEffect ||
          st.hasPreActionEffect || st.hasActionEffect || st.hasAllyTrigger)) return;
    var who = battler.isActor() ? ('actor' + battler.actorId()) : 'enemy' + battler.index();
    _HST_log('  ' + op + ' state ' + stateId + ' "' + (st.name || '') + '" on ' + who
      + ' [react=' + (st.hasReaction ? 'Y' : 'n')
      + ' tag=' + (st.hasTagUse ? 'Y' : 'n')
      + ' heal=' + (st.hasHealEffect ? 'Y' : 'n')
      + ' action=' + (st.hasActionEffect ? 'Y' : 'n') + ']');
  }

  // Обёртки вокруг addState/removeState/addNewState — только для отладки
  (function installStateMutationLogging() {
    var _addState = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function(stateId) {
      _HST_logStateChange(this, stateId, 'ADD');
      return _addState.call(this, stateId);
    };
    var _removeState = Game_Battler.prototype.removeState;
    Game_Battler.prototype.removeState = function(stateId) {
      _HST_logStateChange(this, stateId, 'REMOVE');
      return _removeState.call(this, stateId);
    };
    var _addNewState = Game_Battler.prototype.addNewState;
    Game_Battler.prototype.addNewState = function(stateId) {
      _HST_logStateChange(this, stateId, 'ADDNEW');
      return _addNewState.call(this, stateId);
    };
  })();

  //=============================================================================
  // Parse Reaction Groups from plugin parameters
  //=============================================================================
  function parseReactionGroupsParam() {
    var raw = PluginManager.parameters('A_states_heal')['Reaction Groups'];
    if (typeof raw === 'string') {
      var t = raw.trim();
      if (t) {
        try { raw = JSON.parse(t); } catch (e) { raw = []; }
      } else { raw = []; }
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

  //=============================================================================
  // DataManager
  //=============================================================================
  var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
  DataManager.isDatabaseLoaded = function() {
    if (!_DataManager_isDatabaseLoaded.call(this)) return false;
    if (!DataManager._HealStateTriggersLoaded) {
      this.processHealStateNotetags($dataStates);
      this.processSkillTags($dataSkills);
      this.buildFastCaches();
      this.installReactionPopupHook();
      DataManager._HealStateTriggersLoaded = true;
    }
    return true;
  };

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

  //=============================================================================
  // Fast caches + reaction map (with group expansion)
  //=============================================================================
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

  //=============================================================================
  // Reaction popup hook (conditional) — with logging
  //=============================================================================
  DataManager.installReactionPopupHook = function() {
    if (DataManager._reactionPopupHooked) return;
    if (!DataManager._hasAnyReactionBlock) return;
    if (typeof Game_Battler.prototype.customPopup !== 'function') return;

    var _customPopup = Game_Battler.prototype.customPopup;
    Game_Battler.prototype.customPopup = function(text) {
      _HST_log('customPopup("' + text + '") called on '
        + (this.isActor() ? 'actor' + this.actorId() : 'enemy' + this.index()));
      _customPopup.apply(this, arguments);
      if (typeof text !== 'string') return;
      if (text.charCodeAt(text.length - 1) !== 33) return; // '!'
      var triggerer = BattleManager._subject || BattleManager._healStateSubject;
      if (!triggerer || !triggerer.triggerReaction) return;
      var reactionName = text.replace(/[!\s]+$/, '').trim();
      if (!reactionName) return;
      _HST_log('  popup → triggerReaction("' + reactionName + '")');
      triggerer.triggerReaction(reactionName, this);
    };
    DataManager._reactionPopupHooked = true;
  };

  //=============================================================================
  // triggerReaction — with depth tracking
  //=============================================================================
  Game_Battler.prototype.triggerReaction = function(reactionName, reactionTarget) {
    if (!reactionName) return;
    var nameLower = String(reactionName).trim().toLowerCase();
    if (!nameLower) return;

    var entries = DataManager._reactionMap[nameLower];
    if (!entries || entries.length === 0) {
      _HST_log('triggerReaction("' + reactionName + '") — no matching entries');
      return;
    }

    _HST_enter('triggerReaction("' + reactionName + '") entries=' + entries.length);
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

          _HST_log('  eval reaction: state ' + entry.stateId
            + ' block "' + block.name + '" scope=' + scope
            + ' owner=' + (owner.isActor() ? 'actor' + owner.actorId() : 'enemy' + owner.index()));

          _HST_countEval('reaction state ' + entry.stateId + ' "' + block.name + '"');

          var user = triggerer;
          var stateOwner = owner;
          var stateId = state.id;
          var reactionTarget = reactionTarget || null;
          var s = $gameSwitches._data;
          var v = $gameVariables._data;

          try {
            eval(block.code);
          } catch (err) {
            console.error('[HealStateTriggers] reaction error (state '
              + stateId + ', block "' + block.name + '")', err);
          }
        }
      }
    } finally {
      _HST_exit('triggerReaction("' + reactionName + '")');
    }
  };

  //=============================================================================
  // BlockHealing
  //=============================================================================
  Game_BattlerBase.prototype.isHealingBlocked = function() {
    var states = this.states().slice();
    for (var i = 0; i < states.length; i++) {
      if (states[i] && states[i].blockHealing) return true;
    }
    return false;
  };

  //=============================================================================
  // BattleManager — with reset + action markers
  //=============================================================================
  var _BattleManager_startAction = BattleManager.startAction;
  BattleManager.startAction = function() {
    _HST_depth = 0;
    _HST_actionEvalCount = 0;
    _HST_traceShownAtDepth20 = false;
    console.log('[HST] ======================== ACTION START ========================');
    this._healStateSubject = this._subject;
    this._tagCheckAction = (this._subject && this._subject.currentAction())
        ? this._subject.currentAction() : null;
    _BattleManager_startAction.call(this);
  };

  var _BattleManager_endAction = BattleManager.endAction;
  BattleManager.endAction = function() {
    var action = this._tagCheckAction;
    if (action && !action._tagUseDone && DataManager._hasAnyTagUseState) {
      _HST_log('endAction: tag-use not done → running processAllyTagUseEffects(null)');
      action.processAllyTagUseEffects(null);
    }
    this._tagCheckAction = null;
    console.log('[HST] ======================== ACTION END ========================== (evals=' + _HST_actionEvalCount + ')');
    _BattleManager_endAction.call(this);
  };

  //=============================================================================
  // Healing Detection — with logging + .slice()
  //=============================================================================
  var _Game_BattlerBase_setHp = Game_BattlerBase.prototype.setHp;
  Game_BattlerBase.prototype.setHp = function(hp) {
    var oldHp = this.hp;
    if (hp > oldHp && this.isAlive() && this.isHealingBlocked()) {
      hp = oldHp;
    }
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
    _HST_enter('processHealStateEffects value=' + value);
    try {
      var target = this;
      var s = $gameSwitches._data;
      var v = $gameVariables._data;
      var states = target.states().slice();
      for (var i = 0; i < states.length; i++) {
        var state = states[i];
        if (!state || !state.hasHealEffect) continue;
        _HST_log('  eval CustomHealEffect state ' + state.id);
        _HST_countEval('heal state ' + state.id);
        var user = target;
        var stateId = state.id;
        try { eval(state.customHealEffect); } catch (e) { console.error('[HealStateTriggers] CustomHealEffect', e); }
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
          _HST_log('  eval party/ally heal state ' + state.id + ' on battler ' + m);
          _HST_countEval('party heal state ' + state.id);
          var user = battler;
          var stateId = state.id;
          if (state.hasPartyHealEffect) {
            try { eval(state.customPartyHealEffect); } catch (e) { console.error('[HealStateTriggers] CustomPartyHealEffect', e); }
          }
          if (battler !== target && state.hasAllyHealEffect) {
            try { eval(state.customAllyHealEffect); } catch (e) { console.error('[HealStateTriggers] CustomAllyHealEffect', e); }
          }
        }
      }
    } finally {
      _HST_exit('processHealStateEffects');
    }
  };

  //=============================================================================
  // Action Apply
  //=============================================================================
  var _Game_Action_apply = Game_Action.prototype.apply;
  Game_Action.prototype.apply = function(target) {
    _HST_enter('Game_Action.apply target='
      + (target && target.isActor ? (target.isActor() ? 'actor' + target.actorId() : 'enemy' + target.index()) : 'null'));
    try {
      if (!this._preActionDone) {
        this._preActionDone = true;
        if (DataManager._hasAnyPreActionParams) this.processAllyPreActionAll();
      }

      if (DataManager._hasAnyPreActionEffect) this.processAllyPreActionEffect(target);
      _Game_Action_apply.call(this, target);
      if (DataManager._hasAnyActionEffect) this.processAllyActionEffect(target);

      if (!this._allyTriggerDone && DataManager._hasAnyAllyTrigger) {
        this._allyTriggerDone = true;
        this.processAllyTriggerEffects(target);
      }
      if (DataManager._hasAnyTagUseState) this.processAllyTagUseEffects(target);
    } finally {
      _HST_exit('Game_Action.apply');
    }
  };

  //=============================================================================
  // Damage value modifiers
  //=============================================================================
  var _Game_Action_makeDamageValue = Game_Action.prototype.makeDamageValue;
  Game_Action.prototype.makeDamageValue = function(target, critical) {
    var value = _Game_Action_makeDamageValue.call(this, target, critical);
    if (value > 0 && DataManager._hasAnyTagUseState) {
      value = this.processTagValueModifiers(value, target);
    }
    return value;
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

        _HST_log('  eval value-modifier state ' + state.id + ' tag="' + block.tag + '"');
        _HST_countEval('value-mod state ' + state.id);
        value = _HST_runTagBlock(block, this, {
          user: user, stateOwner: user, stateId: state.id, state: state,
          s: $gameSwitches._data, v: $gameVariables._data,
          value: value, item: item, target: target
        });
      }
    }
    return value;
  };

  //=============================================================================
  // Pre-Action (once per action)
  //=============================================================================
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
      _HST_log('  eval PreActionEffect state ' + state.id);
      _HST_countEval('preaction state ' + state.id);
      var stateId = state.id;
      var s = $gameSwitches._data;
      var v = $gameVariables._data;
      var item = this.item();
      try { eval(state.customAllyPreActionEffect); } catch (e) { console.error('[HealStateTriggers] PreActionEffect', e); }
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
      _HST_log('  eval ActionEffect state ' + state.id);
      _HST_countEval('action state ' + state.id);
      var stateId = state.id;
      var s = $gameSwitches._data;
      var v = $gameVariables._data;
      var item = this.item();
      try { eval(state.customAllyActionEffect); } catch (e) { console.error('[HealStateTriggers] ActionEffect', e); }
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

  //=============================================================================
  // <On Use Skill with Tag: [scope,] TagName> — with depth + eval logs
  //=============================================================================
  Game_Action.prototype.processAllyTagUseEffects = function(target) {
    if (this._tagUseDone) {
      _HST_log('processAllyTagUseEffects SKIP (_tagUseDone already set)');
      return;
    }
    if (this._processingTag) {
      _HST_log('processAllyTagUseEffects SKIP (_processingTag guard hit — recursion prevented)');
      return;
    }
    this._processingTag = true;
    this._tagUseDone = true;

    _HST_enter('processAllyTagUseEffects');

    try {
      var user = this.subject();
      if (!user || !user.isActor() || !user.isAlive()) {
        _HST_log('  early return: no valid user');
        return;
      }

      var item = this.item();
      if (!item || !item.skillTags || item.skillTags.length === 0) {
        _HST_log('  early return: no skillTags on item');
        return;
      }

      var skillTagsLower = [];
      for (var t = 0; t < item.skillTags.length; t++) {
        skillTagsLower.push(String(item.skillTags[t]).trim().toLowerCase());
      }
      _HST_log('  skillTags = [' + skillTagsLower.join(', ') + ']');

      var members = $gameParty.aliveMembers();
      _HST_log('  aliveMembers count = ' + members.length);

      // 1) Сначала СОБИРАЕМ все подходящие блоки (ничего не выполняем),
      //    чтобы изменения состояний по ходу не влияли на выборку.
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

      // 2) Порядок: по id состояния (меньший — первым), затем по порядку
      //    участника в группе, затем по порядку блока внутри нотетега.
      queue.sort(function(a, b) {
        if (a.state.id !== b.state.id) return a.state.id - b.state.id;
        if (a.ownerIdx !== b.ownerIdx) return a.ownerIdx - b.ownerIdx;
        return a.blockIdx - b.blockIdx;
      });

      // 3) Выполняем по очереди, каждый блок в изолированной функции.
      var userLabel = 'actor' + user.actorId();
      for (var qi = 0; qi < queue.length; qi++) {
        var entry = queue[qi];
        var ownerLabel = entry.owner.isActor() ? 'actor' + entry.owner.actorId() : 'enemy' + entry.owner.index();
        _HST_log('  eval tag block #' + qi + ': state ' + entry.state.id
          + ' scope=' + entry.scope + ' tag="' + entry.block.tag + '"'
          + ' on ' + ownerLabel + ' (user=' + userLabel + ')');
        _HST_countEval('tag state ' + entry.state.id + ' tag="' + entry.block.tag + '" scope=' + entry.scope);

        _HST_runTagBlock(entry.block, this, {
          user: user, stateOwner: entry.owner, stateId: entry.state.id, state: entry.state,
          s: $gameSwitches._data, v: $gameVariables._data,
          value: 0, item: item, target: target
        });
      }
    } finally {
      this._processingTag = false;
      _HST_exit('processAllyTagUseEffects');
    }
  };

// ============================================================================
// GENERAL FIX: не блокировать addState из-за removedStates вне фазы действия
// ============================================================================
(function() {
  var _isStateRemoved = Game_ActionResult.prototype.isStateRemoved;
  Game_ActionResult.prototype.isStateRemoved = function(stateId) {
    if (typeof BattleManager === 'undefined' ||
        !BattleManager ||
        BattleManager._phase !== 'action') {
      return false;
    }
    return _isStateRemoved.call(this, stateId);
  };
})();

})();