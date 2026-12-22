//=============================================================================
// A_GlossaryCore.js
// Базовый глоссарий + ВСЕ параметры.
//=============================================================================

/*:
 * @plugindesc A_GlossaryCore — базовый глоссарий и параметры
 * @author Triacontane + custom
 *
 * @param GlossaryInfo
 * @type struct<GlossaryData>[]
 * @default ["{\"GlossaryType\":\"1\",\"CommandName\":\"Glossary\",\"UseCategory\":\"true\",\"CommandSwitchId\":\"0\",\"BackPicture\":\"\",\"SelectAction\":\"0\",\"SelectSwitchId\":\"0\",\"SelectVariableId\":\"0\",\"ConfirmMessage\":\"false\",\"ConfirmUse\":\"Использовано\",\"ConfirmNoUse\":\"Не использовано\",\"ConfirmX\":\"0\",\"ConfirmY\":\"0\",\"GlossaryHelp\":\"\",\"CategoryHelp\":\"\",\"ConfirmHelp\":\"\",\"UsingHelp\":\"\",\"CompleteView\":\"false\",\"CompleteMessage\":\"Изучено \\\\c[2]%1\\\\c[0] ％\",\"ShowingItemNumber\":\"false\",\"UsableDefault\":\"true\",\"UseItemHistory\":\"false\",\"GlossaryListWidth\":\"240\",\"VisibleItemNotYet\":\"\",\"HideIcon\":\"false\"}"]
 *
 * @param FontSize
 * @type number
 * @default 26
 *
 * @param AutoResizePicture
 * @type boolean
 * @default true
 *
 * @param PicturePosition
 * @type select
 * @option top
 * @option bottom
 * @option text
 * @default top
 *
 * @param TextPosition
 * @type number
 * @default 0
 *
 * @param PictureAlign
 * @type select
 * @option left
 * @option center
 * @option right
 * @default center
 *
 * @param PicturePriority
 * @type select
 * @option top
 * @option bottom
 * @default top
 *
 * @param ThroughBackPicture
 * @type boolean
 * @default false
 *
 * @param FramelessDesign
 * @type boolean
 * @default false
 *
 * @param NewGlossaryColor
 * @type number
 * @default 2
 *
 * @param PageWrap
 * @type boolean
 * @default true
 *
 * @param IconScale
 * @type number
 * @default 0.8
 *
 * @param AutoAddition
 * @type boolean
 * @default false
 *
 * @param AutoAdditionEnemy
 * @type boolean
 * @default false
 *
 * @param SwitchAutoAdd
 * @type switch
 * @default 0
 *
 * @param VariableAutoAdd
 * @type variable
 * @default 0
 *
 * @param CategoryOrder
 * @type string[]
 * @default
 *
 * @param CategoryUnusable
 * @type string[]
 * @default
 *
 * @param ShowPageNumber
 * @type boolean
 * @default true
 *
 * @param HideIcon
 * @type boolean
 * @default false
 *
 * @param closeBtnImage
 * @default close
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
 * @default 1
 *
 * @param Button Image
 * @default
 *
 * @param Button X
 * @type number
 * @default 0
 *
 * @param Button Y
 * @type number
 * @default 0
 *
 * @param Close Button Image
 * @default close
 *
 * @param Close Button Margin Right
 * @type number
 * @default 20
 *
 * @param Close Button Margin Top
 * @type number
 * @default 20
 *
 * @param Close Button Scale
 * @type number
 * @default 1
 *
 * @param Background Image
 * @default MenuBackground
 *
 * @param Background Fill Screen
 * @type boolean
 * @default true
 *
 * @param ClickOffsetX
 * @type number
 * @default 0
 *
 * @param ClickOffsetY
 * @type number
 * @default 0
 *
 * @param EnableForEnemies
 * @type boolean
 * @default false
 *
 * @help
 * A_GlossaryCore — базовый плагин глоссария. Содержит все параметры.
 * Остальные модули (Tabs, Hover, Battle, States, SRD) читают параметры отсюда.
 */

/*~struct~GlossaryData:
 * @param GlossaryType
 * @default 1
 * @type number
 *
 * @param CommandName
 * @default 用語辞典
 *
 * @param UseCategory
 * @default false
 * @type boolean
 *
 * @param CommandSwitchId
 * @default 0
 * @type switch
 *
 * @param BackPicture
 * @default
 * @require 1
 * @dir img/pictures/
 * @type file
 *
 * @param SelectAction
 * @default 0
 * @type select
 * @option 使用不可
 * @value 0
 * @option アイテム使用
 * @value 1
 * @option スイッチ設定
 * @value 2
 *
 * @param SelectSwitchId
 * @default 0
 * @type switch
 *
 * @param SelectVariableId
 * @default 0
 * @type variable
 *
 * @param ConfirmMessage
 * @default false
 * @type boolean
 *
 * @param ConfirmUse
 * @default 使う
 *
 * @param ConfirmNoUse
 * @default やめる
 *
 * @param ConfirmX
 * @default 0
 * @type number
 *
 * @param ConfirmY
 * @default 0
 * @type number
 *
 * @param GlossaryHelp
 * @default ゲーム中に登場する用語を解説しています。
 *
 * @param CategoryHelp
 * @default カテゴリを選択してください。
 *
 * @param ConfirmHelp
 * @default
 *
 * @param UsingHelp
 * @default
 *
 * @param CompleteView
 * @default false
 * @type boolean
 *
 * @param CompleteMessage
 * @default 収集率 \c[2]%1\c[0] ％
 *
 * @param ShowingItemNumber
 * @default false
 * @type boolean
 *
 * @param UsableDefault
 * @default true
 * @type boolean
 *
 * @param UseItemHistory
 * @default false
 * @type boolean
 *
 * @param GlossaryListWidth
 * @default 240
 * @type number
 *
 * @param VisibleItemNotYet
 * @default
 *
 * @param HideIcon
 * @default false
 * @type boolean
 */

function Scene_Glossary() { this.initialize.apply(this, arguments); }
function Window_GlossaryCategory() { this.initialize.apply(this, arguments); }
function Window_GlossaryList() { this.initialize.apply(this, arguments); }
function Window_GlossaryConfirm() { this.initialize.apply(this, arguments); }
function Window_Glossary() { this.initialize.apply(this, arguments); }
function Window_GlossaryComplete() { this.initialize.apply(this, arguments); }

(function() {
    'use strict';
    var metaTagPrefix = 'SG';

    var getMetaValue = function(object, name) {
        var metaTagName = metaTagPrefix + (name ? name : '');
        return object.meta.hasOwnProperty(metaTagName) ? object.meta[metaTagName] : undefined;
    };

    var getMetaValues = function(object, names, index) {
        var footer = index > 0 ? String(index + 1) : '';
        if (!Array.isArray(names)) return getMetaValue(object, names + footer);
        for (var i = 0, n = names.length; i < n; i++) {
            var value = getMetaValue(object, names[i] + footer);
            if (value !== undefined) return value;
        }
        return undefined;
    };

    var getArgNumber = function(arg, min, max) {
        if (arguments.length < 2) min = -Infinity;
        if (arguments.length < 3) max = Infinity;
        return convertEscapeCharactersAndParse(arg, true).clamp(min, max);
    };

    var getArgBoolean = function(arg) {
        return arg.toUpperCase() === 'ON' || arg.toUpperCase() === 'TRUE';
    };

    var getArgString = function(arg, upperFlg) {
        if (arg !== String(arg)) return arg;
        arg = convertEscapeCharactersAndParse(arg, false);
        return upperFlg ? arg.toUpperCase() : arg;
    };

    var convertEscapeCharactersAndParse = function(text, toNumber) {
        if (text === null || text === undefined) text = toNumber ? '0' : '';
        if (SceneManager._scene._windowLayer) {
            var winObj = SceneManager._scene._windowLayer.children[0];
            text = winObj.convertEscapeCharacters(text);
        } else {
            text = convertEscapeCharacters(text);
        }
        return toNumber ? parseFloat(text) : text;
    };

    var convertEscapeCharacters = function(text) {
        text = text.replace(/\\/g, '\x1b');
        text = text.replace(/\x1b\x1b/g, '\\');
        text = text.replace(/\x1bV\[(\d+)]/gi, function() { return $gameVariables.value(parseInt(arguments[1])); });
        text = text.replace(/\x1bV\[(\d+)]/gi, function() { return $gameVariables.value(parseInt(arguments[1])); });
        text = text.replace(/\x1bN\[(\d+)]/gi, function() { return this.actorName(parseInt(arguments[1])); }.bind(this));
        text = text.replace(/\x1bP\[(\d+)]/gi, function() { return this.partyMemberName(parseInt(arguments[1])); }.bind(this));
        text = text.replace(/\x1bG/gi, TextManager.currencyUnit);
        return text;
    };

    var createPluginParameter = function(pluginName) {
        var paramReplacer = function(key, value) {
            if (value === 'null') return value;
            if (value[0] === '"' && value[value.length - 1] === '"') return value;
            try { return JSON.parse(value); } catch (e) { return value; }
        };
        var parameter = JSON.parse(JSON.stringify(PluginManager.parameters(pluginName), paramReplacer));
        PluginManager.setParameters(pluginName, parameter);
        return parameter;
    };

    var param = createPluginParameter('A_GlossaryCore');
    if (!param.GlossaryInfo) param.GlossaryInfo = [];
    if (typeof param.IconScale === 'undefined') param.IconScale = 1.0;
    else param.IconScale = parseFloat(param.IconScale) || 1.0;

    //=============================================================================
    // Game_Interpreter
    //=============================================================================
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.apply(this, arguments);
        this.pluginCommandSceneGlossary(command, args);
    };

    Game_Interpreter.prototype.pluginCommandSceneGlossary = function(command, args) {
        switch (command.toUpperCase()) {
            case 'GLOSSARY_CALL':
            case '用語集画面の呼び出し':
                $gameParty.clearGlossaryIndex();
                $gameParty.setSelectedGlossaryType(getArgNumber(args[0], 1));
                if (args[1]) {
                    var index = $gameParty.setGlossaryCategoryIndexByName(args[1]);
                    if (index >= 0) $gameParty.setGlossaryListIndex(getArgNumber(args[2]) || 0);
                }
                SceneManager.push(Scene_Glossary);
                break;
            case 'GLOSSARY_GAIN_ALL':
            case '用語集全取得': $gameParty.gainGlossaryAll(); break;
            case 'GLOSSARY_LOSE_ALL':
            case '用語集全破棄': $gameParty.loseGlossaryAll(); break;
            case 'GLOSSARY_BACK':
            case '用語集画面に戻る':
                if (args[0]) $gameParty.setSelectedGlossaryType(getArgNumber(args[0], 1));
                SceneManager.push(Scene_Glossary);
                break;
            case 'GLOSSARY_ITEM_CHANGE_CATEGORY':
            case '用語アイテムのカテゴリ変更':
                $gameParty.changeGlossaryCategory(getArgNumber(args[0], 1), args[1]); break;
            case 'GLOSSARY_ITEM_CHANGE_USABLE':
            case '用語アイテムの使用禁止':
                $gameParty.changeGlossaryItemUsable(getArgNumber(args[0], 1), getArgBoolean(args[1])); break;
        }
    };

    //=============================================================================
    // DataManager
    //=============================================================================
    DataManager.getItemTypeCode = function(item) {
        if (this.isItem(item)) return 0;
        else if (this.isWeapon(item)) return 1;
        else if (this.isArmor(item)) return 2;
        else return 3;
    };

    //=============================================================================
    // Game_Message
    //=============================================================================
    var _Game_Message_clear = Game_Message.prototype.clear;
    Game_Message.prototype.clear = function() {
        _Game_Message_clear.call(this);
        this._isStartBattleMessage = false;
    };
    Game_Message.prototype.startBattleMessage = function() { this._isStartBattleMessage = true; };
    Game_Message.prototype.isStartBattleMessage = function() { return this._isStartBattleMessage; };

    //=============================================================================
    // Game_System
    //=============================================================================
    var _Game_System_onAfterLoad = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function() {
        _Game_System_onAfterLoad.apply(this, arguments);
        $gameParty.initAllItemHistory();
    };

    //=============================================================================
    // Game_Party
    //=============================================================================
    var _Game_Party_initAllItems = Game_Party.prototype.initAllItems;
    Game_Party.prototype.initAllItems = function() {
        _Game_Party_initAllItems.apply(this, arguments);
        this.initAllItemHistory();
    };

    Game_Party.prototype.initAllItemHistory = function() {
        this._itemHistory = this._itemHistory || {};
        this._weaponHistory = this._weaponHistory || {};
        this._armorHistory = this._armorHistory || {};
        this.items().concat(this.weapons()).concat(this.armors()).forEach(function(item) {
            this.gainItemHistory(item);
        }, this);
    };

    Game_Party.prototype.isGlossaryItem = function(item) {
        return item && getMetaValues(item, ['説明', 'Description']) !== undefined;
    };
    Game_Party.prototype.isGlossaryHiddenItem = function(item) {
        return this.isGlossaryItem(item) && item.itypeId > 2;
    };
    Game_Party.prototype.isSameGlossaryType = function(item) {
        var type = this.getSelectedGlossaryType();
        var itemType = getArgNumber(getMetaValues(item, ['種別', 'Type']));
        return type > 1 ? itemType === type : !itemType || itemType === type;
    };
    Game_Party.prototype.getGlossaryCategory = function(item) {
        var customCategory = this._customGlossaryCategoryList ? this._customGlossaryCategoryList[item.id] : undefined;
        return customCategory ? customCategory : getMetaValues(item, ['カテゴリ', 'Category']) || '';
    };
    Game_Party.prototype.getGlossaryCategoryList = function(item) {
        return this.getGlossaryCategory(item).split(',');
    };
    Game_Party.prototype.hasGlossary = function(item) {
        return this._glossarySetting.UseItemHistory ? this.hasItemHistory(item) : this.hasItem(item);
    };
    Game_Party.prototype.hasItemHistory = function(item) {
        return this.swapItemHash(this.hasItem.bind(this), [item]);
    };
    Game_Party.prototype.getAllGlossaryList = function(needTypeCheck, needHavingCheck, categoryName) {
        return $dataItems.concat($dataWeapons).concat($dataArmors).filter(function(item) {
            return item && this.isGlossaryItem(item) &&
                (!needTypeCheck || this.isSameGlossaryType(item)) &&
                (!needHavingCheck || this.hasGlossary(item)) &&
                (!categoryName || this.hasGlossaryCategory(item, categoryName));
        }.bind(this));
    };
    Game_Party.prototype.getAllHiddenGlossaryList = function() {
        return $dataItems.filter(function(item) {
            return item && this.isGlossaryHiddenItem(item);
        }.bind(this));
    };
    Game_Party.prototype.getHasGlossaryPercent = function(categoryName) {
        var hasCount = 0, allCount = 0;
        this.getAllGlossaryList(true, false, categoryName).forEach(function(item) {
            if (this.isNoCollect(item)) return;
            if (this.hasGlossary(item)) hasCount++;
            allCount++;
        }.bind(this));
        return allCount > 0 ? Math.floor(hasCount / allCount * 100) : 0;
    };
    Game_Party.prototype.isNoCollect = function(item) {
        return getMetaValues(item, ['収集対象外', 'NoCollect']) || this.isIndependentItem(item);
    };
    Game_Party.prototype.isIndependentItem = function(item) {
        return typeof Yanfly !== 'undefined' && Yanfly.Param && Yanfly.Param.ItemStartingId <= item.id;
    };
    Game_Party.prototype.getCompleteRate = function(categoryName, typeName) {
        if (!typeName) typeName = 1;
        this.setSelectedGlossaryType(typeName);
        return this.getHasGlossaryPercent(categoryName);
    };
    Game_Party.prototype.hasGlossaryCategory = function(item, categoryName) {
        return this.getGlossaryCategoryList(item).contains(categoryName);
    };
    Game_Party.prototype.getAllGlossaryCategory = function() {
        var list = [];
        var visibleNotYet = this.isUseGlossaryVisibleItemNotYet();
        this.getAllGlossaryList(true, !visibleNotYet, '').forEach(function(item) {
            this.getGlossaryCategoryList(item).forEach(function(category) {
                if (category && !list.contains(category)) list.push(category);
            }, this);
        }, this);
        return param.CategoryOrder.length > 0 ? list.sort(this._compareOrderGlossaryCategory.bind(this)) : list;
    };
    Game_Party.prototype._compareOrderGlossaryCategory = function(a, b) {
        var order = param.CategoryOrder;
        var orderLength = order.length + 1;
        var orderA = order.indexOf(a) + 1 || orderLength;
        var orderB = order.indexOf(b) + 1 || orderLength;
        return orderA - orderB;
    };
    Game_Party.prototype.gainGlossaryFromText = function(text, likeFlag) {
        this.getAllHiddenGlossaryList().forEach(function(item) {
            if (!this.hasItem(item) && this.isAutoGlossaryWord(item)) {
                if (likeFlag && !text.contains(item.name)) return;
                if (!likeFlag && text !== item.name) return;
                this.setAutoAdditionTrigger(item);
                this.gainGlossary(item);
            }
        }.bind(this));
    };
    Game_Party.prototype.setAutoAdditionTrigger = function(item) {
        if (param.SwitchAutoAdd > 0) $gameSwitches.setValue(param.SwitchAutoAdd, true);
        if (param.VariableAutoAdd > 0) $gameVariables.setValue(param.VariableAutoAdd, item.id);
    };
    Game_Party.prototype.isAutoGlossaryWord = function(item) {
        return !getMetaValues(item, ['手動', 'Manual']);
    };
    Game_Party.prototype.gainGlossaryAll = function() {
        this.getAllGlossaryList(false, false, '').forEach(function(item) {
            if (this.hasItem(item)) return;
            if (this.isGlossaryHiddenItem(item)) this.gainGlossary(item);
            else this.gainItemHistory(item);
        }.bind(this));
    };
    Game_Party.prototype.loseGlossaryAll = function() {
        this.getAllGlossaryList(false, false, '').forEach(function(item) {
            if (this.hasItem(item)) this.loseGlossary(item);
        }.bind(this));
    };
    Game_Party.prototype.gainGlossary = function(item) { this.gainItem(item, 1, false); };
    Game_Party.prototype.loseGlossary = function(item) { this.loseItem(item, this.maxItems(), false); };

    var _Game_Party_gainItem = Game_Party.prototype.gainItem;
    Game_Party.prototype.gainItem = function(item, amount, includeEquip) {
        _Game_Party_gainItem.apply(this, arguments);
        if (amount > 0) this.gainItemHistory(item);
    };

    Game_Party.prototype.gainItemHistory = function(item) {
        var container = this.itemHistoryContainer(item);
        if (container) container[item.id] = true;
    };
    Game_Party.prototype.itemHistoryContainer = function(item) {
        return this.swapItemHash(this.itemContainer.bind(this), [item]);
    };
    Game_Party.prototype.swapItemHash = function(caller, args) {
        var prevItems = this._items;
        var prevWeapons = this._weapons;
        var prevArmor = this._armors;
        this._items = this._itemHistory;
        this._weapons = this._weaponHistory;
        this._armors = this._armorHistory;
        var result = caller.apply(this, args);
        this._items = prevItems;
        this._weapons = prevWeapons;
        this._armors = prevArmor;
        return result;
    };
    Game_Party.prototype.setConfirmedGlossaryItem = function(item) {
        if (!this._confirmedGlossaryItems) this._confirmedGlossaryItems = [];
        if (!this.hasGlossary(item)) return false;
        if (!this._confirmedGlossaryItems.contains(item.id)) {
            this._confirmedGlossaryItems.push(item.id);
            return true;
        }
        return false;
    };
    Game_Party.prototype.isConfirmedGlossaryItem = function(item) {
        if (!this.hasGlossary(item)) return true;
        return this._confirmedGlossaryItems ? this._confirmedGlossaryItems.contains(item.id) : false;
    };
    Game_Party.prototype.setGlossaryCategoryIndex = function(index) {
        this.initGlossaryIndex();
        this._glossaryCategoryIndex[this.getSelectedGlossaryType()] = index;
    };
    Game_Party.prototype.setGlossaryCategoryIndexByName = function(name) {
        var list = this.getAllGlossaryCategory();
        var index = list.indexOf(name);
        if (index >= 0) this.setGlossaryCategoryIndex(index);
        return index;
    };
    Game_Party.prototype.getGlossaryCategoryIndex = function() {
        this.initGlossaryIndex();
        return this._glossaryCategoryIndex[this.getSelectedGlossaryType()];
    };
    Game_Party.prototype.setGlossaryListIndex = function(index) {
        this.initGlossaryIndex();
        this._glossaryListIndex[this.getSelectedGlossaryType()] = index;
    };
    Game_Party.prototype.getGlossaryListIndex = function() {
        this.initGlossaryIndex();
        return this._glossaryListIndex[this.getSelectedGlossaryType()];
    };
    Game_Party.prototype.clearGlossaryIndex = function() {
        var type = this.getSelectedGlossaryType();
        this.initGlossaryIndex();
        this._glossaryListIndex[type] = -1;
        this._glossaryCategoryIndex[type] = -1;
    };
    Game_Party.prototype.initGlossaryIndex = function() {
        if (!this._glossaryCategoryIndex) this._glossaryCategoryIndex = {};
        if (!this._glossaryListIndex) this._glossaryListIndex = {};
    };
    Game_Party.prototype.setSelectedGlossaryType = function(type, index) {
        this._selectedGlossaryType = this.setupGlossary(type, index);
    };
    Game_Party.prototype.setupGlossary = function(type, index) {
        var glossary = param.GlossaryInfo;
        if (glossary.length === 0) {
            var errMes = $gameSystem.isJapanese() ? '用語情報が設定されていません。パラメータで設定してください。' :
                'Glossary Info is empty. Please set plugin parameter.';
            throw new Error(errMes);
        }
        this._glossarySetting = glossary.filter(function(gi) { return gi.GlossaryType === type; })[0];
        if (!this._glossarySetting) this._glossarySetting = glossary[index] || glossary[0];
        return this._glossarySetting.GlossaryType;
    };
    Game_Party.prototype.getSelectedGlossaryType = function() { return this._selectedGlossaryType || 0; };
    Game_Party.prototype.isUseGlossaryCategory = function() { return this._glossarySetting.UseCategory; };
    Game_Party.prototype.getGlossaryBackPicture = function() { return this._glossarySetting.BackPicture; };
    Game_Party.prototype.getGlossarySelectAction = function() { return this._glossarySetting.SelectAction; };
    Game_Party.prototype.setGlossarySelectSwitchValue = function(value) {
        $gameSwitches.setValue(this._glossarySetting.SelectSwitchId, value);
    };
    Game_Party.prototype.setGlossarySelectVariableValue = function(itemId) {
        $gameVariables.setValue(this._glossarySetting.SelectVariableId, itemId);
    };
    Game_Party.prototype.isUseGlossaryConfirm = function() { return this._glossarySetting.ConfirmMessage; };
    Game_Party.prototype.getGlossaryConfirmMessages = function() {
        return [this._glossarySetting.ConfirmUse, this._glossarySetting.ConfirmNoUse];
    };
    Game_Party.prototype.getGlossaryConfirmPosition = function() {
        return { x: this._glossarySetting.ConfirmX || 0, y: this._glossarySetting.ConfirmY || 0 };
    };
    Game_Party.prototype.getGlossaryHelpMessages = function() {
        var s = this._glossarySetting;
        return [s.GlossaryHelp, s.CategoryHelp, s.ConfirmHelp, s.UsingHelp];
    };
    Game_Party.prototype.isUseGlossaryComplete = function() { return this._glossarySetting.CompleteView; };
    Game_Party.prototype.getGlossaryCompleteMessage = function() { return this._glossarySetting.CompleteMessage; };
    Game_Party.prototype.isUseGlossaryItemNumber = function() { return this._glossarySetting.ShowingItemNumber; };
    Game_Party.prototype.isUseGlossaryVisibleItemNotYet = function() { return !!this._glossarySetting.VisibleItemNotYet; };
    Game_Party.prototype.getTextItemNotYet = function() { return this._glossarySetting.VisibleItemNotYet; };
    Game_Party.prototype.changeGlossaryCategory = function(itemId, newCategory) {
        if (!this._customGlossaryCategoryList) this._customGlossaryCategoryList = [];
        this._customGlossaryCategoryList[itemId] = newCategory;
    };
    Game_Party.prototype.changeGlossaryItemUsable = function(itemId, usable) {
        if (!this._customGlossaryUsableList) this._customGlossaryUsableList = [];
        this._customGlossaryUsableList[itemId] = usable;
    };
    Game_Party.prototype.isUsableGlossaryItem = function(itemId) {
        var usable = this._customGlossaryUsableList ? this._customGlossaryUsableList[itemId] : undefined;
        return usable !== undefined ? usable : this._glossarySetting.UsableDefault;
    };
    Game_Party.prototype.getGlossaryListWidth = function() { return this._glossarySetting.GlossaryListWidth || 160; };
    Game_Party.prototype.isHideGlossaryIcon = function() { return this._glossarySetting.HideIcon; };

    //=============================================================================
    // Game_Troop
    //=============================================================================
    Game_Troop.prototype.addEnemyGlossary = function() {
        this.deadMembers().forEach(function(enemy) {
            $gameParty.gainGlossaryFromText(enemy.originalName(), false);
        });
    };

    var _BattleManager_makeRewards = BattleManager.makeRewards;
    BattleManager.makeRewards = function() {
        _BattleManager_makeRewards.apply(this, arguments);
        if (param.AutoAdditionEnemy) $gameTroop.addEnemyGlossary();
    };

    var _BattleManager_displayStartMessages = BattleManager.displayStartMessages;
    BattleManager.displayStartMessages = function() {
        $gameMessage.startBattleMessage();
        _BattleManager_displayStartMessages.apply(this, arguments);
    };

    //=============================================================================
    // Scene_Menu
    //=============================================================================
    Scene_Menu.isVisibleGlossaryCommand = function(index) {
        var gi = param.GlossaryInfo[index];
        if (!gi || !gi.CommandName) return false;
        return !gi.CommandSwitchId || $gameSwitches.value(gi.CommandSwitchId);
    };

    var _Scene_Menu_createCommandWindow = Scene_Menu.prototype.createCommandWindow;
    Scene_Menu.prototype.createCommandWindow = function() {
        _Scene_Menu_createCommandWindow.apply(this, arguments);
        for (var i = 0; i < param.GlossaryInfo.length; i++) {
            if (Scene_Menu.isVisibleGlossaryCommand(i)) {
                this._commandWindow.setHandler('glossary' + String(i + 1), this.commandGlossary.bind(this, null, i));
            }
        }
    };

    Scene_Menu.prototype.commandGlossary = function(type, typeIndex) {
        $gameParty.clearGlossaryIndex();
        $gameParty.setSelectedGlossaryType(type, typeIndex);
        SceneManager.push(Scene_Glossary);
    };

    //=============================================================================
    // Window_MenuCommand
    //=============================================================================
    var _Window_MenuCommand_addOriginalCommands = Window_MenuCommand.prototype.addOriginalCommands;
    Window_MenuCommand.prototype.addOriginalCommands = function() {
        _Window_MenuCommand_addOriginalCommands.apply(this, arguments);
        param.GlossaryInfo.forEach(function(gi, index) {
            var glossaryName = gi.CommandName;
            if (Scene_Menu.isVisibleGlossaryCommand(index)) {
                if (typeof TranslationManager !== 'undefined' && typeof TranslationManager.translateIfNeed === 'function') {
                    TranslationManager.translateIfNeed(glossaryName, function(t) { glossaryName = t; });
                }
                this.addCommand(glossaryName, 'glossary' + String(index + 1), this.isGlossaryEnabled(index));
            }
        }, this);
    };
    Window_MenuCommand.prototype.isGlossaryEnabled = function() { return true; };

    //=============================================================================
    // Window_EventItem / Window_BattleItem
    //=============================================================================
    var _Window_EventItem_includes = Window_EventItem.prototype.includes;
    Window_EventItem.prototype.includes = function(item) {
        return _Window_EventItem_includes.apply(this, arguments) && !$gameParty.isGlossaryHiddenItem(item);
    };

    var _Window_BattleItem_includes = Window_BattleItem.prototype.includes;
    Window_BattleItem.prototype.includes = function(item) {
        return _Window_BattleItem_includes.apply(this, arguments) && !$gameParty.isGlossaryHiddenItem(item);
    };

    //=============================================================================
    // Window_Message / Window_ScrollText
    //=============================================================================
    var _Window_Message_startMessage = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function() {
        _Window_Message_startMessage.apply(this, arguments);
        if (param.AutoAddition) $gameParty.gainGlossaryFromText(this.convertEscapeCharacters(this._textState.text), !$gameMessage.isStartBattleMessage());
    };

    var _Window_ScrollText_startMessage = Window_ScrollText.prototype.startMessage;
    Window_ScrollText.prototype.startMessage = function() {
        _Window_ScrollText_startMessage.apply(this, arguments);
        if (param.AutoAddition) $gameParty.gainGlossaryFromText(this.convertEscapeCharacters(this._text), true);
    };

    //=============================================================================
    // Window_Base
    //=============================================================================
    Window_Base.prototype.drawTextExIfNeed = function(text, x, y, maxWidth, align) {
        if (text.match(/\\/)) {
            if (align && align !== 'left') {
                var width = this.drawTextEx(text, x, -this.lineHeight());
                x += maxWidth - width / (align === 'center' ? 2 : 1);
            }
            this.drawTextEx(text, x, y);
        } else {
            this.drawText(text, x, y, maxWidth, align);
        }
    };
    Window_Base.prototype.setFramelessDesign = function() {
        if (param.FramelessDesign) { this.backOpacity = 0; this.opacity = 0; }
    };

    //=============================================================================
    // Window_Selectable
    //=============================================================================
    Window_Selectable.prototype.activateAndShow = function() { this.activate(); this.show(); };
    Window_Selectable.prototype.deactivateAndHide = function() { this.deactivate(); this.hide(); };

    //=============================================================================
    // Scene_Glossary
    //=============================================================================
    Scene_Glossary.prototype = Object.create(Scene_ItemBase.prototype);
    Scene_Glossary.prototype.constructor = Scene_Glossary;

    Scene_Glossary.prototype.create = function() {
        Scene_ItemBase.prototype.create.call(this);
        this.createHelpWindow();
        this.createGlossaryWindow();
        this.createGlossaryListWindow();
        this.createGlossaryCategoryWindow();
        this.createGlossaryCompleteWindow();
        this.createConfirmWindow();
        this.createActorWindow();
        this.setInitActivateWindow();
    };
    Scene_Glossary.prototype.createHelpWindow = function() {
        Scene_MenuBase.prototype.createHelpWindow.apply(this, arguments);
        this._helpTexts = $gameParty.getGlossaryHelpMessages();
        this.updateHelp('');
        this._helpWindow.setFramelessDesign();
    };
    Scene_Glossary.prototype.createGlossaryWindow = function() {
        this._glossaryWindow = new Window_Glossary($gameParty.getGlossaryListWidth(), this._helpWindow.height);
        this.addWindow(this._glossaryWindow);
    };
    Scene_Glossary.prototype.createGlossaryListWindow = function() {
        this._glossaryListWindow = new Window_GlossaryList(this._glossaryWindow);
        this._glossaryListWindow.setHandler('cancel', this.onCancelGlossaryList.bind(this));
        this._itemWindow = this._glossaryListWindow;
        this.addWindow(this._glossaryListWindow);
    };
    Scene_Glossary.prototype.createGlossaryCategoryWindow = function() {
        this._glossaryCategoryWindow = new Window_GlossaryCategory(this._glossaryListWindow);
        this._glossaryCategoryWindow.setHandler('cancel', this.escapeScene.bind(this));
        this._glossaryCategoryWindow.setHandler('select', this.refreshCompleteWindow.bind(this));
        this._glossaryCategoryWindow.setHandler('ok', this.onOkGlossaryCategory.bind(this));
        this.addWindow(this._glossaryCategoryWindow);
    };
    Scene_Glossary.prototype.createConfirmWindow = function() {
        this._confirmWindow = new Window_GlossaryConfirm(this._glossaryListWindow);
        this._confirmWindow.setHandler('cancel', this.onItemCancel.bind(this));
        this._confirmWindow.setHandler('use', this.onItemOk.bind(this));
        this._confirmWindow.setHandler('noUse', this.onItemCancel.bind(this));
        this.addChild(this._confirmWindow);
    };
    Scene_Glossary.prototype.createGlossaryCompleteWindow = function() {
        this._glossaryCompleteWindow = new Window_GlossaryComplete(this._glossaryListWindow);
        if (!$gameParty.isUseGlossaryComplete()) this._glossaryCompleteWindow.hide();
        this.addWindow(this._glossaryCompleteWindow);
    };
    Scene_Glossary.prototype.createBackground = function() {
        var pictureName = this.getBackPictureName();
        if (pictureName) {
            if (param.ThroughBackPicture) Scene_ItemBase.prototype.createBackground.apply(this, arguments);
            var sprite = new Sprite();
            sprite.bitmap = ImageManager.loadPicture(pictureName, 0);
            sprite.bitmap.addLoadListener(function() {
                sprite.scale.x = Graphics.boxWidth / sprite.width;
                sprite.scale.y = Graphics.boxHeight / sprite.height;
            }.bind(this));
            this._backgroundSprite = sprite;
            this.addChild(this._backgroundSprite);
        } else {
            Scene_ItemBase.prototype.createBackground.apply(this, arguments);
        }
    };
    Scene_Glossary.prototype.getBackPictureName = function() { return $gameParty.getGlossaryBackPicture(); };
    Scene_Glossary.prototype.updateHelp = function(helpText) {
        if (this._helpTexts[0]) {
            if (typeof TranslationManager !== 'undefined') {
                TranslationManager.getTranslatePromise(helpText).then(function(t) {
                    this._helpWindow.setText(t.replace(/\\n/g, '\n'));
                }.bind(this));
            } else {
                this._helpWindow.setText(helpText.replace(/\\n/g, '\n'));
            }
        } else {
            this._helpWindow.visible = false;
            this._helpWindow.height = 0;
        }
    };
    Scene_Glossary.prototype.setInitActivateWindow = function() {
        var clearIndex = !($gameParty.getGlossaryListIndex() >= 0);
        if ($gameParty.isUseGlossaryCategory() && clearIndex) this.activateCategoryWindow(clearIndex);
        else { this.activateListWindow(clearIndex); this._glossaryListWindow.selectLastIndex(); }
    };
    Scene_Glossary.prototype.onOkGlossaryCategory = function() { this.activateListWindow(true); };
    Scene_Glossary.prototype.onOkGlossaryList = function() {
        if ($gameParty.isUseGlossaryConfirm()) this.activateConfirmWindow();
        else this.onItemOk();
    };
    Scene_Glossary.prototype.onItemOk = function() {
        this._confirmWindow.hide();
        this._confirmWindow.deactivate();
        var action = $gameParty.getGlossarySelectAction();
        $gameParty.setGlossarySelectVariableValue(this.item().id);
        $gameParty.setGlossarySelectSwitchValue(true);
        if (action === 1) { $gameParty.setLastItem(this.item()); this.determineItem(); }
        else this.activateListWindow();
        if (this._helpTexts[3]) this.updateHelp(this._helpTexts[3]);
    };
    Scene_Glossary.prototype.onItemCancel = function() {
        $gameParty.setGlossarySelectVariableValue(-1);
        $gameParty.setGlossarySelectSwitchValue(false);
        this.updateHelp(this._helpTexts[0]);
        this.activateListWindow();
    };
    Scene_Glossary.prototype.playSeForItem = function() { SoundManager.playUseItem(); };
    Scene_Glossary.prototype.isCursorLeft = function() { return true; };
    Scene_Glossary.prototype.user = Scene_Item.prototype.user;
    Scene_Glossary.prototype.onCancelGlossaryList = function() {
        if ($gameParty.isUseGlossaryCategory()) this.activateCategoryWindow(false);
        else this.escapeScene();
    };
    Scene_Glossary.prototype.activateCategoryWindow = function(indexInit) {
        this._glossaryCategoryWindow.activateAndShow();
        if (indexInit) this._glossaryCategoryWindow.select(0);
        this._glossaryListWindow.deactivateAndHide();
        this._glossaryListWindow.deselect();
        this.refreshCompleteWindow();
        this._confirmWindow.deactivateAndHide();
        this.updateHelp(this._helpTexts[1]);
    };
    Scene_Glossary.prototype.activateListWindow = function(indexInit) {
        this._glossaryListWindow.setItemHandler(this.onOkGlossaryList.bind(this));
        this._glossaryListWindow.refresh();
        this._glossaryListWindow.activateAndShow();
        if (indexInit) this._glossaryListWindow.select(0);
        this._glossaryCategoryWindow.deactivateAndHide();
        this.refreshCompleteWindow();
        this._confirmWindow.deactivateAndHide();
        this.updateHelp(this._helpTexts[0]);
    };
    Scene_Glossary.prototype.activateConfirmWindow = function() {
        this._glossaryListWindow.deactivate();
        this._confirmWindow.updatePlacement();
        this._confirmWindow.select(0);
        this._confirmWindow.activateAndShow();
        if (this._helpTexts[2]) this.updateHelp(this._helpTexts[2]);
    };
    Scene_Glossary.prototype.escapeScene = function() { this.popScene(); };
    Scene_Glossary.prototype.refreshCompleteWindow = function() {
        if (this._glossaryCompleteWindow.visible) this._glossaryCompleteWindow.refresh();
    };

    //=============================================================================
    // Window_GlossaryCategory
    //=============================================================================
    Window_GlossaryCategory.prototype = Object.create(Window_Selectable.prototype);
    Window_GlossaryCategory.prototype.constructor = Window_GlossaryCategory;

    Window_GlossaryCategory.prototype.initialize = function(glWindow) {
        this._glossaryListWindow = glWindow;
        Window_Selectable.prototype.initialize.call(this, glWindow.x, glWindow.y, glWindow.width, glWindow.height);
        this._data = null;
        this.refresh();
        this.selectLastIndex();
        this.setFramelessDesign();
    };
    Window_GlossaryCategory.prototype.selectLastIndex = function() {
        var lastIndex = $gameParty.getGlossaryCategoryIndex();
        if (lastIndex >= 0) this.select(Math.min(lastIndex, this.maxItems() - 1));
    };
    Window_GlossaryCategory.prototype.maxItems = function() { return this._data ? this._data.length : 1; };
    Window_GlossaryCategory.prototype.item = function() {
        var index = this.index();
        return this._data && index >= 0 ? this._data[index] : null;
    };
    Window_GlossaryCategory.prototype.isCurrentItemEnabled = function() { return !!this.item(); };
    Window_GlossaryCategory.prototype.makeItemList = function() { this._data = $gameParty.getAllGlossaryCategory(); };
    Window_GlossaryCategory.prototype.select = function(index) {
        Window_Selectable.prototype.select.apply(this, arguments);
        this._glossaryListWindow.setGlossaryOnly(this.item());
        if (index >= 0) { $gameParty.setGlossaryCategoryIndex(index); this.callHandler('select'); }
    };
    Window_GlossaryCategory.prototype.refresh = function() {
        this.makeItemList();
        this.createContents();
        this.drawAllItems();
    };
    Window_GlossaryCategory.prototype.drawItem = function(index) {
        var text = this._data[index];
        if (text) {
            var rect = this.itemRect(index);
            this.drawTextExIfNeed(text, rect.x + this.textPadding(), rect.y, rect.width - this.textPadding());
        }
    };

    //=============================================================================
    // Window_GlossaryList
    //=============================================================================
    Window_GlossaryList.prototype = Object.create(Window_ItemList.prototype);
    Window_GlossaryList.prototype.constructor = Window_GlossaryList;

    Window_GlossaryList.prototype.initialize = function(gWindow) {
        this._glossaryWindow = gWindow;
        var height = gWindow.height;
        if ($gameParty.isUseGlossaryComplete()) height -= this.lineHeight() + this.standardPadding() * 2;
        var width = $gameParty.getGlossaryListWidth();
        Window_ItemList.prototype.initialize.call(this, 0, gWindow.y, width, height);
        this.refresh();
        this.selectLastIndex();
        this.setFramelessDesign();
    };
    Window_GlossaryList.prototype.selectLastIndex = function() {
        var lastIndex = $gameParty.getGlossaryListIndex();
        if (lastIndex >= 0) this.select(Math.min(lastIndex, this.maxItems() - 1));
    };
    Window_GlossaryList.prototype.maxCols = function() { return 1; };
    Window_GlossaryList.prototype.numberWidth = function() {
        return this.needsNumber() ? Window_ItemList.prototype.numberWidth.apply(this, arguments) : 0;
    };
    Window_GlossaryList.prototype.needsNumber = function() { return $gameParty.isUseGlossaryItemNumber(); };
    Window_GlossaryList.prototype.drawIcon = function(iconIndex, x, y) {
        var scale = param.IconScale;
        var pw = Window_Base._iconWidth;
        var ph = Window_Base._iconHeight;
        var sx = (iconIndex % 16) * pw;
        var sy = Math.floor(iconIndex / 16) * ph;
        var dw = Math.floor(pw * scale);
        var dh = Math.floor(ph * scale);
        var dx = Math.floor(x + (pw - dw) / 2);
        var dy = Math.floor(y + (this.lineHeight() - dh) / 2);
        var bitmap = ImageManager.loadSystem('IconSet');
        this.contents.blt(bitmap, sx, sy, pw, ph, dx, dy, dw, dh);
    };
    Window_GlossaryList.prototype.lineHeight = function() {
        var scale = param.IconScale;
        if (scale > 1.0) return Window_Base.prototype.lineHeight.call(this) * scale;
        return Window_Base.prototype.lineHeight.call(this);
    };
    Window_GlossaryList.prototype.drawItemName = function(item, x, y, width) {
        if (!item) return;
        var iconBoxWidth = this.isShowIcon(item) ? Window_Base._iconWidth * param.IconScale + 4 : 0;
        var name;
        if ($gameParty.hasGlossary(item)) {
            if (iconBoxWidth > 0) this.drawIcon(item.iconIndex, x + 2, y);
            name = item.name;
        } else name = $gameParty.getTextItemNotYet();
        this.setGlossaryColor(item);
        this.drawTextExIfNeed(name, x + iconBoxWidth, y, width - iconBoxWidth);
        this.changePaintOpacity(1);
        this.resetTextColor();
    };
    Window_GlossaryList.prototype.isShowIcon = function(item) {
        return item.iconIndex > 0 && !$gameParty.isHideGlossaryIcon();
    };
    Window_GlossaryList.prototype.setGlossaryColor = function(item) {
        this.changePaintOpacity(this.isEnabled(item));
        this.changeTextColor(this.textColor(this.getGlossaryColorIndex(item)));
    };
    Window_GlossaryList.prototype.getGlossaryColorIndex = function(item) {
        if (!$gameParty.isConfirmedGlossaryItem(item)) return param.NewGlossaryColor;
        var colorChange = getMetaValues(item, ['TextColorChange', 'テキスト色変化']);
        if (colorChange) {
            var switchId = getArgNumber(colorChange.split(',')[0], 0);
            if ($gameSwitches.value(switchId)) return getArgNumber(colorChange.split(',')[1], 0);
        }
        return 0;
    };
    Window_GlossaryList.prototype.isEnabled = function(item) {
        if (!$gameParty.hasGlossary(item)) return false;
        if (!this.canItemUse()) return true;
        if (!$gameParty.isUsableGlossaryItem(item.id)) return false;
        var action = $gameParty.getGlossarySelectAction();
        return action === 1 ? Window_ItemList.prototype.isEnabled.call(this, item) : true;
    };
    Window_GlossaryList.prototype.includes = function(item) {
        if ($gameParty.isIndependentItem(item)) return false;
        return $gameParty.isGlossaryItem(item) && this.isCategoryMatch(item) && $gameParty.isSameGlossaryType(item);
    };
    Window_GlossaryList.prototype.isCategoryMatch = function(item) {
        return !$gameParty.isUseGlossaryCategory() || $gameParty.hasGlossaryCategory(item, this._category);
    };
    Window_GlossaryList.prototype.select = function(index) {
        var prevItem = this.item();
        if (prevItem) {
            var result = $gameParty.setConfirmedGlossaryItem(prevItem);
            if (result) this.drawItem(this._index);
        }
        Window_ItemList.prototype.select.apply(this, arguments);
        if (this.item() && prevItem !== this.item()) this._glossaryWindow.refreshPage(this.item(), this.index());
        else if (!this.item()) this._glossaryWindow.clearItem();
        if (index >= 0) $gameParty.setGlossaryListIndex(index);
    };
    Window_GlossaryList.prototype.cursorRight = function(wrap) { this._glossaryWindow.cursorRight(wrap); };
    Window_GlossaryList.prototype.cursorLeft = function(wrap) { this._glossaryWindow.cursorLeft(wrap); };
    Window_GlossaryList.prototype.getCategory = function() { return this._category !== 'none' ? this._category : null; };
    Window_GlossaryList.prototype.makeItemList = function() {
        this._data = this.getItemList().filter(function(item) {
            var isInclude = this.includes(item);
            if (isInclude) item.sortOrder = getArgNumber(getMetaValues(item, ['Order', '表示順'])) || item.id;
            return isInclude;
        }, this).sort(this.compareOrder);
    };
    Window_GlossaryList.prototype.compareOrder = function(itemA, itemB) {
        return DataManager.getItemTypeCode(itemA) - DataManager.getItemTypeCode(itemB) ||
            itemA.sortOrder - itemB.sortOrder || itemA.id - itemB.id;
    };
    Window_GlossaryList.prototype.getItemList = function() {
        var visibleNotYet = $gameParty.isUseGlossaryVisibleItemNotYet();
        return $gameParty.getAllGlossaryList(true, !visibleNotYet, this._category);
    };
    Window_GlossaryList.prototype.canItemUse = function() {
        var action = $gameParty.getGlossarySelectAction();
        return action > 0 && !param.CategoryUnusable.contains(this._category);
    };
    Window_GlossaryList.prototype.removeHandler = function(symbol) { delete this._handlers[symbol]; };
    Window_GlossaryList.prototype.setItemHandler = function(handler) {
        if (this.canItemUse()) this.setHandler('ok', handler);
        else this.removeHandler('ok');
    };
    Window_GlossaryList.prototype.setGlossaryOnly = function(category) { this._category = category; };
    Window_GlossaryList.prototype.drawEquippedActor = function() {};

    //=============================================================================
    // Window_GlossaryConfirm
    //=============================================================================
    Window_GlossaryConfirm.prototype = Object.create(Window_Command.prototype);
    Window_GlossaryConfirm.prototype.constructor = Window_GlossaryConfirm;

    Window_GlossaryConfirm.prototype.initialize = function(listWindow) {
        this._listWindow = listWindow;
        Window_Command.prototype.initialize.call(this, 0, 0);
    };
    Window_GlossaryConfirm.prototype.windowWidth = function() { return 120; };
    Window_GlossaryConfirm.prototype.updatePlacement = function() {
        this.x = this._listWindow.x + 64;
        var line = this._listWindow.index() - this._listWindow.topRow();
        if (line >= this._listWindow.maxPageRows() - 2) line -= 3;
        this.y = this._listWindow.y + line * this._listWindow.itemHeight() + 32;
        var pos = $gameParty.getGlossaryConfirmPosition();
        if (pos.x !== 0) this.x = pos.x;
        if (pos.y !== 0) this.y = pos.y;
    };
    Window_GlossaryConfirm.prototype.makeCommandList = function() {
        var m = $gameParty.getGlossaryConfirmMessages();
        this.addCommand(m[0], 'use');
        this.addCommand(m[1], 'noUse');
    };

    //=============================================================================
    // Window_GlossaryComplete
    //=============================================================================
    Window_GlossaryComplete.prototype = Object.create(Window_Base.prototype);
    Window_GlossaryComplete.prototype.constructor = Window_GlossaryComplete;

    Window_GlossaryComplete.prototype.initialize = function(listWindow) {
        var x = listWindow.x;
        var y = listWindow.y + listWindow.height;
        var width = listWindow.width;
        var height = Graphics.boxHeight - y;
        this._listWindow = listWindow;
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.setFramelessDesign();
    };
    Window_GlossaryComplete.prototype.clear = function() { this.contents.clear(); };
    Window_GlossaryComplete.prototype.refresh = function() {
        this.clear();
        var percent = $gameParty.getHasGlossaryPercent(this._listWindow.getCategory());
        this.drawTextEx($gameParty.getGlossaryCompleteMessage().format(percent.padZero(3)), 0, 0);
    };

    //=============================================================================
    // Window_Glossary (база)
    //=============================================================================
    Window_Glossary.prototype = Object.create(Window_Base.prototype);
    Window_Glossary.prototype.constructor = Window_Glossary;

    Window_Glossary.effectCodeDesc = {
        11: 'HP回復', 12: 'MP回復', 13: 'TP回復',
        21: 'ステート付与', 22: 'ステート解除',
        31: '強化', 32: '弱体', 33: '強化の解除', 34: '弱体の解除',
        41: '特殊効果', 42: '成長', 43: 'スキル習得', 44: 'コモンイベント'
    };
    Window_Glossary._paramNames = ['MHP','MMP','ATK','DEF','MAG','MDF','AGI','LUK'];

    Window_Glossary.prototype.initialize = function(x, y) {
        var height = Graphics.boxHeight - y;
        var width = Graphics.boxWidth - x;
        this._maxPages = 1;
        this._itemData = null;
        this._pageIndex = 0;
        this._enemy = null;
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.setFramelessDesign();
    };
    Window_Glossary.prototype.standardFontSize = function() {
        return param.FontSize ? param.FontSize : Window_Base.prototype.standardFontSize();
    };
    Window_Glossary.prototype.calcMaxPages = function(index) {
        var exist = this.isViewablePage(index) && (!!this.getPictureName(index) || !!this.getDescription(index));
        return (exist && index < 100) ? this.calcMaxPages(index + 1) : index;
    };
    Window_Glossary.prototype.getPictureName = function(index) {
        return this.getMetaContents(['ピクチャ', 'Picture'], index);
    };
    Window_Glossary.prototype.getEnemyData = function(index) {
        var id = this.getMetaContents(['敵キャラ', 'Enemy'], index);
        var enemy;
        if (id === true) {
            var optEnemy = $dataEnemies.filter(function(e) {
                return e && e.name === this._itemData.name;
            }, this);
            enemy = optEnemy.length > 0 ? optEnemy[0] : null;
        } else enemy = $dataEnemies[parseInt(id)] || null;
        if (!this._enemy) this._enemy = enemy;
        return enemy;
    };
    Window_Glossary.prototype.getPlusPictureData = function(imageIndex, index) {
        return this.getMetaContents(['追加' + imageIndex + 'ピクチャ', 'Plus' + imageIndex + 'Picture'], index);
    };
    Window_Glossary.prototype.getDescription = function(index) {
        var description = this.getMetaContents(['説明', 'Description'], index);
        if (!description) return '';
        var data = this._itemData;
        description = description.replace(/\x1bEFFECT_TYPE\[(\d+)]/gi, function() {
            var code = data.effects[parseInt(arguments[1])].code;
            return Window_Glossary.effectCodeDesc[code];
        }.bind(this));
        description = description.replace(/\x1bDATA\[(\w+)]/gi, function() { return data[arguments[1]]; }.bind(this));
        description = description.replace(/\x1bSCRIPT{(.+?)}/gi, function() { return eval(arguments[1]); }.bind(this));
        description = description.replace(/\x1bCOMMON\[(\d+)]/gi, function() {
            this._itemData = $dataItems[parseInt(arguments[1])];
            return this.getCommonDescription();
        }.bind(this));
        this._itemData = data;
        if (this._enemy) description = this.convertEnemyData(description);

        // \EQP_* расширения
        description = description.replace(/\x1bEQP_NAME\[(\d+),\s*(\d+)\]/gi, function(m, a, s) {
            var actor = $gameActors.actor(parseInt(a));
            if (!actor) return '???';
            var eq = actor.equips()[parseInt(s)];
            return eq ? eq.name : '---';
        });
        description = description.replace(/\x1bEQP_DESC\[(\d+),\s*(\d+)\]/gi, function(m, a, s) {
            var actor = $gameActors.actor(parseInt(a));
            if (!actor) return '';
            var eq = actor.equips()[parseInt(s)];
            if (!eq) return '';
            return eq.description.replace(/\\n/g, '\n');
        });
        description = description.replace(/\x1bEQP_ICON\[(\d+),\s*(\d+)\]/gi, function(m, a, s) {
            var actor = $gameActors.actor(parseInt(a));
            if (!actor) return '';
            var eq = actor.equips()[parseInt(s)];
            return eq ? '\x1bi[' + eq.iconIndex + ']' : '';
        });
        description = description.replace(/\x1bEQP_DESC_LINE\[(\d+),\s*(\d+),\s*(\d+)\]/gi, function(m, a, s, l) {
            var actor = $gameActors.actor(parseInt(a));
            if (!actor) return '';
            var eq = actor.equips()[parseInt(s)];
            if (!eq) return '';
            var lines = eq.description.replace(/\\n/g, '\n').split('\n');
            return lines[parseInt(l)] || '';
        });
        return description;
    };
    Window_Glossary.prototype.isViewablePage = function(index) {
        var switchId = parseInt(getMetaValues(this._itemData, ['VisibleSwitch', '表示スイッチ'], index)) || 0;
        return switchId > 0 ? $gameSwitches.value(switchId) : true;
    };
    Window_Glossary.prototype.getCommonDescription = function() {
        return this.getMetaContents(['共通説明', 'CommonDescription'], 0);
    };
    Window_Glossary.prototype.getMetaContents = function(names, index) {
        var item = this._itemData;
        var value = getMetaValues(item, names, index);
        if (!value) return null;
        var contents = getArgString(value);
        return contents && contents !== '0' ? contents : null;
    };
    Window_Glossary.prototype.refreshPage = function(item, index) {
        this._listIndex = index;
        this._itemData = item;
        this._enemy = null;
        this._maxPages = item && $gameParty.hasGlossary(item) ? this.calcMaxPages(0) : 1;
        this.drawItem(0, true);
        this.applyViewingSwitch();
    };
    Window_Glossary.prototype.applyViewingSwitch = function() {
        var metaValue = this.getMetaContents(['用語閲覧スイッチ', 'ViewingSwitch'], 0);
        if (metaValue) $gameSwitches.setValue(parseInt(metaValue), true);
    };
    Window_Glossary.prototype.cursorRight = function(wrap) {
        if (this._maxPages === 1) return;
        if (this.canMoveRight()) this.drawItem(this._pageIndex + 1);
        else if (wrap && param.PageWrap) this.drawItem(0);
    };
    Window_Glossary.prototype.cursorLeft = function(wrap) {
        if (this._maxPages === 1) return;
        if (this.canMoveLeft()) this.drawItem(this._pageIndex - 1);
        else if (wrap && param.PageWrap) this.drawItem(this._maxPages - 1);
    };
    Window_Glossary.prototype.canMoveLeft = function() { return this._pageIndex > 0; };
    Window_Glossary.prototype.canMoveRight = function() { return this._pageIndex < this._maxPages - 1; };
    Window_Glossary.prototype.drawItem = function(pageIndex, noSound) {
        this.contents.clear();
        this._pageIndex = pageIndex;
        this.updateArrows();
        if (!this._itemData) return;
        if (!$gameParty.hasGlossary(this._itemData)) { this.drawNoItemText(); return; }
        var bitmap = this.getGlossaryBitmap(pageIndex);
        var listIndex = this._listIndex;
        if (bitmap) bitmap.addLoadListener(this.drawItemSub.bind(this, bitmap, listIndex, pageIndex));
        else this.drawItemSub(null, listIndex, pageIndex);
        if (!noSound) SoundManager.playCursor();
    };
    Window_Glossary.prototype.drawNoItemText = function() {
        var text = this.getMetaContents(['未入手説明', 'NoItemText']);
        if (text) this.drawItemText(text, 0);
    };
    Window_Glossary.prototype.clearItem = function() {
        this._listIndex = -1;
        this.contents.clear();
        this.hiddenArrows();
    };
    Window_Glossary.prototype.getGlossaryBitmap = function(index) {
        var pictureName = this.getPictureName(index);
        var enemy = this.getEnemyData(index);
        if (pictureName) return ImageManager.loadPicture(pictureName, 0);
        if (enemy) {
            var methodName = $gameSystem.isSideView() ? 'loadSvEnemy' : 'loadEnemy';
            return ImageManager[methodName](enemy.battlerName, enemy.battlerHue);
        }
        return null;
    };
    Window_Glossary.prototype.updateArrows = function() {
        this.downArrowVisible = this.canMoveLeft();
        this.upArrowVisible = this.canMoveRight();
    };
    Window_Glossary.prototype.hiddenArrows = function() {
        this.downArrowVisible = false;
        this.upArrowVisible = false;
    };
    Window_Glossary.prototype.drawItemSub = function(bitmap, listIndex, pageIndex) {
        if (this._listIndex !== listIndex || this._pageIndex !== pageIndex) return;
        var text = this.getDescription(this._pageIndex);
        var textPos = this.getTextPosition();
        var textHandler, pictureHandler, y;
        switch (this.getPicturePosition()) {
            case 'top':
                if (!textPos) textPos = this.calcItemPictureHeight(bitmap, text);
                textHandler = this.drawItemText.bind(this, text, textPos);
                pictureHandler = this.drawPicture.bind(this, bitmap, text, 0);
                break;
            case 'bottom':
                textHandler = this.drawItemText.bind(this, text, textPos);
                y = this.contentsHeight() - this.calcItemPictureHeight(bitmap, text);
                pictureHandler = this.drawPicture.bind(this, bitmap, text, y);
                break;
            case 'text':
            default:
                textHandler = this.drawItemText.bind(this, text, textPos);
                y = this.calcItemTextHeight(text) + textPos;
                pictureHandler = this.drawPicture.bind(this, bitmap, text, y);
                break;
        }
        if (this.getPicturePriority() === 'bottom') { pictureHandler(); textHandler(); }
        else { textHandler(); pictureHandler(); }
        this.drawPlusPictures();
        this.drawPageNumber();
    };
    Window_Glossary.prototype.drawPageNumber = function() {
        if (!this.isNeedPageNumber()) return;
        var frame = this.padding * 2;
        this.drawText(this.getPageNumberText(), 0, this.height - frame - 30, this.width - frame, 'center');
    };
    Window_Glossary.prototype.getPageNumberText = function() {
        return (this._pageIndex + 1) + '/' + this._maxPages;
    };
    Window_Glossary.prototype.isNeedPageNumber = function() {
        return param.ShowPageNumber && this._maxPages > 1 && !this.getMetaContents(['NoPageNum', 'ページ番号不要']);
    };
    Window_Glossary.prototype.drawPlusPictures = function() {
        var pictureData = null;
        var imageIndex = 1;
        do {
            pictureData = this.getPlusPictureData(imageIndex, this._pageIndex);
            if (pictureData) { imageIndex++; this.drawPlusPicture.apply(this, pictureData.split(',')); }
        } while (pictureData);
    };
    Window_Glossary.prototype.drawPlusPicture = function(pictureName, xText, yText) {
        if (!pictureName) pictureName = '';
        var bitmap = ImageManager.loadPicture(pictureName);
        if (!bitmap) return;
        bitmap.addLoadListener(function() {
            var x = parseInt(xText) || 0;
            var y = parseInt(yText) || 0;
            this.contents.blt(bitmap, 0, 0, bitmap.width, bitmap.height, x, y);
        }.bind(this));
    };
    Window_Glossary.prototype.getPicturePosition = function() {
        var position = getMetaValues(this._itemData, ['ピクチャ位置', 'PicturePosition'], this._pageIndex);
        return position ? position.toLowerCase() : param.PicturePosition;
    };
    Window_Glossary.prototype.getTextPosition = function() {
        var position = getMetaValues(this._itemData, ['テキスト位置', 'TextPosition'], this._pageIndex);
        return position ? parseInt(position) : param.TextPosition || 0;
    };
    Window_Glossary.prototype.getPictureAlign = function() {
        var align = getMetaValues(this._itemData, ['ピクチャ揃え', 'PictureAlign'], this._pageIndex);
        return align ? align.toLowerCase() : param.PictureAlign;
    };
    Window_Glossary.prototype.getPicturePriority = function() {
        var align = getMetaValues(this._itemData, ['ピクチャ優先度', 'PicturePriority'], this._pageIndex);
        return align ? align.toLowerCase() : param.PicturePriority;
    };
    Window_Glossary.prototype.drawIcon = function(iconIndex, x, y) {
        var scale = param.IconScale;
        var pw = Window_Base._iconWidth;
        var ph = Window_Base._iconHeight;
        var sx = (iconIndex % 16) * pw;
        var sy = Math.floor(iconIndex / 16) * ph;
        var dw = Math.floor(pw * scale);
        var dh = Math.floor(ph * scale);
        var dx = Math.floor(x + (pw - dw) / 2);
        var dy = Math.floor(y - 5 + (this.lineHeight() - dh) / 2);
        var bitmap = ImageManager.loadSystem('IconSet');
        this.contents.blt(bitmap, sx, sy, pw, ph, dx, dy, dw, dh);
    };
    Window_Glossary.prototype.lineHeight = function() {
        var scale = param.IconScale;
        if (scale > 1.0) return Window_Base.prototype.lineHeight.call(this) * scale;
        return Window_Base.prototype.lineHeight.call(this);
    };
    Window_Glossary.prototype.drawItemText = function(text, y) {
        if (!text) return;
        var capturedPageIndex = this._pageIndex;
        var capturedItemId = this._itemData ? this._itemData.id : null;
        if (typeof TranslationManager !== 'undefined' && typeof TranslationManager.getTranslatePromise === 'function') {
            TranslationManager.getTranslatePromise(text).then(function(translatedText) {
                if (this._pageIndex !== capturedPageIndex) return;
                if (!this._itemData || this._itemData.id !== capturedItemId) return;
                this.drawTextEx(translatedText, 0, y);
            }.bind(this));
        } else {
            this.drawTextEx(text, 0, y);
        }
    };
    Window_Glossary.prototype.convertEnemyData = function(text) {
        var enemy = this._enemy;
        var gameEnemy = new Game_Enemy(enemy.id, 0, 0);
        text = text.replace(/\x1b(MHP|MMP|ATK|DEF|MAG|MDF|AGI|LUK)\[(\d+)]/gi, function() {
            var index = Window_Glossary._paramNames.indexOf(arguments[1].toUpperCase());
            return enemy.params[index].padZero(parseInt(arguments[2]));
        });
        text = text.replace(/\x1bEXP\[(\d+)]/gi, function() { return enemy.exp.padZero(parseInt(arguments[1])); });
        text = text.replace(/\x1bMONEY\[(\d+)]/gi, function() { return enemy.gold.padZero(parseInt(arguments[1])); });
        text = text.replace(/\x1bDROP\[(\d+)]/gi, function() {
            var drop = enemy.dropItems[parseInt(arguments[1]) - 1];
            if (drop) {
                var item = gameEnemy.itemObject(drop.kind, drop.dataId);
                return item ? '\\i[' + item.iconIndex + ']' + item.name : '';
            }
            return '';
        });
        text = text.replace(/\x1bSCRIPT{(.+?)}/gi, function() { return eval(arguments[1]); });
        return text;
    };
    Window_Glossary.prototype.processNormalCharacter = function(textState) {
        var c = textState.text[textState.index];
        var w = this.textWidth(c);
        if (textState.x + w > this.contentsWidth()) {
            this.processNewLine(textState);
            textState.index--;
        }
        Window_Base.prototype.processNormalCharacter.apply(this, arguments);
    };
    Window_Glossary.prototype.drawPicture = function(bitmap, text, y) {
        if (!bitmap) return;
        var item = this._itemData;
        var scale = this.getPictureScale(item, bitmap, text);
        var dw = bitmap.width * scale;
        var dh = bitmap.height * scale;
        var x = 0;
        switch (this.getPictureAlign(item)) {
            case 'left': x = 0; break;
            case 'center': x = this.contentsWidth() / 2 - dw / 2; break;
            case 'right': x = this.contentsWidth() - dw; break;
        }
        x += this.getPictureAdjustX(item);
        y += this.getPictureAdjustY(item);
        this.contents.blt(bitmap, 0, 0, bitmap.width, bitmap.height, x, y, dw, dh);
    };
    Window_Glossary.prototype.getPictureAdjustX = function(item) {
        var metaValue = getMetaValues(item, ['ピクチャX', 'PictureX'], this._pageIndex);
        return metaValue ? getArgNumber(metaValue) : 0;
    };
    Window_Glossary.prototype.getPictureAdjustY = function(item) {
        var metaValue = getMetaValues(item, ['ピクチャY', 'PictureY'], this._pageIndex);
        return metaValue ? getArgNumber(metaValue) : 0;
    };
    Window_Glossary.prototype.getPictureScale = function(item, bitmap, text) {
        var scale = 1;
        var metaValue = getMetaValues(item, ['ピクチャ拡大率', 'PictureScale'], this._pageIndex);
        if (metaValue) scale = getArgNumber(metaValue);
        else if (param.AutoResizePicture && this.getTextPosition() === 0) {
            var mw = this.contentsWidth();
            var mh = this.contentsHeight() - this.calcItemTextHeight(text);
            scale = Math.min(mw / bitmap.width, mh / bitmap.height, 1);
        }
        return scale;
    };
    Window_Glossary.prototype.calcItemTextHeight = function(text) {
        var textState = { index: 0, x: 0, y: 0, left: 0, text: text };
        return this.calcTextHeight(textState, true) + 4;
    };
    Window_Glossary.prototype.calcItemPictureHeight = function(bitmap, text) {
        return bitmap ? bitmap.height * this.getPictureScale(this._itemData, bitmap, text) + 4 : 0;
    };
    Window_Glossary.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        this.processTouch();
    };
    Window_Glossary.prototype.processTouch = function() {
        var scene = SceneManager._scene;
        if (scene && scene._stateGlossarySkipTouch > 0) return;
        if (this._listIndex < 0 || !TouchInput.isTriggered()) return;
        var x = this.canvasToLocalX(TouchInput.x);
        var y = this.canvasToLocalY(TouchInput.y);
        if (y >= 0 && y <= this.height) {
            if (x >= 0 && x < this.width / 2) this.cursorLeft(true);
            if (x >= this.width / 2 && x < this.width) this.cursorRight(true);
        }
    };
    Window_Glossary.prototype._refreshArrows = function() {
        Window.prototype._refreshArrows.call(this);
        var w = this._width;
        var h = this._height;
        var p = 24;
        var q = p / 2;
        this._downArrowSprite.rotation = 90 * Math.PI / 180;
        this._downArrowSprite.move(q, h / 2);
        this._upArrowSprite.rotation = 90 * Math.PI / 180;
        this._upArrowSprite.move(w - q, h / 2);
    };

})();