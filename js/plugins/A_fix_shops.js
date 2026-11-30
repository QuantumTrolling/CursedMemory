//=============================================================================
// A_fix_shops.js (сетка, row-major, скролл, контроль строк, SE и попап)
// + кнопка закрытия (img/pictures/close.png) в правом верхнем углу
//=============================================================================
/*:
 * @plugindesc Магазин с настраиваемыми колонками и скроллом
 * @author
 *
 * @help
 * - Сетка товаров с заданным количеством колонок (listColumns)
 * - Только кнопка "Купить"
 * - Вертикальный скролл, если товаров больше, чем видимых ячеек
 * - listMaxRows ограничивает количество видимых строк (0 = авто)
 * - Режим заполнения: "row" (рекомендуется) или "column" (без скролла)
 * - Окно описания поддерживает прокрутку (стрелки настраиваются)
 * - Стрелки списка товаров — отдельные спрайты из img/battlehud/Turn.png
 *   (стандартные системные стрелки полностью отключены)
 * - Добавлено мигание и смещение вверх/вниз на пару пикселей для стрелок
 * - В правом верхнем углу отображается кнопка закрытия (img/pictures/close.png).
 *   ЛКМ по ней = нажатие ESC (закрыть магазин / снять выделение).
 *
 * ============================
 * ОСНОВНЫЕ НАСТРОЙКИ
 * ============================
 *
 * @param bgDefault
 * @text Фон магазина
 * @default fon_taverna
 *
 * @param traderDefault
 * @text Торговец
 * @default velrand_with_bag
 *
 * @param traderX
 * @text Торговец X
 * @type number
 * @default 480
 *
 * @param traderY
 * @text Торговец Y
 * @type number
 * @default 60
 *
 * @param coinIcon
 * @text Иконка валюты
 * @type number
 * @default 313
 *
 * ============================
 * СПИСОК ТОВАРОВ
 * ============================
 *
 * @param listX
 * @text Список X
 * @type number
 * @default 0
 *
 * @param listY
 * @text Список Y
 * @type number
 * @default 0
 *
 * @param listWidth
 * @text Ширина списка (0 = авто)
 * @type number
 * @default 0
 *
 * @param listHeight
 * @text Высота списка (0 = авто)
 * @type number
 * @default 0
 *
 * @param listColumns
 * @text Количество колонок
 * @type number
 * @default 4
 *
 * @param listMaxRows
 * @text Максимум видимых строк (0 = авто)
 * @type number
 * @default 0
 *
 * @param listFontSize
 * @text Шрифт цены
 * @type number
 * @default 18
 *
 * @param listScrollArrowX
 * @text Стрелка списка X (центр)
 * @type number
 * @default 0
 *
 * @param listScrollArrowY
 * @text Стрелка списка Y (центр)
 * @type number
 * @default 0
 *
 * @param listScrollArrowScale
 * @text Масштаб стрелки списка
 * @type number
 * @decimals 2
 * @default 1
 *
 * @param listInnerOffsetX
 * @text Смещение сетки внутри окна X
 * @type number
 * @default 0
 *
 * @param listInnerOffsetY
 * @text Смещение сетки внутри окна Y
 * @type number
 * @default 0
 *
 * ============================
 * ОПИСАНИЕ
 * ============================
 *
 * @param descX
 * @text Описание X
 * @type number
 * @default 0
 *
 * @param descY
 * @text Описание Y
 * @type number
 * @default 440
 *
 * @param descWidth
 * @text Ширина описания
 * @type number
 * @default 800
 *
 * @param descHeight
 * @text Высота описания
 * @type number
 * @default 300
 *
 * @param descFontSize
 * @text Размер шрифта описания
 * @type number
 * @default 14
 *
 * @param descLines
 * @text Макс строк описания
 * @type number
 * @default 0
 *
 * @param descScrollArrowX
 * @text Стрелка описания X
 * @type number
 * @default 0
 *
 * @param descScrollArrowY
 * @text Стрелка описания Y
 * @type number
 * @default 0
 *
 * ============================
 * КНОПКА КУПИТЬ
 * ============================
 *
 * @param buyBtnX
 * @text Кнопка X
 * @type number
 * @default 516
 *
 * @param buyBtnY
 * @text Кнопка Y
 * @type number
 * @default 390
 *
 * ============================
 * НАЗВАНИЕ ПРЕДМЕТА
 * ============================
 *
 * @param nameX
 * @text Название X
 * @type number
 * @default 0
 *
 * @param nameY
 * @text Название Y
 * @type number
 * @default 410
 *
 * @param nameWidth
 * @text Ширина названия
 * @type number
 * @default 800
 *
 * @param nameFontSize
 * @text Размер шрифта названия
 * @type number
 * @default 32
 *
 * ============================
 * ПРОЧЕЕ
 * ============================
 *
 * @param goldX
 * @text Золото X
 * @type number
 * @default 0
 *
 * @param goldY
 * @text Золото Y
 * @type number
 * @default 0
 *
 * @param fillMode
 * @text Заполнение: row или column (column без скролла)
 * @type string
 * @default row
 *
 * @param buySe
 * @text SE при покупке
 * @desc Имя файла SE (без расширения), воспроизводимого при успешной покупке. Оставьте пустым для стандартного звука Shop.
 * @default Shop
 *
 * @param windowOpacity
 * @text Непрозрачность окон (0-255)
 * @desc Чем выше, тем темнее фон всех окон. 255 = полностью непрозрачно.
 * @type number
 * @default 255
 *
 * ============================
 * КНОПКА ЗАКРЫТИЯ
 * ============================
 *
 * @param closeBtnImage
 * @text Файл кнопки закрытия
 * @desc Имя файла из img/pictures/ (без расширения).
 * @default close
 *
 * @param closeBtnMarginRight
 * @text Отступ кнопки закрытия справа
 * @type number
 * @default 20
 *
 * @param closeBtnMarginTop
 * @text Отступ кнопки закрытия сверху
 * @type number
 * @default 20
 *
 * @param closeBtnScale
 * @text Масштаб кнопки закрытия
 * @type number
 * @decimals 2
 * @default 1
 *
 * ============================
 * КОМАНДЫ ПЛАГИНА
 * ============================
 * FixShopBG [имя_файла]
 *   Устанавливает фон магазина (без расширения). Если не указан, сбрасывает на стандартный.
 * FixShopTrader [имя_персонажа]
 *   Устанавливает торговца (имя из VW-системы). Если не указан, сбрасывает на стандартного.
 * FixShopTraderPos [X] [Y]
 *   Устанавливает координаты торговца (X и Y). Если значения не указаны или некорректны, сбрасывает на стандартные.
 */

var Imported = Imported || {};
Imported.A_fix_shops = true;

if (!Imported.YEP_ShopMenuCore) {
    console.error('A_fix_shops: требуется YEP_ShopMenuCore!');
}

(function() {
    'use strict';

    var parameters = PluginManager.parameters('A_fix_shops');
    var params = {
        bgDefault:       String(parameters['bgDefault'] || 'fon_taverna'),
        traderDefault:   String(parameters['traderDefault'] || 'velrand_with_bag'),
        traderX:         Number(parameters['traderX'] || 480),
        traderY:         Number(parameters['traderY'] || 60),
        coinIcon:        Number(parameters['coinIcon'] || 313),
        listX:           Number(parameters['listX'] || 0),
        listY:           Number(parameters['listY'] || 0),
        listWidth:       Number(parameters['listWidth'] || 0),
        listHeight:      Number(parameters['listHeight'] || 0),
        listColumns:     Number(parameters['listColumns'] || 4),
        listMaxRows:     Number(parameters['listMaxRows'] || 0),
        listFontSize:    Number(parameters['listFontSize'] || 18),
        listScrollArrowX: Number(parameters['listScrollArrowX'] || 0),
        listScrollArrowY: Number(parameters['listScrollArrowY'] || 0),
        listScrollArrowScale: Number(parameters['listScrollArrowScale'] || 1),
        listInnerOffsetX: Number(parameters['listInnerOffsetX'] || 0),
        listInnerOffsetY: Number(parameters['listInnerOffsetY'] || 0),
        descX:           Number(parameters['descX'] || 0),
        descY:           Number(parameters['descY'] || 440),
        descHeight:      Number(parameters['descHeight'] || 300),
        descFontSize:    Number(parameters['descFontSize'] || 14),
        descLines:       Number(parameters['descLines'] || 0),
        descWidth:       Number(parameters['descWidth'] || 800),
        descScrollArrowX: Number(parameters['descScrollArrowX'] || 0),
        descScrollArrowY: Number(parameters['descScrollArrowY'] || 0),
        buyBtnX:         Number(parameters['buyBtnX'] || 516),
        buyBtnY:         Number(parameters['buyBtnY'] || 390),
        nameX:           Number(parameters['nameX'] || 0),
        nameY:           Number(parameters['nameY'] || 410),
        nameWidth:       Number(parameters['nameWidth'] || 800),
        nameFontSize:    Number(parameters['nameFontSize'] || 32),
        goldX:           Number(parameters['goldX'] || 0),
        goldY:           Number(parameters['goldY'] || 0),
        fillMode:        String(parameters['fillMode'] || 'row').toLowerCase(),
        buySe:           String(parameters['buySe'] || 'Shop'),
        windowOpacity:   Number(parameters['windowOpacity'] || 255),

        // === Кнопка закрытия ===
        closeBtnImage:       String(parameters['closeBtnImage'] || 'close'),
        closeBtnMarginRight: Number(parameters['closeBtnMarginRight'] || 140),
        closeBtnMarginTop:   Number(parameters['closeBtnMarginTop'] || 2),
        closeBtnScale:       Number(parameters['closeBtnScale'] || 1)
    };

    var coinIconIndex = params.coinIcon !== 0 ? params.coinIcon : ($dataSystem ? $dataSystem.currencyIcon || 313 : 313);

        // === Перевод текстов магазина ===
    var Shop_Translations = {
        "Russian": {
            "Buy": "Купить"
        }
    };

    function translateShopText(name) {
        if (!name) return name;
        if (typeof ConfigManager === 'undefined' ||
            typeof ConfigManager.getLanguage !== 'function') {
            return name;
        }
        var lang = ConfigManager.getLanguage();
        if (!lang) return name;
        var map = Shop_Translations[lang];
        if (map && map[name] !== undefined) return map[name];
        return name;
    }

    // Глобально повышаем непрозрачность всех окон в магазине
    var _Window_Base_initialize = Window_Base.prototype.initialize;
    Window_Base.prototype.initialize = function(x, y, width, height) {
        _Window_Base_initialize.call(this, x, y, width, height);
        if (SceneManager._scene instanceof Scene_Shop) {
            this._windowBackOpacity = params.windowOpacity;
            if (this._refreshBack) this._refreshBack();
        }
    };

    // Инициализация переменных сохранения
    var _DataManager_createGameObjects = DataManager.createGameObjects;
    DataManager.createGameObjects = function() {
        _DataManager_createGameObjects.call(this);
        $gameSystem._shopBG = params.bgDefault;
        $gameSystem._shopTrader = params.traderDefault;
        $gameSystem._shopTraderX = params.traderX;
        $gameSystem._shopTraderY = params.traderY;
    };

    // Обработка плагинных команд
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);
        if (command === 'FixShopBG') {
            var bgName = args[0] && args[0].trim() ? args[0] : params.bgDefault;
            $gameSystem._shopBG = bgName;
        } else if (command === 'FixShopTrader') {
            var traderName = args[0] && args[0].trim() ? args[0] : params.traderDefault;
            $gameSystem._shopTrader = traderName;
        } else if (command === 'FixShopTraderPos') {
            if (args.length >= 2 && !isNaN(Number(args[0])) && !isNaN(Number(args[1]))) {
                $gameSystem._shopTraderX = Number(args[0]);
                $gameSystem._shopTraderY = Number(args[1]);
            } else {
                $gameSystem._shopTraderX = params.traderX;
                $gameSystem._shopTraderY = params.traderY;
            }
        }
    };

    //=============================================================================
    // Window_ShopItemName
    //=============================================================================
    function Window_ShopItemName() {
        this.initialize.apply(this, arguments);
    }
    Window_ShopItemName.prototype = Object.create(Window_Base.prototype);
    Window_ShopItemName.prototype.constructor = Window_ShopItemName;

    Window_ShopItemName.prototype.initialize = function() {
        var height = this.fittingHeight(1);
        Window_Base.prototype.initialize.call(this,
            params.nameX, params.nameY, params.nameWidth, height);
        this._item = null;
        this.refresh();
    };

    Window_ShopItemName.prototype.setItem = function(item) {
        if (this._item === item) return;
        this._item = item;
        this.refresh();
    };

    Window_ShopItemName.prototype.refresh = function() {
        this.contents.clear();
        if (this._item) {
            this.resetFontSettings();
            this.contents.fontSize = params.nameFontSize;
            this.changeTextColor(this.normalColor());
            this.drawText(this._item.name, this.textPadding(), 0,
                         this.contents.width - this.textPadding() * 2, 'left');
        }
    };

    //=============================================================================
    // Window_ShopDesc
    //=============================================================================
    function Window_ShopDesc() {
        this.initialize.apply(this, arguments);
    }
    Window_ShopDesc.prototype = Object.create(Window_Base.prototype);
    Window_ShopDesc.prototype.constructor = Window_ShopDesc;

    Window_ShopDesc.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this._item = null;
        this._scrollY = 0;
        this._maxScrollY = 0;
        this.refresh();
    };

    Window_ShopDesc.prototype.standardFontSize = function() {
        return params.descFontSize;
    };

    Window_ShopDesc.prototype.setItem = function(item) {
        if (this._item === item) return;
        this._item = item;
        this._scrollY = 0;
        this.refresh();
    };

    Window_ShopDesc.prototype.maxVisibleLines = function() {
        return Math.floor(this.contentsHeight() / this.lineHeight());
    };

    Window_ShopDesc.prototype.refresh = function() {
        this.contents.clear();
        if (this._item) {
            var desc = this._item.description.replace(/\\n/g, '\n');
            var allLines = desc.split('\n');
            if (params.descLines > 0) {
                allLines = allLines.slice(0, params.descLines);
            }
            var visibleLines = this.maxVisibleLines();
            this._maxScrollY = Math.max(0, allLines.length - visibleLines);
            this._scrollY = Math.min(this._scrollY, this._maxScrollY);

            var startLine = this._scrollY;
            var endLine = Math.min(startLine + visibleLines, allLines.length);
            var shownLines = allLines.slice(startLine, endLine);
            this.resetFontSettings();
            this.drawTextEx(shownLines.join('\n'), this.textPadding(), 0);
        } else {
            this._maxScrollY = 0;
            this._scrollY = 0;
        }
    };

    Window_ShopDesc.prototype.scrollDown = function() {
        if (this._scrollY < this._maxScrollY) {
            this._scrollY++;
            this.refresh();
        }
    };

    Window_ShopDesc.prototype.scrollUp = function() {
        if (this._scrollY > 0) {
            this._scrollY--;
            this.refresh();
        }
    };

    Window_ShopDesc.prototype.isScrollable = function() {
        return this._maxScrollY > 0;
    };

    //=============================================================================
    // Window_ShopBuyAction
    //=============================================================================
    function Window_ShopBuyAction() {
        this.initialize.apply(this, arguments);
    }
    Window_ShopBuyAction.prototype = Object.create(Window_Base.prototype);
    Window_ShopBuyAction.prototype.constructor = Window_ShopBuyAction;

    Window_ShopBuyAction.prototype.initialize = function(x, y, width) {
        Window_Base.prototype.initialize.call(this,
            params.buyBtnX, params.buyBtnY, width, this.fittingHeight(1) + 1);
        this._enabled = false;
        this._hover = false;
        this._anim = 0;
        this.refresh();
    };

    Window_ShopBuyAction.prototype.setEnabled = function(enabled) {
        if (this._enabled !== enabled) {
            this._enabled = enabled;
            this.refresh();
        }
    };

    Window_ShopBuyAction.prototype.refresh = function() {
        this.contents.clear();
        var rect = new Rectangle(0, 0, this.contents.width, this.contents.height);
        var colorIndex = this._enabled ? 0 : 16;
        this.changeTextColor(this.textColor(colorIndex));
        if (this._enabled && this._hover) {
            var alpha = 0.2 + Math.sin(this._anim) * 0.1;
            this.contents.fillRect(rect.x, rect.y, rect.width, rect.height,
                'rgba(255, 255, 255, ' + alpha + ')');
        }
         this.drawText(translateShopText("Buy"), rect.x, rect.y, rect.width, 'center');
    };

    Window_ShopBuyAction.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        var x = this.canvasToLocalX(TouchInput.x);
        var y = this.canvasToLocalY(TouchInput.y);
        this._hover = (x >= 0 && y >= 0 && x < this.width && y < this.height);
        this._anim += 0.05;
        this.refresh();
        if (TouchInput.isTriggered() && this._enabled && this._hover) {
            SceneManager._scene.commandBuyAction();
        }
    };

    //=============================================================================
    // Window_ShopBuyCustom
    //=============================================================================
    function Window_ShopBuyCustom() {
        this.initialize.apply(this, arguments);
    }
    Window_ShopBuyCustom.prototype = Object.create(Window_ShopBuy.prototype);
    Window_ShopBuyCustom.prototype.constructor = Window_ShopBuyCustom;

    Window_ShopBuyCustom.prototype.initialize = function(x, y, height, goods) {
        Window_ShopBuy.prototype.initialize.call(this, x, y, height, goods);
        this._colMax = params.listColumns;
        this._hoverIndex = -1;
        this._hoverAnim = 0;
        this._itemSelected = false;
        this._customDescWindow = null;
        this._customNameWindow = null;
        this._buyActionWindow = null;
        this._arrowAnimPhase = 0;

        // Прячем стандартные стрелки, если они успели создаться
        if (this._upArrowSprite)   { this._upArrowSprite.visible = false;   this._upArrowSprite.bitmap = null; }
        if (this._downArrowSprite) { this._downArrowSprite.visible = false; this._downArrowSprite.bitmap = null; }

        // Создаём собственные спрайты стрелок на базе img/battlehud/Turn.png
        this._createCustomScrollArrows();
    };

    // Создание отдельных спрайтов-стрелок на базе Turn.png
    Window_ShopBuyCustom.prototype._createCustomScrollArrows = function() {
        var bmp = ImageManager.loadBitmap('img/battlehud/', 'Turn', 0, true);
        var s = params.listScrollArrowScale;

        this._customUpArrow = new Sprite(bmp);
        this._customUpArrow.anchor.x = 0.5;
        this._customUpArrow.anchor.y = 0.5;
        this._customUpArrow.scale.x = s;
        this._customUpArrow.scale.y = -s;   // отражение -> смотрит вверх
        this._customUpArrow.visible = false;
        this.addChild(this._customUpArrow);

        this._customDownArrow = new Sprite(bmp);
        this._customDownArrow.anchor.x = 0.5;
        this._customDownArrow.anchor.y = 0.5;
        this._customDownArrow.scale.x = s;
        this._customDownArrow.scale.y = s;  // как в файле -> смотрит вниз
        this._customDownArrow.visible = false;
        this.addChild(this._customDownArrow);
    };

    // Полностью отключаем стандартные системные стрелки
    Window_ShopBuyCustom.prototype.updateArrows = function() {
        if (this._upArrowSprite)   this._upArrowSprite.visible = false;
        if (this._downArrowSprite) this._downArrowSprite.visible = false;
    };

    // Нейтрализация SDJB_MouseHover
    Window_ShopBuyCustom.prototype.MoveMouseCursor = function() {};

    Window_ShopBuyCustom.prototype.item = function() {
        var index = this.index();
        return (index >= 0 && index < this._data.length) ? this._data[index] : null;
    };

    Window_ShopBuyCustom.prototype.callUpdateHelp = function() {
        Window_ShopBuy.prototype.updateHelp.call(this);
        var item = this.item();
        if (item) {
            if (this._customDescWindow) { this._customDescWindow.visible = true; this._customDescWindow.setItem(item); }
            if (this._customNameWindow) { this._customNameWindow.visible = true; this._customNameWindow.setItem(item); }
        } else {
            if (this._customDescWindow) this._customDescWindow.visible = false;
            if (this._customNameWindow) this._customNameWindow.visible = false;
        }
        if (SceneManager._scene) SceneManager._scene.updateActionEnabled();
    };

    Window_ShopBuyCustom.prototype.isTouchEnabled = function() { return true; };

    Window_ShopBuyCustom.prototype.select = function(index) {
        if (this._itemSelected && index !== this.index()) return;
        Window_ShopBuy.prototype.select.call(this, index);
        if (index !== -1) {
            this.callUpdateHelp();
        }
    };

    // Фон окна: тёмный полупрозрачный, как у ячеек товаров
    Window_ShopBuyCustom.prototype._refreshBack = function() {
        var w = this.width;
        var h = this.height;
        var bitmap = new Bitmap(w, h);
        bitmap.fillAll('rgba(0, 0, 0, 0.7)');
        this._windowBackSprite.bitmap = bitmap;
    };

    Window_ShopBuyCustom.prototype.isCursorVisible = function() { return false; };

    Window_ShopBuyCustom.prototype.windowWidth = function() { return params.listWidth; };
    Window_ShopBuyCustom.prototype.maxCols = function() { return params.listColumns; };
    Window_ShopBuy.prototype.maxCols = function() { return params.listColumns; };

    Window_ShopBuyCustom.prototype.spacing = function() { return 0; };
    Window_ShopBuy.prototype.spacing = function() { return 0; };
    Window_ShopBuy.prototype.colSpacing = function() { return 0; };

    Window_ShopBuyCustom.prototype.numVisibleRows = function() {
        var contentHeight = this.contentsHeight();
        var autoRows = Math.floor(contentHeight / this.itemHeight());
        if (params.listMaxRows > 0) {
            return Math.min(params.listMaxRows, autoRows);
        }
        return autoRows;
    };

    Window_ShopBuyCustom.prototype.lineHeight = function() {
        return Window_Base._iconHeight * 2 + Window_Base.prototype.lineHeight.call(this) + 24;
    };
    Window_ShopBuyCustom.prototype.itemHeight = function() { return this.lineHeight(); };

    Window_ShopBuyCustom.prototype.itemWidth = function() {
        var cols = this.maxCols();
        var totalWidth = this.contents.width - this.textPadding() * 2;
        return Math.floor(totalWidth / cols);
    };

    Window_ShopBuyCustom.prototype.rows = function() {
        return Math.ceil(this.maxItems() / this.maxCols());
    };

    Window_ShopBuyCustom.prototype.maxItems = function() {
        return this._data ? this._data.length : 0;
    };

    Window_ShopBuyCustom.prototype.maxPageItems = function() {
        return this.maxCols() * this.numVisibleRows();
    };

    Window_ShopBuyCustom.prototype.maxTopRow = function() {
        return Math.max(0, this.rows() - this.numVisibleRows());
    };

    Window_ShopBuyCustom.prototype.itemRect = function(index) {
        var rect = new Rectangle();
        var maxCols = this.maxCols();
        var w = this.itemWidth();
        var h = this.itemHeight();

        var offsetX = params.listInnerOffsetX || 0;
        var offsetY = params.listInnerOffsetY || 0;

        if (params.fillMode === 'column') {
            var rowsPerScreen = this.numVisibleRows();
            var col = Math.floor(index / rowsPerScreen);
            var row = index % rowsPerScreen;
            rect.x = col * w + offsetX;
            rect.y = row * h + offsetY;
            rect.width = w;
            rect.height = h;
            return rect;
        }

        var col = index % maxCols;
        var row = Math.floor(index / maxCols);
        rect.x = col * w + offsetX;
        rect.y = (row - this.topRow()) * h + offsetY;
        rect.width = w;
        rect.height = h;
        return rect;
    };

    Window_ShopBuyCustom.prototype.isHorizontal = function() {
        return false;
    };

    Window_ShopBuyCustom.prototype.drawItem = function(index) {
        var item = (index < this._data.length) ? this._data[index] : null;
        var rect = this.itemRect(index);
        var x = rect.x, y = rect.y, w = rect.width, h = this.itemHeight();
        var cx = x + w / 2;

        if (y + h < 0 || y > this.contents.height) return;

        this.contents.fillRect(x, y, w, h, 'rgba(0, 0, 0, 0.7)');
        this.drawSkinFrame(x, y, w, h);
        if (!item) return;

        var isHover = (!this._itemSelected && index === this._hoverIndex);
        var isSelected = (this._itemSelected && index === this.index());
        if (isHover || isSelected) {
            var alpha = 0.15 + Math.sin(this._hoverAnim) * 0.1;
            this.contents.fillRect(x, y, w, h, 'rgba(255,255,255,' + alpha + ')');
        }

        this.resetFontSettings();
        var iconWh = Math.min(64, w * 0.6);
        var bitmap = ImageManager.loadSystem('IconSet');
        var sx = item.iconIndex % 16 * Window_Base._iconWidth;
        var sy = Math.floor(item.iconIndex / 16) * Window_Base._iconHeight;
        var dx = cx - iconWh / 2, dy = y + 12;

        var ctx = this.contents.context;
        var smooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        this.contents.blt(bitmap, sx, sy, Window_Base._iconWidth, Window_Base._iconHeight, dx, dy, iconWh, iconWh);
        ctx.imageSmoothingEnabled = smooth;

        var price = Yanfly.Util.toGroup(this.price(item));
        this.contents.fontSize = params.listFontSize || (Imported.YEP_CoreEngine ? Yanfly.Param.GoldFontSize : 18);
        var textW = this.textWidth(price);
        var iconW = (coinIconIndex > 0) ? Window_Base._iconWidth + 4 : 0;
        var totalW = textW + iconW + 24;
        var boxW = Math.min(totalW, w - 10) + 6;
        var boxH = 49;
        var boxX = cx - boxW / 2;
        var boxY = y + h - boxH;

        var canAfford = $gameParty.gold() >= this.price(item);
        this.changeTextColor(canAfford ? this.normalColor() : this.textColor(8));
        this.drawText(price, boxX + 24, boxY - 39, boxW - (coinIconIndex > 0 ? 24 : 0), boxH, 'right');
        if (coinIconIndex > 0) {
            var iconX = boxX + boxW - Window_Base._iconWidth - 7;
            var iconY = boxY + (boxH - Window_Base._iconHeight) / 2;
            this.drawIcon(coinIconIndex, iconX, iconY);
        }
        this.resetFontSettings();
    };

    Window_ShopBuyCustom.prototype.drawSkinFrame = function(x, y, w, h) {
        var skin = this.windowskin;
        var margin = 24, p = 96, q = 96;
        this.contents.blt(skin, p, 0, margin, margin, x, y);
        this.contents.blt(skin, p + q - margin, 0, margin, margin, x + w - margin, y);
        this.contents.blt(skin, p, q - margin, margin, margin, x, y + h - margin);
        this.contents.blt(skin, p + q - margin, q - margin, margin, margin, x + w - margin, y + h - margin);
        this.contents.blt(skin, p + margin, 0, q - margin * 2, margin, x + margin, y, w - margin * 2, margin);
        this.contents.blt(skin, p + margin, q - margin, q - margin * 2, margin, x + margin, y + h - margin, w - margin * 2, margin);
        this.contents.blt(skin, p, margin, margin, q - margin * 2, x, y + margin, margin, h - margin * 2);
        this.contents.blt(skin, p + q - margin, margin, margin, q - margin * 2, x + w - margin, y + margin, margin, h - margin * 2);
    };

    Window_ShopBuyCustom.prototype.update = function() {
        Window_ShopBuy.prototype.update.call(this);

        var pad = this.padding || this.standardPadding();
        var x = this.canvasToLocalX(TouchInput.x) - pad;
        var y = this.canvasToLocalY(TouchInput.y) - pad;
        var newHover = -1;

        var top = this.topRow();
        var maxCols = this.maxCols();
        var visibleItems = this.maxPageItems();

        for (var i = 0; i < visibleItems; i++) {
            var index = top * maxCols + i;
            if (index >= this.maxItems()) break;

            var rect = this.itemRect(index);
            if (x >= rect.x && x < rect.x + rect.width &&
                y >= rect.y && y < rect.y + rect.height) {
                newHover = index;
                break;
            }
        }

        if (!this._itemSelected) {
            if (newHover !== this._hoverIndex) {
                this._hoverIndex = newHover;
                var item = (newHover >= 0 && newHover < this._data.length) ? this._data[newHover] : null;
                if (this._customDescWindow) {
                    this._customDescWindow.visible = !!item;
                    this._customDescWindow.setItem(item);
                }
                if (this._customNameWindow) {
                    this._customNameWindow.visible = !!item;
                    this._customNameWindow.setItem(item);
                }
                if (SceneManager._scene) {
                    SceneManager._scene.updateActionEnabled();
                }
                this.refresh();
            }
            this._hoverAnim += 0.05;
        }

        if (TouchInput.isTriggered()) {
            if (newHover >= 0) {
                if (this._itemSelected && this.index() === newHover) {
                    return;
                }
                Window_ShopBuy.prototype.select.call(this, newHover);
                this._itemSelected = true;
                this.callUpdateHelp();
                this.refresh();
            } else if (this._itemSelected) {
                this._itemSelected = false;
                this._hoverIndex = -1;
                this.select(-1);
                this.refresh();
                if (this._customDescWindow) this._customDescWindow.hide();
                if (this._customNameWindow) this._customNameWindow.hide();
                if (SceneManager._scene) SceneManager._scene.updateActionEnabled();
            }
        }

        // --- Анимация кастомных стрелок прокрутки ---
        var canScrollUp = this.topRow() > 0;
        var canScrollDown = this.topRow() < this.maxTopRow();
        var phase = this._arrowAnimPhase;

        if (this._customUpArrow) {
            this._customUpArrow.visible = canScrollUp;
            if (canScrollUp) {
                this._customUpArrow.x = params.listScrollArrowX - 1;
                this._customUpArrow.y = params.listScrollArrowY + Math.sin(phase * 2) * 2 - 358;
                this._customUpArrow.opacity = 128 + Math.sin(phase) * 127;
            }
        }

        if (this._customDownArrow) {
            this._customDownArrow.visible = canScrollDown;
            if (canScrollDown) {
                this._customDownArrow.x = params.listScrollArrowX - 1;
                this._customDownArrow.y = params.listScrollArrowY + 36 + Math.sin(phase * 2) * 2;
                this._customDownArrow.opacity = 128 + Math.sin(phase) * 127;
            }
        }

        this._arrowAnimPhase += 0.08;
    };

    Window_ShopBuyCustom.prototype.processTouch = function() {};
    Window_ShopBuyCustom.prototype.onTouchCancel = function() {};

    //=============================================================================
    // Scene_Shop
    //=============================================================================
    var _Scene_Shop_create = Scene_Shop.prototype.create;
    Scene_Shop.prototype.create = function() {
        this._vwStorage = {};
        this._popups = [];
        _Scene_Shop_create.call(this);

        this._windowLayer.children.forEach(function(child) {
            if (child._windowBackOpacity !== undefined) {
                child._windowBackOpacity = params.windowOpacity;
                if (child._refreshBack) child._refreshBack();
            }
        });

        if (this._statusWindow) { this._statusWindow.hide(); this._statusWindow.visible = false; }
        if (this._backgroundSprite) this._backgroundSprite.visible = false;

        this.createShopBackground();
        this.createShopTrader();
        this.repositionStandardWindows();

        if (this._buyWindow && this._descWindow && this._nameWindow) {
            this._buyWindow._customDescWindow = this._descWindow;
            this._buyWindow._customNameWindow = this._nameWindow;
            this._buyWindow._buyActionWindow = this._buyActionWindow;
        }

        this._onContextMenu = function(e) {
            e.preventDefault();
            this.onCancel();
        }.bind(this);
        if (Graphics._canvas) {
            Graphics._canvas.addEventListener('contextmenu', this._onContextMenu);
        }

        this.createDescScrollArrows();

        // Финальное принудительное обновление фона для всех окон
        this._windowLayer.children.forEach(function(child) {
            if (child._windowBackOpacity !== undefined) {
                child._windowBackOpacity = params.windowOpacity;
                if (child._refreshBack) child._refreshBack();
            }
        });

        // Кнопка закрытия — создаётся в самом конце, значит поверх всего
        this.createCloseButton();
    };

    //=============================================================================
    // Кнопка закрытия (аналог ESC) в правом верхнем углу Scene_Shop
    //=============================================================================

    Scene_Shop.prototype.createCloseButton = function() {
        var bmp = ImageManager.loadPicture(params.closeBtnImage);
        this._closeButton = new Sprite(bmp);
        this._closeButton.scale.x = params.closeBtnScale;
        this._closeButton.scale.y = params.closeBtnScale;
        this._closeButton.opacity = 255;
        this._closeBtnHovered = false;
        // Позиция в правом верхнем углу выставляется в updateCloseButton()
        // (картинка на момент создания ещё не готова).
        this.addChild(this._closeButton);
    };

    Scene_Shop.prototype.isCloseButtonTouched = function() {
        var s = this._closeButton;
        if (!s || !s.visible || !s.bitmap || !s.bitmap.isReady()) return false;
        var local = s.worldTransform.applyInverse({ x: TouchInput.x, y: TouchInput.y });
        return local.x >= 0 && local.y >= 0 &&
               local.x < s.width && local.y < s.height;
    };

    // Возвращает true, если клик в этом кадре был поглощён кнопкой.
    Scene_Shop.prototype.updateCloseButton = function() {
        var s = this._closeButton;
        if (!s || !s.bitmap) return false;

        // Держим кнопку в правом верхнем углу, пока картинка грузится
        // и при смене разрешения.
        if (s.bitmap.isReady()) {
            var w = s.bitmap.width * params.closeBtnScale;
            var h = s.bitmap.height * params.closeBtnScale;
            s.x = Graphics.boxWidth - w - params.closeBtnMarginRight;
            s.y = params.closeBtnMarginTop;
        }

        // Лёгкая подсветка при наведении.
        var hovered = this.isCloseButtonTouched();
        if (hovered !== this._closeBtnHovered) {
            this._closeBtnHovered = hovered;
            s.opacity = hovered ? 200 : 255;
        }

        // Клик ЛКМ по кнопке = ESC (полностью повторяет onCancel).
        if (TouchInput.isTriggered() && hovered) {
            SoundManager.playCancel();
            this.onCancel();
            return true;
        }
        return false;
    };

    var _Scene_Shop_update = Scene_Shop.prototype.update;
    Scene_Shop.prototype.update = function() {
        _Scene_Shop_update.call(this);

        // Сначала обрабатываем клик по кнопке закрытия: если он был,
        // TouchInput всё равно остаётся «нажатым» до конца кадра,
        // но мы прерываем дальнейшую обработку кликов в окнах магазина,
        // чтобы не сработали одновременно onCancel и, например, выбор товара.
        var closeClicked = this.updateCloseButton();

        if (this._popups) {
            for (var i = this._popups.length - 1; i >= 0; i--) {
                var p = this._popups[i];
                p.y -= 1;
                p._life--;
                p.opacity = Math.max(0, Math.floor(p._life / 60 * 255));
                if (p._life <= 0) {
                    this.removeChild(p);
                    this._popups.splice(i, 1);
                }
            }
        }
        if (this._descWindow && this._arrowUpDesc && this._arrowDownDesc) {
            var scrollable = this._descWindow.isScrollable() && this._descWindow.visible;
            this._arrowUpDesc.visible = scrollable && this._descWindow._scrollY > 0;
            this._arrowDownDesc.visible = scrollable && this._descWindow._scrollY < this._descWindow._maxScrollY;
            if (scrollable && TouchInput.isTriggered() && !closeClicked) {
                if (this._arrowUpDesc.visible && this.isSpriteTouched(this._arrowUpDesc)) {
                    this._descWindow.scrollUp();
                } else if (this._arrowDownDesc.visible && this.isSpriteTouched(this._arrowDownDesc)) {
                    this._descWindow.scrollDown();
                }
            }
        }
    };

    Scene_Shop.prototype.isSpriteTouched = function(sprite) {
        var x = TouchInput.x;
        var y = TouchInput.y;
        var local = sprite.worldTransform.applyInverse({x: x, y: y});
        return local.x >= 0 && local.y >= 0 && local.x < sprite.width && local.y < sprite.height;
    };

    var _Scene_Shop_activateBuyWindow = Scene_Shop.prototype.activateBuyWindow;
    Scene_Shop.prototype.activateBuyWindow = function() {
        _Scene_Shop_activateBuyWindow.call(this);
        if (this._statusWindow) this._statusWindow.hide();
    };

    Scene_Shop.prototype.createShopBackground = function() {
        var bgName = ($gameSystem._shopBG !== undefined) ? $gameSystem._shopBG : params.bgDefault;
        if (!bgName) return;
        this._bgSprite = new Sprite(ImageManager.loadPicture(bgName));
        this._bgSprite.width = Graphics.boxWidth;
        this._bgSprite.height = Graphics.boxHeight;
        this.addChildAt(this._bgSprite, 1);
    };

    Scene_Shop.prototype.createShopTrader = function() {
        if (typeof VWSprite === 'undefined') return;
        var traderName = ($gameSystem._shopTrader !== undefined) ? $gameSystem._shopTrader : params.traderDefault;
        if (!traderName) return;
        var vm = new VWSprite(traderName);
        vm.setLoop(); vm.create();
        var tx = ($gameSystem._shopTraderX !== undefined) ? $gameSystem._shopTraderX : params.traderX;
        var ty = ($gameSystem._shopTraderY !== undefined) ? $gameSystem._shopTraderY : params.traderY;
        vm.x = tx;
        vm.y = ty;
        this.addChildAt(vm, 2);
        this._vwStorage['shopTrader'] = vm;
    };

    Scene_Shop.prototype.repositionStandardWindows = function() {
        if (this._goldWindow) {
            this._goldWindow.width = 140;
            if (params.goldX > 0) {
                this._goldWindow.x = params.goldX;
            } else {
                this._goldWindow.x = Graphics.boxWidth - this._goldWindow.width - 10;
            }
            this._goldWindow.y = params.goldY;
            this._goldWindow.createContents();
            this._goldWindow.refresh();
        }
        if (this._buyWindow) {
            this._buyWindow = this.replaceBuyWindow(this._buyWindow);
            this._buyWindow.x = params.listX;
            this._buyWindow.y = params.listY;

            // Авто-ширина: если параметр listWidth = 0, вычисляем точную ширину под колонки
            if (params.listWidth <= 0) {
                var itemW = this._buyWindow.itemWidth();
                this._buyWindow.width = this._buyWindow.standardPadding() * 2 + this._buyWindow.textPadding() * 2 + this._buyWindow.maxCols() * itemW;
            } else {
                this._buyWindow.width = params.listWidth;
            }

            // Авто-высота: если listHeight = 0, вычисляем под количество строк
            if (params.listHeight <= 0) {
                var rows = params.listMaxRows > 0 ? params.listMaxRows : Math.ceil(this._buyWindow.maxItems() / this._buyWindow.maxCols());
                var itemH = this._buyWindow.itemHeight();
                this._buyWindow.height = itemH * rows + this._buyWindow.standardPadding() * 2;
            } else {    
                if (params.listMaxRows > 0) {
                    var itemH = this._buyWindow.itemHeight();
                    this._buyWindow.height = itemH * params.listMaxRows + this._buyWindow.standardPadding() * 2 + 12;
                } else {
                    this._buyWindow.height = params.listHeight + 12;
                }
            }

            // Принудительно обновляем фон после изменения размеров
            this._buyWindow._refreshBack();
            this._buyWindow.createContents();
            this._buyWindow.refresh();
        }

        // Полная деактивация командного окна
        if (this._commandWindow) {
            this._commandWindow.hide();
            this._commandWindow.active = false;
            this._commandWindow.deactivate();
            this._commandWindow.setHandler('cancel', null);
        }
        if (this._infoWindow) this._infoWindow.hide();
        if (this._dummyWindow) this._dummyWindow.hide();
        if (this._helpWindow) this._helpWindow.hide();

        this.createDescWindow();
        this.createNameWindow();
        this.createActionWindow();

        if (this._buyWindow && this._descWindow && this._nameWindow) {
            this._buyWindow._customDescWindow = this._descWindow;
            this._buyWindow._customNameWindow = this._nameWindow;
            this._buyWindow._buyActionWindow = this._buyActionWindow;
        }
    };

    Scene_Shop.prototype.replaceBuyWindow = function(oldBuyWindow) {
        var shopGoods = oldBuyWindow._shopGoods;
        var newBuy = new Window_ShopBuyCustom(0, 0, params.listHeight, shopGoods);
        newBuy.setHelpWindow(oldBuyWindow._helpWindow);
        newBuy.setInfoWindow(oldBuyWindow._infoWindow);
        newBuy.setStatusWindow(null);
        newBuy.setHandler('cancel', this.onCancel.bind(this));
        newBuy.select(-1);
        newBuy._itemSelected = false;
        newBuy.activate();
        this.removeChild(oldBuyWindow);
        this.addChild(newBuy);
        return newBuy;
    };

    Scene_Shop.prototype.createDescWindow = function() {
        this._descWindow = new Window_ShopDesc(params.descX, params.descY, params.descWidth, params.descHeight);
        this.addWindow(this._descWindow);
        this._descWindow.hide();
    };

    Scene_Shop.prototype.createNameWindow = function() {
        this._nameWindow = new Window_ShopItemName();
        this.addWindow(this._nameWindow);
        this._nameWindow.hide();
    };

    Scene_Shop.prototype.createActionWindow = function() {
        this._buyActionWindow = new Window_ShopBuyAction(params.buyBtnX, params.buyBtnY, 180);
        this.addWindow(this._buyActionWindow);
        this._buyActionWindow.hide();
    };

    Scene_Shop.prototype.createDescScrollArrows = function() {
        var arrowSize = 32;
        this._arrowUpDesc = new Sprite();
        this._arrowDownDesc = new Sprite();
        var drawArrow = function(up) {
            var bmp = new Bitmap(arrowSize, arrowSize);
            bmp.fillAll('rgba(0,0,0,0)');
            var ctx = bmp._context;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            if (up) {
                ctx.moveTo(arrowSize/2, 4);
                ctx.lineTo(arrowSize-4, arrowSize-4);
                ctx.lineTo(4, arrowSize-4);
            } else {
                ctx.moveTo(arrowSize/2, arrowSize-4);
                ctx.lineTo(4, 4);
                ctx.lineTo(arrowSize-4, 4);
            }
            ctx.closePath();
            ctx.fill();
            return bmp;
        };
        this._arrowUpDesc.bitmap = drawArrow(true);
        this._arrowDownDesc.bitmap = drawArrow(false);
        this._arrowUpDesc.x = params.descScrollArrowX;
        this._arrowUpDesc.y = params.descScrollArrowY;
        this._arrowDownDesc.x = params.descScrollArrowX;
        this._arrowDownDesc.y = params.descScrollArrowY + arrowSize + 4;
        this._arrowUpDesc.visible = false;
        this._arrowDownDesc.visible = false;
        this.addChild(this._arrowUpDesc);
        this.addChild(this._arrowDownDesc);
    };

    Scene_Shop.prototype.updateActionEnabled = function() {
        if (this._buyActionWindow && this._buyWindow) {
            var item = this._buyWindow.item();
            var selected = this._buyWindow._itemSelected;
            var visible = selected && !!item;
            this._buyActionWindow.setEnabled(visible);
            this._buyActionWindow.visible = visible;
        }
    };

    Scene_Shop.prototype.onCancel = function() {
        if (this._buyWindow && this._buyWindow._itemSelected) {
            this._buyWindow._itemSelected = false;
            this._buyWindow._hoverIndex = -1;
            this._buyWindow.select(-1);
            this._buyWindow.refresh();
            if (this._descWindow) this._descWindow.hide();
            if (this._nameWindow) this._nameWindow.hide();
            this.updateActionEnabled();
            this._buyWindow.activate();
            return;
        }
        SceneManager.pop();
    };

    var _Scene_Shop_popScene = Scene_Shop.prototype.popScene;
    Scene_Shop.prototype.popScene = function() {
        this.onCancel();
    };

    var _Scene_Shop_terminate = Scene_Shop.prototype.terminate;
    Scene_Shop.prototype.terminate = function() {
        if (this._onContextMenu && Graphics.canvas) {
            Graphics.canvas.removeEventListener('contextmenu', this._onContextMenu);
        }
        this._onContextMenu = null;
        var vm = this._vwStorage ? this._vwStorage['shopTrader'] : null;
        if (vm) { vm._selfDestroy(); delete this._vwStorage['shopTrader']; }

        // Убираем кнопку закрытия
        if (this._closeButton) {
            this.removeChild(this._closeButton);
            this._closeButton = null;
        }

        _Scene_Shop_terminate.call(this);
    };

    Scene_Shop.prototype.showBuyPopup = function(itemName) {
        var popup = new Sprite();
        var bitmap = new Bitmap(400, 48);
        bitmap.fontSize = 28;
        bitmap.textColor = '#ffffff';
        bitmap.outlineColor = 'rgba(0, 0, 0, 0.8)';
        bitmap.outlineWidth = 4;
        bitmap.drawText('+' + itemName, 0, 0, 400, 48, 'center');
        popup.bitmap = bitmap;
        popup.x = (Graphics.boxWidth - 400) / 2;
        popup.y = Graphics.boxHeight / 2 - 24;
        popup._life = 60;
        this.addChild(popup);
        this._popups.push(popup);
    };

    Scene_Shop.prototype.onTouch = function() {};

    Scene_Shop.prototype.commandBuyAction = function() {
        var item = this._buyWindow.item();
        if (item) {
            var price = this._buyWindow.price(item);
            if ($gameParty.gold() >= price) {
                if (params.buySe && params.buySe.trim() !== '') {
                    AudioManager.playSe({ name: params.buySe, volume: 90, pitch: 100, pan: 0 });
                } else {
                    SoundManager.playShop();
                }

                $gameParty.loseGold(price);
                $gameParty.gainItem(item, 1);
                this._goldWindow.refresh();
                this._buyWindow.refresh();
                this._buyWindow.select(-1);
                this._buyWindow._itemSelected = false;
                this.updateActionEnabled();
                this._buyWindow.activate();

                this.showBuyPopup(item.name);
            } else {
                SoundManager.playBuzzer();
            }
        }
    };

})();