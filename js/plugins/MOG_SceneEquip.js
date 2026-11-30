//=============================================================================
// MOG_SceneEquip.js
//=============================================================================

/*:
 * @plugindesc (v1.5.6) Modifica a cena de equipamento.
 * (Иконки/текст ×2, окна подогнаны, навигация восстановлена,
 *  5-й слот отображается, параметры подписаны, фокус сразу на слотах,
 *  иконка оружия зависит от типа, стандартные рамки MV,
 *  увеличенные иконки без размытия, заголовок "Equipment",
 *  настройки позиции лица и имени в статусе,
 *  кнопка закрытия в правом верхнем углу,
 *  переключение слотов кликом в любом месте окна)
 * @author Moghunter (модифицировано)
 *
 * @param FontSize
 * @desc Definição do tamanho da fonte.
 * @default 20
 *
 * @param Help X-Axis
 * @desc Definição X-Axis da janela de ajuda.
 * @default 0
 *
 * @param Help Y-Axis
 * @desc Definição Y-Axis da janela de ajuda.
 * @default 516
 *
 * @param Command X-Axis
 * @desc Definição X-Axis da janela de comando.
 * @default 312
 *
 * @param Command Y-Axis
 * @desc Definição Y-Axis da janela de comando.
 * @default 10
 *
 * @param Slot X-Axis
 * @desc Definição X-Axis da janela de slot.
 * @default 312
 *
 * @param Slot Y-Axis
 * @desc Definição Y-Axis da janela de slot.
 * @default 70
 *
 * @param List X-Axis
 * @desc Definição X-Axis da janela de lista de items.
 * @default 305
 *
 * @param List Y-Axis
 * @desc Definição Y-Axis da janela de lista de items.
 * @default 280
 *
 * @param Status X-Axis
 * @desc Definição X-Axis da janela de status.
 * @default 10
 *
 * @param Status Y-Axis
 * @desc Definição Y-Axis da janela de  status.
 * @default 120
 *
 * @param Slot0_Icon
 * @desc ID иконки для слота 0 (fallback, если тип оружия не задан).
 * @default 116
 *
 * @param Slot1_Icon
 * @desc ID иконки для слота 1 (Щит). 0 - не показывать.
 * @default 118
 *
 * @param Slot2_Icon
 * @desc ID иконки для слота 2 (Голова). 0 - не показывать.
 * @default 120
 *
 * @param Slot3_Icon
 * @desc ID иконки для слота 3 (Тело). 0 - не показывать.
 * @default 122
 *
 * @param Slot4_Icon
 * @desc ID иконки для слота 4 (Аксессуар). 0 - не показывать.
 * @default 124
 *
 * @param Slot5_Icon
 * @desc ID иконки для слота 5. 0 - не показывать.
 * @default 0
 *
 * @param Weapon Type 1 Icon
 * @desc Иконка для типа оружия 1.
 * @default 0
 *
 * @param Weapon Type 2 Icon
 * @desc Иконка для типа оружия 2.
 * @default 0
 *
 * @param Weapon Type 3 Icon
 * @desc Иконка для типа оружия 3.
 * @default 0
 *
 * @param Weapon Type 4 Icon
 * @desc Иконка для типа оружия 4.
 * @default 0
 *
 * @param Weapon Type 5 Icon
 * @desc Иконка для типа оружия 5.
 * @default 0
 *
 * @param Weapon Type 6 Icon
 * @desc Иконка для типа оружия 6.
 * @default 0
 *
 * @param Weapon Type 7 Icon
 * @desc Иконка для типа оружия 7.
 * @default 0
 *
 * @param Weapon Type 8 Icon
 * @desc Иконка для типа оружия 8.
 * @default 0
 *
 * @param Weapon Type 9 Icon
 * @desc Иконка для типа оружия 9.
 * @default 0
 *
 * @param Weapon Type 10 Icon
 * @desc Иконка для типа оружия 10.
 * @default 0
 *
 * @param Weapon Type 11 Icon
 * @desc Иконка для типа оружия 11.
 * @default 0
 *
 * @param Weapon Type 12 Icon
 * @desc Иконка для типа оружия 12.
 * @default 0
 *
 * @param Weapon Type 13 Icon
 * @desc Иконка для типа оружия 13.
 * @default 0
 *
 * @param Weapon Type 14 Icon
 * @desc Иконка для типа оружия 14.
 * @default 0
 *
 * @param Weapon Type 15 Icon
 * @desc Иконка для типа оружия 15.
 * @default 0
 *
 * @param Weapon Type 16 Icon
 * @desc Иконка для типа оружия 16.
 * @default 0
 *
 * @param Weapon Type 17 Icon
 * @desc Иконка для типа оружия 17.
 * @default 0
 *
 * @param Weapon Type 18 Icon
 * @desc Иконка для типа оружия 18.
 * @default 0
 *
 * @param Weapon Type 19 Icon
 * @desc Иконка для типа оружия 19.
 * @default 0
 *
 * @param Weapon Type 20 Icon
 * @desc Иконка для типа оружия 20.
 * @default 0
 *
 * @param Equip Title Text
 * @desc Текст заголовка в правом верхнем углу.
 * @default Equipment
 *
 * @param Equip Title Font Size
 * @desc Размер шрифта заголовка.
 * @default 28
 *
 * @param Equip Title X
 * @desc Положение заголовка по X.
 * @default 400
 *
 * @param Equip Title Y
 * @desc Положение заголовка по Y.
 * @default 20
 *
 * @param Face X
 * @desc Положение лица персонажа по X.
 * @default 150
 *
 * @param Face Y
 * @desc Положение лица персонажа по Y.
 * @default 0
 *
 * @param Actor Name X
 * @desc Смещение имени персонажа по X (от левого края + textPadding).
 * @default 120
 *
 * @param Actor Name Y
 * @desc Смещение имени персонажа по Y.
 * @default 0
 *
 * @param Close Button Image
 * @text Файл кнопки закрытия
 * @desc Имя файла из img/pictures/ (без расширения).
 * @default close
 *
 * @param Close Button Margin Right
 * @text Отступ кнопки закрытия справа
 * @type number
 * @default 20
 *
 * @param Close Button Margin Top
 * @text Отступ кнопки закрытия сверху
 * @type number
 * @default 20
 *
 * @param Close Button Scale
 * @text Масштаб кнопки закрытия
 * @type number
 * @decimals 2
 * @default 1
 *
 * @help
 * =============================================================================
 * +++ MOG - Scene Equip (v1.5.6) +++
 * By Moghunter
 * https://mogplugins.com
 * =============================================================================
 * Modifica a cena de equipamento.
 *
 * =============================================================================
 * UTILIZAÇÃO
 * =============================================================================
 * As imagens do sistema deverão ser gravados na pasta.
 *
 * /img/menus/equip/
 *
 * =============================================================================
 * МОДИФИКАЦИИ:
 * - Фокус при входе сразу на слотах экипировки.
 * - Иконки и названия предметов увеличены в 2 раза (64x64).
 * - Высота строк в окнах слотов/списка = 72.
 * - Ширина окон слотов/предметов уменьшена вдвое, высота на 5 строк.
 * - 5-й слот отображается корректно.
 * - Параметры подписаны (названия из базы).
 * - Иконка первого слота зависит от типа оружия.
 * - Окна используют стандартные рамки MV.
 * - Увеличенные иконки без размытия (context.imageSmoothingEnabled).
 * - Исправлен цвет названий предметов в слотах (белый).
 * - Настраиваемый заголовок "Equipment" (текст, размер, позиция).
 * - Настройки позиции лица и имени персонажа в окне статуса.
 * - Надпись "Снять" сверху списка, шрифт как у предметов, выравнивание влево.
 * - Количество предметов в списке экипировки (если >1).
 * - В окне статуса итоговые значения сдвинуты правее.
 * - Имя персонажа в статусе увеличенным шрифтом.
 * - Имя выровнено по центру относительно координаты X.
 * - Кнопка закрытия (img/pictures/close.png) в правом верхнем углу,
 *   ЛКМ по ней = нажатие ESC (выход из сцены экипировки).
 * - Перевод названий параметров и заголовка "Equipment" -> "Снаряжение"
 *   на русский при активном языке "Russian" (совместимо с
 *   SRD_TranslationEngine). При других языках — оригинал.
 * - Переключение слотов экипировки кликом мыши напрямую в любом месте
 *   слота (не только по иконке).
 */

var Imported = Imported || {};
Imported.MOG_SceneEquip = true;
var Moghunter = Moghunter || {};

Moghunter.parameters = PluginManager.parameters('MOG_SceneEquip');
Moghunter.scEquip_FontSize = Number(Moghunter.parameters['FontSize'] || 20);
Moghunter.scEquip_HelpWindowX = Number(Moghunter.parameters['Help X-Axis'] || 0);
Moghunter.scEquip_HelpWindowY = Number(Moghunter.parameters['Help Y-Axis'] || 516);
Moghunter.scEquip_ComWindowX = Number(Moghunter.parameters['Command X-Axis'] || 312);
Moghunter.scEquip_ComWindowY = Number(Moghunter.parameters['Command Y-Axis'] || 10);
Moghunter.scEquip_SlotWindowX = Number(Moghunter.parameters['Slot X-Axis'] || 312);
Moghunter.scEquip_SlotWindowY = Number(Moghunter.parameters['Slot Y-Axis'] || 70);
Moghunter.scEquip_ItemWindowX = Number(Moghunter.parameters['List X-Axis'] || 305);
Moghunter.scEquip_ItemWindowY = Number(Moghunter.parameters['List Y-Axis'] || 280);
Moghunter.scEquip_StatusWindowX = Number(Moghunter.parameters['Status X-Axis'] || 10);
Moghunter.scEquip_StatusWindowY = Number(Moghunter.parameters['Status Y-Axis'] || 120);

Moghunter.scEquip_SlotIcons = [
    Number(Moghunter.parameters['Slot0_Icon'] || 0),
    Number(Moghunter.parameters['Slot1_Icon'] || 0),
    Number(Moghunter.parameters['Slot2_Icon'] || 0),
    Number(Moghunter.parameters['Slot3_Icon'] || 0),
    Number(Moghunter.parameters['Slot4_Icon'] || 0),
    Number(Moghunter.parameters['Slot5_Icon'] || 0)
];

Moghunter.scEquip_WeaponTypeIcons = [];
for (var i = 1; i <= 20; i++) {
    Moghunter.scEquip_WeaponTypeIcons[i] = Number(Moghunter.parameters['Weapon Type ' + i + ' Icon'] || 0);
}

// Заголовок
Moghunter.scEquip_TitleText = String(Moghunter.parameters['Equip Title Text'] || 'Equipment');
Moghunter.scEquip_TitleFontSize = Number(Moghunter.parameters['Equip Title Font Size'] || 28);
Moghunter.scEquip_TitleX = Number(Moghunter.parameters['Equip Title X'] || 400);
Moghunter.scEquip_TitleY = Number(Moghunter.parameters['Equip Title Y'] || 20);

// Лицо и имя персонажа в статусе
Moghunter.scEquip_FaceX = Number(Moghunter.parameters['Face X'] || 150);
Moghunter.scEquip_FaceY = Number(Moghunter.parameters['Face Y'] || 0);
Moghunter.scEquip_ActorNameX = Number(Moghunter.parameters['Actor Name X'] || 120);
Moghunter.scEquip_ActorNameY = Number(Moghunter.parameters['Actor Name Y'] || 0);

// === Кнопка закрытия ===
Moghunter.scEquip_CloseImg         = String(Moghunter.parameters['Close Button Image'] || 'close');
Moghunter.scEquip_CloseMarginRight = Number(Moghunter.parameters['Close Button Margin Right'] || 20);
Moghunter.scEquip_CloseMarginTop   = Number(Moghunter.parameters['Close Button Margin Top'] || 20);
Moghunter.scEquip_CloseScale       = Number(Moghunter.parameters['Close Button Scale'] || 1);

// === Перевод названий параметров и заголовка (окно статуса) ===
Moghunter.scEquip_ParamTranslations = {
    "Russian": {
        "Equipment":     "Снаряжение",
        "Remove":        "Снять",
        "Max. HP":        "Макс. HP",
        "Max MP":        "Макс MP",
        "Max. AP":        "Макс. AP",
        "Attack":        "Атака",
        "Defense":       "Защита",
        "Magic":         "Магия",
        "Magic Attack":  "Магия",
        "Magic Defense": "Маг. защита",
        "Penetration":   "Пробитие",
        "Agility":       "Скорость",
        "Speed":         "Скорость",
        "Luck":          "Удача"
    }
};

Moghunter.scEquip_translateParam = function(name) {
    if (!name) return name;
    if (typeof ConfigManager === 'undefined' || typeof ConfigManager.getLanguage !== 'function') {
        return name;
    }
    var lang = ConfigManager.getLanguage();
    if (!lang) return name;
    var map = Moghunter.scEquip_ParamTranslations[lang];
    if (map && map[name] !== undefined) return map[name];
    return name;
};

ImageManager.loadMenusequip = function(filename) {
    return this.loadBitmap('img/menus/equip/', filename, 0, true);
};

//=============================================================================
// ** Scene Equip
//=============================================================================

var _mog_scEquip_createBackground = Scene_Equip.prototype.createBackground;
Scene_Equip.prototype.createBackground = function() {
    _mog_scEquip_createBackground.call(this);
    this._field = new Sprite();
    this.addChild(this._field);
};

var _mog_scEquipM_create = Scene_Equip.prototype.create;
Scene_Equip.prototype.create = function() {
    _mog_scEquipM_create.call(this);
    this._helpWindow.x = Moghunter.scEquip_HelpWindowX;
    this._helpWindow.y = Moghunter.scEquip_HelpWindowY;
    this._helpWindowOrg = [this._helpWindow.x, this._helpWindow.y];

    this._commandWindow.x = Moghunter.scEquip_ComWindowX;
    this._commandWindow.y = Moghunter.scEquip_ComWindowY;
    this._commandWindow.contents.fontSize = Moghunter.scEquip_FontSize;
    this._commandWindowOrg = [this._commandWindow.x, this._commandWindow.y];

    this._slotWindow.x = Moghunter.scEquip_SlotWindowX;
    this._slotWindow.y = Moghunter.scEquip_SlotWindowY;
    this._slotWindow.width = Math.floor(this._slotWindow.width / 2);
    this._slotWindow.height = this._slotWindow.fittingHeight(6);
    this._slotWindow.createContents();
    this._slotWindow.refresh();
    this._slotWindowOrg = [this._slotWindow.x, this._slotWindow.y];

    this._itemWindow.x = Moghunter.scEquip_ItemWindowX;
    this._itemWindow.y = Moghunter.scEquip_ItemWindowY;
    this._itemWindow.width = this._slotWindow.width;
    this._itemWindow.height = this._itemWindow.fittingHeight(6);
    this._itemWindow.createContents();
    this._itemWindow.refresh();
    this._itemWindowOrg = [this._itemWindow.x, this._itemWindow.y];

    this._statusWindow.x = Moghunter.scEquip_StatusWindowX;
    this._statusWindow.y = Moghunter.scEquip_StatusWindowY;
    this._statusWindowOrg = [this._statusWindow.x, this._statusWindow.y];

    this._layout = new Sprite(ImageManager.loadMenusequip("Layout"));
    this._field.addChild(this._layout);

    this.createTitleSprite();
    this.createCloseButton();
    this.resetPosition();
};

Scene_Equip.prototype.createTitleSprite = function() {
    this._titleSprite = new Sprite();
    var text = Moghunter.scEquip_translateParam(Moghunter.scEquip_TitleText);
    var fontSize = Moghunter.scEquip_TitleFontSize;
    var x = Moghunter.scEquip_TitleX;
    var y = Moghunter.scEquip_TitleY;

    var bitmap = new Bitmap(200, 60);
    bitmap.fontSize = fontSize;
    bitmap.textColor = '#ffffff';
    bitmap.drawText(text, 0, 0, 200, 60, 'right');

    this._titleSprite.bitmap = bitmap;
    this._titleSprite.x = x;
    this._titleSprite.y = y;
    this._field.addChild(this._titleSprite);
};

// === Кнопка закрытия (аналог ESC) ===

Scene_Equip.prototype.createCloseButton = function() {
    var bmp = ImageManager.loadPicture(Moghunter.scEquip_CloseImg);
    this._closeButton = new Sprite(bmp);
    this._closeButton.scale.x = Moghunter.scEquip_CloseScale;
    this._closeButton.scale.y = Moghunter.scEquip_CloseScale;
    this._closeButton.opacity = 255;
    this._closeBtnHovered = false;
    this.addChild(this._closeButton);
};

Scene_Equip.prototype.isCloseButtonTouched = function() {
    var s = this._closeButton;
    if (!s || !s.visible || !s.bitmap || !s.bitmap.isReady()) return false;
    var local = s.worldTransform.applyInverse({ x: TouchInput.x, y: TouchInput.y });
    return local.x >= 0 && local.y >= 0 &&
           local.x < s.width && local.y < s.height;
};

Scene_Equip.prototype.updateCloseButton = function() {
    var s = this._closeButton;
    if (!s || !s.bitmap) return;

    if (s.bitmap.isReady()) {
        var w = s.bitmap.width * Moghunter.scEquip_CloseScale;
        var h = s.bitmap.height * Moghunter.scEquip_CloseScale;
        s.x = Graphics.boxWidth - w - Moghunter.scEquip_CloseMarginRight;
        s.y = Moghunter.scEquip_CloseMarginTop;
    }

    var hovered = this.isCloseButtonTouched();
    if (hovered !== this._closeBtnHovered) {
        this._closeBtnHovered = hovered;
        s.opacity = hovered ? 200 : 255;
    }

    if (TouchInput.isTriggered() && hovered) {
        this.onCloseButtonClick();
    }
};

Scene_Equip.prototype.onCloseButtonClick = function() {
    SoundManager.playCancel();
    this.popScene();
};

var _mog_scEquipM_start = Scene_Equip.prototype.start;
Scene_Equip.prototype.start = function() {
    _mog_scEquipM_start.call(this);
    this._commandWindow.deactivate();
    this._slotWindow.activate();
    this._slotWindow.select(0);
};

var _mog_scsEquipM_onActorChange = Scene_Equip.prototype.onActorChange;
Scene_Equip.prototype.onActorChange = function() {
    _mog_scsEquipM_onActorChange.call(this);
    this.resetPosition();
    this.update();
};

Scene_Equip.prototype.resetPosition = function() {
    var slide = 100;
    this._helpWindow.y = this._helpWindowOrg[1] + slide;
    this._commandWindow.y = this._commandWindowOrg[1] - slide;
    this._slotWindow.x = this._slotWindowOrg[0] + slide;
    this._itemWindow.x = this._itemWindowOrg[0] + slide;
    this._statusWindow.x = this._statusWindowOrg[0] - slide;

    this._helpWindow.contentsOpacity = 0;
    this._commandWindow.contentsOpacity = 0;
    this._slotWindow.contentsOpacity = 0;
    this._itemWindow.contentsOpacity = 0;
    this._statusWindow.contentsOpacity = 0;
};

Scene_Equip.prototype.updateSlide = function() {
    var slideSpeed = 5;
    var opcSpeed = 10;

    this._helpWindow.contentsOpacity += opcSpeed;
    this._commandWindow.contentsOpacity += opcSpeed;
    this._slotWindow.contentsOpacity += opcSpeed;
    this._itemWindow.contentsOpacity += opcSpeed;
    this._statusWindow.contentsOpacity += opcSpeed;

    if (this._helpWindow.y > this._helpWindowOrg[1]) {
        this._helpWindow.y -= slideSpeed;
        if (this._helpWindow.y < this._helpWindowOrg[1]) this._helpWindow.y = this._helpWindowOrg[1];
    }
    if (this._commandWindow.y < this._commandWindowOrg[1]) {
        this._commandWindow.y += slideSpeed;
        if (this._commandWindow.y > this._commandWindowOrg[1]) this._commandWindow.y = this._commandWindowOrg[1];
    }
    if (this._slotWindow.x > this._slotWindowOrg[0]) {
        this._slotWindow.x -= slideSpeed;
        if (this._slotWindow.x < this._slotWindowOrg[0]) this._slotWindow.x = this._slotWindowOrg[0];
    }
    if (this._itemWindow.x > this._itemWindowOrg[0]) {
        this._itemWindow.x -= slideSpeed;
        if (this._itemWindow.x < this._itemWindowOrg[0]) this._itemWindow.x = this._itemWindowOrg[0];
    }
    if (this._statusWindow.x < this._statusWindowOrg[0]) {
        this._statusWindow.x += slideSpeed;
        if (this._statusWindow.x > this._statusWindowOrg[0]) this._statusWindow.x = this._statusWindowOrg[0];
    }
};

Scene_Equip.prototype.updateSprites = function() {
    this.updateSlide();
};

var _mog_scEquipM_update = Scene_Equip.prototype.update;
Scene_Equip.prototype.update = function() {
    _mog_scEquipM_update.call(this);
    if (this._layout) this.updateSprites();
    this.updateCloseButton();
};

var _mog_scEquipM_terminate = Scene_Equip.prototype.terminate;
Scene_Equip.prototype.terminate = function() {
    if (this._closeButton) {
        this.removeChild(this._closeButton);
        this._closeButton = null;
    }
    _mog_scEquipM_terminate.call(this);
};

//=============================================================================
// ** Window EquipSlot
//=============================================================================
Window_EquipSlot.prototype.lineHeight = function() {
    return 72;
};

Window_EquipSlot.prototype.itemHeight = function() {
    return this.lineHeight();
};

Window_EquipSlot.prototype.drawItem = function(index) {
    this.contents.fontSize = Moghunter.scEquip_FontSize * 2;
    if (this._actor) {
        var rect = this.itemRectForText(index);
        var iconWh = Window_Base._iconWidth * 2;
        var slotIconId = this.slotIconId(index);

        if (slotIconId > 0) {
            var bitmap = ImageManager.loadSystem('IconSet');
            var sx = slotIconId % 16 * Window_Base._iconWidth;
            var sy = Math.floor(slotIconId / 16) * Window_Base._iconHeight;
            var dx = rect.x;
            var dy = rect.y + (this.itemHeight() - iconWh) / 2;

            var ctx = this.contents.context;
            var smooth = ctx.imageSmoothingEnabled;
            ctx.imageSmoothingEnabled = false;
            this.contents.blt(bitmap, sx, sy, Window_Base._iconWidth, Window_Base._iconHeight, dx, dy, iconWh, iconWh);
            ctx.imageSmoothingEnabled = smooth;
        }

        var itemX = rect.x + (slotIconId > 0 ? iconWh + 8 : 0);
        var itemWidth = rect.width - (slotIconId > 0 ? iconWh + 8 : 0);

        this.changeTextColor(this.normalColor());
        this.changePaintOpacity(this.isEnabled(index));
        var item = this._actor.equips()[index];
        this.drawItemName(item, itemX, rect.y, itemWidth);
        this.changePaintOpacity(true);
    }
};

Window_EquipSlot.prototype.slotIconId = function(index) {
    if (index !== 0) return Moghunter.scEquip_SlotIcons[index] || 0;

    var item = this._actor.equips()[0];
    if (item && DataManager.isWeapon(item)) {
        var wtypeId = item.wtypeId;
        return Moghunter.scEquip_WeaponTypeIcons[wtypeId] || Moghunter.scEquip_SlotIcons[0];
    } else {
        var types = this._actor.equipWeaponTypes();
        for (var i = 0; i < types.length; i++) {
            var icon = Moghunter.scEquip_WeaponTypeIcons[types[i]];
            if (icon > 0) return icon;
        }
        return Moghunter.scEquip_SlotIcons[0];
    }
};

Window_EquipSlot.prototype.drawItemName = function(item, x, y, width) {
    if (item) {
        var iconIndex = item.iconIndex;
        var bitmap = ImageManager.loadSystem('IconSet');
        var pw = Window_Base._iconWidth * 2;
        var ph = Window_Base._iconHeight * 2;
        var sx = iconIndex % 16 * Window_Base._iconWidth;
        var sy = Math.floor(iconIndex / 16) * Window_Base._iconHeight;

        var ctx = this.contents.context;
        var smooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        this.contents.blt(bitmap, sx, sy, Window_Base._iconWidth, Window_Base._iconHeight, x, y, pw, ph);
        ctx.imageSmoothingEnabled = smooth;

        this.drawText(item.name, x + pw + 8, y, width - pw - 8);
    } else {
        this.drawText("", x, y, width);
    }
};

//=============================================================================
// ** Window Equip Command (скрыто)
//=============================================================================
Scene_Equip.prototype.onSlotCancel = function() {
    this.popScene();
};

Scene_Equip.prototype.createCommandWindow = function() {
    this._commandWindow = new Window_EquipCommand(0, 0);
    this._commandWindow.x = Moghunter.scEquip_ComWindowX;
    this._commandWindow.y = Moghunter.scEquip_ComWindowY;
    this._commandWindow.visible = false;
    this.addWindow(this._commandWindow);
};

//=============================================================================
// ** Window EquipStatus
//=============================================================================
var _mog_scequip_westatus_initialize = Window_EquipStatus.prototype.initialize;
Window_EquipStatus.prototype.initialize = function(x, y) {
    _mog_scequip_westatus_initialize.call(this, x, y);
    this._parImg = ImageManager.loadMenusequip("Par");
    this._parData = [0, 0];
};

Window_EquipStatus.prototype.createFaceSprite = function() {
    this._faceSprite = new Sprite();
    this._faceSprite.x = Moghunter.scEquip_FaceX;
    this._faceSprite.y = Moghunter.scEquip_FaceY;
    this.addChild(this._faceSprite);
};

Window_EquipStatus.prototype.refresh = function() {
    this.contents.clear();
    this.contents.fontSize = 22;
    if (this._actor) {
        this._parData[0] = this._parImg.width / 3;
        this._parData[1] = this._parImg.height;
        if (!this._faceSprite) this.createFaceSprite();
        this.refreshFaceSprite();
        var nameX = this.textPadding() + Moghunter.scEquip_ActorNameX;
        var nameY = Moghunter.scEquip_ActorNameY;

        var oldFontSize = this.contents.fontSize;
        this.contents.fontSize = 26;

        // --- ИСПРАВЛЕНИЕ ---
        // Приводим имя к строке (на случай, если в БД оно не строка)
        // и подставляем переменные \V[n], \N[n], \evalText<<...>> и т.п.
        var name = String(this._actor.name());
        name = this.convertEscapeCharacters(name);

        var nameWidth = this.textWidth(name);
        this.changeTextColor(this.hpColor(this._actor));
        this.drawText(name, nameX - nameWidth / 2, nameY, nameWidth, 'center');
        this.resetTextColor();
        this.contents.fontSize = oldFontSize;

        for (var i = 0; i < 8; i++) {
            this.drawItem(0, 53 + this.lineHeight() * i, i);
        }
    }
};

Window_EquipStatus.prototype.refreshFaceSprite = function() {
    this._faceSprite.bitmap = ImageManager.loadMenusFaces1("Actor_" + this._actor._actorId);
};

Window_EquipStatus.prototype.windowHeight = function() {
    return 400;
};

Window_EquipStatus.prototype.drawParamName = function(x, y, paramId) {
    if ($dataSystem && $dataSystem.terms && $dataSystem.terms.params[paramId]) {
        var name = $dataSystem.terms.params[paramId];
        name = Moghunter.scEquip_translateParam(name);
        this.changeTextColor(this.systemColor());
        this.drawText(name, x, y, 120);
        this.resetTextColor();
    }
};

Window_EquipStatus.prototype.drawRightArrowM = function(x, y, paramId) {
    var newValue = this._tempActor.param(paramId);
    var diffvalue = newValue - this._actor.param(paramId);
    var sx;
    if (diffvalue > 0) {
        sx = this._parData[0];
    } else if (diffvalue < 0) {
        sx = this._parData[0] * 2;
    } else {
        sx = 0;
    }

    var ctx = this.contents.context;
    var smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    this.contents.blt(this._parImg, sx, 0, this._parData[0], this._parData[1], x, y);
    ctx.imageSmoothingEnabled = smooth;
};

Window_EquipStatus.prototype.drawItem = function(x, y, paramId) {
    this.drawParamName(x + this.textPadding(), y, paramId);
    if (this._actor) {
        this.drawCurrentParam(x + 120, y, paramId);
        if (this._tempActor) {
            this.drawRightArrowM(x + 188, y + 6, paramId);
        }
    }
    if (this._tempActor) {
        this.drawNewParam(x + 222, y, paramId);
    }
};

var _mog_scnEquipUpdate = Window_EquipStatus.prototype.update;
Window_EquipStatus.prototype.update = function() {
    _mog_scnEquipUpdate.call(this);
    if (this._faceSprite) this._faceSprite.opacity = this.contentsOpacity;
};

//=============================================================================
// ** Window EquipItem
//=============================================================================
Window_EquipItem.prototype.lineHeight = function() {
    return 72;
};

Window_EquipItem.prototype.itemHeight = function() {
    return this.lineHeight();
};

Window_EquipItem.prototype.drawItemName = function(item, x, y, width) {
    this.contents.fontSize = Moghunter.scEquip_FontSize * 2;
    if (item) {
        var iconIndex = item.iconIndex;
        var bitmap = ImageManager.loadSystem('IconSet');
        var pw = Window_Base._iconWidth * 2;
        var ph = Window_Base._iconHeight * 2;
        var sx = iconIndex % 16 * Window_Base._iconWidth;
        var sy = Math.floor(iconIndex / 16) * Window_Base._iconHeight;

        var ctx = this.contents.context;
        var smooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        this.contents.blt(bitmap, sx, sy, Window_Base._iconWidth, Window_Base._iconHeight, x, y, pw, ph);
        ctx.imageSmoothingEnabled = smooth;

        var num = $gameParty.numItems(item);
        if (num > 1) {
            var numText = 'x' + num;
            var numWidth = this.textWidth(numText);
            this.drawText(item.name, x + pw + 8, y, width - pw - 8 - numWidth - 4);
            this.drawText(numText, x + width - numWidth, y, numWidth);
        } else {
            this.drawText(item.name, x + pw + 8, y, width - pw - 8);
        }
    } else {
        this.drawText("", x, y, width);
    }
};

Window_EquipItem.prototype.drawItem = function(index) {
    if (this._actor) {
        var rect = this.itemRectForText(index);
        this.contents.fontSize = Moghunter.scEquip_FontSize * 2;
        this.resetTextColor();
        this.changePaintOpacity(this.isEnabled(index));
        var item = this._data && this._data[index] ? this._data[index] : null;
        if (item) {
            this.drawItemName(item, rect.x, rect.y, rect.width);
        } else {
            this.changeTextColor(this.normalColor());
            var iconWidth = Window_Base._iconWidth * 2;
            var textX = rect.x + iconWidth + 8;
            var textWidth = rect.width - iconWidth - 8;
            this.drawText(Moghunter.scEquip_translateParam('Remove'), textX, rect.y, textWidth, 'left');
        }
        this.changePaintOpacity(true);
    }
};

var _mog_WindowEquipItem_makeItemList = Window_EquipItem.prototype.makeItemList;
Window_EquipItem.prototype.makeItemList = function() {
    _mog_WindowEquipItem_makeItemList.call(this);
    if (this._slotId === 0) {
        this._data = this._data.filter(function(item) { return item !== null; });
    } else {
        if (!this._actor.equips()[this._slotId]) {
            this._data = this._data.filter(function(item) { return item !== null; });
        } else {
            var nullIndex = this._data.indexOf(null);
            if (nullIndex > 0) {
                this._data.splice(nullIndex, 1);
                this._data.unshift(null);
            }
        }
    }
};

Window_EquipItem.prototype.maxCols = function() {
    return 1;
};

//=============================================================================
// ** Slot Switching via Click (Переключение слотов без выхода из окна предметов)
//   + мигающая подсветка слота по наведению мыши (без мгновенного перехода)
//=============================================================================

// --- Инициализация: создаём спрайт подсветки наведения ---
var _mog_Window_EquipSlot_initialize = Window_EquipSlot.prototype.initialize;
Window_EquipSlot.prototype.initialize = function() {
    _mog_Window_EquipSlot_initialize.apply(this, arguments);
    this._hoverIndex = -1;
    this._hoverHighlightSprite = new Sprite();
    this._hoverHighlightSprite.bitmap = new Bitmap(1, 1);
    this._hoverHighlightSprite.bitmap.fillAll('white');
    this._hoverHighlightSprite.opacity = 0;
    this._hoverHighlightSprite.visible = false;
    this.addChild(this._hoverHighlightSprite);
};

// --- Обновление спрайта подсветки каждый кадр (позиция + мигание) ---
var _mog_Window_EquipSlot_update = Window_EquipSlot.prototype.update;
Window_EquipSlot.prototype.update = function() {
    _mog_Window_EquipSlot_update.call(this);
    this.updateHoverHighlightSprite();
};

Window_EquipSlot.prototype.updateHoverHighlightSprite = function() {
    var s = this._hoverHighlightSprite;
    if (!s) return;

    var scene = SceneManager._scene;
    if (!(scene instanceof Scene_Equip) ||
        !scene._itemWindow || !scene._itemWindow.active) {
        s.visible = false;
        this._hoverIndex = -1;
        return;
    }

    var hoverIdx  = this._hoverIndex;
    var committed = scene._itemWindow._slotId;

    if (typeof hoverIdx !== 'number' || hoverIdx < 0 ||
        hoverIdx === committed || !this.visible) {
        s.visible = false;
        return;
    }

    var rect = this.itemRect(hoverIdx);
    if (!rect || rect.width <= 0 || rect.height <= 0) {
        s.visible = false;
        return;
    }

    var pad = this.padding;
    s.x = rect.x + pad - this.origin.x;
    s.y = rect.y + pad - this.origin.y;
    s.scale.x = rect.width;
    s.scale.y = rect.height;
    s.visible = true;

    // Плавное мигание (синусоида), период ~0.5 сек
    s.opacity = 40 + 40 * Math.sin(Graphics.frameCount * 0.1);
};

// --- Обработка касаний/мыши ---
var _mog_Window_EquipSlot_processTouch = Window_EquipSlot.prototype.processTouch;
Window_EquipSlot.prototype.processTouch = function() {
    var scene = SceneManager._scene;

    if (this.isOpen() && !this.isOpenAndActive() &&
        scene instanceof Scene_Equip &&
        scene._itemWindow && scene._itemWindow.active) {

        if (TouchInput.isMoved() || TouchInput.isTriggered()) {
            this.updateHoverHighlight(scene);
        }
        if (TouchInput.isTriggered()) {
            this.processSlotClick(scene);
        }
        return;
    }
    _mog_Window_EquipSlot_processTouch.call(this);
};

// Обновляет индекс слота под курсором БЕЗ перемещения курсора окна.
Window_EquipSlot.prototype.updateHoverHighlight = function(scene) {
    var committed = (typeof scene._itemWindow._slotId === 'number' &&
                     scene._itemWindow._slotId >= 0)
                    ? scene._itemWindow._slotId
                    : -1;

    var x = this.canvasToLocalX(TouchInput.x);
    var y = this.canvasToLocalY(TouchInput.y);

    var hoverIndex = -1;
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        var row = Math.floor((y - this.padding) / this.itemHeight());
        var idx = this.topIndex() + row;
        if (idx >= 0 && idx < this.maxItems()) {
            hoverIndex = idx;
        }
    }

    // Подсветка — только если это ДРУГОЙ слот, отличный от текущего
    this._hoverIndex = (hoverIndex >= 0 && hoverIndex !== committed)
                       ? hoverIndex : -1;
};

// Переключение слота только по клику.
Window_EquipSlot.prototype.processSlotClick = function(scene) {
    var x = this.canvasToLocalX(TouchInput.x);
    var y = this.canvasToLocalY(TouchInput.y);

    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;

    var row = Math.floor((y - this.padding) / this.itemHeight());
    var index = this.topIndex() + row;

    if (index < 0 || index >= this.maxItems()) return;

    var committed = scene._itemWindow._slotId;
    if (index !== committed) {
        this.select(index);              // теперь курсор двигается именно здесь
        SoundManager.playCursor();
        scene._itemWindow.setSlotId(index);
        scene._itemWindow.select(0);
        scene._itemWindow.activate();
        scene._statusWindow.refresh();
    }

    scene._skipItemTouch = true;
};

// Игнорируем клик в окне предметов, если он уже обработан окном слотов
var _mog_Window_EquipItem_processTouch = Window_EquipItem.prototype.processTouch;
Window_EquipItem.prototype.processTouch = function() {
    var scene = SceneManager._scene;
    if (scene instanceof Scene_Equip && scene._skipItemTouch) {
        scene._skipItemTouch = false;
        return;
    }
    _mog_Window_EquipItem_processTouch.call(this);
};