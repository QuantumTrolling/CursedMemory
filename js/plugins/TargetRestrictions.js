//=============================================================================
// TargetRestrictions.js
//=============================================================================
/*:
 * @plugindesc v1.07 Target restriction notetags for skills/items + state notetag.
 * @author Custom
 *
 * @help
 * SKILL/ITEM NOTETAGS:
 *   <No Self Target>              - Cannot target self
 *   <No Ally Target>              - Cannot target allies (other than self)
 *   <No Self and Ally Target>     - Cannot target self or allies
 *   <No Self and Enemy Target>    - Cannot target self or enemies
 *   <No Enemy Target>             - Cannot target enemies
 *   <Only Actor: N>               - Can ONLY target allied actor with ID N
 *   <Only Ally Actor: N>          - Same as above
 *
 * STATE NOTETAG:
 *   <No Enemy Target>             - Battler with this state cannot be
 *                                   targeted by enemy skills.
 */

var Imported = Imported || {};
Imported.TargetRestrictions = true;

var TR = TR || {};

TR._origIsDatabaseLoaded = DataManager.isDatabaseLoaded;
DataManager.isDatabaseLoaded = function() {
    if (!TR._origIsDatabaseLoaded.call(this)) return false;
    if (!TR._dataLoaded) {
        TR._dataLoaded = true;
        TR.parseActions($dataSkills);
        TR.parseActions($dataItems);
        TR.parseStates($dataStates);
        TR.installHook();
    }
    return true;
};

TR.parseActions = function(group) {
    for (var i = 1; i < group.length; i++) {
        var obj = group[i];
        if (!obj) continue;
        var mask = 0;
        var onlyActor = 0;
        if (obj.note.indexOf('<') >= 0) {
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
};

TR.parseStates = function(group) {
    TR._anyStateNoEnemy = false;
    for (var i = 1; i < group.length; i++) {
        var obj = group[i];
        if (!obj) continue;
        var flag = false;
        if (obj.note.indexOf('<') >= 0) {
            var lines = obj.note.split(/[\r\n]+/);
            for (var j = 0; j < lines.length; j++) {
                if (lines[j].match(/<No Enemy Target>/i)) {
                    flag = true;
                    TR._anyStateNoEnemy = true;
                    break;
                }
            }
        }
        obj._trNoEnemy = flag;
    }
};

TR.installHook = function() {
    if (TR._hooked) return;
    if (!Game_Battler.prototype.isSelectable) return;
    TR._hooked = true;

    var _orig = Game_Battler.prototype.isSelectable;
    Game_Battler.prototype.isSelectable = function(action) {
        if (!_orig.call(this, action)) return false;
        if (!action) return true;

        var item = action.item();
        if (!item) return true;

        var mask = item._trMask;
        var onlyActor = item._trOnlyActor;
        var needState = TR._anyStateNoEnemy && (item === $dataSkills[item.id]);
        if (!mask && !onlyActor && !needState) return true;

        var subject = action.subject();
        if (!subject) return true;

        var isSelf  = (this === subject);

        if (onlyActor) {
            if (!this.isActor() || this.actorId() !== onlyActor) return false;
            if (!subject.isActor()) return false;
        }

        var isAlly  = !isSelf && (this.isActor() === subject.isActor());
        var isEnemy = !isSelf && !isAlly;

        if (mask) {
            if ((mask & 1)  && isSelf)             return false;
            if ((mask & 2)  && isAlly)             return false;
            if ((mask & 4)  && (isSelf || isAlly)) return false;
            if ((mask & 8)  && (isSelf || isEnemy))return false;
            if ((mask & 16) && isEnemy)            return false;
        }

        if (needState && isEnemy) {
            var states = this._states;
            if (states && states.length > 0) {
                for (var i = 0; i < states.length; i++) {
                    if (states[i]._trNoEnemy) return false;
                }
            }
        }

        return true;
    };
};