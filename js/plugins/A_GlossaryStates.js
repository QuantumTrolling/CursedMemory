//=============================================================================
// A_GlossaryStates.js
// ----------------------------------------------------------------------------
// Интеграция состояний MOG Battle HUD с глоссарием + отображение состояний:
//   - Timing Mode: 2 иконки + цифры + бегущая строка (3+)
//   - Line Mode: все иконки + цифры
//   - Клик по иконке актёра (MOG Battle_Hud) → глоссарий
//   - Клик по иконке врага (Olivia WeaknessDisplay, MOG BossHP, vanilla) → глоссарий
//   - Shift-удержание на навыке → глоссарий
//
// Заменяет:
//   - A_GlossaryStates.js (старая версия)
//   - TimingModeTwoIcons.js
//   - StateGlossaryClick.js
//   - SkillGlossaryShift.js
//   - A_fix_mog_battle_hud.js (если ещё был)
//
// Требует:
//   - MOG_BattleHud (Battle_Hud)
//   - Olivia_OctoBattle (Window_WeaknessDisplay)
//   - A_GlossaryCore, A_GlossaryBattle (GlossaryOverlay)
//   - A_GlossarySRD
//   - (опционально) MOG_BossHP
//=============================================================================

/*:
 * @plugindesc A_GlossaryStates — состояния MOG HUD + клики + глоссарий
 * @author custom
 * @help
 * Объединяет TimingModeTwoIcons + StateGlossaryClick + SkillGlossaryShift.
 *
 * Параметры — в A_GlossaryCore:
 *   fontSize, textOffsetX, textOffsetY  (размер/смещение цифр ходов)
 *   ClickOffsetX, ClickOffsetY          (смещение области клика)
 *   EnableForEnemies                    (клик по состояниям врага через MOG Battle_Hud)
 *
 * @param fontSize
 * @type number
 * @default 14
 *
 * @param textOffsetX
 * @type number
 * @default 0
 *
 * @param textOffsetY
 * @type number
 * @default 0
 * 
 *  * @param fontSize
 * @type number
 * @default 14
 *
 * @param textOffsetX
 * @type number
 * @default 0
 *
 * @param textOffsetY
 * @type number
 * @default 0
 */

(function() {
    'use strict';
    if (typeof Battle_Hud === 'undefined') return;

    // ─── Параметры ─────────────────────────────────────────────────────────
    var coreParams = PluginManager.parameters('A_GlossaryCore') || {};
    var myParams   = PluginManager.parameters('A_GlossaryStates') || {};
    function pNum(obj, key, def) {
        var v = obj[key];
        return (v === undefined || v === '') ? def : Number(v);
    }
    var FONT_SIZE      = pNum(myParams, 'fontSize', pNum(coreParams, 'fontSize', 14));
    var TEXT_OFFSET_X  = pNum(myParams, 'textOffsetX', 0);
    var TEXT_OFFSET_Y  = pNum(myParams, 'textOffsetY', 0);
    var CLICK_OFFSET_X = pNum(coreParams, 'ClickOffsetX', 0);
    var CLICK_OFFSET_Y = pNum(coreParams, 'ClickOffsetY', 0);
    var ENABLE_FOR_ENEMIES = (String(coreParams['EnableForEnemies'] || 'false') === 'true');

    var ICON_W = 32, ICON_H = 32, GAP = 4, TICK = 60;

    //=========================================================================
    // УТИЛИТЫ
    //=========================================================================
    function absolutePos(sprite) {
        var x = 0, y = 0, s = sprite;
        while (s) { x += s.x || 0; y += s.y || 0; s = s.parent; }
        return { x: x, y: y };
    }

    function isHitLocal(sprite, tx, ty) {
        if (!sprite || !sprite.visible) return false;
        var p = absolutePos(sprite);
        var left = p.x + CLICK_OFFSET_X;
        var top  = p.y + CLICK_OFFSET_Y;
        return tx >= left && tx < left + ICON_W &&
               ty >= top  && ty < top  + ICON_H;
    }

    function arrayDiff(a, b) {
        if (a.length !== b.length) return true;
        for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return true;
        return false;
    }

    //=========================================================================
    // Парсинг заметок состояния (глоссарий)
    //=========================================================================
    function getStateGlossaryData(stateId, actorId) {
        var state = $dataStates[stateId];
        if (!state || !state.note) return null;

        // 1. Новый формат <glossary:actorId|itemId|page|type|category>
        var matches = state.note.match(/<glossary:[^>]+>/gi) || [];
        var entries = [];
        for (var i = 0; i < matches.length; i++) {
            var parts = matches[i].slice(10, -1).split('|').map(function(s) { return s.trim(); });
            var aId = parseInt(parts[0], 10), iId = parseInt(parts[1], 10);
            if (isNaN(aId) || isNaN(iId)) continue;
            entries.push({
                actorId: aId, itemId: iId,
                pageNum:      parts[2] ? (parseInt(parts[2], 10) || 1) : 1,
                glossaryType: parts[3] ? (parseInt(parts[3], 10) || 1) : 1,
                category:     parts[4] || null
            });
        }
        if (entries.length > 0) {
            if (actorId === undefined || actorId === null) {
                actorId = (BattleManager.actor() || {})._actorId || 0;
            }
            var pick = null;
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].actorId === actorId) { pick = entries[i]; break; }
            }
            if (!pick) {
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].actorId === 0) { pick = entries[i]; break; }
                }
            }
            if (pick) return {
                stateId: stateId, itemId: pick.itemId,
                pageNum: pick.pageNum, glossaryType: pick.glossaryType,
                category: pick.category
            };
        }

        // 2. Старый формат <glossaryItem:...>
        var mItem = state.note.match(/<glossaryItem:\s*(\d+)>/i);
        if (!mItem) return null;
        var mDesc = state.note.match(/<glossaryDesc:\s*(\d+)>/i);
        var mType = state.note.match(/<glossaryType:\s*(\d+)>/i);
        var mCat  = state.note.match(/<glossaryCategory:\s*([^>\r\n]+)>/i);
        return {
            stateId: stateId, itemId: Number(mItem[1]),
            pageNum: mDesc ? Number(mDesc[1]) : 1,
            glossaryType: mType ? Number(mType[1]) : 1,
            category: mCat ? mCat[1].trim() : null
        };
    }

    //=========================================================================
    // ОБЩЕЕ: открытие глоссария для состояния
    //=========================================================================
    Battle_Hud.prototype.openGlossaryForState = function(scene, data) {
        SoundManager.playOk();
        if (typeof window.GlossaryOverlay !== 'function') return;
        if (!$dataItems[data.itemId]) return;
        $gameParty.setSelectedGlossaryType(data.glossaryType);
        scene._stateGlossarySkipTouch = 2;
        if (!scene._glossaryOverlay) scene._glossaryOverlay = new window.GlossaryOverlay(scene);
        var overlay = scene._glossaryOverlay;
        overlay.show(data.glossaryType);
        this.navigateToItemAndPage(overlay, data);
    };

    Battle_Hud.prototype.navigateToItemAndPage = function(overlay, data) {
        if ($gameParty.isUseGlossaryCategory()) {
            var catWin = overlay._windows.category;
            if (catWin) {
                var catIndex = this.findCategoryIndex(data);
                if (catIndex >= 0) catWin.select(catIndex);
                overlay.onOkCategory();
            }
        }
        var listWin = overlay._windows.list;
        if (!listWin || listWin.maxItems() === 0) return;
        var itemIdx = this._findGlossaryItemIndex(listWin, data.itemId);
        if (itemIdx < 0) return;
        listWin.select(itemIdx);

        var gWin = overlay._windows.glossary;
        var item = listWin.item();
        if (!gWin || !item) return;

        var refreshOK = false;
        try { gWin.refreshPage(item, itemIdx); refreshOK = true; } catch (e) {}
        if (!refreshOK || !gWin._itemData) {
            try {
                gWin._listIndex = itemIdx;
                gWin._itemData = item;
                gWin._enemy = null;
                gWin._maxPages = $gameParty.hasGlossary(item) ? gWin.calcMaxPages(0) : 1;
                gWin._pageIndex = 0;
                gWin.drawItem(0, true);
            } catch (e) {}
        }
        if (typeof listWin.refresh === 'function') listWin.refresh();

        if (data.pageNum > 1) {
            var maxPages = gWin._maxPages || 1;
            var pageIdx = Math.min(data.pageNum - 1, maxPages - 1);
            if (pageIdx > 0) {
                try {
                    gWin.contents.clear();
                    gWin._pageIndex = pageIdx;
                    gWin._footerBasePage = null;
                    gWin._footerIndex = -1;
                    gWin._subPages = null;
                    gWin._subPageIndex = -1;
                    gWin._forceDraw = true;
                    gWin.drawItem(pageIdx, true);
                    gWin._forceDraw = false;
                } catch (e) {}
            }
        }
    };

    Battle_Hud.prototype._findGlossaryItemIndex = function(listWindow, itemId) {
        var data = listWindow._data || [];
        for (var i = 0; i < data.length; i++) {
            if (data[i] && data[i].id === itemId) return i;
        }
        return -1;
    };

    Battle_Hud.prototype.findCategoryIndex = function(data) {
        var list = $gameParty.getAllGlossaryCategory();
        var name = data.category;
        if (!name) {
            var item = $dataItems[data.itemId];
            if (item) name = $gameParty.getGlossaryCategory(item).split(',')[0].trim();
        }
        if (!name) return -1;
        return list.indexOf(name);
    };

    Battle_Hud.prototype._sgcGlossaryActorId = function() {
        if (!this._battler) return 0;
        if (this._battler.isActor()) return this._battler._actorId;
        return 0;
    };

    //=========================================================================
    // СОСТОЯНИЯ MOG: Timing Mode (2 иконки + ticker)
    //=========================================================================
    Battle_Hud.prototype.getStateDataList = function() {
        if (!this._battler) return [];
        var result = [];
        var states = this._battler.states();
        for (var i = 0; i < states.length; i++) {
            var s = states[i];
            if (s.iconIndex > 0) {
                var raw = this._battler._stateTurns[s.id];
                result.push({
                    stateId: s.id,
                    iconIndex: s.iconIndex,
                    turns: (raw !== undefined && raw >= 0) ? raw : null
                });
            }
        }
        return result;
    };

    Battle_Hud.prototype.create_states = function() {
        if (String(Moghunter.bhud_states_visible) !== 'true') return;
        if (this._state_icon) this.removeChild(this._state_icon);
        if (!this._battler) return;

        this._state_icon = new Sprite();
        this._state_icon.x = this._pos_x + Moghunter.bhud_states_pos_x;
        this._state_icon.y = this._pos_y + Moghunter.bhud_states_pos_y;
        this._state_icon.visible = false;
        this.addChild(this._state_icon);

        this._stateIcons = [];
        this._stateTurnTexts = [];
        for (var i = 0; i < 2; i++) {
            var spr = new Sprite(this._state_img);
            spr.x = i * (ICON_W + GAP);
            spr.y = 0;
            spr.visible = false;
            this._state_icon.addChild(spr);
            this._stateIcons.push(spr);

            var txt = new Sprite(new Bitmap(ICON_W, ICON_H));
            txt.bitmap.fontSize = FONT_SIZE;
            txt.bitmap.textColor = '#ffffff';
            txt.bitmap.outlineColor = 'rgba(0,0,0,0.8)';
            txt.bitmap.outlineWidth = 3;
            txt.x = TEXT_OFFSET_X;
            txt.y = TEXT_OFFSET_Y;
            txt.visible = false;
            spr.addChild(txt);
            this._stateTurnTexts.push(txt);
        }

        this._states_data = [0, 0, 0];
        this._stateDataList = [];
        this.refresh_states();
    };

    Battle_Hud.prototype.refresh_states = function() {
        var prev = this._stateDataList ? this._stateDataList.slice() : [];
        this._stateDataList = this.getStateDataList();

        var changed = (prev.length !== this._stateDataList.length);
        if (!changed) {
            for (var i = 0; i < prev.length; i++) {
                if (prev[i].stateId !== this._stateDataList[i].stateId) { changed = true; break; }
            }
        }
        if (changed) this._states_data[0] = 0;

        if (this._stateDataList.length === 0) {
            this._state_icon.visible = false;
            if (this._stateTurnTexts) {
                for (var i = 0; i < this._stateTurnTexts.length; i++) {
                    this._stateTurnTexts[i].visible = false;
                }
            }
            this._lastStateTurns = {};
            this._battler.need_refresh_bhud_states = false;
            return;
        }

        this._state_icon.visible = true;
        this._updateStateIconAndTurns();

        this._lastStateTurns = {};
        var states = this._battler.states();
        for (var i = 0; i < states.length; i++) {
            this._lastStateTurns[states[i].id] = this._battler._stateTurns[states[i].id];
        }
        this._battler.need_refresh_bhud_states = false;
    };

    Battle_Hud.prototype._updateStateIconAndTurns = function() {
        if (!this._stateDataList) return;
        var n = this._stateDataList.length;
        if (n === 0) return;
        var shift = (this._states_data[0] || 0) % n;
        var count = Math.min(2, n);

        var slotX = [
            count === 1 ? (ICON_W + GAP) / 2 : 0,
            ICON_W + GAP
        ];

        for (var i = 0; i < this._stateIcons.length; i++) {
            var icon = this._stateIcons[i];
            var txt  = this._stateTurnTexts[i];
            icon.x = slotX[i];

            if (i >= count) { icon.visible = false; if (txt) txt.visible = false; continue; }

            var data = this._stateDataList[(shift + i) % n];
            if (!data) { icon.visible = false; if (txt) txt.visible = false; continue; }

            icon.visible = true;
            var iconId = data.iconIndex;
            icon.setFrame(iconId % 16 * 32, Math.floor(iconId / 16) * 32, 32, 32);

            if (!txt) continue;
            txt.bitmap.clear();

            var turns = data.turns;
            var state = $dataStates[data.stateId];
            if (!state || state.autoRemovalTiming === 0) turns = null;

            if (turns !== null && turns > 0) {
                var text = String(turns);
                var tw = txt.bitmap.measureTextWidth
                    ? txt.bitmap.measureTextWidth(text)
                    : Math.floor(FONT_SIZE * 0.6 * text.length);
                txt.bitmap.drawText(text, 32 - tw - 2, 32 - 20, tw + 4, 20, 'right');
                txt.visible = true;
            } else {
                txt.visible = false;
            }
        }
    };

    Battle_Hud.prototype.update_states = function() {
        if (!this._state_icon || !this._battler) return;

        if (this._battler.need_refresh_bhud_states) {
            this.refresh_states();
        }

        if (!this._stateDataList || this._stateDataList.length === 0) return;

        var n = this._stateDataList.length;
        this._states_data[2] = (this._states_data[2] || 0) + 1;

        if (n >= 3 && this._states_data[2] > TICK) {
            this._states_data[2] = 0;
            this._states_data[0] = (this._states_data[0] + 1) % n;
            this._updateStateIconAndTurns();
        }
    };

    //=========================================================================
    // СОСТОЯНИЯ MOG: Line Mode (все иконки + цифры)
    //=========================================================================
    Battle_Hud.prototype.create_states2 = function() {
        if (String(Moghunter.bhud_states_visible) !== 'true') return;
        if (this._state_icon) this.removeChild(this._state_icon);
        if (!this._battler) return;

        this._state_icon = new Sprite();
        this._state_icon.x = this._pos_x + Moghunter.bhud_states_pos_x;
        this._state_icon.y = this._pos_y + Moghunter.bhud_states_pos_y;
        this._state_icon.visible = false;
        this.addChild(this._state_icon);
        this._stateIcons = [];
        this._stateTurnTexts = [];
        this.refresh_states2();
    };

    Battle_Hud.prototype.refresh_states2 = function() {
        this._battler.need_refresh_bhud_states = false;
        this._state_icon.visible = false;

        if (this._stateTurnTexts) {
            for (var i = 0; i < this._stateTurnTexts.length; i++) {
                var old = this._stateTurnTexts[i];
                if (old && old.parent) old.parent.removeChild(old);
            }
        }
        if (this._stateIcons) {
            for (var i = 0; i < this._stateIcons.length; i++) {
                var oi = this._stateIcons[i];
                if (oi && oi.parent) oi.parent.removeChild(oi);
            }
        }

        this._stateDataList = this.getStateDataList();
        if (this._stateDataList.length === 0) {
            this._lastStateTurns = {};
            return;
        }

        var maxIcons = Math.min(this._stateDataList.length, Moghunter.bhud_statesMax);
        this._stateIcons = [];
        this._stateTurnTexts = [];
        var w = Window_Base._iconWidth;
        var align = Moghunter.bhud_statesAlign;

        for (var i = 0; i < maxIcons; i++) {
            var data = this._stateDataList[i];
            var iconIndex = data.iconIndex;

            var spr = new Sprite(this._state_img);
            spr.setFrame(iconIndex % 16 * w, Math.floor(iconIndex / 16) * w, w, w);
            if (align === 1) spr.x = -((w + 4) * i);
            else if (align === 2) spr.y = (w + 4) * i;
            else if (align === 3) spr.y = -((w + 4) * i);
            else spr.x = (w + 4) * i;

            var txt = new Sprite(new Bitmap(w, w));
            txt.bitmap.fontSize = FONT_SIZE;
            txt.bitmap.textColor = '#ffffff';
            txt.bitmap.outlineColor = 'rgba(0,0,0,0.8)';
            txt.bitmap.outlineWidth = 3;
            txt.x = TEXT_OFFSET_X;
            txt.y = TEXT_OFFSET_Y;
            spr.addChild(txt);

            this._stateIcons.push(spr);
            this._stateTurnTexts.push(txt);
            this._state_icon.addChild(spr);
        }
        this._state_icon.visible = true;
        this._updateStateTurnsLine();

        this._lastStateTurns = {};
        var states = this._battler.states();
        for (var i = 0; i < states.length; i++) {
            this._lastStateTurns[states[i].id] = this._battler._stateTurns[states[i].id];
        }
    };

    Battle_Hud.prototype._updateStateTurnsLine = function() {
        if (!this._stateTurnTexts) return;
        for (var i = 0; i < this._stateTurnTexts.length; i++) {
            var txt = this._stateTurnTexts[i];
            var data = this._stateDataList ? this._stateDataList[i] : null;
            if (!txt) continue;
            txt.bitmap.clear();
            if (!data) { txt.visible = false; continue; }

            var turns = data.turns;
            var state = $dataStates[data.stateId];
            if (!state || state.autoRemovalTiming === 0) turns = null;

            if (turns !== null && turns > 0) {
                var text = String(turns);
                var tw = txt.bitmap.measureTextWidth
                    ? txt.bitmap.measureTextWidth(text)
                    : Math.floor(FONT_SIZE * 0.6 * text.length);
                txt.bitmap.drawText(text, 32 - tw - 2, 32 - 20, tw + 4, 20, 'right');
                txt.visible = true;
            } else {
                txt.visible = false;
            }
        }
    };

    Battle_Hud.prototype.update_states2 = function() {
        if (!this._state_icon || !this._battler) return;
        // Оптимизация: не пересчитываем каждый кадр — только когда есть изменения
        if (!this._battler.need_refresh_bhud_states) return;
        this._battler.need_refresh_bhud_states = false;

        // Проверяем, изменился ли состав состояний (не только turns)
        var current = this.getStateDataList();
        var structureChanged = false;
        if (!this._stateDataList || current.length !== this._stateDataList.length) {
            structureChanged = true;
        } else {
            for (var i = 0; i < current.length; i++) {
                if (current[i].stateId !== this._stateDataList[i].stateId) {
                    structureChanged = true; break;
                }
            }
        }

        if (structureChanged) {
            this.refresh_states2();
        } else {
            // Только turns изменились — обновляем тексты без пересоздания иконок
            for (var i = 0; i < current.length; i++) {
                this._stateDataList[i] = current[i];
            }
            this._updateStateTurnsLine();
            this._lastStateTurns = {};
            var states = this._battler.states();
            for (var i = 0; i < states.length; i++) {
                this._lastStateTurns[states[i].id] = this._battler._stateTurns[states[i].id];
            }
        }
    };

    //=========================================================================
    // КЛИКИ ПО ИКОНКАМ АКТЁРА (MOG Battle_Hud)
    //=========================================================================
    Battle_Hud.prototype.processStateIconClick = function() {
        if (!this._battler) return;
        var isActor = this._battler.isActor();
        if (!isActor && !ENABLE_FOR_ENEMIES) return;
        if (!TouchInput.isTriggered()) return;
        if (!this.is_hud_visible()) return;

        var scene = SceneManager._scene;
        if (!(scene instanceof Scene_Battle)) return;
        if (scene._glossaryActive) return;
        if (scene._glossaryCancelBlock > 0) return;
        if (scene._stateGlossarySkipTouch > 0) return;
        if ($gameMessage.isBusy()) return;

        var tx = TouchInput.x, ty = TouchInput.y;
        if (this._stateType === 1) {
            this.handleLineModeClick(tx, ty, scene);
        } else {
            this.handleTimingModeClick(tx, ty, scene);
        }
    };

    Battle_Hud.prototype.handleTimingModeClick = function(tx, ty, scene) {
        if (!this._stateIcons || this._stateIcons.length === 0) return;
        if (!this._state_icon || !this._state_icon.visible) return;
        if (!this._stateDataList || this._stateDataList.length === 0) return;

        var n = this._stateDataList.length;
        var shift = (this._states_data && this._states_data[0]) || 0;
        var count = Math.min(2, n);

        for (var i = 0; i < count; i++) {
            var icon = this._stateIcons[i];
            if (!icon.visible) continue;
            if (!isHitLocal(icon, tx, ty)) continue;

            var data = this._stateDataList[(shift + i) % n];
            if (!data) return;
            var gData = getStateGlossaryData(data.stateId, this._sgcGlossaryActorId());
            if (gData) this.openGlossaryForState(scene, gData);
            return;
        }
    };

    Battle_Hud.prototype.handleLineModeClick = function(tx, ty, scene) {
        if (!this._stateIcons || this._stateIcons.length === 0) return;
        if (!this._stateDataList || this._stateDataList.length === 0) return;

        for (var i = 0; i < this._stateIcons.length; i++) {
            if (!isHitLocal(this._stateIcons[i], tx, ty)) continue;
            var data = this._stateDataList[i];
            if (!data) return;
            var gData = getStateGlossaryData(data.stateId, this._sgcGlossaryActorId());
            if (gData) this.openGlossaryForState(scene, gData);
            return;
        }
    };

    //=========================================================================
    // КЛИКИ ПО ИКОНКАМ ВРАГОВ (Olivia, BossHP, vanilla)
    //=========================================================================
    function findStateByIcon(battler, iconIndex) {
        if (!battler || !iconIndex) return null;
        var states = battler.states();
        for (var i = 0; i < states.length; i++) {
            if (states[i].iconIndex === iconIndex) return states[i];
        }
        return null;
    }

    function tryOpenEnemyStateIcon(scene, battler, iconSpr, tx, ty) {
        if (!iconSpr || !iconSpr.parent || !iconSpr.visible) return false;
        if (iconSpr.opacity <= 0) return false;
        if (!iconSpr._iconIndex) return false;

        var p = absolutePos(iconSpr);
        var left = p.x + CLICK_OFFSET_X;
        var top  = p.y + CLICK_OFFSET_Y;
        if (tx < left || tx >= left + ICON_W) return false;
        if (ty < top  || ty >= top  + ICON_H) return false;

        var state = findStateByIcon(battler, iconSpr._iconIndex);
        if (!state) return false;
        var data = getStateGlossaryData(state.id, 0);
        if (!data) return false;

        var hud = scene._battle_hud && scene._battle_hud[0];
        if (!hud) return false;
        hud.openGlossaryForState(scene, data);
        return true;
    }

    function tryBossHpClick(scene, bossSpr, tx, ty) {
        if (!bossSpr || !bossSpr.visible) return false;
        if (!bossSpr._battler) return false;
        if (!bossSpr._stateIcons || bossSpr._stateIcons.length === 0) return false;

        var allIcons = bossSpr._battler.allIcons();
        if (allIcons.length === 0) return false;

        for (var i = 0; i < bossSpr._stateIcons.length; i++) {
            var iconSpr = bossSpr._stateIcons[i];
            if (!iconSpr || !iconSpr.parent || !iconSpr.visible) continue;

            var p = absolutePos(iconSpr);
            var left = p.x + CLICK_OFFSET_X;
            var top  = p.y + CLICK_OFFSET_Y;
            if (tx < left || tx >= left + ICON_W) continue;
            if (ty < top  || ty >= top  + ICON_H) continue;

            var iconIndex = allIcons[i];
            if (!iconIndex) continue;
            var state = findStateByIcon(bossSpr._battler, iconIndex);
            if (!state) continue;
            var data = getStateGlossaryData(state.id, 0);
            if (!data) return false;

            var hud = scene._battle_hud && scene._battle_hud[0];
            if (!hud) return false;
            hud.openGlossaryForState(scene, data);
            return true;
        }
        return false;
    }

    Battle_Hud.prototype.processEnemyStateClicks = function(scene) {
        if (!(scene instanceof Scene_Battle)) return;
        if (!TouchInput.isTriggered()) return;
        if (scene._glossaryActive) return;
        if (scene._glossaryCancelBlock > 0) return;
        if (scene._stateGlossarySkipTouch > 0) return;
        if ($gameMessage.isBusy()) return;
        if (!scene._battle_hud || !scene._battle_hud[0]) return;

        var tx = TouchInput.x, ty = TouchInput.y;

        // MOG BossHP — приоритет
        if (scene._bosshp_sprites) {
            if (tryBossHpClick(scene, scene._bosshp_sprites, tx, ty)) return;
        }

        // Спрайты врагов
        if (scene._spriteset && scene._spriteset._enemySprites) {
            var es = scene._spriteset._enemySprites;
            for (var i = 0; i < es.length; i++) {
                var spr = es[i];
                if (!spr || !spr._battler) continue;
                if (spr._battler.isDead()) continue;

                if (spr._weaknessWindow && spr._weaknessWindow.contentsOpacity >= 128) {
                    var wIcon = spr._weaknessWindow._stateIconSprite;
                    if (tryOpenEnemyStateIcon(scene, spr._battler, wIcon, tx, ty)) return;
                }
                if (spr._stateIconSprite && spr._stateIconSprite.opacity > 0) {
                    if (tryOpenEnemyStateIcon(scene, spr._battler, spr._stateIconSprite, tx, ty)) return;
                }
            }
        }
    };

    //=========================================================================
    // ОБНОВЛЕНИЕ Battle_Hud (turn tracking + enemy clicks)
    //=========================================================================
    var _bh_update = Battle_Hud.prototype.update;
    Battle_Hud.prototype.update = function() {
        // 1. Turn tracking ДО _bh_update, чтобы update_states увидел флаг в этом же кадре
        this._trackStateTurns();

        // 2. Оригинал (внутри вызовет update_states / update_states2)
        _bh_update.call(this);

        // 3. Клики по состояниям врагов — только из первого HUD
        if (this._hud_id === 0) {
            this.processEnemyStateClicks(SceneManager._scene);
        }
    };

    Battle_Hud.prototype._trackStateTurns = function() {
        if (!this._battler) return;
        var currentStates = this._battler.states();
        var needRefresh = false;

        if (!this._lastStateTurns) {
            needRefresh = true;
        } else if (Object.keys(this._lastStateTurns).length !== currentStates.length) {
            needRefresh = true;
        } else {
            for (var i = 0; i < currentStates.length; i++) {
                var id = currentStates[i].id;
                if (this._battler._stateTurns[id] !== this._lastStateTurns[id]) {
                    needRefresh = true; break;
                }
            }
        }

        if (needRefresh) {
            this._lastStateTurns = {};
            for (var i = 0; i < currentStates.length; i++) {
                this._lastStateTurns[currentStates[i].id] = this._battler._stateTurns[currentStates[i].id];
            }
            this._battler.need_refresh_bhud_states = true;
        }
    };

    //=========================================================================
    // ОПТИМИЗАЦИЯ: update_sprites — только актёрские клики
    // (враги теперь в Battle_Hud.update → processEnemyStateClicks)
    //=========================================================================
    var _update_sprites_sgc = Battle_Hud.prototype.update_sprites;
    Battle_Hud.prototype.update_sprites = function() {
        _update_sprites_sgc.call(this);
        this.processStateIconClick();
    };

    //=========================================================================
    // ОПТИМИЗАЦИЯ: Game_BattlerBase.refresh — отслеживание смены состава
    // (add/remove states → мгновенный refresh в том же кадре)
    //=========================================================================
    var _bgbb_refresh = Game_BattlerBase.prototype.refresh;
    Game_BattlerBase.prototype.refresh = function() {
        var prevStates = this._prevStates ? this._prevStates.slice() : null;
        _bgbb_refresh.call(this);
        var newStates = this.states().slice();
        if (!prevStates || arrayDiff(prevStates, newStates)) {
            this.need_refresh_bhud_states = true;
        }
        this._prevStates = newStates;
    };

    //=========================================================================
    // SHIFT-УДЕРЖАНИЕ НА НАВЫКЕ → ГЛОССАРИЙ
    // (из SkillGlossaryShift, без изменений в логике)
    //=========================================================================
    if (typeof Window_BattleSkill !== 'undefined') {
        var HOLD_FRAMES_REQUIRED = Math.round(1.2 * 60);
        var SHIFT_MARGIN = 8;

        function parseNewSkillEntries(note) {
            var matches = note.match(/<glossary:[^>]+>/gi) || [];
            var entries = [];
            for (var i = 0; i < matches.length; i++) {
                var parts = matches[i].slice(10, -1).split('|').map(function(s) { return s.trim(); });
                var aId = parseInt(parts[0], 10), iId = parseInt(parts[1], 10);
                if (isNaN(aId) || isNaN(iId)) continue;
                entries.push({
                    actorId: aId, itemId: iId,
                    pageNum:      parts[2] ? (parseInt(parts[2], 10) || 1) : 1,
                    glossaryType: parts[3] ? (parseInt(parts[3], 10) || 1) : 1,
                    category:     parts[4] || null
                });
            }
            return entries;
        }

        function getSkillGlossaryData(skill, actorId) {
            if (!skill || !skill.note) return null;
            var entries = parseNewSkillEntries(skill.note);
            if (entries.length > 0) {
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].actorId === actorId) {
                        return _makeSkillData(skill, entries[i]);
                    }
                }
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].actorId === 0) {
                        return _makeSkillData(skill, entries[i]);
                    }
                }
            }
            var mItem = skill.note.match(/<glossaryItem:\s*(\d+)>/i);
            if (!mItem) return null;
            var mDesc = skill.note.match(/<glossaryDesc:\s*(\d+)>/i);
            var mType = skill.note.match(/<glossaryType:\s*(\d+)>/i);
            var mCat  = skill.note.match(/<glossaryCategory:\s*([^>\r\n]+)>/i);
            return {
                stateId: -1, skillId: skill.id, itemId: Number(mItem[1]),
                pageNum: mDesc ? Number(mDesc[1]) : 1,
                glossaryType: mType ? Number(mType[1]) : 1,
                category: mCat ? mCat[1].trim() : null
            };
        }

        function _makeSkillData(skill, entry) {
            return {
                stateId: -1, skillId: skill.id, itemId: entry.itemId,
                pageNum: entry.pageNum, glossaryType: entry.glossaryType,
                category: entry.category
            };
        }

        function getActorIdForWindow(w) {
            return (w._actor && w._actor._actorId)
                || (BattleManager.actor() && BattleManager.actor()._actorId)
                || 0;
        }

        Window_BattleSkill.prototype._ensureGlossaryProgressSprite = function() {
            var rect = this.itemRect(this.index());
            var iconSize = rect.width || Window_Base._iconWidth;
            var expected = iconSize + SHIFT_MARGIN * 2;
            if (!this._glossaryProgressSprite || this._glossaryProgressSprite.bitmap.width !== expected) {
                if (this._glossaryProgressSprite) this.removeChild(this._glossaryProgressSprite);
                var spr = new Sprite();
                spr.bitmap = new Bitmap(expected, expected);
                spr.visible = false;
                this.addChild(spr);
                this._glossaryProgressSprite = spr;
            }
            return this._glossaryProgressSprite;
        };

        Window_BattleSkill.prototype._positionGlossaryProgressSprite = function() {
            var spr = this._ensureGlossaryProgressSprite();
            var rect = this.itemRect(this.index());
            spr.x = this.padding + rect.x - SHIFT_MARGIN;
            spr.y = this.padding + rect.y - SHIFT_MARGIN;
        };

        Window_BattleSkill.prototype._drawGlossaryProgress = function(progress) {
            var spr = this._ensureGlossaryProgressSprite();
            var bmp = spr.bitmap;
            var rect = this.itemRect(this.index());
            var iconSize = rect.width || Window_Base._iconWidth;
            bmp.clear();
            var p = Math.max(0, Math.min(1, progress));
            if (p <= 0) return;
            var w = iconSize, h = iconSize;
            var cx = SHIFT_MARGIN + w / 2;
            var cy_bottom = SHIFT_MARGIN + h;
            var cy_top = SHIFT_MARGIN;
            var x_left = SHIFT_MARGIN, x_right = SHIFT_MARGIN + w;
            var max_dist = (w / 2) + h + (w / 2);
            var dist = p * max_dist;
            var ctx = bmp.context;
            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(255,255,255,0.95)';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            ctx.moveTo(cx, cy_bottom);
            var remain = dist;
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(cx - step, cy_bottom); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, h); ctx.lineTo(x_left, cy_bottom - step); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(x_left + step, cy_top); remain -= step; }
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx, cy_bottom);
            remain = dist;
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(cx + step, cy_bottom); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, h); ctx.lineTo(x_right, cy_bottom - step); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(x_right - step, cy_top); remain -= step; }
            ctx.stroke();

            bmp.fontSize = 16;
            bmp.textColor = '#ffffff';
            bmp.outlineColor = 'rgba(0,0,0,0.9)';
            bmp.outlineWidth = 2;
            bmp.drawText('shift', SHIFT_MARGIN + 2, SHIFT_MARGIN + h - 12, 32, 12, 'left');
        };

        Window_BattleSkill.prototype._resetGlossaryHold = function() {
            this._shiftHoldFrames = 0;
            if (this._glossaryProgressSprite) this._glossaryProgressSprite.visible = false;
        };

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
            var hud = scene._battle_hud && scene._battle_hud[0];
            if (!hud || typeof hud.openGlossaryForState !== 'function') return;
            hud.openGlossaryForState(scene, data);
        };

        var _WBS_update = Window_BattleSkill.prototype.update;
        Window_BattleSkill.prototype.update = function() {
            _WBS_update.call(this);
            if (this._shiftHoldFrames === undefined) this._shiftHoldFrames = 0;
            if (this._lastHoldSkillId === undefined) this._lastHoldSkillId = -1;
            if (!this._canHoldForGlossary()) { this._resetGlossaryHold(); return; }
            var skill = this.item();
            var currentId = skill ? skill.id : -1;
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
    }

})();