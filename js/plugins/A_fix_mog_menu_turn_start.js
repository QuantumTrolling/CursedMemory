(function() {
    var _Game_Battler_onTurnStart = Game_Battler.prototype.onTurnStart;
    Game_Battler.prototype.onTurnStart = function() {
        // Если в этом ходу эффект уже запускался, пропускаем повторный вызов
        if (this._bscTurnStartDone) return;
        this._bscTurnStartDone = true;
        _Game_Battler_onTurnStart.call(this);
    };

    var _Game_Battler_onTurnEnd = Game_Battler.prototype.onTurnEnd;
    Game_Battler.prototype.onTurnEnd = function() {
        // Сбрасываем флаг в конце хода, чтобы следующий ход сработал корректно
        this._bscTurnStartDone = false;
        _Game_Battler_onTurnEnd.call(this);
    };
})();