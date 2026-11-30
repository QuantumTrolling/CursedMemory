/*:
 * @plugindesc v1.4 - Shift (удержание ~1.5с) по навыку в бою → глоссарий с анимацией "обводки"
 * @author
 *
 * @param requireShiftHold
 * @text Требовать удержания Shift (устарело)
 * @type boolean
 * @default true
 * @desc Оставлен для обратной совместимости. Теперь переход всегда требует удержания.
 *
 * @help
 * Порядок плагинов:
 *   SceneGlossary.js
 *   MOG_BattleHud.js
 *   BattleGlossaryButton.js   (window.GlossaryOverlay = GlossaryOverlay;)
 *   A_fix_glossary_hover.js
 *   StateGlossaryClick.js
 *   TimingModeTwoIcons.js
 *   SkillGlossaryShift.js     (этот)
 *
 * ============================================================
 * ПОВЕДЕНИЕ (v1.4)
 * ============================================================
 *  • Переход в глоссарий происходит по УДЕРЖАНИЮ Shift (на 30% быстрее).
 *  • Пока Shift удерживается, от центра нижней грани иконки 
 *    начинают расти две белые линии. Они симметрично огибают 
 *    иконку по контуру и соединяются в центре верхней грани.
 *  • В левом нижнем углу иконки отображается мелкая надпись "shift".
 *  • Если отпустить Shift до заполнения — анимация сбрасывается.
 *  • Если переключить выбранный навык во время удержания — прогресс
 *    сбрасывается и начинается заново для нового навыка.
 *  • Рамка и надпись автоматически подстраиваются под размер иконки.
 *
 * ============================================================
 * ФОРМАТЫ ТЕГОВ (не изменились)
 * ============================================================
 * Старый (для всех актёров):
 *   <glossaryItem:ID>
 *   <glossaryDesc:X>       (опц., по умолч. 1)
 *   <glossaryType:N>       (опц., по умолч. 1)
 *   <glossaryCategory:Name>(опц.)
 *
 * Новый (условия по ID актёра):
 *   <glossary:actorId|itemId|descNum|glossaryType|category>
 *   actorId = 0 → fallback для всех актёров без своей записи.
 *
 * Приоритет:
 *   1) <glossary:actorId|...> для активного актёра
 *   2) <glossary:0|...>          (fallback)
 *   3) старые теги <glossaryItem:...>
 *
 * Работает только в бою, только когда окно навыков активно.
 */
(function() {
    'use strict';

    if (typeof Battle_Hud === 'undefined') {
        console.warn('[SGS] MOG_BattleHud.js не загружен.');
        return;
    }

    // Длительность удержания (уменьшена на 30%)
    var HOLD_DURATION_SECONDS = 1.2;
    var HOLD_FRAMES_REQUIRED  = Math.round(HOLD_DURATION_SECONDS * 60);
    var MARGIN = 8; // Отступ от иконки для анимации

    //=====================================================================
    // Парсинг <glossary:actorId|itemId|descNum|glossaryType|category>
    //=====================================================================
    function parseNewEntries(note) {
        var matches = note.match(/<glossary:[^>]+>/gi) || [];
        var entries = [];
        for (var i = 0; i < matches.length; i++) {
            var content = matches[i].slice(10, -1);
            var parts = content.split('|').map(function(s) { return s.trim(); });
            var actorId = parseInt(parts[0]);
            var itemId  = parseInt(parts[1]);
            if (isNaN(actorId) || isNaN(itemId)) continue;
            entries.push({
                actorId:      actorId,
                itemId:       itemId,
                pageNum:      (parts[2] && !isNaN(parseInt(parts[2]))) ? parseInt(parts[2]) : 1,
                glossaryType: (parts[3] && !isNaN(parseInt(parts[3]))) ? parseInt(parts[3]) : 1,
                category:     (parts[4] && parts[4].length > 0) ? parts[4] : null
            });
        }
        return entries;
    }

    function makeData(skill, entry) {
        return {
            stateId:      -1,
            skillId:      skill.id,
            itemId:       entry.itemId,
            pageNum:      entry.pageNum,
            glossaryType: entry.glossaryType,
            category:     entry.category
        };
    }

    function getSkillGlossaryData(skill, actorId) {
        if (!skill || !skill.note) return null;

        var entries = parseNewEntries(skill.note);
        if (entries.length > 0) {
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].actorId === actorId) return makeData(skill, entries[i]);
            }
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].actorId === 0) return makeData(skill, entries[i]);
            }
        }

        var mItem = skill.note.match(/<glossaryItem:\s*(\d+)>/i);
        if (!mItem) return null;
        var mDesc = skill.note.match(/<glossaryDesc:\s*(\d+)>/i);
        var mType = skill.note.match(/<glossaryType:\s*(\d+)>/i);
        var mCat  = skill.note.match(/<glossaryCategory:\s*([^>\r\n]+)>/i);
        return {
            stateId:      -1,
            skillId:      skill.id,
            itemId:       Number(mItem[1]),
            pageNum:      mDesc ? Number(mDesc[1]) : 1,
            glossaryType: mType ? Number(mType[1]) : 1,
            category:     mCat  ? mCat[1].trim()      : null
        };
    }

    //=====================================================================
    // Хелперы
    //=====================================================================
    function getHud(scene) {
        return scene && scene._battle_hud && scene._battle_hud[0];
    }

    function getActorIdForWindow(w) {
        return (w._actor && w._actor._actorId)
            || (BattleManager.actor() && BattleManager.actor()._actorId)
            || 0;
    }

    //=====================================================================
    // Sprite с анимацией прогресса вокруг иконки навыка (Обводка)
    //=====================================================================
    Window_BattleSkill.prototype._ensureGlossaryProgressSprite = function() {
        var rect = this.itemRect(this.index());
        var iconSize = rect.width || Window_Base._iconWidth;
        var expectedSize = iconSize + MARGIN * 2;

        if (!this._glossaryProgressSprite || this._glossaryProgressSprite.bitmap.width !== expectedSize) {
            if (this._glossaryProgressSprite) {
                this.removeChild(this._glossaryProgressSprite);
            }
            var spr = new Sprite();
            spr.bitmap = new Bitmap(expectedSize, expectedSize);
            spr.visible = false;
            this.addChild(spr);
            this._glossaryProgressSprite = spr;
        }
        return this._glossaryProgressSprite;
    };

    Window_BattleSkill.prototype._positionGlossaryProgressSprite = function() {
        var spr = this._ensureGlossaryProgressSprite();
        var rect = this.itemRect(this.index());
        
        // Позиционируем спрайт так, чтобы рамка (MARGIN) точно совпала с краями иконки
        spr.x = this.padding + rect.x - MARGIN;
        spr.y = this.padding + rect.y - MARGIN;
    };

    Window_BattleSkill.prototype._drawGlossaryProgress = function(progress) {
        var spr = this._ensureGlossaryProgressSprite();
        var bmp = spr.bitmap;
        var rect = this.itemRect(this.index());
        var iconSize = rect.width || Window_Base._iconWidth;
        
        bmp.clear();

        var p = Math.max(0, Math.min(1, progress));
        if (p <= 0) return;

        var w = iconSize;
        var h = iconSize;
        var cx = MARGIN + w / 2;
        var cy_bottom = MARGIN + h;
        var cy_top = MARGIN;
        var x_left = MARGIN;
        var x_right = MARGIN + w;

        // Общая длина пути одной из линий: половина низа + бок + половина верха
        var max_dist = (w / 2) + h + (w / 2);
        var dist = p * max_dist;

        var ctx = bmp.context;
        ctx.lineWidth = 4; // Широкие, заметные линии
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // --- Левая линия ---
        ctx.beginPath();
        ctx.moveTo(cx, cy_bottom);
        var remain = dist;

        // 1. Движение влево по нижней грани
        if (remain > 0) {
            var step = Math.min(remain, w / 2);
            ctx.lineTo(cx - step, cy_bottom);
            remain -= step;
        }
        // 2. Движение вверх по левой грани
        if (remain > 0) {
            var step = Math.min(remain, h);
            ctx.lineTo(x_left, cy_bottom - step);
            remain -= step;
        }
        // 3. Движение вправо к центру по верхней грани
        if (remain > 0) {
            var step = Math.min(remain, w / 2);
            ctx.lineTo(x_left + step, cy_top);
            remain -= step;
        }
        ctx.stroke();

        // --- Правая линия ---
        ctx.beginPath();
        ctx.moveTo(cx, cy_bottom);
        remain = dist;

        // 1. Движение вправо по нижней грани
        if (remain > 0) {
            var step = Math.min(remain, w / 2);
            ctx.lineTo(cx + step, cy_bottom);
            remain -= step;
        }
        // 2. Движение вверх по правой грани
        if (remain > 0) {
            var step = Math.min(remain, h);
            ctx.lineTo(x_right, cy_bottom - step);
            remain -= step;
        }
        // 3. Движение влево к центру по верхней грани
        if (remain > 0) {
            var step = Math.min(remain, w / 2);
            ctx.lineTo(x_right - step, cy_top);
            remain -= step;
        }
        ctx.stroke();

        // Надпись "shift" в левом нижнем углу иконки
        bmp.fontSize     = 16;
        bmp.textColor    = '#ffffff';
        bmp.outlineColor = 'rgba(0,0,0,0.9)';
        bmp.outlineWidth = 2;
        bmp.drawText('shift', MARGIN + 2, MARGIN + h - 12, 32, 12, 'left');
    };

    Window_BattleSkill.prototype._resetGlossaryHold = function() {
        this._shiftHoldFrames = 0;
        if (this._glossaryProgressSprite) {
            this._glossaryProgressSprite.visible = false;
        }
    };

    //=====================================================================
    // Проверки условий
    //=====================================================================
    Window_BattleSkill.prototype._canHoldForGlossary = function() {
        if (!this.active || !this.visible) return false;
        if (this._canReceiveInput === false) return false;

        var scene = SceneManager._scene;
        if (!(scene instanceof Scene_Battle)) return false;
        if (scene._glossaryActive) return false;
        if (scene._glossaryCancelBlock > 0) return false;
        if (scene._stateGlossarySkipTouch > 0) return false;
        if ($gameMessage.isBusy()) return false;

        var skill = this.item();
        if (!skill) return false;
        return getSkillGlossaryData(skill, getActorIdForWindow(this)) !== null;
    };

    Window_BattleSkill.prototype._openGlossaryForCurrentSkill = function() {
        var skill = this.item();
        if (!skill) return;
        var data = getSkillGlossaryData(skill, getActorIdForWindow(this));
        if (!data) return;

        var scene = SceneManager._scene;
        var hud = getHud(scene);
        if (!hud || typeof hud.openGlossaryForState !== 'function') return;

        console.log('[SGS] Glossary для навыка "' + skill.name +
                    '" (actor=' + getActorIdForWindow(this) +
                    ') → item ' + data.itemId + ', page ' + data.pageNum);
        hud.openGlossaryForState(scene, data);
    };

    //=====================================================================
    // Основной патч: удержание Shift с анимацией
    //=====================================================================
    var _WBS_update = Window_BattleSkill.prototype.update;

    Window_BattleSkill.prototype.update = function() {
        _WBS_update.call(this);

        if (this._shiftHoldFrames === undefined) this._shiftHoldFrames = 0;
        if (this._lastHoldSkillId === undefined) this._lastHoldSkillId = -1;

        if (!this._canHoldForGlossary()) {
            this._resetGlossaryHold();
            return;
        }

        var skill = this.item();
        var currentId = skill ? skill.id : -1;

        // Переключили навык во время удержания — сбрасываем прогресс
        if (currentId !== this._lastHoldSkillId) {
            this._shiftHoldFrames = 0;
            this._lastHoldSkillId = currentId;
        }

        if (Input.isPressed('shift')) {
            this._shiftHoldFrames++;
            this._positionGlossaryProgressSprite();
            this._drawGlossaryProgress(this._shiftHoldFrames / HOLD_FRAMES_REQUIRED);
            this._ensureGlossaryProgressSprite().visible = true;

            if (this._shiftHoldFrames >= HOLD_FRAMES_REQUIRED) {
                this._openGlossaryForCurrentSkill();
                this._resetGlossaryHold();
            }
        } else {
            this._resetGlossaryHold();
        }
    };

})();