//=============================================================================
// A_GlossaryStates.js
// Клик по иконкам состояний (HUD актёров + враги Olivia_OctoBattle),
// Shift-удержание на навыке.
// Загружать ПОСЛЕ A_GlossaryCore.js, A_GlossaryBattle.js.
//=============================================================================

/*:
 * @plugindesc A_GlossaryStates — клик по состояниям + Shift на навыке
 * @author custom
 * @help
 * Требует: A_GlossaryCore.js, A_GlossaryBattle.js (загружены раньше).
 * Параметры ClickOffsetX/Y, EnableForEnemies — в A_GlossaryCore.js.
 */

(function() {
    'use strict';
    if (typeof Battle_Hud === 'undefined') return;

    var coreParam = PluginManager.parameters('A_GlossaryCore');
    var CLICK_OFFSET_X = Number(coreParam['ClickOffsetX'] || 0);
    var CLICK_OFFSET_Y = Number(coreParam['ClickOffsetY'] || 0);
    var ENABLE_FOR_ENEMIES = (coreParam['EnableForEnemies'] === 'true');

    var ICON_SIZE = 32;

    //---------------------------------------------------------------------------
    // Парсинг тегов состояния
    //---------------------------------------------------------------------------
    function parseNewGlossaryEntries(note) {
        var matches = note.match(/<glossary:[^>]+>/gi) || [];
        var entries = [];
        for (var i = 0; i < matches.length; i++) {
            var content = matches[i].slice(10, -1);
            var parts = content.split('|').map(function(s) { return s.trim(); });
            var actorId = parseInt(parts[0]);
            var itemId = parseInt(parts[1]);
            if (isNaN(actorId) || isNaN(itemId)) continue;
            entries.push({
                actorId: actorId,
                itemId: itemId,
                pageNum: (parts[2] && !isNaN(parseInt(parts[2]))) ? parseInt(parts[2]) : 1,
                glossaryType: (parts[3] && !isNaN(parseInt(parts[3]))) ? parseInt(parts[3]) : 1,
                category: (parts[4] && parts[4].length > 0) ? parts[4] : null
            });
        }
        return entries;
    }

    function getStateGlossaryData(stateId, actorId) {
        var state = $dataStates[stateId];
        if (!state || !state.note) return null;
        var entries = parseNewGlossaryEntries(state.note);
        if (entries.length > 0) {
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].actorId === actorId) return makeData(stateId, entries[i]);
            }
            for (var j = 0; j < entries.length; j++) {
                if (entries[j].actorId === 0) return makeData(stateId, entries[j]);
            }
        }
        var mItem = state.note.match(/<glossaryItem:\s*(\d+)>/i);
        if (!mItem) return null;
        var mDesc = state.note.match(/<glossaryDesc:\s*(\d+)>/i);
        var mType = state.note.match(/<glossaryType:\s*(\d+)>/i);
        var mCat = state.note.match(/<glossaryCategory:\s*([^>\r\n]+)>/i);
        return {
            stateId: stateId,
            itemId: Number(mItem[1]),
            pageNum: mDesc ? Number(mDesc[1]) : 1,
            glossaryType: mType ? Number(mType[1]) : 1,
            category: mCat ? mCat[1].trim() : null
        };
    }

    function makeData(stateId, entry) {
        return {
            stateId: stateId,
            itemId: entry.itemId,
            pageNum: entry.pageNum,
            glossaryType: entry.glossaryType,
            category: entry.category
        };
    }

    function getStateListWithIcons(battler) {
        return battler.states().filter(function(s) { return s.iconIndex > 0; });
    }

    function absolutePos(sprite) {
        if (!sprite) return { x: 0, y: 0, scaleX: 1, scaleY: 1 };
        if (typeof PIXI !== 'undefined' && sprite.toGlobal) {
            try {
                var p0 = sprite.toGlobal(new PIXI.Point(0, 0));
                var px = sprite.toGlobal(new PIXI.Point(1, 0));
                var py = sprite.toGlobal(new PIXI.Point(0, 1));
                var dx = px.x - p0.x, dy = px.y - p0.y;
                var ex = py.x - p0.x, ey = py.y - p0.y;
                var scaleX = Math.sqrt(dx * dx + dy * dy);
                var scaleY = Math.sqrt(ex * ex + ey * ey);
                var anchorX = (sprite.anchor && sprite.anchor.x) || 0;
                var anchorY = (sprite.anchor && sprite.anchor.y) || 0;
                var w = (sprite.width || 0) * scaleX;
                var h = (sprite.height || 0) * scaleY;
                return { x: p0.x - anchorX * w, y: p0.y - anchorY * h, scaleX: scaleX, scaleY: scaleY };
            } catch (e) {}
        }
        var x = 0, y = 0, s = sprite;
        while (s) { x += s.x || 0; y += s.y || 0; s = s.parent; }
        return { x: x, y: y, scaleX: 1, scaleY: 1 };
    }

    function isHit(sprite, tx, ty) {
        if (!sprite || !sprite.visible) return false;
        var p = absolutePos(sprite);
        var w = ICON_SIZE * p.scaleX;
        var h = ICON_SIZE * p.scaleY;
        var left = p.x + CLICK_OFFSET_X;
        var top = p.y + CLICK_OFFSET_Y;
        return tx >= left && tx < left + w && ty >= top && ty < top + h;
    }

    function findGlossaryItemIndex(listWindow, itemId) {
        var data = listWindow._data || [];
        for (var i = 0; i < data.length; i++) {
            if (data[i] && data[i].id === itemId) return i;
        }
        return -1;
    }

    //---------------------------------------------------------------------------
    // Battle_Hud методы
    //---------------------------------------------------------------------------
    Battle_Hud.prototype._sgcGlossaryActorId = function() {
        if (!this._battler) return 0;
        if (this._battler.isActor()) return this._battler._actorId;
        return 0;
    };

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
        if ($gameMessage.isBusy()) return;
        var tx = TouchInput.x, ty = TouchInput.y;
        var stateList = getStateListWithIcons(this._battler);
        if (stateList.length === 0) return;
        if (this._stateType === 1) this.handleLineModeClick(tx, ty, stateList, scene);
        else this.handleTimingModeClick(tx, ty, stateList, scene);
    };

    Battle_Hud.prototype.handleTimingModeClick = function(tx, ty, stateList, scene) {
        if (this._stateDataList && this._stateIcons &&
            this._stateIcons.length >= 1 && this._state_icon && this._state_icon.visible) {
            var n = this._stateDataList.length;
            if (n === 0) return;
            var shift = (this._states_data && this._states_data[0]) || 0;
            var count = Math.min(2, n);
            for (var i = 0; i < count; i++) {
                var icon = this._stateIcons[i];
                if (!icon || !icon.visible) continue;
                if (!isHit(icon, tx, ty)) continue;
                var entry = this._stateDataList[(shift + i) % n];
                if (!entry) return;
                var data = getStateGlossaryData(entry.stateId, this._sgcGlossaryActorId());
                if (data) this.openGlossaryForState(scene, data);
                return;
            }
            return;
        }
        if (!this._state_icon) return;
        if (!isHit(this._state_icon, tx, ty)) return;
        var idx = (this._states_data && this._states_data[1]) || 0;
        if (idx < 0 || idx >= stateList.length) return;
        var data = getStateGlossaryData(stateList[idx].id, this._sgcGlossaryActorId());
        if (!data) return;
        this.openGlossaryForState(scene, data);
    };

    Battle_Hud.prototype.handleLineModeClick = function(tx, ty, stateList, scene) {
        if (!this._stateIcons || this._stateIcons.length === 0) return;
        var buffCount = this._battler.buffIcons().length;
        for (var i = 0; i < this._stateIcons.length; i++) {
            if (!isHit(this._stateIcons[i], tx, ty)) continue;
            if (i < buffCount) return;
            var stateIdx = i - buffCount;
            if (stateIdx >= stateList.length) return;
            var data = getStateGlossaryData(stateList[stateIdx].id, this._sgcGlossaryActorId());
            if (data) this.openGlossaryForState(scene, data);
            return;
        }
    };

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
        var itemIdx = findGlossaryItemIndex(listWin, data.itemId);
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

    //---------------------------------------------------------------------------
    // Enemy patch (Olivia_OctoBattle / Window_WeaknessDisplay)
    //---------------------------------------------------------------------------
    function processEnemyClick() {
        if (!TouchInput.isTriggered()) return;
        var scene = SceneManager._scene;
        if (!(scene instanceof Scene_Battle)) return;
        if (scene._glossaryActive) return;
        if (scene._glossaryCancelBlock > 0) return;
        if (scene._stateGlossarySkipTouch > 0) return;
        if ($gameMessage.isBusy()) return;
        var tx = TouchInput.x, ty = TouchInput.y;
        var spriteset = scene._spriteset;
        if (!spriteset || !spriteset._enemySprites) return;
        for (var i = 0; i < spriteset._enemySprites.length; i++) {
            var spr = spriteset._enemySprites[i];
            if (!spr || !spr._enemy) continue;
            var ww = spr._weaknessWindow;
            var icon = ww && ww._stateIconSprite;
            if (!icon || !icon.visible) continue;
            var b = icon.getBounds();
            if (tx < b.x || tx >= b.x + b.width) continue;
            if (ty < b.y || ty >= b.y + b.height) continue;
            var activeStates = spr._enemy.states().filter(function(s) { return s.iconIndex > 0; });
            if (activeStates.length === 0) continue;
            var curIcon = icon._iconIndex;
            var st = activeStates.find(function(s) { return s.iconIndex === curIcon; }) || activeStates[0];
            var data = getEnemyGlossaryData(st.id);
            if (!data) return;
            openEnemyGlossary(scene, data);
            return;
        }
    }

    function getEnemyGlossaryData(stateId) {
        var state = $dataStates[stateId];
        if (!state || !state.note) return null;
        var m = state.note.match(/<glossary:\s*0\s*\|([^>]+)>/i);
        if (m) {
            var parts = m[1].split('|').map(function(s) { return s.trim(); });
            return {
                stateId: stateId,
                itemId: parseInt(parts[0]),
                pageNum: parts[1] ? parseInt(parts[1]) : 1,
                glossaryType: parts[2] ? parseInt(parts[2]) : 1,
                category: parts[3] || null
            };
        }
        var mi = state.note.match(/<glossaryItem:\s*(\d+)>/i);
        if (!mi) return null;
        var md = state.note.match(/<glossaryDesc:\s*(\d+)>/i);
        var mt = state.note.match(/<glossaryType:\s*(\d+)>/i);
        return {
            stateId: stateId,
            itemId: Number(mi[1]),
            pageNum: md ? Number(md[1]) : 1,
            glossaryType: mt ? Number(mt[1]) : 1
        };
    }

    function openEnemyGlossary(scene, data) {
        SoundManager.playOk();
        if (typeof window.GlossaryOverlay !== 'function') return;
        if (!$dataItems[data.itemId]) return;
        $gameParty.setSelectedGlossaryType(data.glossaryType);
        scene._stateGlossarySkipTouch = 2;
        if (!scene._glossaryOverlay) scene._glossaryOverlay = new window.GlossaryOverlay(scene);
        scene._glossaryOverlay.show(data.glossaryType);
        var navFn = null;
        if (scene._spriteset && scene._spriteset.children) {
            for (var k = 0; k < scene._spriteset.children.length; k++) {
                var c = scene._spriteset.children[k];
                if (c instanceof Battle_Hud && typeof c.navigateToItemAndPage === 'function') {
                    navFn = c.navigateToItemAndPage.bind(c); break;
                }
            }
        }
        if (!navFn && typeof Battle_Hud.prototype.navigateToItemAndPage === 'function') {
            var fakeThis = { findCategoryIndex: Battle_Hud.prototype.findCategoryIndex };
            navFn = Battle_Hud.prototype.navigateToItemAndPage.bind(fakeThis);
        }
        if (navFn) navFn(scene._glossaryOverlay, data);
    }

    // Одна обёртка update_sprites (объединяет две из оригинального плагина)
    var _update_sprites_sgc = Battle_Hud.prototype.update_sprites;
    Battle_Hud.prototype.update_sprites = function() {
        _update_sprites_sgc.call(this);
        this.processStateIconClick();
        processEnemyClick();
    };

    //---------------------------------------------------------------------------
    // SkillGlossaryShift: удержание Shift на навыке
    //---------------------------------------------------------------------------
    if (typeof Window_BattleSkill !== 'undefined') {
        var HOLD_FRAMES_REQUIRED = Math.round(1.2 * 60);
        var SHIFT_MARGIN = 8;

        function parseNewSkillEntries(note) {
            var matches = note.match(/<glossary:[^>]+>/gi) || [];
            var entries = [];
            for (var i = 0; i < matches.length; i++) {
                var content = matches[i].slice(10, -1);
                var parts = content.split('|').map(function(s) { return s.trim(); });
                var actorId = parseInt(parts[0]);
                var itemId = parseInt(parts[1]);
                if (isNaN(actorId) || isNaN(itemId)) continue;
                entries.push({
                    actorId: actorId, itemId: itemId,
                    pageNum: (parts[2] && !isNaN(parseInt(parts[2]))) ? parseInt(parts[2]) : 1,
                    glossaryType: (parts[3] && !isNaN(parseInt(parts[3]))) ? parseInt(parts[3]) : 1,
                    category: (parts[4] && parts[4].length > 0) ? parts[4] : null
                });
            }
            return entries;
        }

        function makeSkillData(skill, entry) {
            return {
                stateId: -1, skillId: skill.id, itemId: entry.itemId,
                pageNum: entry.pageNum, glossaryType: entry.glossaryType, category: entry.category
            };
        }

        function getSkillGlossaryData(skill, actorId) {
            if (!skill || !skill.note) return null;
            var entries = parseNewSkillEntries(skill.note);
            if (entries.length > 0) {
                for (var i = 0; i < entries.length; i++) if (entries[i].actorId === actorId) return makeSkillData(skill, entries[i]);
                for (var i = 0; i < entries.length; i++) if (entries[i].actorId === 0) return makeSkillData(skill, entries[i]);
            }
            var mItem = skill.note.match(/<glossaryItem:\s*(\d+)>/i);
            if (!mItem) return null;
            var mDesc = skill.note.match(/<glossaryDesc:\s*(\d+)>/i);
            var mType = skill.note.match(/<glossaryType:\s*(\d+)>/i);
            var mCat = skill.note.match(/<glossaryCategory:\s*([^>\r\n]+)>/i);
            return {
                stateId: -1, skillId: skill.id, itemId: Number(mItem[1]),
                pageNum: mDesc ? Number(mDesc[1]) : 1,
                glossaryType: mType ? Number(mType[1]) : 1,
                category: mCat ? mCat[1].trim() : null
            };
        }

        function getHud(scene) { return scene && scene._battle_hud && scene._battle_hud[0]; }
        function getActorIdForWindow(w) {
            return (w._actor && w._actor._actorId) || (BattleManager.actor() && BattleManager.actor()._actorId) || 0;
        }

        Window_BattleSkill.prototype._ensureGlossaryProgressSprite = function() {
            var rect = this.itemRect(this.index());
            var iconSize = rect.width || Window_Base._iconWidth;
            var expectedSize = iconSize + SHIFT_MARGIN * 2;
            if (!this._glossaryProgressSprite || this._glossaryProgressSprite.bitmap.width !== expectedSize) {
                if (this._glossaryProgressSprite) this.removeChild(this._glossaryProgressSprite);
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
            var hud = getHud(scene);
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