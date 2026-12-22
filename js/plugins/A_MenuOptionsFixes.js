//=============================================================================
// A_MenuOptionsFixes.js
// ----------------------------------------------------------------------------
// Объединяет:
//   - A_settings_fix.js (VolSliderOptions: пиксельные слайдеры громкости + close)
//   - CustomOptionsMenuWithExit.js (удаление опций, переименование, Exit в титуле)
//   - A_equip_fix.js (восстановление HP/MP при смене экипировки)
//
// Исправления:
//   - Чтение параметров из 'A_MenuOptionsFixes' с fallback на 'A_settings_fix'
//     и 'VolSliderOptions'.
//   - Исправлен баг commandName(index): теперь берётся commandSymbol(index).
//   - Close-кнопка в Options по умолчанию в правом верхнем углу (20/20).
//
// Заменяет: A_settings_fix.js, CustomOptionsMenuWithExit.js, A_equip_fix.js
// Требует: MOG_SceneEquip, YEP_AutoPassiveStates (для A_equip_fix)
// Порядок: после MOG_SceneEquip, YEP_AutoPassiveStates
//=============================================================================

/*:
 * @plugindesc A_MenuOptionsFixes — слайдеры опций, кастомизация Options/Title, Equip full heal
 * @author custom
 * @help
 * Объединяет A_settings_fix + CustomOptionsMenuWithExit + A_equip_fix.
 *
 * @param animSpeed
 * @type number
 * @default 0.2
 *
 * @param closeBtnImage
 * @default close
 *
 * @param closeBtnX
 * @type number
 * @default 0
 *
 * @param closeBtnY
 * @type number
 * @default 0
 *
 * @param closeBtnMarginRight
 * @type number
 * @default 20
 *
 * @param closeBtnMarginTop
 * @type number
 * @default 20
 *
 * @param closeBtnScale
 * @type number
 * @decimals 2
 * @default 1
 *
 * @param closeBtnHover
 * @type number
 * @default 1
 */

var Imported = Imported || {};
Imported.A_MenuOptionsFixes = true;
Imported.VolSliderOptions = true;
Imported.CustomOptionsMenuWithExit = true;
Imported.EquipFullHeal = true;

(function() {
    'use strict';

    function readParams() {
        var names = ['A_MenuOptionsFixes', 'A_settings_fix', 'VolSliderOptions', 'CustomOptionsMenuWithExit', 'A_equip_fix'];
        var res = {};
        for (var i = names.length - 1; i >= 0; i--) {
            var p = PluginManager.parameters(names[i]);
            if (p) for (var k in p) res[k] = p[k];
        }
        return res;
    }
    var parameters = readParams();
    function numP(k, def) {
        var v = parameters[k];
        return (v === undefined || v === '') ? def : Number(v);
    }
    function strP(k, def) {
        var v = parameters[k];
        return (v === undefined || v === '') ? def : String(v);
    }

    var animSpeed = numP('animSpeed', 0.2);
    var closeBtnImage = strP('closeBtnImage', 'close');
    var closeBtnX = numP('closeBtnX', 0);
    var closeBtnY = numP('closeBtnY', 0);
    var closeBtnMarginRight = numP('closeBtnMarginRight', 20);
    var closeBtnMarginTop = numP('closeBtnMarginTop', 20);
    var closeBtnScale = numP('closeBtnScale', 1);
    var closeBtnHover = numP('closeBtnHover', 1);

    var SLIDER_HEIGHT = 10;
    var KNOB_WIDTH = 6;

    // =========================================================================
    // CustomOptionsMenuWithExit: фильтрация и переименование
    // =========================================================================
    var _Window_Options_addGeneralOptions = Window_Options.prototype.addGeneralOptions;
    Window_Options.prototype.addGeneralOptions = function() {
        _Window_Options_addGeneralOptions.call(this);
        this._list = this._list.filter(function(option) {
            return ['alwaysDash', 'commandRemember', 'battleCamera'].indexOf(option.symbol) < 0;
        });
    };

    var _Window_Options_addVolumeOptions = Window_Options.prototype.addVolumeOptions;
    Window_Options.prototype.addVolumeOptions = function() {
        var oldPush = this._list.push.bind(this._list);
        this._list.push = function(option) {
            if (option.symbol === 'meVolume') return;
            oldPush(option);
        };
        _Window_Options_addVolumeOptions.call(this);
        this._list.push = oldPush;
    };

    Window_Options.prototype.commandName = function(index) {
        var symbol = this.commandSymbol(index);
        switch (symbol) {
            case 'bgmVolume': return 'Music';
            case 'bgsVolume': return 'Ambient';
            case 'seVolume': return 'Effects';
            case 'meVolume': return null;
        }
        return Window_Command.prototype.commandName.call(this, index);
    };

    var _Window_Options_statusText = Window_Options.prototype.statusText;
    Window_Options.prototype.statusText = function(index) {
        var symbol = this.commandSymbol(index);
        if (this.isVolumeSymbol(symbol)) {
            return this.getConfigValue(symbol) + '%';
        }
        return _Window_Options_statusText.call(this, index);
    };

    // =========================================================================
    // A_settings_fix: слайдеры
    // =========================================================================
    var _Window_Options_initialize = Window_Options.prototype.initialize;
    var _Window_Options_drawItem = Window_Options.prototype.drawItem;
    var _Window_Options_processOk = Window_Options.prototype.processOk;
    var _Window_Options_cursorRight = Window_Options.prototype.cursorRight;
    var _Window_Options_cursorLeft = Window_Options.prototype.cursorLeft;
    var _Window_Options_update = Window_Options.prototype.update;
    var _Window_Options_cursorUp = Window_Options.prototype.cursorUp;
    var _Window_Options_cursorDown = Window_Options.prototype.cursorDown;
    var _Window_Options_processCancel = Window_Options.prototype.processCancel;

    function volumeIndex(symbol) {
        switch (symbol) {
            case 'bgmVolume': return 0;
            case 'bgsVolume': return 1;
            case 'meVolume': return 2;
            case 'seVolume': return 3;
        }
        return -1;
    }

    Window_Options.prototype.initialize = function() {
        _Window_Options_initialize.call(this);
        this._displayVolumes = [
            ConfigManager.bgmVolume,
            ConfigManager.bgsVolume,
            ConfigManager.meVolume,
            ConfigManager.seVolume
        ];
        this._targetVolumes = [
            ConfigManager.bgmVolume,
            ConfigManager.bgsVolume,
            ConfigManager.meVolume,
            ConfigManager.seVolume
        ];
        this._draggingSliderIndex = -1;
        this._sliderActiveIndex = -1;
    };

    Window_Options.prototype.ensureVolumeArrays = function() {
        if (!this._displayVolumes) {
            this._displayVolumes = [ConfigManager.bgmVolume, ConfigManager.bgsVolume, ConfigManager.meVolume, ConfigManager.seVolume];
        }
        if (!this._targetVolumes) {
            this._targetVolumes = [ConfigManager.bgmVolume, ConfigManager.bgsVolume, ConfigManager.meVolume, ConfigManager.seVolume];
        }
    };

    Window_Options.prototype.currentVolumeSymbol = function() {
        var symbol = this.commandSymbol(this.index());
        if (symbol && volumeIndex(symbol) >= 0) return symbol;
        return null;
    };

    Window_Options.prototype.volumeSliderRect = function(index) {
        var rect = this.itemRect(index);
        var totalWidth = rect.width;
        var labelWidth = Math.floor(totalWidth * 0.42);
        var percentWidth = 52;
        var spacing = 12;
        var sliderWidth = totalWidth - labelWidth - percentWidth - spacing * 3;
        if (sliderWidth < 20) sliderWidth = 20;
        var x = rect.x + labelWidth + spacing;
        var y = rect.y + Math.floor((rect.height - SLIDER_HEIGHT) / 2);
        return { x: x, y: y, width: sliderWidth, height: SLIDER_HEIGHT, labelWidth: labelWidth, percentWidth: percentWidth, spacing: spacing };
    };

    Window_Options.prototype.updateDisplayVolumes = function() {
        var changed = false;
        this.ensureVolumeArrays();
        for (var i = 0; i < 4; i++) {
            var target = this._targetVolumes[i];
            var current = this._displayVolumes[i];
            if (Math.abs(target - current) < 0.5) {
                if (current !== target) { this._displayVolumes[i] = target; changed = true; }
            } else {
                this._displayVolumes[i] += (target - current) * animSpeed;
                changed = true;
            }
        }
        return changed;
    };

    Window_Options.prototype.drawItem = function(index) {
        var symbol = this.commandSymbol(index);
        if (symbol && volumeIndex(symbol) >= 0) {
            this.ensureVolumeArrays();
            var rect = this.itemRect(index);
            var text = this.commandName(index);
            var sliderRect = this.volumeSliderRect(index);

            this.resetTextColor();
            this.drawText(text, rect.x, rect.y, sliderRect.labelWidth, 'left');

            this.contents.fillRect(sliderRect.x - 1, sliderRect.y - 1, sliderRect.width + 2, SLIDER_HEIGHT + 2, '#6a7488');
            this.contents.fillRect(sliderRect.x, sliderRect.y, sliderRect.width, SLIDER_HEIGHT, '#1a2230');

            var volIdx = volumeIndex(symbol);
            var displayVol = this._displayVolumes[volIdx] || 0;
            var fillW = Math.floor(sliderRect.width * displayVol / 100);
            if (fillW > 0) {
                this.contents.fillRect(sliderRect.x, sliderRect.y, fillW, SLIDER_HEIGHT, '#6f7c99');
                this.contents.fillRect(sliderRect.x, sliderRect.y, fillW, 1, '#cfd8e8');
            }

            var knobX = sliderRect.x + fillW - KNOB_WIDTH / 2;
            if (knobX < sliderRect.x - 1) knobX = sliderRect.x - 1;
            if (knobX > sliderRect.x + sliderRect.width - KNOB_WIDTH + 1) knobX = sliderRect.x + sliderRect.width - KNOB_WIDTH + 1;

            this.contents.fillRect(knobX - 1, sliderRect.y - 2, KNOB_WIDTH + 2, SLIDER_HEIGHT + 4, '#000000');
            this.contents.fillRect(knobX, sliderRect.y - 1, KNOB_WIDTH, SLIDER_HEIGHT + 2, '#9aa5b8');
            this.contents.fillRect(knobX, sliderRect.y - 1, KNOB_WIDTH, 1, '#e8eef8');
            this.contents.fillRect(knobX, sliderRect.y, 1, SLIDER_HEIGHT, '#5a6578');

            var percText = Math.round(displayVol) + '%';
            var percX = sliderRect.x + sliderRect.width + sliderRect.spacing;
            this.drawText(percText, percX, rect.y, sliderRect.percentWidth, 'right');
        } else {
            _Window_Options_drawItem.call(this, index);
        }
    };

    Window_Options.prototype.update = function() {
        _Window_Options_update.call(this);
        if (this.updateDisplayVolumes()) {
            for (var i = 0; i < this.maxItems(); i++) {
                var sym = this.commandSymbol(i);
                if (volumeIndex(sym) >= 0) this.redrawItem(i);
            }
        }
        if (this._draggingSliderIndex >= 0) {
            if (TouchInput.isPressed()) this.updateSliderDrag();
            else this._draggingSliderIndex = -1;
        }
    };

    Window_Options.prototype.updateSliderDrag = function() {
        var index = this._draggingSliderIndex;
        var symbol = this.commandSymbol(index);
        if (!symbol) return;
        var rect = this.volumeSliderRect(index);
        var localX = TouchInput.x - this.x - this.padding;
        var localY = TouchInput.y - this.y - this.padding;
        var relX = localX - rect.x;
        var percentage = Math.min(1, Math.max(0, relX / rect.width));
        var newValue = Math.round(percentage * 100);
        var diff = Math.abs(ConfigManager[symbol] - newValue);
        if (diff >= 2 && ConfigManager[symbol] !== newValue) {
            ConfigManager[symbol] = newValue;
            this._targetVolumes[volumeIndex(symbol)] = newValue;
            SoundManager.playCursor();
        } else if (diff > 0) {
            ConfigManager[symbol] = newValue;
            this._targetVolumes[volumeIndex(symbol)] = newValue;
        }
    };

    Window_Options.prototype.processTouch = function() {
        if (this.isOpenAndActive()) {
            if (TouchInput.isTriggered() || TouchInput.isPressed()) {
                var localX = TouchInput.x - this.x - this.padding;
                var localY = TouchInput.y - this.y - this.padding;
                for (var i = 0; i < this.maxItems(); i++) {
                    var sym = this.commandSymbol(i);
                    if (volumeIndex(sym) >= 0) {
                        var rect = this.volumeSliderRect(i);
                        if (localX >= rect.x - 2 && localX <= rect.x + rect.width + 2 &&
                            localY >= rect.y - 3 && localY <= rect.y + rect.height + 3) {
                            this.select(i);
                            this._draggingSliderIndex = i;
                            this._sliderActiveIndex = -1;
                            this.updateSliderDrag();
                            return;
                        }
                    }
                }
            }
            if (TouchInput.isReleased()) this._draggingSliderIndex = -1;
        }
        Window_Selectable.prototype.processTouch.call(this);
    };

    Window_Options.prototype.processOk = function() {
        var sym = this.currentVolumeSymbol();
        if (sym) {
            if (this._sliderActiveIndex === this.index()) this._sliderActiveIndex = -1;
            else this._sliderActiveIndex = this.index();
            this.redrawItem(this.index());
            SoundManager.playOk();
        } else {
            _Window_Options_processOk.call(this);
        }
    };

    Window_Options.prototype.cursorUp = function(wrap) {
        if (this._sliderActiveIndex >= 0) return;
        _Window_Options_cursorUp.call(this, wrap);
    };
    Window_Options.prototype.cursorDown = function(wrap) {
        if (this._sliderActiveIndex >= 0) return;
        _Window_Options_cursorDown.call(this, wrap);
    };
    Window_Options.prototype.cursorRight = function(wrap) {
        var sym = this.currentVolumeSymbol();
        if (sym && this._sliderActiveIndex === this.index()) this.changeVolumeByDelta(1);
        else _Window_Options_cursorRight.call(this, wrap);
    };
    Window_Options.prototype.cursorLeft = function(wrap) {
        var sym = this.currentVolumeSymbol();
        if (sym && this._sliderActiveIndex === this.index()) this.changeVolumeByDelta(-1);
        else _Window_Options_cursorLeft.call(this, wrap);
    };
    Window_Options.prototype.changeVolumeByDelta = function(delta) {
        var symbol = this.commandSymbol(this.index());
        if (symbol && volumeIndex(symbol) >= 0) {
            var newValue = Math.max(0, Math.min(100, ConfigManager[symbol] + delta));
            if (ConfigManager[symbol] !== newValue) {
                ConfigManager[symbol] = newValue;
                this.ensureVolumeArrays();
                this._targetVolumes[volumeIndex(symbol)] = newValue;
                SoundManager.playCursor();
            }
        }
    };
    Window_Options.prototype.processCancel = function() {
        if (this._sliderActiveIndex >= 0) {
            this._sliderActiveIndex = -1;
            this.redrawItem(this.index());
            SoundManager.playCancel();
        } else {
            _Window_Options_processCancel.call(this);
        }
    };

    // Close button in Scene_Options
    var _Scene_Options_create = Scene_Options.prototype.create;
    Scene_Options.prototype.create = function() {
        _Scene_Options_create.call(this);
        this.createCloseButton();
    };
    Scene_Options.prototype.createCloseButton = function() {
        var bmp = ImageManager.loadPicture(closeBtnImage);
        this._closeButton = new Sprite(bmp);
        this._closeButton.scale.x = closeBtnScale;
        this._closeButton.scale.y = closeBtnScale;
        this._closeButton.opacity = 255;
        this._closeButton.x = closeBtnX;
        this._closeButton.y = closeBtnY;
        this._closeBtnAutoPos = (closeBtnX === 0 && closeBtnY === 0);
        this._closeBtnHovered = false;
        this.addChild(this._closeButton);
    };
    Scene_Options.prototype.repositionCloseButton = function() {
        var s = this._closeButton;
        if (!s || !s.bitmap || !s.bitmap.isReady()) return;
        var w = s.bitmap.width * closeBtnScale;
        if (this._closeBtnAutoPos) {
            s.x = Graphics.boxWidth - w - closeBtnMarginRight;
            s.y = closeBtnMarginTop;
        } else {
            s.x = closeBtnX;
            s.y = closeBtnY;
        }
    };
    Scene_Options.prototype.isCloseButtonTouched = function() {
        var s = this._closeButton;
        if (!s || !s.visible || !s.bitmap || !s.bitmap.isReady()) return false;
        var local = s.worldTransform.applyInverse({ x: TouchInput.x, y: TouchInput.y });
        return local.x >= 0 && local.y >= 0 && local.x < s.width && local.y < s.height;
    };
    var _Scene_Options_update = Scene_Options.prototype.update;
    Scene_Options.prototype.update = function() {
        _Scene_Options_update.call(this);
        if (!this._closeButton) return;
        if (this._closeBtnAutoPos) this.repositionCloseButton();
        if (closeBtnHover) {
            var hovered = this.isCloseButtonTouched();
            if (hovered !== this._closeBtnHovered) {
                this._closeBtnHovered = hovered;
                this._closeButton.opacity = hovered ? 200 : 255;
            }
        }
        if (TouchInput.isTriggered() && this.isCloseButtonTouched()) {
            SoundManager.playCancel();
            this.popScene();
        }
    };
    var _Scene_Options_terminate = Scene_Options.prototype.terminate;
    Scene_Options.prototype.terminate = function() {
        if (this._closeButton) { this.removeChild(this._closeButton); this._closeButton = null; }
        _Scene_Options_terminate.call(this);
    };

    // =========================================================================
    // Title Screen Exit (CustomOptionsMenuWithExit)
    // =========================================================================
    var _Window_TitleCommand_makeCommandList = Window_TitleCommand.prototype.makeCommandList;
    Window_TitleCommand.prototype.makeCommandList = function() {
        _Window_TitleCommand_makeCommandList.call(this);
        this.addCommand('Exit', 'exitGame');
    };
    var _Scene_Title_createCommandWindow = Scene_Title.prototype.createCommandWindow;
    Scene_Title.prototype.createCommandWindow = function() {
        _Scene_Title_createCommandWindow.call(this);
        this._commandWindow.setHandler('exitGame', this.commandExitGame.bind(this));
    };
    Scene_Title.prototype.commandExitGame = function() {
        this._commandWindow.close();
        this.fadeOutAll();
        SceneManager.exit();
    };

    // =========================================================================
    // A_equip_fix: EquipFullHeal
    // =========================================================================
    function fullHealRefresh(actor) {
        actor._hp = actor.mhp;
        actor._mp = actor.mmp;
        actor.refresh();
    }
    var _Game_Actor_changeEquip = Game_Actor.prototype.changeEquip;
    Game_Actor.prototype.changeEquip = function(slotId, item) {
        _Game_Actor_changeEquip.call(this, slotId, item);
        fullHealRefresh(this);
    };
    var _Game_Actor_forceChangeEquip = Game_Actor.prototype.forceChangeEquip;
    Game_Actor.prototype.forceChangeEquip = function(slotId, item) {
        _Game_Actor_forceChangeEquip.call(this, slotId, item);
        fullHealRefresh(this);
    };

})();