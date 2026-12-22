//=============================================================================
// A_GlossaryHover.js
// Блокировка описания при hover, close-кнопка сцены, подсветка цветом 6.
// Загружать ПОСЛЕ A_GlossaryCore.js и A_GlossaryTabs.js.
//=============================================================================

/*:
 * @plugindesc A_GlossaryHover — hover-фикс и close-кнопка сцены глоссария
 * @author custom
 * @help
 * Требует: A_GlossaryCore.js (загружен раньше).
 * Параметры closeBtn* — в A_GlossaryCore.js.
 */

(function() {
    'use strict';
    if (typeof Scene_Glossary === 'undefined') return;

    var coreParam = PluginManager.parameters('A_GlossaryCore');
    var CLOSE_IMG_SCENE = String(coreParam['closeBtnImage'] || 'close');
    var CLOSE_MARGIN_RIGHT_S = Number(coreParam['closeBtnMarginRight'] || 20);
    var CLOSE_MARGIN_TOP_S = Number(coreParam['closeBtnMarginTop'] || 20);
    var CLOSE_SCALE_S = Number(coreParam['closeBtnScale'] || 1);

    //---------------------------------------------------------------------------
    // Window_GlossaryList: _cursorHidden, _updateCursor, setItemHandler
    //---------------------------------------------------------------------------
    Window_GlossaryList.prototype._cursorHidden = false;

    var _Window_GlossaryList__updateCursor = Window_GlossaryList.prototype._updateCursor;
    Window_GlossaryList.prototype._updateCursor = function() {
        if (this._cursorHidden) { this.setCursorRect(0, 0, 0, 0); return; }
        _Window_GlossaryList__updateCursor.call(this);
    };

    Window_GlossaryList.prototype.setItemHandler = function(handler) {
        this.setHandler('ok', handler);
    };

    //---------------------------------------------------------------------------
    // Window_GlossaryList: select, onTouch, getGlossaryColorIndex, drawItemName
    //---------------------------------------------------------------------------
    Window_GlossaryList.prototype.select = function(index) {
        if (this._cursorHidden && index >= 0) this._cursorHidden = false;
        Window_Selectable.prototype.select.call(this, index);
        if (index >= 0) $gameParty.setGlossaryListIndex(index);

        var locked = false;
        var scene = SceneManager._scene;
        if (scene instanceof Scene_Glossary) locked = scene._glossaryDescriptionLocked || false;
        else if (scene instanceof Scene_Battle) locked = ensureBattleOverlayState(scene);
        else locked = true;

        if (!locked) {
            if (this.item() && this._glossaryWindow) this._glossaryWindow.refreshPage(this.item(), this.index());
            else if (!this.item() && this._glossaryWindow) this._glossaryWindow.clearItem();
        }
    };

    Window_GlossaryList.prototype.onTouch = function(triggered) {
        var hitIndex = this.hitTest(TouchInput.x, TouchInput.y);
        if (hitIndex >= 0) {
            this.select(hitIndex);
            var scene = SceneManager._scene;
            var isBattle = scene instanceof Scene_Battle;
            var locked = false;
            if (scene instanceof Scene_Glossary) locked = scene._glossaryDescriptionLocked || false;
            else if (isBattle) locked = ensureBattleOverlayState(scene);
            else locked = true;

            if (triggered && isBattle && locked) {
                var item = this.item();
                if (item && this._glossaryWindow) {
                    var overlay = scene._glossaryOverlay;
                    overlay._selectedItemForColor = item;
                    this._glossaryWindow.refreshPage(item, this.index());
                    this.refresh();
                    overlay._glossaryDescriptionLocked = true;
                    this._cursorHidden = false;
                }
            } else if (triggered && !isBattle && locked) {
                this.processOk();
            } else if (triggered && !locked) {
                this.processOk();
            } else if (!triggered && !locked) {
                if (!isBattle) this.processOk();
            }
        }
    };

    Window_GlossaryList.prototype.getGlossaryColorIndex = function(item) {
        var scene = SceneManager._scene;
        if (scene instanceof Scene_Glossary && scene._selectedItemForColor === item) return 6;
        if (scene instanceof Scene_Battle && scene._glossaryOverlay && scene._glossaryOverlay._selectedItemForColor === item) return 6;
        return 0;
    };

    var _core_drawItemName = Window_GlossaryList.prototype.drawItemName;
    Window_GlossaryList.prototype.drawItemName = function(item, x, y, width) {
        _core_drawItemName.call(this, item, x, y, width);
        var scene = SceneManager._scene;
        var selected = null;
        if (scene instanceof Scene_Glossary) selected = scene._selectedItemForColor;
        else if (scene instanceof Scene_Battle && scene._glossaryOverlay) selected = scene._glossaryOverlay._selectedItemForColor;
        if (selected === item) {
            var iconScale = parseFloat(coreParam['IconScale']) || 1.0;
            var iconBoxWidth = this.isShowIcon(item) ? Window_Base._iconWidth * iconScale + 4 : 0;
            var text = this.convertEscapeCharacters(item.name);
            this.contents.clearRect(x + iconBoxWidth, y, width - iconBoxWidth, this.lineHeight());
            this.changeTextColor(this.textColor(6));
            this.drawText(text, x + iconBoxWidth, y, width - iconBoxWidth, 'left');
            this.resetTextColor();
        }
    };

    //---------------------------------------------------------------------------
    // Window_Glossary: clearItem (обёртка)
    //---------------------------------------------------------------------------
    var _core_clearItem = Window_Glossary.prototype.clearItem;
    Window_Glossary.prototype.clearItem = function() {
        _core_clearItem.call(this);
        this._itemData = null;
        this._maxPages = 1;
        this._pageIndex = 0;
        if (this.contents) this.contents.clear();
    };

    //---------------------------------------------------------------------------
    // Scene_Glossary: состояния и обёртки
    //---------------------------------------------------------------------------
    Scene_Glossary.prototype._selectedItemForColor = null;
    Scene_Glossary.prototype._glossaryDescriptionLocked = false;

    var _core_activateListWindow = Scene_Glossary.prototype.activateListWindow;
    Scene_Glossary.prototype.activateListWindow = function(indexInit) {
        if (indexInit) {
            this._glossaryDescriptionLocked = true;
            this._selectedItemForColor = null;
            this._glossaryListWindow._cursorHidden = true;
        }
        _core_activateListWindow.call(this, indexInit);
        if (indexInit) {
            this._glossaryListWindow.select(-1);
            this._glossaryListWindow._cursorHidden = true;
            if (this._glossaryWindow) this._glossaryWindow.clearItem();
        }
    };

    var _core_onOkGlossaryCategory = Scene_Glossary.prototype.onOkGlossaryCategory;
    Scene_Glossary.prototype.onOkGlossaryCategory = function() {
        this._glossaryDescriptionLocked = true;
        _core_onOkGlossaryCategory.call(this);
        this._selectedItemForColor = null;
        this._glossaryListWindow._cursorHidden = true;
        this._glossaryListWindow.select(-1);
        if (this._glossaryWindow) this._glossaryWindow.clearItem();
    };

    Scene_Glossary.prototype.onOkGlossaryList = function() {
        var item = this.item();
        if (item) {
            if (this._selectedItemForColor && this._selectedItemForColor !== item) {
                $gameParty.setConfirmedGlossaryItem(this._selectedItemForColor);
            }
            this._selectedItemForColor = item;
            $gameParty.setConfirmedGlossaryItem(item);
            this._glossaryDescriptionLocked = true;
            this._glossaryWindow.refreshPage(item, this._glossaryListWindow.index());
            this._glossaryListWindow._cursorHidden = false;
        }
        this.activateListWindow(false);
    };

    var _core_onCancelGlossaryList = Scene_Glossary.prototype.onCancelGlossaryList;
    Scene_Glossary.prototype.onCancelGlossaryList = function() {
        if (this._glossaryWindow && this._glossaryWindow._itemData) {
            this._glossaryWindow.clearItem();
            this._selectedItemForColor = null;
            this._glossaryDescriptionLocked = false;
            this._glossaryListWindow._cursorHidden = true;
            this._glossaryListWindow.select(-1);
            this._glossaryListWindow.refresh();
        }
        _core_onCancelGlossaryList.call(this);
    };

    //---------------------------------------------------------------------------
    // Scene_Glossary: close-кнопка
    //---------------------------------------------------------------------------
    var _core_create = Scene_Glossary.prototype.create;
    Scene_Glossary.prototype.create = function() {
        _core_create.call(this);
        this.createCloseButton();
    };

    Scene_Glossary.prototype.createCloseButton = function() {
        var bmp = ImageManager.loadPicture(CLOSE_IMG_SCENE);
        this._closeButton = new Sprite(bmp);
        this._closeButton.scale.x = CLOSE_SCALE_S;
        this._closeButton.scale.y = CLOSE_SCALE_S;
        this._closeButton.opacity = 255;
        this._closeBtnHovered = false;
        this.addChild(this._closeButton);
    };

    Scene_Glossary.prototype.isCloseButtonTouched = function() {
        var s = this._closeButton;
        if (!s || !s.visible || !s.bitmap || !s.bitmap.isReady()) return false;
        var local = s.worldTransform.applyInverse({ x: TouchInput.x, y: TouchInput.y });
        return local.x >= 0 && local.y >= 0 && local.x < s.width && local.y < s.height;
    };

    Scene_Glossary.prototype.updateCloseButton = function() {
        var s = this._closeButton;
        if (!s || !s.bitmap) return false;
        if (s.bitmap.isReady()) {
            var w = s.bitmap.width * CLOSE_SCALE_S;
            s.x = Graphics.boxWidth - w - CLOSE_MARGIN_RIGHT_S;
            s.y = CLOSE_MARGIN_TOP_S;
        }
        var hovered = this.isCloseButtonTouched();
        if (hovered !== this._closeBtnHovered) { this._closeBtnHovered = hovered; s.opacity = hovered ? 200 : 255; }
        if (TouchInput.isTriggered() && hovered) { this.onCloseButtonClick(); return true; }
        return false;
    };

    Scene_Glossary.prototype.onCloseButtonClick = function() {
        SoundManager.playCancel();
        this.popScene();
    };

    Scene_Glossary.prototype.update = function() {
        Scene_ItemBase.prototype.update.call(this);
        this.updateCloseButton();
    };

    Scene_Glossary.prototype.terminate = function() {
        if (this._closeButton) { this.removeChild(this._closeButton); this._closeButton = null; }
        Scene_ItemBase.prototype.terminate.call(this);
    };

    //---------------------------------------------------------------------------
    // GlossaryOverlay: расширение прототипа (при первом показе)
    //---------------------------------------------------------------------------
    var _battleOverlayExtended = false;

    function extendBattleOverlayPrototype(scene) {
        if (_battleOverlayExtended) return;
        if (!scene._glossaryOverlay) return;
        var proto = Object.getPrototypeOf(scene._glossaryOverlay);
        if (!proto || proto._glossaryUXExtended) return;

        var _onCancelList = proto.onCancelList;
        proto.onCancelList = function() {
            if (this._glossaryDescriptionLocked && this._windows && this._windows.glossary && this._windows.glossary._itemData) {
                this._windows.glossary.clearItem();
                this._windows.glossary.contents.clear();
                this._windows.glossary._itemData = null;
            }
            this._glossaryDescriptionLocked = false;
            this._selectedItemForColor = null;
            if (this._windows && this._windows.list) {
                this._windows.list._cursorHidden = true;
                this._windows.list.select(-1);
                this._windows.list.refresh();
            }
            _onCancelList.call(this);
        };

        var _onCancelCategory = proto.onCancelCategory;
        proto.onCancelCategory = function() {
            if (this._windows && this._windows.glossary) {
                this._windows.glossary.clearItem();
                this._windows.glossary.contents.clear();
                this._windows.glossary._itemData = null;
            }
            this._glossaryDescriptionLocked = false;
            this._selectedItemForColor = null;
            _onCancelCategory.call(this);
        };

        var _onOkCategory = proto.onOkCategory;
        proto.onOkCategory = function() {
            this._glossaryDescriptionLocked = true;
            this._selectedItemForColor = null;
            if (this._windows.list) { this._windows.list._cursorHidden = true; this._windows.list.select(-1); }
            if (this._windows.glossary) this._windows.glossary.clearItem();
            _onOkCategory.call(this);
            if (this._windows.list) { this._windows.list._cursorHidden = true; this._windows.list.select(-1); }
            if (this._windows.glossary) this._windows.glossary.clearItem();
        };

        var _activateListWindow = proto.activateListWindow;
        proto.activateListWindow = function(resetIndex) {
            if (resetIndex) {
                this._glossaryDescriptionLocked = true;
                this._selectedItemForColor = null;
                if (this._windows.list) this._windows.list._cursorHidden = true;
            }
            _activateListWindow.call(this, resetIndex);
            if (resetIndex) {
                if (this._windows.list) { this._windows.list.select(-1); this._windows.list._cursorHidden = true; }
                if (this._windows.glossary) this._windows.glossary.clearItem();
            }
        };

        var _hide = proto.hide;
        proto.hide = function() {
            if (this._windows && this._windows.glossary) {
                this._windows.glossary.clearItem();
                this._windows.glossary.contents.clear();
                this._windows.glossary._itemData = null;
            }
            _hide.call(this);
        };

        proto._glossaryUXExtended = true;
        _battleOverlayExtended = true;
    }

    function ensureBattleOverlayState(scene) {
        if (!(scene instanceof Scene_Battle)) return false;
        var overlay = scene._glossaryOverlay;
        if (!overlay) return true;
        extendBattleOverlayPrototype(scene);
        if (overlay._glossaryDescriptionLocked === undefined) {
            overlay._glossaryDescriptionLocked = true;
            overlay._selectedItemForColor = null;
            if (overlay._windows && overlay._windows.glossary) {
                overlay._windows.glossary.clearItem();
                overlay._windows.glossary.contents.clear();
            }
        }
        return overlay._glossaryDescriptionLocked;
    }

})();