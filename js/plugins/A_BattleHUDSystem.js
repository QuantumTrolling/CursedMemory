//=============================================================================
// A_BattleHUDSystem.js
// ----------------------------------------------------------------------------
// Боевой HUD (иконки, стрелки хода, камера, слои battleback, попапы).
//
// Заменяет: A_biggerIcons.js, A_turn_arrow_actors.js, BattleZoom.js
//
// Требует (загружены раньше):
//   - YEP_BattleEngineCore
//   - MOG_BattleHud, MOG_HPGauge
//   - Olivia_OctoBattle (Window_WeaknessDisplay)
//   - LGP_BetterDamagePopup (LGP.Param)
//   - YEP_X_AnimatedSVEnemies (если используется)
//
// Параметры:
//   OffsetX/OffsetY            — смещение стрелки Turn (общее)
//   Actor1X..Actor19X / Y      — смещение стрелки по актёру (1..19)
//   Camera Speed / Camera Smooth — скорость и плавность камеры
//=============================================================================

/*:
 * @plugindesc A_BattleHUDSystem — боевой HUD (иконки 64x64, стрелка хода, камера, попапы)
 * @author custom
 * @help
 * Объединяет A_biggerIcons + A_turn_arrow_actors + BattleZoom.
 *
 * ВАЖНО: в старом BattleZoom параметры Camera Speed / Camera Smooth читались
 * по неверному имени плагина (FreeBattleCameraStable) — фактически использовались
 * дефолты 10 и 0.2. Теперь параметры читаются правильно. Если хотите сохранить
 * прежнее фактическое поведение — поставьте 10 и 0.2.
 *
  * @param OffsetX
 * @type number
 * @default 0
 * @desc Общее смещение стрелки Turn по X
 *
 * @param OffsetY
 * @type number
 * @default -80
 * @desc Общее смещение стрелки Turn по Y
 *
 * @param Camera Speed
 * @type number
 * @default 8
 * @desc Скорость камеры (0..1). При смене типа юнита временно падает до 0.10
 *
 * @param Camera Smooth
 * @type number
 * @decimals 2
 * @default 0.30
 * @desc Плавность движения камеры в $gameTemp.battleCamera (0..1)
 *
 * @param Actor1X
 * @type number
 * @default -70
 * @desc Смещение по X для актора 1
 *
 * @param Actor1Y
 * @type number
 * @default -180
 * @desc Смещение по Y для актора 1
 *
 * @param Actor2X
 * @type number
 * @default -25
 * @desc Смещение по X для актора 2
 *
 * @param Actor2Y
 * @type number
 * @default -180
 * @desc Смещение по Y для актора 2
 *
 * @param Actor3X
 * @type number
 * @default -85
 * @desc Смещение по X для актора 3
 *
 * @param Actor3Y
 * @type number
 * @default -165
 * @desc Смещение по Y для актора 3
 *
 * @param Actor4X
 * @type number
 * @default -70
 * @desc Смещение по X для актора 4
 *
 * @param Actor4Y
 * @type number
 * @default -160
 * @desc Смещение по Y для актора 4
 *
 * @param Actor5X
 * @type number
 * @default 20
 * @desc Смещение по X для актора 5
 *
 * @param Actor5Y
 * @type number
 * @default -170
 * @desc Смещение по Y для актора 5
 *
 * @param Actor6X
 * @type number
 * @default -85
 * @desc Смещение по X для актора 6
 *
 * @param Actor6Y
 * @type number
 * @default -170
 * @desc Смещение по Y для актора 6
 *
 * @param Actor7X
 * @type number
 * @default -70
 * @desc Смещение по X для актора 7
 *
 * @param Actor7Y
 * @type number
 * @default -175
 * @desc Смещение по Y для актора 7
 *
 * @param Actor8X
 * @type number
 * @default -80
 * @desc Смещение по X для актора 8
 *
 * @param Actor8Y
 * @type number
 * @default -155
 * @desc Смещение по Y для актора 8
 *
 * @param Actor9X
 * @type number
 * @default 20
 * @desc Смещение по X для актора 9
 *
 * @param Actor9Y
 * @type number
 * @default -190
 * @desc Смещение по Y для актора 9
 *
 * @param Actor10X
 * @type number
 * @default -75
 * @desc Смещение по X для актора 10
 *
 * @param Actor10Y
 * @type number
 * @default -120
 * @desc Смещение по Y для актора 10
 *
 * @param Actor11X
 * @type number
 * @default 20
 * @desc Смещение по X для актора 11
 *
 * @param Actor11Y
 * @type number
 * @default -190
 * @desc Смещение по Y для актора 11
 *
 * @param Actor12X
 * @type number
 * @default 20
 * @desc Смещение по X для актора 12
 *
 * @param Actor12Y
 * @type number
 * @default -190
 * @desc Смещение по Y для актора 12
 *
 * @param Actor13X
 * @type number
 * @default -80
 * @desc Смещение по X для актора 13
 *
 * @param Actor13Y
 * @type number
 * @default -160
 * @desc Смещение по Y для актора 13
 *
 * @param Actor14X
 * @type number
 * @default 20
 * @desc Смещение по X для актора 14
 *
 * @param Actor14Y
 * @type number
 * @default -190
 * @desc Смещение по Y для актора 14
 *
 * @param Actor15X
 * @type number
 * @default 20
 * @desc Смещение по X для актора 15
 *
 * @param Actor15Y
 * @type number
 * @default -190
 * @desc Смещение по Y для актора 15
 *
 * @param Actor16X
 * @type number
 * @default 20
 * @desc Смещение по X для актора 16
 *
 * @param Actor16Y
 * @type number
 * @default -190
 * @desc Смещение по Y для актора 16
 *
 * @param Actor17X
 * @type number
 * @default -80
 * @desc Смещение по X для актора 17
 *
 * @param Actor17Y
 * @type number
 * @default -175
 * @desc Смещение по Y для актора 17
 *
 * @param Actor18X
 * @type number
 * @default -70
 * @desc Смещение по X для актора 18
 *
 * @param Actor18Y
 * @type number
 * @default -205
 * @desc Смещение по Y для актора 18
 *
 * @param Actor19X
 * @type number
 * @default -70
 * @desc Смещение по X для актора 19
 *
 * @param Actor19Y
 * @type number
 * @default -205
 * @desc Смещение по Y для актора 19
 * 
 * @param SP Layout X Offset
 * @text [SP] Смещение плашки SP по X
 * @type number
 * @default -45
 *
 * @param SP Layout Y Offset
 * @text [SP] Смещение плашки SP по Y
 * @type number
 * @default -40
 *
 * @param SP Text X Offset
 * @text [SP] Смещение текста SP по X
 * @type number
 * @default -20
 *
 * @param SP Text Y Offset
 * @text [SP] Смещение текста SP по Y
 * @type number
 * @default 5
 *
 * @param SP Font Size
 * @text [SP] Размер шрифта SP
 * @type number
 * @default 28
 *
 * @param Cost X Offset
 * @text [Skill] Сдвиг стоимостей (AP/EP/SP) по X
 * @type number
 * @default 5
 *
 * @param SP Cost X Offset
 * @text [SP] Доп. сдвиг текста SP по X
 * @type number
 * @default 0
 * 
 *  * @param Close Button Image
 * @text [Battle ESC] Файл кнопки закрытия боя
 * @default close
 *
 * @param Close Button Margin Right
 * @text [Battle ESC] Отступ справа
 * @type number
 * @default 5
 *
 * @param Close Button Margin Top
 * @text [Battle ESC] Отступ сверху
 * @type number
 * @default 160
 *
 * @param Close Button Scale
 * @text [Battle ESC] Масштаб
 * @type number
 * @decimals 2
 * @default 1
 */

/*~struct~ActorOffset:
 * @param X
 * @type number
 * @default 0
 * @param Y
 * @type number
 * @default -80
 */

(function() {
    'use strict';

    // =========================================================================
    // 0. ГЛОБАЛЬНЫЕ НАСТРОЙКИ
    // =========================================================================
    // Отключаем сглаживание для всех PIXI-спрайтов (пиксель-перфект).
    // Это делает BattleZoom; сохраняем.
    if (window.PIXI && PIXI.SCALE_MODES) {
        PIXI.settings.SCALE_MODE = PIXI.SCALE_MODES.NEAREST;
    }

    // =========================================================================
    // 1. ПАРАМЕТРЫ ПЛАГИНА
    // =========================================================================
    var PLUGIN_NAME = 'A_BattleHUDSystem';
    var params = PluginManager.parameters(PLUGIN_NAME) || {};
    function numParam(key, def) {
        var v = params[key];
        return (v === undefined || v === '') ? def : Number(v);
    }

    var CAMERA_SPEED_DEFAULT  = numParam('Camera Speed', 8);
    var CAMERA_SMOOTH_PREF    = numParam('Camera Smooth', 0.30);
    var CAMERA_SPEED_SLOW     = 0.10;
    var CAMERA_SPEED_SNAP     = 0.15;

    var SP_LAYOUT_X      = numParam('SP Layout X Offset', 0);
    var SP_LAYOUT_Y      = numParam('SP Layout Y Offset', -60);
    var SP_TEXT_X        = numParam('SP Text X Offset', 0);
    var SP_TEXT_Y        = numParam('SP Text Y Offset', 0);
    var SP_FONT_SIZE     = numParam('SP Font Size', 28);
    var COST_X_OFFSET    = numParam('Cost X Offset', 0);
    var SP_COST_X_OFFSET = numParam('SP Cost X Offset', 2);

    var CLOSE_BTN_IMAGE  = String(params['Close Button Image'] || 'close');
    var CLOSE_BTN_MARGIN_R = numParam('Close Button Margin Right', 5);
    var CLOSE_BTN_MARGIN_T = numParam('Close Button Margin Top', 160);
    var CLOSE_BTN_SCALE  = numParam('Close Button Scale', 1);

    var CAMERA_SPEED_DEFAULT  = Number(params['Camera Speed']  || 8);
    var CAMERA_SMOOTH_PREF    = Number(params['Camera Smooth'] || 0.30);
    var CAMERA_SPEED_SLOW     = 0.10;   // скорость при смене типа юнита (актёр↔враг)
    var CAMERA_SPEED_SNAP     = 0.15;   // внутренняя "быстрая" скорость BattleCamera.update

    function getActorOffset(actorId) {
        var defX = numParam('OffsetX', 0);
        var defY = numParam('OffsetY', -80);
        if (actorId >= 1 && actorId <= 19) {
            var ax = params['Actor' + actorId + 'X'];
            var ay = params['Actor' + actorId + 'Y'];
            return {
                x: (ax !== undefined && ax !== '') ? Number(ax) : defX,
                y: (ay !== undefined && ay !== '') ? Number(ay) : defY
            };
        }
        return { x: defX, y: defY };
    }
    // =========================================================================
    // 2. A_biggerIcons — вспомогательные функции
    // =========================================================================
    function isTargetWindow(win) {
        return win instanceof Window_BattleEnemy || win instanceof Window_BattleActor;
    }
    function isWeaknessWindow(win) {
        return typeof Window_WeaknessDisplay !== 'undefined' &&
               win instanceof Window_WeaknessDisplay;
    }
    function getIconSize(win) {
        if (win instanceof Window_Help) return 32;
        var isBattle = SceneManager._scene instanceof Scene_Battle;
        return (isBattle && !isTargetWindow(win) && !isWeaknessWindow(win)) ? 64 : 32;
    }

    // =========================================================================
    // 3. A_biggerIcons — Window_Base.drawIcon (единый)
    // =========================================================================
    Window_Base.prototype.drawIcon = function(iconIndex, x, y) {
        if (!iconIndex) return;
        var pw = getIconSize(this);
        var bitmap = ImageManager.loadSystem('IconSet');
        var sx = (iconIndex % 16) * 32;
        var sy = Math.floor(iconIndex / 16) * 32;
        var ctx = this.contents.context;
        var oldSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        this.contents.blt(bitmap, sx, sy, 32, 32, x, y, pw, pw);
        ctx.imageSmoothingEnabled = oldSmooth;
    };

    // =========================================================================
    // 4. A_biggerIcons — Window_BattleSkill / Window_BattleItem
    // =========================================================================
    [Window_BattleSkill, Window_BattleItem].forEach(function(winClass) {
        winClass.prototype.lineHeight = function() { return 104; };
    });

    // ---- Window_BattleSkill ----
    Window_BattleSkill.prototype.itemWidth = function() { return getIconSize(this); };
    Window_BattleSkill.prototype.spacing   = function() { return 0; };
    Window_BattleSkill.prototype.itemRect  = function(index) {
        var rect = new Rectangle();
        var cols = this.maxCols();
        var iconSize = this.itemWidth();
        var itemH = this.itemHeight();
        var innerWidth = this.contentsWidth();
        var gap = cols > 1
            ? Math.floor((innerWidth - cols * iconSize) / (cols + 1))
            : Math.floor((innerWidth - iconSize) / 2);
        var col = index % cols;
        var row = Math.floor(index / cols);
        rect.x = gap + col * (iconSize + gap);
        rect.y = row * itemH + 2;
        rect.width = iconSize;
        rect.height = iconSize;
        return rect;
    };
    Window_BattleSkill.prototype.drawItemName = function(item, x, y, width) {
        if (!item) return;
        this.drawIcon(item.iconIndex, x, y);
    };
    Window_BattleSkill.prototype.drawSkillCost = function(skill, x, y, width) {
        var actor = this._actor;
        if (!actor) return;

        var baseX = x + COST_X_OFFSET;
        var hpCost = actor.skillHpCost(skill);
        var mpCost = actor.skillMpCost(skill);
        var tpCost = actor.skillTpCost(skill);

        var costs = [];
        if (hpCost > 0) costs.push({ value: hpCost, label: 'HP', color: '#ff4444' });
        if (mpCost > 0) costs.push({ value: mpCost, label: 'AP', color: this.mpCostColor() });
        if (tpCost > 0) costs.push({ value: tpCost, label: 'EP', color: '#ffa500' });

        var iconSize = width;
        var textY = y + iconSize + 8;
        var textHeight = 24;
        var hasMainCost = costs.length > 0;

        if (hasMainCost) {
            var parts = costs.map(function(c) { return c.value + ' ' + c.label; });
            var costText = parts.join('  ');
            this.changeTextColor(costs[0].color);
            this.contents.drawText(costText, baseX - 8, textY, iconSize + 16, textHeight, 'center');
            this.resetTextColor();
        }

        // SP cost (показываем только если система SP активна)
        var spCost = skill ? skill.spCost : 0;
        if (spCost > 0 && $gameParty.isSPAvailable()) {
            var spTextY = textY + (hasMainCost ? 24 : 0);
            var spText = spCost + ' SP';
            this.changeTextColor(this.textColor(30));
            this.contents.drawText(spText, baseX + SP_COST_X_OFFSET, spTextY, iconSize, textHeight, 'center');
            this.resetTextColor();
        }
    };

    // ---- Window_BattleItem ----
    Window_BattleItem.prototype.itemWidth = function() { return getIconSize(this); };
    Window_BattleItem.prototype.spacing   = function() { return 0; };
    Window_BattleItem.prototype.itemRect  = function(index) {
        var rect = new Rectangle();
        var cols = this.maxCols();
        var iconSize = this.itemWidth();
        var itemH = this.itemHeight();
        var innerWidth = this.contentsWidth();
        var gap = cols > 1
            ? Math.floor((innerWidth - cols * iconSize) / (cols + 1))
            : Math.floor((innerWidth - iconSize) / 2);
        var col = index % cols;
        var row = Math.floor(index / cols);
        rect.x = gap + col * (iconSize + gap);
        rect.y = row * itemH + 2;
        rect.width = iconSize;
        rect.height = iconSize + 4;
        return rect;
    };
    Window_BattleItem.prototype.drawItemName = function(item, x, y, width) {
        if (!item) return;
        this.drawIcon(item.iconIndex, x, y);
    };

    // ---- Hover-фон и курсор ----
    function drawHoverBackground(win, index) {
        if (win.isCurrentItemEnabled() && index === win.index()) {
            var rect = win.itemRect(index);
            var iconSize = win.itemWidth();
            win.contents.fillRect(rect.x, rect.y, iconSize, iconSize, win.hoverBackgroundColor());
        }
    }
    Window_BattleSkill.prototype.drawItemBackground = function(index) {
        drawHoverBackground(this, index);
    };
    Window_BattleItem.prototype.drawItemBackground = function(index) {
        drawHoverBackground(this, index);
    };

    // ---- Порядок слоёв: курсор поверх ----
    function moveCursorOnTop(win) {
        var cursorIdx   = win.getChildIndex(win._windowCursorSprite);
        var contentsIdx = win.getChildIndex(win._windowContentsSprite);
        if (cursorIdx < contentsIdx) win.setChildIndex(win._windowCursorSprite, contentsIdx);
    }
    var _WBS_initialize = Window_BattleSkill.prototype.initialize;
    Window_BattleSkill.prototype.initialize = function(rect) {
        _WBS_initialize.call(this, rect);
        moveCursorOnTop(this);
    };
    var _WBI_initialize = Window_BattleItem.prototype.initialize;
    Window_BattleItem.prototype.initialize = function(rect) {
        _WBI_initialize.call(this, rect);
        moveCursorOnTop(this);
    };

    // ---- Размеры курсора ----
    Window_BattleSkill.prototype.cursorWidth  = function() { return 30; };
    Window_BattleSkill.prototype.cursorHeight = function() { return 30; };
    Window_BattleSkill.prototype.cursorX = function() { return this.itemRect(this.index()).x; };
    Window_BattleSkill.prototype.cursorY = function() { return this.itemRect(this.index()).y; };
    Window_BattleItem.prototype.cursorWidth  = function() { return 30; };
    Window_BattleItem.prototype.cursorHeight = function() { return 30; };
    Window_BattleItem.prototype.cursorX = function() { return this.itemRect(this.index()).x; };
    Window_BattleItem.prototype.cursorY = function() { return this.itemRect(this.index()).y; };

    // ---- Иконка щита врага (Olivia_OctoBattle) ----
    if (typeof Window_WeaknessDisplay !== 'undefined' &&
        typeof Olivia !== 'undefined' &&
        Olivia.OctoBattle && Olivia.OctoBattle.BreakShield &&
        Olivia.OctoBattle.BreakShield.Enabled) {

        Window_WeaknessDisplay.prototype.drawBreakShield = function() {
            if (!Olivia.OctoBattle.WeaknessDisplay.ShowBreakShield ||
                !Olivia.OctoBattle.BreakShield.Enemies) return;
            var subject = this._subject;
            var shieldIconSize = 48;
            var x;
            if (Olivia.OctoBattle.WeaknessDisplay.ShowName) {
                this.resetFontSettings();
                this.contents.fontSize = Olivia.OctoBattle.WeaknessDisplay.NameFontSize;
                var nameWidth = this.textWidth(subject.name());
                this.resetFontSettings();
                nameWidth = Math.max(this._hpGaugeWidth, nameWidth);
                x = Math.round((this.contentsWidth() - nameWidth) / 2) - shieldIconSize - 4;
            } else if (Olivia.OctoBattle.WeaknessDisplay.ShowStates && subject.allIcons().length > 0) {
                x = Math.round(this.contentsWidth() / 2) - shieldIconSize;
            } else {
                x = Math.round((this.contentsWidth() - shieldIconSize) / 2);
            }
            this.drawLargeBreakShieldIcon(subject, x, 0, shieldIconSize);
        };

            //=========================================================================
            // EnemyHUD_VisibleOnActorTurn_CTB — скрытие окна слабостей во время хода врага
            //=========================================================================
            if (typeof Window_WeaknessDisplay !== 'undefined') {
                Window_WeaknessDisplay.prototype.updateOpacity = function() {
                    if (this.shouldHideNow()) {
                        this.contentsOpacity = Math.max(0, this.contentsOpacity - 16);
                    } else {
                        this.contentsOpacity = Math.min(255, this.contentsOpacity + 16);
                    }
                    if (this._stateIconSprite) {
                        this._stateIconSprite.opacity = this.contentsOpacity;
                    }
                };

                Window_WeaknessDisplay.prototype.shouldHideNow = function() {
                    if (!$gameParty || !$gameParty.inBattle()) return false;
                    if (this._subject.isHidden() || this._subject.isDead()) return true;
                    if ($gameTemp._ctbEnemyActing) return true;
                    return false;
                };
            }

            if (BattleManager.startCTBAction) {
                var _BM_startCTBAction = BattleManager.startCTBAction;
                BattleManager.startCTBAction = function(battler) {
                    $gameTemp._ctbEnemyActing = !!(battler && battler.isEnemy());
                    _BM_startCTBAction.call(this, battler);
                };
                var _BM_endCTBAction = BattleManager.endCTBAction;
                BattleManager.endCTBAction = function() {
                    $gameTemp._ctbEnemyActing = false;
                    _BM_endCTBAction.call(this);
                };
            }
            var _BM_endBattle = BattleManager.endBattle;
            BattleManager.endBattle = function(result) {
                $gameTemp._ctbEnemyActing = false;
                _BM_endBattle.call(this, result);
            };

        Window_WeaknessDisplay.prototype.drawLargeBreakShieldIcon = function(battler, x, y, size) {
            var icon, text;
            if (battler.isDead() && $dataStates[battler.deathStateId()].iconIndex > 0) {
                icon = $dataStates[battler.deathStateId()].iconIndex;
                text = '';
            } else if (battler.isDead()) {
                icon = 0;
                text = '';
            } else if (battler.isBreakStunned()) {
                icon = Window_Base._iconBreakStun;
                if (this.showBreakStunDuration()) {
                    var turns = battler._stateTurns[Olivia.OctoBattle.BreakShield.StunState] || 0;
                    text = turns === 0 ? '' : String(turns);
                } else text = '';
            } else {
                icon = Window_Base._iconBreakShield;
                text = battler.currentBreakShield();
            }
            if (icon === 0) return;

            var bitmap = ImageManager.loadSystem('IconSet');
            var sx = (icon % 16) * 32;
            var sy = Math.floor(icon / 16) * 32;
            var ctx = this.contents.context;
            var oldSmooth = ctx.imageSmoothingEnabled;
            ctx.imageSmoothingEnabled = false;
            this.contents.blt(bitmap, sx, sy, 32, 32, x, y, size, size);
            if (text !== '') {
                this.contents.fontSize = Olivia.OctoBattle.BreakShield.IconFontSize * 2;
                var oldOutline = this.contents.outlineColor;
                this.contents.outlineColor = "rgba(0, 0, 0, 1.0)";
                this.contents.drawText(text, x, y, size, size, 'center');
                this.resetFontSettings();
                this.contents.outlineColor = oldOutline;
            }
            ctx.imageSmoothingEnabled = oldSmooth;
        };
    }

    // =========================================================================
    // 5. A_turn_arrow_actors — создание спрайта
    // =========================================================================
    // Сам update — в объединённом Scene_Battle.update ниже.
    var _SB_createSpriteset = Scene_Battle.prototype.createSpriteset;
    Scene_Battle.prototype.createSpriteset = function() {
        _SB_createSpriteset.call(this);
        // _turnIndicator
        this._turnIndicator = new Sprite();
        this._turnIndicator.bitmap = ImageManager.loadBitmap("img/battlehud/", "Turn");
        this._turnIndicator.anchor.x = 0.5;
        this._turnIndicator.anchor.y = 0.5;
        this._turnIndicator.visible = false;
        this._turnIndicator.opacity = 255;
        this._turnIndicator._floatTime = 0;
        if (this._spriteset && this._spriteset._battleField) {
            this._spriteset._battleField.addChild(this._turnIndicator);
        } else {
            this.addChild(this._turnIndicator);
        }
        // SP layout
        this._createSPLayout();
    };

    Scene_Battle.prototype._createSPLayout = function() {
        this._spLayoutSprite = new Sprite(ImageManager.loadBHud('SP_Layout'));
        this._spLayoutSprite.visible = false;
        if (!this._layoutField) {
            this._layoutField = new Sprite();
            this.addChild(this._layoutField);
        }
        this._layoutField.addChild(this._spLayoutSprite);

        this._spText = new Sprite(new Bitmap(100, 48));
        this._spText.bitmap.fontSize = SP_FONT_SIZE;
        this._spText.bitmap.outlineWidth = 4;
        this._spText.bitmap.fontBold = true;
        this._spText.visible = false;
        this._spText.anchor.x = 0.5;
        this._spText.anchor.y = 0.5;
        this._spLayoutSprite.addChild(this._spText);

        this._spAnimActive = false;
        this._spAnimFrame  = 0;
    };

    // =========================================================================
    // 6. BattleZoom — утилиты
    // =========================================================================
    function snap(value) { return Math.round(value); }
    function snapScale(value) {
        if (value >= 1.125) return 1.125;
        if (value >= 1.0625) return 1.0625;
        return 1.0;
    }
    function findBattlerSprite(battler) {
        if (!BattleManager._spriteset || !battler) return null;
        var sprites = BattleManager._spriteset.battlerSprites();
        for (var i = 0; i < sprites.length; i++) {
            if (sprites[i]._battler === battler) return sprites[i];
        }
        return null;
    }
    function getSpriteCenter(sprite) {
        if (!sprite) return { x: 0, y: 0 };
        var screenX = sprite.x;
        var screenY = sprite.y;
        var floatOffset = sprite._float || 0;
        var jumpOffset  = sprite._jumpHeight || 0;
        var anchorY = sprite.anchor ? sprite.anchor.y : 1;
        var bitmapHeight = sprite.bitmap && sprite.bitmap.isReady() ? sprite.bitmap.height : 0;
        var centerY = screenY - bitmapHeight * anchorY / 2 + floatOffset + jumpOffset;
        return { x: screenX, y: centerY };
    }

    // =========================================================================
    // 7. BattleZoom — BattleCamera
    // =========================================================================
    var BattleCamera = {
        x: 0, y: 0, scale: 1.0,
        tx: 0, ty: 0, tScale: 1.0,
        followSprite: null,
        focusedBattler: null,
        lastBattler: null,
        forcedCenter: false,
        speed: CAMERA_SPEED_SNAP,

        update: function() {
            if (this.forcedCenter) {
                this.tx = 0; this.ty = 0;
            } else if (this.followSprite) {
                var center = getSpriteCenter(this.followSprite);
                var jump = this.followSprite._jumpHeight || 0;
                var moveX = this.followSprite._moveX || 0;
                var moveY = this.followSprite._moveY || 0;
                center.x += moveX;
                center.y += moveY - jump;
                this.tx = Graphics.width  / 2 - center.x;
                this.ty = Graphics.height / 2 - center.y;
                var MAX_OFFSET_X = 100, MAX_OFFSET_Y = 10;
                if (this.tx >  MAX_OFFSET_X) this.tx =  MAX_OFFSET_X;
                if (this.tx < -MAX_OFFSET_X) this.tx = -MAX_OFFSET_X;
                if (this.ty < -MAX_OFFSET_Y) this.ty = -MAX_OFFSET_Y;
            }
            this.x += (this.tx - this.x) * this.speed;
            this.y += (this.ty - this.y) * this.speed;
            this.scale += (this.tScale - this.scale) * this.speed;
            if (this.speed !== CAMERA_SPEED_SNAP &&
                Math.abs(this.tx - this.x) < 30 &&
                Math.abs(this.ty - this.y) < 30) {
                this.speed = CAMERA_SPEED_SNAP;
            }
            this.x = snap(this.x);
            this.y = snap(this.y);
            this.scale = snapScale(this.scale);
        },

        focus: function(sprite, battler, scale) {
            if (!sprite || this.focusedBattler === battler) return;
            var prev = this.focusedBattler || this.lastBattler;
            if (prev && battler && prev.isEnemy() !== battler.isEnemy()) {
                this.speed = CAMERA_SPEED_SLOW;
            } else {
                this.speed = CAMERA_SPEED_SNAP;
            }
            this.focusedBattler = battler;
            this.lastBattler = battler;
            this.followSprite = sprite;
            this.forcedCenter = false;
            this.tScale = scale || 1.0625;
        },

        focusCenter: function() {
            this.forcedCenter = true;
            this.focusedBattler = null;
            this.followSprite = null;
            this.tScale = 1.0;
            this.speed = CAMERA_SPEED_SNAP;
        },

        soften: function() {
            this.forcedCenter = false;
            this.focusedBattler = null;
            this.tScale = 1.0;
            this.speed = CAMERA_SPEED_SNAP;
        }
    };

    // =========================================================================
    // 8. BattleZoom — BattleManager.startAction/endAction
    // =========================================================================
    var _BM_startAction = BattleManager.startAction;
    BattleManager.startAction = function() {
        _BM_startAction.call(this);
        var subject = this._subject;
        if (!subject) return;
        var sprite = findBattlerSprite(subject);
        if (sprite) {
            BattleCamera.focus(sprite, subject, subject.isEnemy() ? 1.0625 : 1.125);
        }
    };

    var _BM_endAction = BattleManager.endAction;
    BattleManager.endAction = function() {
        _BM_endAction.call(this);
        BattleCamera.soften();
    };

    // =========================================================================
    // 9. BattleZoom — Game_Temp.initialize
    // =========================================================================
    var _Game_Temp_initialize = Game_Temp.prototype.initialize;
    Game_Temp.prototype.initialize = function() {
        _Game_Temp_initialize.call(this);
        this.battleCamera = { x: 0, y: 0 };
        this.battleCameraBattleback = null;
        this._battleCameraTarget = { x: 0, y: 0 };
    };

    // =========================================================================
    // 10. BattleZoom — Spriteset_Battle.initialize (слои battleback)
    // =========================================================================
    var _SB_initialize = Spriteset_Battle.prototype.initialize;
    Spriteset_Battle.prototype.initialize = function() {
        _SB_initialize.call(this);
        var backFile = $gameTemp.battleCameraBattleback || $dataSystem.battleback1Name;
        var layer2File = $gameTemp.battleCameraBattlebackLayer2;

        this._customBattleback = new Sprite();
        this._customBattleback.bitmap = ImageManager.loadBattleback1(backFile);
        this._customBattlebackContainer = new Sprite();
        this._customBattlebackContainer.addChild(this._customBattleback);
        this._baseSprite.addChild(this._customBattlebackContainer);

        this._customBattlebackLayer2 = null;
        this._customBattlebackLayer2Container = new Sprite();
        if (layer2File) {
            this._customBattlebackLayer2 = new Sprite(ImageManager.loadBattleback1(layer2File));
            this._customBattlebackLayer2Container.addChild(this._customBattlebackLayer2);
        }
        this._baseSprite.addChild(this._customBattlebackLayer2Container);
        this._baseSprite.addChild(this._battleField);
    };

    // =========================================================================
    // 11. BattleZoom — HPGaugeSprite.posX/posY (MOG_HPGauge)
    // =========================================================================
    if (typeof HPGaugeSprite !== 'undefined') {
        var _hpg_posX = HPGaugeSprite.prototype.posX;
        var _hpg_posY = HPGaugeSprite.prototype.posY;
        HPGaugeSprite.prototype.posX = function() {
            var localX = _hpg_posX.call(this);
            var ss = BattleManager._spriteset;
            if (ss && ss._battleField) {
                var bf = ss._battleField;
                return localX * bf.scale.x + bf.x;
            }
            return localX;
        };
        HPGaugeSprite.prototype.posY = function() {
            var localY = _hpg_posY.call(this);
            var ss = BattleManager._spriteset;
            if (ss && ss._battleField) {
                var bf = ss._battleField;
                return localY * bf.scale.y + bf.y;
            }
            return localY;
        };
    }

    // =========================================================================
    // 12. BattleZoom — Spriteset_Battle.updateHPField (отключение привязки к камере)
    // =========================================================================
    Spriteset_Battle.prototype.updateHPField = function() {
        if (this._hpField) {
            this._hpField.x = 0;
            this._hpField.y = 0;
            this._hpField.scale.x = 1;
            this._hpField.scale.y = 1;
        }
    };

    // =========================================================================
    // 13. ОБЪЕДИНЁННЫЙ Spriteset_Battle.update
    //    Заменяет 2 переопределения из BattleZoom (камера + weakness windows).
    // =========================================================================
    var _SB_update_base = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function() {
        _SB_update_base.call(this);

        // --- Блок 1: камера и battleField ---
        BattleCamera.update();
        var bf = this._battleField;
        if (bf) {
            bf.x = BattleCamera.x;
            bf.y = BattleCamera.y;
            bf.scale.x = BattleCamera.scale;
            bf.scale.y = BattleCamera.scale;
        }
        var sprites = this.battlerSprites();
        for (var i = 0; i < sprites.length; i++) {
            if (sprites[i].texture && sprites[i].texture.baseTexture) {
                sprites[i].texture.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
            }
        }
        if (this._customBattleback && this._customBattleback.bitmap.isReady()) {
            var sw = Graphics.width, sh = Graphics.height;
            var bw = this._customBattleback.bitmap.width;
            var bh = this._customBattleback.bitmap.height;
            this._customBattleback.scale.x = 1;
            this._customBattleback.scale.y = 1;
            this._customBattleback.x = snap((sw - bw) / 2);
            this._customBattleback.y = snap((sh - bh) / 2);
        }

        // --- Блок 2: WeaknessWindow в _battleField ---
        if (this._enemySprites) {
            for (var k = 0; k < this._enemySprites.length; k++) {
                var sprite = this._enemySprites[k];
                if (!sprite._weaknessWindow) continue;
                var win = sprite._weaknessWindow;
                if (win.parent !== this._battleField) {
                    if (win.parent) win.parent.removeChild(win);
                    this._battleField.addChild(win);
                }
                win.x = sprite.x + (win._factorX || 0);
                win.y = sprite.y - sprite.height + (win._factorY || 0);
            }
        }
    };

    // =========================================================================
    // 14. ОБЪЕДИНЁННЫЙ Scene_Battle.update
    //     Заменяет 1 переопределение из A_turn_arrow_actors + 3 из BattleZoom.
    //     Порядок выполнения: turn_arrow → focus → back_layers → popups.
    // =========================================================================
    var _SB_scene_update_base = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function() {
        _SB_scene_update_base.call(this);
        this._updateTurnIndicator();
        this._updateBattleCameraFocus();
        this._updateBattleBackLayers();
        this._updateBattlePopups();
        this._updateSPLayout();
        this.updateCloseButton();
    };

    Scene_Battle.prototype._updateSPLayout = function() {
        if (!this._spLayoutSprite) return;
        var sw = this._skillWindow;
        var visible = !!(sw && sw.visible && sw.isOpenAndActive() && $gameParty.isSPAvailable());
        this._spLayoutSprite.visible = visible;
        this._spText.visible = visible;
        if (!visible) {
            this._resetSPTextAnim();
            return;
        }
        this._spLayoutSprite.x = sw.org[0] + SP_LAYOUT_X;
        this._spLayoutSprite.y = sw.org[1] + SP_LAYOUT_Y;
        this._spText.x = SP_TEXT_X + this._spText.bitmap.width / 2;
        this._spText.y = SP_TEXT_Y + this._spText.bitmap.height / 2;
        var sp = $gameParty.sp();
        this._spText.bitmap.clear();
        this._spText.bitmap.drawText(sp, 0, 0,
            this._spText.bitmap.width, this._spText.bitmap.height, 'center');
        this._updateSPTextAnim(sw);
    };

    Scene_Battle.prototype._updateSPTextAnim = function(skillWindow) {
        if (!this._spText) return;
        var item = skillWindow ? skillWindow.item() : null;
        var shouldAnim = !!(skillWindow && skillWindow.visible && skillWindow.active
                            && item && item.spCost > 0 && $gameParty.isSPAvailable());
        if (!shouldAnim) { this._resetSPTextAnim(); return; }
        if (!this._spAnimActive) { this._spAnimActive = true; this._spAnimFrame = 0; }
        this._spAnimFrame++;
        var s = (Math.sin(this._spAnimFrame * 0.12) + 1) / 2;
        var r, g, b;
        if (item.spCost <= $gameParty.sp()) {
            r = Math.floor(64 + 191 * s); g = 255; b = Math.floor(64 + 191 * s);
        } else {
            r = 255; g = Math.floor(64 + 191 * s); b = Math.floor(64 + 191 * s);
        }
        this._spText.tint = (r << 16) | (g << 8) | b;
        var p = (Math.sin(this._spAnimFrame * 0.10) + 1) / 2;
        this._spText.opacity = Math.floor(255 * (0.70 + 0.30 * p));
        var scale = 0.94 + 0.12 * p;
        this._spText.scale.x = scale;
        this._spText.scale.y = scale;
    };

    Scene_Battle.prototype._resetSPTextAnim = function() {
        if (!this._spAnimActive || !this._spText) return;
        this._spAnimActive = false;
        this._spAnimFrame = 0;
        this._spText.tint = 0xFFFFFF;
        this._spText.opacity = 255;
        this._spText.scale.x = 1;
        this._spText.scale.y = 1;
    };

    // ---- 14.1. Turn arrow (A_turn_arrow_actors) ----
    Scene_Battle.prototype._updateTurnIndicator = function() {
        if (!this._turnIndicator) return;
        var actor = BattleManager.actor();
        var skillActive = this._skillWindow && this._skillWindow.active;
        if (actor && skillActive && this._spriteset) {
            var index = actor.index();
            var sprite = this._spriteset._actorSprites[index];
            if (!sprite) return;
            var actorId = actor.actorId();
            var offset = getActorOffset(actorId);
            var spriteY = sprite.y;
            var spriteHeight = sprite.height * sprite.scale.y;
            var topOfSprite = spriteY - spriteHeight;
            var baseX = sprite.x + offset.x;
            var baseY = topOfSprite + offset.y;
            this._turnIndicator._floatTime += 0.1;
            var floatOffset = Math.sin(this._turnIndicator._floatTime) * 5;
            var alphaPulse  = 200 + Math.sin(this._turnIndicator._floatTime * 2) * 55;
            this._turnIndicator.x = baseX;
            this._turnIndicator.y = baseY + floatOffset;
            this._turnIndicator.opacity = alphaPulse;
            this._turnIndicator.visible = true;

            // Поднимаем стрелку на верхний слой _battleField,
            // чтобы её не перекрывали актёры, слабости врагов и т.п.
            var bf = this._spriteset._battleField;
            if (bf) {
                if (this._turnIndicator.parent !== bf) {
                    bf.addChild(this._turnIndicator);
                }
                var lastIdx = bf.children.length - 1;
                if (bf.getChildIndex(this._turnIndicator) !== lastIdx) {
                    bf.setChildIndex(this._turnIndicator, lastIdx);
                }
            }
        } else {
            this._turnIndicator.visible = false;
        }
    };

    // ---- 14.2. Camera focus (BattleZoom) ----
    Scene_Battle.prototype._updateBattleCameraFocus = function() {
        if ((this._skillWindow && this._skillWindow.active) ||
            (this._actorCommandWindow && this._actorCommandWindow.active)) {
            var actor = this._actorCommandWindow._actor;
            if (actor) {
                BattleCamera.focus(findBattlerSprite(actor), actor, 1.0625);
            }
        }
        if ((this._enemyWindow && this._enemyWindow.active) ||
            (this._actorWindow && this._actorWindow.active)) {
            BattleCamera.focusCenter();
        }
    };

    // ---- 14.3. Back layers (BattleZoom) ----
    Scene_Battle.prototype._updateBattleBackLayers = function() {
        if (!this._spriteset) return;
        var ss = this._spriteset;
        var sw = Graphics.width;
        var sh = Graphics.height;

        if (ss._customBattleback && ss._customBattleback.bitmap.isReady()) {
            var bw = ss._customBattleback.bitmap.width;
            var bh = ss._customBattleback.bitmap.height;
            var bh2 = ss._customBattlebackLayer2 && ss._customBattlebackLayer2.bitmap ?
                      ss._customBattlebackLayer2.bitmap.height : bh;
            var PARALLAX_FACTOR = 0.5;
            var offsetX = BattleCamera.x * PARALLAX_FACTOR;
            ss._customBattleback.x = snap((sw - bw) / 2 + offsetX);
            ss._customBattleback.y = snap((sh - bh2) / 2 + BattleCamera.y);
        }
        if (ss._customBattlebackLayer2 && ss._customBattlebackLayer2.bitmap.isReady()) {
            var bw2 = ss._customBattlebackLayer2.bitmap.width;
            var bh2b = ss._customBattlebackLayer2.bitmap.height;
            ss._customBattlebackLayer2.x = snap((sw - bw2) / 2 + BattleCamera.x);
            ss._customBattlebackLayer2.y = snap((sh - bh2b) / 2 + BattleCamera.y);
        }
        if ($gameTemp.battleCamera) {
            var cam = $gameTemp.battleCamera;
            cam.x += ($gameTemp._battleCameraTarget.x - cam.x) * CAMERA_SMOOTH_PREF;
            cam.y += ($gameTemp._battleCameraTarget.y - cam.y) * CAMERA_SMOOTH_PREF;
        }
    };

    // ---- 14.4. Damage popups (BattleZoom + LGP_BetterDamagePopup) ----
    Scene_Battle.prototype._updateBattlePopups = function() {
        if (!this._damagePopupLayer) return;
        var popups = this._damagePopupLayer.children;
        for (var i = 0; i < popups.length; i++) {
            var popup = popups[i];
            if (!(popup instanceof Sprite_Damage) || !popup._target) continue;
            var battlerSprite = findBattlerSprite(popup._target);
            if (!battlerSprite) continue;
            var center = getSpriteCenter(battlerSprite);
            var bf = BattleManager._spriteset && BattleManager._spriteset._battleField;
            if (!bf) continue;
            var scaleX = bf.scale.x;
            var scaleY = bf.scale.y;
            var offsetX = bf.x;
            var offsetY = bf.y;
            var targetX = center.x * scaleX + offsetX;
            var targetY = center.y * scaleY + offsetY;
            if (typeof LGP !== 'undefined' && LGP.Param) {
                if (popup._target.isActor()) {
                    targetX += LGP.Param.actorOffsetX;
                    targetY += LGP.Param.actorOffsetY;
                } else if (popup._target.isEnemy()) {
                    targetX += LGP.Param.enemyOffsetX;
                    targetY += LGP.Param.enemyOffsetY;
                }
            }
            popup.x = targetX;
            popup.y = targetY;
        }
    };

    //=========================================================================
    // Close-кнопка ESC в Scene_Battle (из A_retreat_fix)
    // Видна только в ход игрока и когда оверлей глоссария закрыт.
    //=========================================================================
    var _SB_scene_create_base = Scene_Battle.prototype.create;
    Scene_Battle.prototype.create = function() {
        _SB_scene_create_base.call(this);
        this._createBattleCloseButton();
    };

    Scene_Battle.prototype._createBattleCloseButton = function() {
        var bmp = ImageManager.loadPicture(CLOSE_BTN_IMAGE);
        this._closeButton = new Sprite(bmp);
        this._closeButton.scale.x = CLOSE_BTN_SCALE;
        this._closeButton.scale.y = CLOSE_BTN_SCALE;
        this._closeButton.opacity = 255;
        this._closeButton.visible = false;
        this._closeBtnHovered = false;
        this.addChild(this._closeButton);
    };

    Scene_Battle.prototype.isCloseButtonTouched = function() {
        var s = this._closeButton;
        if (!s || !s.visible || !s.bitmap || !s.bitmap.isReady()) return false;
        var local = s.worldTransform.applyInverse({ x: TouchInput.x, y: TouchInput.y });
        return local.x >= 0 && local.y >= 0 &&
               local.x < s.width && local.y < s.height;
    };

    Scene_Battle.prototype.isGlossaryOverlayActive = function() {
        if (this._glossaryActive) return true;
        if (this._glossaryOverlay && this._glossaryOverlay._active) return true;
        return false;
    };

    Scene_Battle.prototype.onCloseButtonClick = function() {
        var win = null;
        if (this._actorWindow && this._actorWindow.active && this._actorWindow.visible) win = this._actorWindow;
        else if (this._enemyWindow && this._enemyWindow.active && this._enemyWindow.visible) win = this._enemyWindow;
        else if (this._skillWindow && this._skillWindow.active && this._skillWindow.visible) win = this._skillWindow;
        else if (this._itemWindow && this._itemWindow.active && this._itemWindow.visible) win = this._itemWindow;
        else if (this._actorCommandWindow && this._actorCommandWindow.active && this._actorCommandWindow.visible) win = this._actorCommandWindow;
        else if (this._partyCommandWindow && this._partyCommandWindow.active && this._partyCommandWindow.visible) win = this._partyCommandWindow;

        if (win && typeof win.processCancel === 'function') {
            if (typeof win.isCancelEnabled !== 'function' || win.isCancelEnabled()) {
                win.processCancel();
            }
        } else {
            this.commandCancel();
        }
    };

    Scene_Battle.prototype.updateCloseButton = function() {
        var s = this._closeButton;
        if (!s || !s.bitmap) return false;

        var inputWindowActive =
            (this._actorCommandWindow && this._actorCommandWindow.active) ||
            (this._skillWindow && this._skillWindow.active) ||
            (this._itemWindow && this._itemWindow.active) ||
            (this._actorWindow && this._actorWindow.active) ||
            (this._enemyWindow && this._enemyWindow.active);

        var glossaryActive = this.isGlossaryOverlayActive();
        var canUse = inputWindowActive && !$gameMessage.isBusy() && !glossaryActive;
        s.visible = canUse;
        if (!canUse) return false;

        if (s.bitmap.isReady()) {
            var w = s.bitmap.width * CLOSE_BTN_SCALE;
            s.x = Graphics.boxWidth - w - CLOSE_BTN_MARGIN_R;
            s.y = CLOSE_BTN_MARGIN_T;
        }

        var hovered = this.isCloseButtonTouched();
        if (hovered !== this._closeBtnHovered) {
            this._closeBtnHovered = hovered;
            s.opacity = hovered ? 200 : 255;
        }

        if (TouchInput.isTriggered() && hovered) {
            this.onCloseButtonClick();
            return true;
        }
        return false;
    };

    Scene_Battle.prototype.terminate = (function() {
        var _base = Scene_Battle.prototype.terminate;
        return function() {
            if (this._closeButton) {
                this.removeChild(this._closeButton);
                this._closeButton = null;
            }
            _base.call(this);
        };
    })();
    
})();