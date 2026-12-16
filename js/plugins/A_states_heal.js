// =============================================================================
// Heal State Triggers (Extended) — Optimized
// For RPG Maker MV
// Requires YEP_BuffsStatesCore
// =============================================================================

var Imported = Imported || {};
Imported.HealStateTriggers = true;

(function() {

  //=============================================================================
  // DataManager — parsing + precomputed flags
  //=============================================================================
  var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
  DataManager.isDatabaseLoaded = function() {
    if (!_DataManager_isDatabaseLoaded.call(this)) return false;
    if (!DataManager._HealStateTriggersLoaded) {
      this.processHealStateNotetags($dataStates);
      this.processSkillTags($dataSkills);
      this.buildFastCaches();                          // NEW
      this.installReactionPopupHook();                 // NEW (conditional)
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

      // ---- Per-state fast flags (NEW) ----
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

  // NEW: precomputed global caches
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
          var key = String(st.onReaction[r].name).trim().toLowerCase();
          if (!DataManager._reactionMap[key]) DataManager._reactionMap[key] = [];
          if (DataManager._reactionMap[key].indexOf(st.id) < 0) {
            DataManager._reactionMap[key].push(st.id);
          }
        }
      }
    }
  };

  //=============================================================================
  // Reaction popup hook (conditional — only installed if any reaction exists)
  //=============================================================================
  DataManager.installReactionPopupHook = function() {
    if (DataManager._reactionPopupHooked) return;
    if (!DataManager._hasAnyReactionBlock) return;                 // ← zero-overhead skip
    if (typeof Game_Battler.prototype.customPopup !== 'function') return;
    var _customPopup = Game_Battler.prototype.customPopup;
    Game_Battler.prototype.customPopup = function(text) {
      _customPopup.apply(this, arguments);
      if (typeof text !== 'string') return;
      if (text.charCodeAt(text.length - 1) !== 33) return;         // быстрая проверка на '!'
      var triggerer = BattleManager._subject || BattleManager._healStateSubject;
      if (!triggerer || !triggerer.triggerReaction) return;
      var reactionName = text.replace(/[!\s]+$/, '').trim();
      if (!reactionName) return;
      triggerer.triggerReaction(reactionName, this);
    };
    DataManager._reactionPopupHooked = true;
  };

  //=============================================================================
  // triggerReaction — O(1) lookup через карту
  //=============================================================================
  Game_Battler.prototype.triggerReaction = function(reactionName, reactionTarget) {
    if (!reactionName) return;
    var nameLower = String(reactionName).trim().toLowerCase();
    if (!nameLower) return;

    var stateIds = DataManager._reactionMap[nameLower];
    if (!stateIds || stateIds.length === 0) return;                // ← мгновенный выход

    var triggerer = this;
    var allBattlers = $gameParty.members().concat($gameTroop.members());

    for (var i = 0; i < allBattlers.length; i++) {
      var owner = allBattlers[i];
      if (!owner || !owner.isAlive()) continue;

      for (var si = 0; si < stateIds.length; si++) {
        var sid = stateIds[si];
        if (!owner.isStateAffected(sid)) continue;
        var state = $dataStates[sid];
        if (!state || !state.onReaction) continue;

        for (var k = 0; k < state.onReaction.length; k++) {
          var block = state.onReaction[k];
          if (!block || !block.code) continue;
          if (String(block.name).trim().toLowerCase() !== nameLower) continue;

          var scope = block.scope || 'self';
          if (scope === 'self' && owner !== triggerer) continue;
          if (scope === 'ally') {
            if (owner === triggerer) continue;
            if (owner.isActor() !== triggerer.isActor()) continue;
          }

          var user = triggerer;
          var stateOwner = owner;
          var stateId = state.id;
          var reactionTarget = reactionTarget || null;
          var s = $gameSwitches._data;
          var v = $gameVariables._data;

          try {
            eval(block.code);
          } catch (e) {
            console.error('[HealStateTriggers] reaction error (state '
              + stateId + ', "' + block.name + '")', e);
          }
        }
      }
    }
  };

  //=============================================================================
  // BlockHealing
  //=============================================================================
  Game_BattlerBase.prototype.isHealingBlocked = function() {
    var states = this.states();
    for (var i = 0; i < states.length; i++) {
      if (states[i] && states[i].blockHealing) return true;
    }
    return false;
  };

  //=============================================================================
  // BattleManager
  //=============================================================================
  var _BattleManager_startAction = BattleManager.startAction;
  BattleManager.startAction = function() {
    this._healStateSubject = this._subject;
    this._tagCheckAction = (this._subject && this._subject.currentAction())
        ? this._subject.currentAction() : null;
    _BattleManager_startAction.call(this);
  };

  var _BattleManager_endAction = BattleManager.endAction;
  BattleManager.endAction = function() {
    var action = this._tagCheckAction;
    if (action && !action._tagUseDone && DataManager._hasAnyTagUseState) {
      action.processAllyTagUseEffects(null);
    }
    this._tagCheckAction = null;
    _BattleManager_endAction.call(this);
  };

  //=============================================================================
  // Healing Detection — БЕЗ двойного вызова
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
    if (!DataManager._hasAnyHealEffectState) return;              // ← NEW: fast exit
    if (this.processHealStateEffects) {
      var healer = BattleManager._healStateSubject || this;
      this.processHealStateEffects(healAmount, healer);
    }
  };

  // gainHp hook — ТОЛЬКО для BlockHealing. НЕ вызывает processHealStateEffects (его вызывает setHp).
  var _Game_Battler_gainHp = Game_Battler.prototype.gainHp;
  Game_Battler.prototype.gainHp = function(value) {
    if (value > 0 && this.isAlive() && this.isHealingBlocked()) {
      this._result.hpDamage = 0;
      this._result.hpAffected = true;
      return;
    }
    _Game_Battler_gainHp.call(this, value);   // оригинал вызовет setHp → хук сработает один раз
  };

  Game_Battler.prototype.processHealStateEffects = function(value, healer) {
    if (!DataManager._hasAnyHealEffectState) return;
    var target = this;
    var s = $gameSwitches._data;
    var v = $gameVariables._data;

    var states = target.states();
    for (var i = 0; i < states.length; i++) {
      var state = states[i];
      if (!state || !state.hasHealEffect) continue;
      var user = target;
      var stateId = state.id;
      try { eval(state.customHealEffect); } catch (e) { console.error('[HealStateTriggers] CustomHealEffect', e); }
    }

    if (!DataManager._hasAnyPartyHealEffectState) return;         // ← NEW: пропустить цикл если нечего делать

    var unit = target.isActor() ? $gameParty : $gameTroop;
    var members = unit.members();
    for (var m = 0; m < members.length; m++) {
      var battler = members[m];
      if (!battler) continue;
      var battlerStates = battler.states();
      for (var j = 0; j < battlerStates.length; j++) {
        var state = battlerStates[j];
        if (!state || !state.hasAnyHealEffect) continue;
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
  };

  //=============================================================================
  // Action Apply
  //=============================================================================
  var _Game_Action_apply = Game_Action.prototype.apply;
  Game_Action.prototype.apply = function(target) {
    if (!this._preActionDone) {
      this._preActionDone = true;
      if (DataManager._hasAnyPreActionParams) this.processAllyPreActionAll();
    }

    if (DataManager._hasAnyPreActionEffect) this.processAllyPreActionEffect(target);
    _Game_Action_apply.call(this, target);
    if (DataManager._hasAnyActionEffect) this.processAllyActionEffect(target);

    if (!this._allyTriggerDone && DataManager._hasAnyAllyTrigger) {   // ← NEW: once per action
      this._allyTriggerDone = true;
      this.processAllyTriggerEffects(target);
    }
    if (DataManager._hasAnyTagUseState) this.processAllyTagUseEffects(target);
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

    var states = user.states();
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

        var stateOwner = user;
        var stateId = state.id;
        var s = $gameSwitches._data;
        var v = $gameVariables._data;
        try { eval(block.code); } catch (e) { console.error('[HealStateTriggers] damage mod', e); }
      }
    }
    return value;
  };

  //=============================================================================
  // Pre-Action (all targets, once per action)
  //=============================================================================
  Game_Action.prototype.processAllyPreActionAll = function() {
    var user = this.subject();
    if (!user || !user.isActor() || !user.isAlive()) return;

    var targets = this.makeTargets();
    var states = user.states();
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
    var states = user.states();
    for (var i = 0; i < states.length; i++) {
      var state = states[i];
      if (!state || !state.hasPreActionEffect) continue;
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
    var states = user.states();
    for (var i = 0; i < states.length; i++) {
      var state = states[i];
      if (!state || !state.hasActionEffect) continue;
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
      var states = battler.states();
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
  // <On Use Skill with Tag: [scope,] TagName> — side-effect blocks
  //=============================================================================
  Game_Action.prototype.processAllyTagUseEffects = function(target) {
    if (this._tagUseDone) return;
    this._tagUseDone = true;

    var user = this.subject();
    if (!user || !user.isActor() || !user.isAlive()) return;

    var item = this.item();
    if (!item || !item.skillTags || item.skillTags.length === 0) return;

    var skillTagsLower = [];
    for (var t = 0; t < item.skillTags.length; t++) {
      skillTagsLower.push(String(item.skillTags[t]).trim().toLowerCase());
    }

    var members = $gameParty.aliveMembers();
    for (var i = 0; i < members.length; i++) {
      var stateOwner = members[i];
      var states = stateOwner.states();
      for (var j = 0; j < states.length; j++) {
        var state = states[j];
        if (!state || !state.hasTagUse) continue;
        var blocks = state.onUseSkillWithTag;
        for (var k = 0; k < blocks.length; k++) {
          var block = blocks[k];
          if (!block || !block.tag || !block.code) continue;

          var scope = block.scope || 'ally';
          if (scope === 'self') {
            if (block.isValueModifier) continue;
            if (stateOwner !== user) continue;
          } else if (scope === 'ally') {
            if (stateOwner === user) continue;
          }

          if (skillTagsLower.indexOf(String(block.tag).trim().toLowerCase()) < 0) continue;

          var stateId = state.id;
          var s = $gameSwitches._data;
          var v = $gameVariables._data;
          var value = 0;
          try { eval(block.code); } catch (e) { console.error('[HealStateTriggers] tag block', e); }
        }
      }
    }
  };

})();