// =============================================================================
// Heal State Triggers (Extended) — Fixed Ally Trigger + Pre-Action Tag
// + Reaction Notetags (popup interception)
// For RPG Maker MV
// Requires YEP_BuffsStatesCore, LGP_BetterDamagePopup (для реакции через popup)
// =============================================================================
// NEW tag: <On Reaction Name: scope> ... </On Reaction>
//   scope (обязательный):
//     - self : владелец состояния сам "вызвал" реакцию (triggerer === stateOwner)
//     - ally : другой член ТОЙ ЖЕ стороны (не владелец) вызвал реакцию
//     - any  : срабатывает при любом вызвавшем (без фильтра)
//
//   Автоперехват: если battler.customPopup("Frozen!", fmt) вызывается — реакция
//   "Frozen" немедленно триггерится. Popup должен оканчиваться на "!".
//   Явный API: user.triggerReaction("Frozen", target) — можно вызвать вручную.
//
//   Переменные в eval:
//     user            — кто вызвал реакцию (skill caster / triggerer)
//     stateOwner      — владелец состояния с нотетегом
//     state, stateId  — состояние и его ID
//     reactionTarget  — баттлер, на котором показался popup (может быть null)
//     s, v            — свитчи / переменные
// =============================================================================

var Imported = Imported || {};
Imported.HealStateTriggers = true;

(function() {

  //=============================================================================
  // DataManager
  //=============================================================================
  var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
  DataManager.isDatabaseLoaded = function() {
    if (!_DataManager_isDatabaseLoaded.call(this)) return false;
    if (!DataManager._HealStateTriggersLoaded) {
      this.processHealStateNotetags($dataStates);
      this.processSkillTags($dataSkills);
      this.installReactionPopupHook();     // <-- NEW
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
        var line = notedata[i];
        if (/<Tag:\s*([^>]+)>/i.test(line)) {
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
      obj.onReaction = [];                        // NEW
      var notedata = obj.note.split(/[\r\n]+/);
      var mode = "";
      var currentTagBlock = null;
      var currentReactionBlock = null;            // NEW
      for (var i = 0; i < notedata.length; i++) {
        var line = notedata[i];

        // ---------- NEW: reaction blocks ----------
        // Если внутри reaction-блока — весь текст до </On Reaction> уходит в code
        if (currentReactionBlock) {
          if (/<\/On Reaction/i.test(line)) {
            currentReactionBlock = null;
            continue;
          }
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

        // ---------- existing: On Use Skill with Tag blocks ----------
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
        if (currentTagBlock) {
          currentTagBlock.code += line + "\n";
          continue;
        }

        // ---------- existing: mode blocks ----------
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
          var ids = RegExp.$1.split(',').map(function(s) { return Number(s); });
          obj.allyTriggerSkillIds = ids;
        }
        if (/<ALLY TRIGGER STATE:\s*(\d+)>/i.test(line)) {
          obj.allyTriggerStateId = Number(RegExp.$1);
        }
      }
    }
  };

  //=============================================================================
  // NEW: hook customPopup → реакция
  //=============================================================================
  DataManager.installReactionPopupHook = function() {
    if (DataManager._reactionPopupHooked) return;
    if (typeof Game_Battler.prototype.customPopup !== 'function') {
      console.warn('[HealStateTriggers] customPopup not found; reaction hook skipped');
      return;
    }
    var _customPopup = Game_Battler.prototype.customPopup;
    Game_Battler.prototype.customPopup = function(text) {
      _customPopup.apply(this, arguments);

      if (typeof text !== 'string') return;
      if (!/!\s*$/.test(text)) return;    // реагируем только на тексты, оканчивающиеся на "!"

      var triggerer = BattleManager._subject || BattleManager._healStateSubject;
      if (!triggerer || typeof triggerer.triggerReaction !== 'function') return;

      var reactionName = text.replace(/[!\s]+$/, '').trim();
      if (!reactionName) return;

      triggerer.triggerReaction(reactionName, this);
    };
    DataManager._reactionPopupHooked = true;
  };

  //=============================================================================
  // NEW: triggerReaction API
  //=============================================================================
  Game_Battler.prototype.triggerReaction = function(reactionName, reactionTarget) {
    if (!reactionName) return;
    var nameLower = String(reactionName).trim().toLowerCase();
    if (!nameLower) return;

    var triggerer = this;
    var allBattlers = $gameParty.members().concat($gameTroop.members());

    for (var i = 0; i < allBattlers.length; i++) {
      var owner = allBattlers[i];
      if (!owner || !owner.isAlive()) continue;
      var states = owner.states();
      for (var j = 0; j < states.length; j++) {
        var state = states[j];
        if (!state || !state.onReaction || !state.onReaction.length) continue;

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
          // 'any' — без фильтра

          var user = triggerer;
          var stateOwner = owner;
          var stateId = state.id;
          var reactionTarget = reactionTarget || null;
          var s = $gameSwitches._data;
          var v = $gameVariables._data;

          try {
            eval(block.code);
          } catch (e) {
            console.error('[HealStateTriggers] error in reaction block (state '
              + stateId + ', reaction "' + block.name + '")', e);
          }
        }
      }
    }
  };

  //=============================================================================
  // Проверка блокировки лечения
  //=============================================================================
  Game_BattlerBase.prototype.isHealingBlocked = function() {
    var states = this.states();
    for (var i = 0; i < states.length; i++) {
      if (states[i] && states[i].blockHealing) return true;
    }
    return false;
  };

  //=============================================================================
  // BattleManager — сохранение действия + fallback для miss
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
    if (action && !action._tagUseDone) {
      action.processAllyTagUseEffects(null);
    }
    this._tagCheckAction = null;
    _BattleManager_endAction.call(this);
  };

  //=============================================================================
  // Healing Detection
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
    if (value > 0 && this.processHealStateEffects) {
      if (!$gameParty.inBattle()) return;
      var healer = BattleManager._healStateSubject || this;
      this.processHealStateEffects(value, healer);
    }
  };

  Game_Battler.prototype.processHealStateEffects = function(value, healer) {
    var target = this;
    var s = $gameSwitches._data;
    var v = $gameVariables._data;
    var states = target.states();
    for (var i = 0; i < states.length; i++) {
      var state = states[i];
      if (!state || !state.customHealEffect || state.customHealEffect.length <= 0) continue;
      var user = target;
      var stateId = state.id;
      try { eval(state.customHealEffect); } catch (e) { console.error('[HealStateTriggers] CustomHealEffect error', e); }
    }
    var unit = target.isActor() ? $gameParty : $gameTroop;
    var members = unit.members();
    for (var m = 0; m < members.length; m++) {
      var battler = members[m];
      if (!battler) continue;
      var battlerStates = battler.states();
      for (var j = 0; j < battlerStates.length; j++) {
        var state = battlerStates[j];
        if (!state) continue;
        var user = battler;
        var stateId = state.id;
        if (state.customPartyHealEffect && state.customPartyHealEffect.length > 0) {
          try { eval(state.customPartyHealEffect); } catch (e) { console.error('[HealStateTriggers] CustomPartyHealEffect error', e); }
        }
        if (battler !== target && state.customAllyHealEffect && state.customAllyHealEffect.length > 0) {
          try { eval(state.customAllyHealEffect); } catch (e) { console.error('[HealStateTriggers] CustomAllyHealEffect error', e); }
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
      this.processAllyPreActionAll();
    }

    this.processAllyPreActionEffect(target);
    _Game_Action_apply.call(this, target);
    this.processAllyActionEffect(target);
    this.processAllyTriggerEffects(target);
    this.processAllyTagUseEffects(target);
  };

  //=============================================================================
  // Модификаторы урона через <On Use Skill with Tag: self, X> (value-блоки)
  //=============================================================================
  var _Game_Action_makeDamageValue = Game_Action.prototype.makeDamageValue;
  Game_Action.prototype.makeDamageValue = function(target, critical) {
    var value = _Game_Action_makeDamageValue.call(this, target, critical);
    if (value > 0) {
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
      if (!state || !state.onUseSkillWithTag) continue;

      for (var j = 0; j < state.onUseSkillWithTag.length; j++) {
        var block = state.onUseSkillWithTag[j];
        if (!block || !block.tag || !block.code) continue;

        var scope = block.scope || 'ally';
        if (scope !== 'self') continue;
        if (!block.isValueModifier) continue;

        var blockTagLower = String(block.tag).trim().toLowerCase();
        if (skillTagsLower.indexOf(blockTagLower) < 0) continue;

        var stateOwner = user;
        var stateId = state.id;
        var s = $gameSwitches._data;
        var v = $gameVariables._data;
        try {
          eval(block.code);
        } catch (e) {
          console.error('[HealStateTriggers] error in damage modifier (state ' + stateId + ')', e);
        }
      }
    }

    return value;
  };

  //=============================================================================
  // Pre-Action (все цели, один раз)
  //=============================================================================
  Game_Action.prototype.processAllyPreActionAll = function() {
    var user = this.subject();
    if (!user || !user.isActor() || !user.isAlive()) return;

    var targets = this.makeTargets();

    var states = user.states();
    for (var i = 0; i < states.length; i++) {
      var state = states[i];
      if (!state || !state.allyPreActionParams) continue;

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
    if (!user || !target) return;
    if (target === user) return;
    if (user.isActor() !== target.isActor()) return;
    if (!user.isAlive() || !target.isAlive()) return;
    var states = user.states();
    for (var i = 0; i < states.length; i++) {
      var state = states[i];
      if (!state || !state.customAllyPreActionEffect || state.customAllyPreActionEffect.length <= 0) continue;
      var stateId = state.id;
      var s = $gameSwitches._data;
      var v = $gameVariables._data;
      var item = this.item();
      try { eval(state.customAllyPreActionEffect); } catch (e) { console.error('[HealStateTriggers] CustomAllyPreActionEffect error', e); }
    }
  };

  Game_Action.prototype.processAllyActionEffect = function(target) {
    var user = this.subject();
    if (!user || !target) return;
    if (target === user) return;
    if (user.isActor() !== target.isActor()) return;
    if (!user.isAlive() || !target.isAlive()) return;
    var states = user.states();
    for (var i = 0; i < states.length; i++) {
      var state = states[i];
      if (!state || !state.customAllyActionEffect || state.customAllyActionEffect.length <= 0) continue;
      var stateId = state.id;
      var s = $gameSwitches._data;
      var v = $gameVariables._data;
      var item = this.item();
      try { eval(state.customAllyActionEffect); } catch (e) { console.error('[HealStateTriggers] CustomAllyActionEffect error', e); }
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
        if (!state || !state.allyTriggerSkillIds || state.allyTriggerSkillIds.length === 0) continue;
        if (!state.allyTriggerStateId || state.allyTriggerStateId <= 0) continue;
        if (state.allyTriggerSkillIds.indexOf(skillId) >= 0) {
          battler.addState(state.allyTriggerStateId);
        }
      }
    }
  };

  //=============================================================================
  // <On Use Skill with Tag: [scope,] TagName> — side-effect блоки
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
        if (!state || !state.onUseSkillWithTag || state.onUseSkillWithTag.length === 0) continue;

        for (var k = 0; k < state.onUseSkillWithTag.length; k++) {
          var block = state.onUseSkillWithTag[k];
          if (!block || !block.tag || !block.code) continue;

          var scope = block.scope || 'ally';

          if (scope === 'self') {
            if (block.isValueModifier) continue;
            if (stateOwner !== user) continue;
          } else if (scope === 'ally') {
            if (stateOwner === user) continue;
          }

          var blockTagLower = String(block.tag).trim().toLowerCase();
          if (skillTagsLower.indexOf(blockTagLower) < 0) continue;

          var stateId = state.id;
          var s = $gameSwitches._data;
          var v = $gameVariables._data;
          var value = 0;
          try {
            eval(block.code);
          } catch (e) {
            console.error('[HealStateTriggers] error in tag block (state ' + stateId + ')', e);
          }
        }
      }
    }
  };

})();