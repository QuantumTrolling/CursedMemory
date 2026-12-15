(function() {
    var TAG    = /<MP Skip Skill:\s*(\d+)>/i;
    var GAIN_MP = 1;
    var GAIN_TP = 5;

    function skipSkillId(battler) {
        var states = battler.states();
        for (var i = 0; i < states.length; i++) {
            var m = TAG.exec(states[i].note || '');
            if (m) return Number(m[1]);
        }
        return 0;
    }

    var _startCTBInput = BattleManager.startCTBInput;
    BattleManager.startCTBInput = function(battler) {
        if (battler && !battler.isDead()) {
            var id = skipSkillId(battler);
            // решение принимается по MP ДО начисления
            if (id && battler.mp < battler.skillMpCost($dataSkills[id])) {
                this._subject = battler;
                battler.onTurnStart();
                battler.gainMp(GAIN_MP);
                battler.friendsUnit().aliveMembers().forEach(function(member) {
                    member.gainTp(GAIN_TP);
                });
                battler.clearActions();
                battler.endTurnAllCTB();       // штатное завершение хода (onTurnEnd, длительности состояний)
                battler.setCTBSpeed(0);        // ход «потерян»
                battler._ctbTicksToReady = undefined;
                this.ctbTicksToReadyClear();
                this.setCTBPhase();            // возврат в CTB-фазу без ввода и действий
                return;
            }
        }
        _startCTBInput.call(this, battler);
    };
})();