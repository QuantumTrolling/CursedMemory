//=============================================================================
// YEP_X_BattleSysCTB_ChargeFix.js
//=============================================================================

/*:
 * @plugindesc Патч для YEP_X_BattleSysCTB: полоска ходов = реальный порядок
 * ходов, в том числе для заряжающихся (charge) навыков.
 * Разместить СТРОГО НИЖЕ YEP_X_BattleSysCTB.
 *
 * @help
 * Что исправляет:
 * 1. Единая формула "времени до хода" для обычных и заряжающихся батлеров
 *    (для заряжающегося учитывается только оставшийся заряд).
 * 2. Ход делает только тот, кто первый в полоске и у кого время до хода <= 0.
 *    (раньше проверялись отдельно заряд и позиция, и они могли расходиться)
 * 3. Кэш порядка сбрасывается после любых эффектов задержки/ускорения
 *    и перед каждой проверкой "кто ходит", поэтому отложенный враг
 *    больше не ходит по устаревшим данным.
 * 4. Сдвиг по порядку (CTB ORDER / ctbOrderModifier) для заряжающегося
 *    батлера меняет его заряд, а не скорость.
 *
 * Требует: YEP_BattleEngineCore, YEP_X_BattleSysCTB.
 */

(function() {

if (typeof Yanfly === 'undefined' || !Yanfly.CTB) return;

//-----------------------------------------------------------------------------
// 1. Единая формула времени до хода
//-----------------------------------------------------------------------------

Game_Battler.prototype.ctbTicksToReady = function() {
    if (this._ctbTicksToReady !== undefined) return this._ctbTicksToReady;
    var goal = BattleManager.ctbTarget() - this.ctbSpeed();
    if (this.isCTBCharging()) {
      // во время заряда шкала скорости не растёт (растёт только заряд),
      // поэтому считаем только оставшийся заряд
      goal = this.ctbChargeDestination() - this.ctbCharge();
    }
    var item = this.ctbTicksToReadyActionCheck();
    if (item && item.speed < 0) goal -= item.speed; // превью для выбираемого навыка
    this._ctbTicksToReady = goal / Math.max(1, this.ctbSpeedTick());
    return this._ctbTicksToReady;
};

//-----------------------------------------------------------------------------
// 2. Ходит только первый в полоске и только когда время вышло
//-----------------------------------------------------------------------------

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

//-----------------------------------------------------------------------------
// 3. Сброс кэша порядка
//-----------------------------------------------------------------------------

Yanfly.CTB.CF_getCharged = BattleManager.getChargedCTBBattler;
BattleManager.getChargedCTBBattler = function() {
    this.ctbTicksToReadyClear();
    return Yanfly.CTB.CF_getCharged.call(this);
};

Yanfly.CTB.CF_getReady = BattleManager.getReadyCTBBattler;
BattleManager.getReadyCTBBattler = function() {
    this.ctbTicksToReadyClear();
    return Yanfly.CTB.CF_getReady.call(this);
};

Yanfly.CTB.CF_applyItemCTBEffect = Game_Action.prototype.applyItemCTBEffect;
Game_Action.prototype.applyItemCTBEffect = function(target) {
    Yanfly.CTB.CF_applyItemCTBEffect.call(this, target);
    BattleManager.ctbTicksToReadyClear();
};

//-----------------------------------------------------------------------------
// 4. Сдвиг по порядку: для заряжающегося меняем заряд, иначе скорость
//-----------------------------------------------------------------------------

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

})();
