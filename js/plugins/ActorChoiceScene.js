/*:
 * @target MV
 * @plugindesc Выбор персонажа из пула акторов с пометкой «Избранник» (в стиле CustomPartyScene).
 * @author Claude
 *
 * @param bustFolder
 * @text Папка портретов
 * @desc Пусто = та же загрузка faces3, что в CustomPartyScene. Или путь, например img/menus/faces/faces3/
 * @default
 *
 * @param badgeImage
 * @text Картинка избранника
 * @desc Картинка из img/pictures/, которая рисуется поверх портрета избранника.
 * @type file
 * @dir img/pictures/
 * @require 1
 * @default
 *
 * @param badgeX
 * @text Метка: X
 * @desc Большой портрет. Смещение от центра: плюс - вправо, минус - влево.
 * @default 0
 *
 * @param badgeY
 * @text Метка: Y
 * @desc Большой портрет. Высота от низа: больше - выше, меньше - ниже.
 * @default 300
 *
 * @param badgeScale
 * @text Метка: масштаб
 * @default 1
 *
 * @param faceBadgeScale
 * @text Метка на лицах резерва: масштаб
 * @default 0.4
 *
 * @param arrowY
 * @text Стрелки: высота
 * @desc На сколько пикселей выше низа экрана находятся стрелки прокрутки.
 * @default 320
 *
 * @param arrowScale
 * @text Стрелки: масштаб
 * @default 2
 *
 * @param faceBadgeX
 * @text Метка на лицах: X
 * @desc От правого верхнего угла лица: плюс - вправо, минус - влево.
 * @default 0
 *
 * @param faceBadgeY
 * @text Метка на лицах: Y
 * @desc Плюс - выше, минус - ниже.
 * @default 0
 *
 * @param closeX
 * @text Крестик: X
 * @desc Координата левого края кнопки close в окне выбора. Пусто = справа сверху.
 * @default
 *
 * @param closeY
 * @text Крестик: Y
 * @desc Координата верхнего края кнопки close в окне выбора. Пусто = справа сверху.
 * @default
 *
 * @param onlyOne
 * @text Только один избранник
 * @type boolean
 * @default true
 *
 * @param canCancel
 * @text Можно закрыть без выбора
 * @type boolean
 * @default true
 *
 * @param title
 * @text Заголовок
 * @default Выбор избранника
 *
 * @param question
 * @text Вопрос подтверждения
 * @desc %1 заменяется на имя персонажа.
 * @default Выбрать персонажа %1?
 *
 * @param yesText
 * @text Текст «Да»
 * @default Да
 *
 * @param noText
 * @text Текст «Нет»
 * @default Нет
 *
 * @param randomPool
 * @text Пул для RandomJoin
 * @desc ID акторов, например 2-8 12. Пусто = все акторы с именем из базы.
 * @default
 *
 * @param joinTitle
 * @text Надпись при присоединении
 * @default К отряду присоединились
 *
 * @param removeTitle
 * @text Заголовок исключения
 * @default Кого исключить?
 *
 * @param removeQuestion
 * @text Вопрос при исключении
 * @desc %1 заменяется на имя персонажа.
 * @default Исключить персонажа %1?
 *
 * @param chosenRefusal
 * @text Отказ для избранника
 * @default Избранника нельзя исключить
 *
 * @param normalBattles
 * @text Пул обычных боев
 * @type struct<Battle>[]
 * @default []
 *
 * @param finalBattles
 * @text Пул финальных боев
 * @type struct<Battle>[]
 * @default []
 *
 * @param battleRewards
 * @text Награды за бои
 * @desc Монеты за бой 1, 2, 3... через запятую. Дальше повторяется последняя.
 * @default 300, 350, 500
 *
 * @param escapeSwitch
 * @text Переключатель побега
 * @desc Включается, когда игрок сбежал из боя. 0 = не использовать.
 * @type switch
 * @default 0
 *
 * @param iconVariable
 * @text Переменная для иконок боев
 * @desc ID первой переменной: в нее пишется иконка боя 1, в следующую - боя 2 и т.д. 0 = не писать.
 * @type variable
 * @default 0
 *
 * @param pickImage1
 * @text Выбор: картинка 1 (персонаж)
 * @type file
 * @dir img/pictures/
 * @require 1
 * @default
 *
 * @param pickImage2
 * @text Выбор: картинка 2 (магазин)
 * @type file
 * @dir img/pictures/
 * @require 1
 * @default
 *
 * @param pickImage3
 * @text Выбор: картинка 3 (событие)
 * @type file
 * @dir img/pictures/
 * @require 1
 * @default
 *
 * @param pickMax
 * @text Выбор: количество (максимум)
 * @desc Сколько выборов даёт одна команда EventPick.
 * @type number
 * @default 3
 *
 * @param rerollMax
 * @text Реролл: количество (максимум)
 * @desc Сколько рероллов даёт одна команда EventPick.
 * @type number
 * @default 1
 *
 * @param rerollText
 * @text Реролл: надпись
 * @default Реролл
 *
 * @param rerollX
 * @text Реролл: X кнопки
 * @desc Пусто = по центру.
 * @default
 *
 * @param rerollPosY
 * @text Реролл: Y кнопки
 * @desc Пусто = внизу экрана.
 * @default
 *
 * @param barY
 * @text Полоса боёв: Y
 * @desc Центр иконок по высоте. Пусто = вверху экрана.
 * @default
 *
 * @param barScale
 * @text Полоса боёв: масштаб иконок
 * @default 1.5
 *
 * @param choiceCount
 * @text Выбор: сколько карт предлагать
 * @desc Сколько персонажей, магазинов или событий на выбор. Не меньше 1.
 * @type number
 * @min 1
 * @default 2
 *
 * @param goldIcon
 * @text EventPick: иконка денег
 * @type number
 * @default 313
 *
 * @param pickCloseX
 * @text EventPick: сдвиг крестика X
 * @desc От правого края рамки монет: плюс - вправо.
 * @default 0
 *
 * @param pickCloseY
 * @text EventPick: сдвиг крестика Y
 * @desc От середины рамки монет: плюс - ниже.
 * @default 0
 *
 * @param pickTitle
 * @text Выбор: заголовок
 * @default Что выберете?
 *
 * @param recruitPool
 * @text Картинка 1: пул персонажей
 * @desc ID акторов, например 2-8 12. Пусто = все акторы с именем из базы.
 * @default
 *
 * @param recruitTitle
 * @text Картинка 1: заголовок
 * @default Выберите персонажа
 *
 * @param levelCap
 * @text Картинка 1: максимум уровня
 * @desc Выше этого уровня повторный выбор персонажа не поднимает.
 * @type number
 * @default 5
 *
 * @param shops
 * @text Картинка 2: магазины (6)
 * @type struct<Shop>[]
 * @default []
 *
 * @param eventImage
 * @text Картинка 3: шаблон события
 * @desc Общая картинка для всех событий, поверх неё пишется текст.
 * @type file
 * @dir img/pictures/
 * @require 1
 * @default
 *
 * @param eventFontSize
 * @text Событие: размер шрифта
 * @type number
 * @default 22
 *
 * @param eventPadding
 * @text Событие: отступ текста по бокам
 * @type number
 * @default 20
 *
 * @param eventTextX
 * @text Событие: сдвиг текста по X
 * @default 0
 *
 * @param eventTextY
 * @text Событие: сдвиг текста по Y
 * @desc От центра картинки: плюс - ниже, минус - выше.
 * @default 0
 *
 * @param events
 * @text Картинка 3: события
 * @type struct<PickEvent>[]
 * @default []
 *
 * @help
 * КОМАНДЫ ПЛАГИНА
 *   ChooseActor 1 2 5 7          - выбор из акторов 1, 2, 5, 7
 *   ChooseActor 1-6 9            - можно диапазоны
 *   ChooseActor 1 2 3 var=10     - ID выбранного попадёт в переменную 10
 *                                  (0, если окно закрыли без выбора)
 *   ClearChosen                  - снять метку избранника со всех
 *
 *   RandomJoin 2                 - 2 случайных персонажа не из отряда
 *   RandomJoin 2 3-10            - то же из указанного пула
 *   RandomJoin 1 text=Новый_союзник   - своя надпись (_ = пробел)
 *
 *   ExcludeActor                 - исключить одного персонажа из отряда
 *   ExcludeActor var=11          - ID исключённого в переменную 11 (0 - никто)
 *   Избранника и последнего персонажа исключить нельзя.
 *
 * ВЫБОР ИЗ ТРЁХ КАРТИНОК
 *   EventPick
 * Выбор повторяется, пока счётчик в углу (текущее/максимум) не станет 0.
 * Повысить максимум (навсегда, сохраняется в сейве):
 *   $gameSystem.addPickMax(1)
 * Сколько карт предлагать на выбор (не меньше 1, сохраняется в сейве):
 *   $gameSystem.addChoiceCount(1)
 * В окнах EventPick клавиша ESC, правый клик и кнопка close открывают меню.
 * После выхода из меню всё остаётся как было. Сохранение в это время
 * недоступно. Крестик стоит после рамки монет (настройки pickCloseX и pickCloseY).
 * Реролл выпавших персонажей, магазинов или событий: кнопка или Shift.
 * Повысить максимум рероллов:
 *   $gameSystem.addRerollMax(1)
 * Оба счётчика восстанавливаются при каждой новой команде EventPick.
 *   1) случайные персонажи, берёте одного (кто уже в отряде: +1 уровень)
 *   2) случайные картинки магазинов, открывается выбранный магазин
 *   3) случайные картинки событий, выполняется скрипт выбранной
 * В скрипте события "this" - интерпретатор, например:
 *   $gameParty.gainGold(500);
 *   this.pluginCommand('RandomJoin', ['1']);
 *   $gameTemp.reserveCommonEvent(3);
 *
 * ОТРЯДЫ (нужен CustomPartyScene)
 *   ComandParty 1      - составить отряд 1 (ComandParty 2 - отряд 2 и т.д.)
 *   UseParty 1         - отряд 1 становится боевым (ставить перед StartBattle)
 *   RestoreParty       - вернуть боевой отряд, который был до UseParty
 *   ClearSquads        - очистить все составленные отряды
 * Персонаж может быть только в одном отряде. Избранник есть в каждом,
 * убрать его нельзя.
 *
 * БОИ
 *   GenerateBattles              - все обычные в случайном порядке + 1 финальный
 *   GenerateBattles 5 1          - 5 обычных, затем 1 финальный
 *   StartBattle 1                - запустить бой номер 1
 *   StartBattle 2 escape lose    - можно сбежать / можно проиграть
 *   StartBattle 3 result=12      - итог в переменную 12:
 *                                  0 победа, 1 побег, 2 поражение
 * В EventPick вверху экрана виден порядок боёв: пройденные затемнены,
 * следующий подсвечен и мигает. Пройденным бой становится после победы
 * в бою, запущенном через StartBattle. Отметить вручную:
 *   $gameSystem.setBattleDone(1)
 *
 * У каждого боя в настройках есть "Скрипт перед боем". Бой начнётся после
 * него, в том числе после сообщений и общего события из скрипта:
 *   $gameMessage.add('Приготовьтесь!');
 *   $gameTemp.reserveCommonEvent(3);
 *
 * Награда за бой из StartBattle берётся из настройки "Награды за бои"
 * (вместо монет врагов) и показана над иконкой боя.
 *
 * Финальные бои всегда идут в конце. Порядок сохраняется в сейве.
 * Скрипт: $gameSystem.battleCount()   $gameSystem.battle(1).iconId
 *
 * Событие ждёт, пока окно не закроется.
 *
 * Если персонажей больше 4, список листается: клик по мигающей стрелке,
 * колесо мыши или клавиши влево/вправо.
 *
 * УСЛОВИЕ В СОБЫТИИ (вкладка «Скрипт»)
 *   $gameActors.actor(3).isChosen()
 *
 * Имена портретов: actor_ID.png (как в CustomPartyScene).
 * Метка также видна в сцене CustomPartyScene и в меню MOG_SceneMenu.
 */

/*~struct~Battle:
 * @param troopId
 * @text Группа врагов
 * @type troop
 * @default 1
 *
 * @param iconId
 * @text ID иконки
 * @desc Номер иконки из img/system/IconSet.png
 * @type number
 * @default 0
 *
 * @param script
 * @text Скрипт перед боем
 * @desc Выполняется на карте после StartBattle, до начала боя.
 * @type note
 * @default ""
 */

/*~struct~Shop:
 * @param image
 * @text Картинка
 * @type file
 * @dir img/pictures/
 * @require 1
 *
 * @param items
 * @text Предметы
 * @type item[]
 * @default []
 *
 * @param weapons
 * @text Оружие
 * @type weapon[]
 * @default []
 *
 * @param armors
 * @text Броня
 * @type armor[]
 * @default []
 *
 * @param background
 * @text Фон (A_fix_shops)
 * @desc Как в команде FixShopBG. Пусто = текущий.
 *
 * @param trader
 * @text Торговец (A_fix_shops)
 * @desc Как в команде FixShopTrader. Пусто = текущий.
 */

/*~struct~PickEvent:
 * @param text
 * @text Текст на картинке
 * @desc Можно несколько строк и коды \C[n], \I[n], \V[n], \N[n].
 * @type note
 * @default ""
 *
 * @param script
 * @text Скрипт
 * @type note
 * @default ""
 */

(function() {

var params = PluginManager.parameters('ActorChoiceScene');
var bustFolder     = String(params['bustFolder'] || '').trim();
var badgeImage     = String(params['badgeImage'] || '').trim();
var badgeX         = Number(params['badgeX'] || 0);
var badgeY         = Number(params['badgeY'] || 300);
var badgeScale     = Number(params['badgeScale'] || 1);
var faceBadgeScale = Number(params['faceBadgeScale'] || 0.4);
var arrowY         = Number(params['arrowY'] || 320);
var arrowScale     = Number(params['arrowScale'] || 2);
var faceBadgeX     = Number(params['faceBadgeX'] || 0);
var faceBadgeY     = Number(params['faceBadgeY'] || 0);
var closeX         = String(params['closeX'] || '').trim();
var closeY         = String(params['closeY'] || '').trim();
var onlyOne        = String(params['onlyOne'] || 'true') === 'true';
var canCancel      = String(params['canCancel'] || 'true') === 'true';
var titleText      = String(params['title'] || 'Выбор избранника');
var questionText   = String(params['question'] || 'Выбрать персонажа %1?');
var yesText        = String(params['yesText'] || 'Да');
var noText         = String(params['noText'] || 'Нет');

function mog(name, fallback) {
    if (typeof Moghunter !== 'undefined' && Moghunter['scMenu_' + name] != null) {
        return Moghunter['scMenu_' + name];
    }
    return fallback;
}

function loadMain(name) {
    if (typeof ImageManager.loadMenusMain === 'function') {
        return ImageManager.loadMenusMain(name);
    }
    return ImageManager.loadBitmap('img/menus/main/', name, 0, true);
}

function loadBust(id) {
    var name = 'actor_' + id;
    if (bustFolder) {
        return ImageManager.loadBitmap(bustFolder.replace(/\/?$/, '/'), name, 0, true);
    }
    if (typeof ImageManager.loadMenusFaces3 === 'function') {
        return ImageManager.loadMenusFaces3(name);
    }
    return ImageManager.loadBitmap('img/menus/faces/faces3/', name, 0, true);
}

var randomPool     = String(params['randomPool'] || '').trim();
var joinTitle      = String(params['joinTitle'] || 'К отряду присоединились');
var removeTitle    = String(params['removeTitle'] || 'Кого исключить?');
var removeQuestion = String(params['removeQuestion'] || 'Исключить персонажа %1?');
var chosenRefusal  = String(params['chosenRefusal'] || 'Избранника нельзя исключить');

var VISIBLE = 4;   // сколько персонажей на экране

// ---------------- Метка избранника ----------------
Game_Actor.prototype.isChosen = function() {
    return !!this._isChosenOne;
};

function clearChosen() {
    $gameActors._data.forEach(function(actor) {
        if (actor) actor._isChosenOne = false;
    });
}

// Держит картинку метки на спрайте портрета в актуальном состоянии
function updateBadge(sprite, isSmallFace) {
    if (!badgeImage || !sprite._actor) return;
    if (!sprite._badge) {
        if (!sprite._actor.isChosen()) return;
        sprite._badge = new Sprite(ImageManager.loadPicture(badgeImage));
        sprite._badge.anchor.x = 0.5;
        sprite._badge.anchor.y = 0.5;
        sprite.addChild(sprite._badge);
    }
    var badge = sprite._badge;
    badge.visible = sprite._actor.isChosen();
    var anchorX = sprite.anchor.x, anchorY = sprite.anchor.y;
    if (isSmallFace) {
        badge.scale.x = badge.scale.y = faceBadgeScale;
        badge.x = sprite.width * (1 - anchorX) - badge.width * faceBadgeScale / 2 + faceBadgeX;
        badge.y = -sprite.height * anchorY + badge.height * faceBadgeScale / 2 - faceBadgeY;
    } else {
        badge.scale.x = badge.scale.y = badgeScale;
        badge.x = sprite.width * (0.5 - anchorX) + badgeX;
        badge.y = sprite.height * (1 - anchorY) - badgeY;
    }
}

// Метка в CustomPartyScene (файл того плагина не меняется)
var _MenuBase_update = Scene_MenuBase.prototype.update;
Scene_MenuBase.prototype.update = function() {
    _MenuBase_update.call(this);
    if (this instanceof Scene_ActorChoice) return;
    [this._partyContainer, this._faceContainer].forEach(function(container) {
        if (!container || !container.children) return;
        container.children.forEach(function(spr) {
            if (spr._actor) updateBadge(spr, !!spr._isReserveFace);
        });
    });
};

// Метка в главном меню MOG_SceneMenu (файл того плагина не меняется)
var _Menu_update = Scene_Menu.prototype.update;
Scene_Menu.prototype.update = function() {
    _Menu_update.call(this);
    // большие портреты
    (this._characters || []).forEach(function(bust) {
        if (!bust || !bust._char || !bust._actor) return;
        bust._char._actor = bust._actor;
        updateBadge(bust._char, false);
    });
    // маленькие лица (выбор персонажа в меню)
    var members = $gameParty.battleMembers();
    (this._selection || []).forEach(function(face, i) {
        face._actor = members[i];
        updateBadge(face, true);
    });
};

// ---------------- Окно подтверждения ----------------
function Window_ChoiceConfirm() {
    this.initialize.apply(this, arguments);
}
Window_ChoiceConfirm.prototype = Object.create(Window_Command.prototype);
Window_ChoiceConfirm.prototype.constructor = Window_ChoiceConfirm;

Window_ChoiceConfirm.prototype.initialize = function() {
    Window_Command.prototype.initialize.call(this, 0, 0);
    this.x = (Graphics.boxWidth - this.width) / 2;
    this.y = Graphics.boxHeight / 2;
    this.openness = 0;
    this.deactivate();
};
Window_ChoiceConfirm.prototype.windowWidth = function() { return 240; };
Window_ChoiceConfirm.prototype.makeCommandList = function() {
    this.addCommand(yesText, 'ok');
    this.addCommand(noText, 'cancel');
};

// ---------------- Сцена выбора ----------------
var request = { mode: 'choose', ids: [], variableId: 0, title: '' };

function Scene_ActorChoice() {
    this.initialize.apply(this, arguments);
}
Scene_ActorChoice.prototype = Object.create(Scene_MenuBase.prototype);
Scene_ActorChoice.prototype.constructor = Scene_ActorChoice;

Scene_ActorChoice.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    this._index = -1;
    this._scroll = request.scroll || 0;
    this._inputDelay = 20;   // защита от случайного клика
    this._layoutBmp = loadMain('LayoutStatus');
    this._lvBmp = loadMain('LVNumber');
    this._iconSet = ImageManager.loadSystem('IconSet');
    this._actors = request.ids.map(function(id) { return $gameActors.actor(id); });
    this.createBusts();
    this._statusLayer = new Sprite();
    this.addChild(this._statusLayer);
    this._statusReady = false;
    this.createArrows();
    this.addChild(this._windowLayer);   // окна поверх портретов
    this.createWindows();
    if (request.mode === 'recruit') {
        this.createCloseButton();
        this._closeParams.afterGold = true;
    } else if (canCancel && request.mode !== 'join') {
        this.createCloseButton();
    }
};

Scene_ActorChoice.prototype.createBusts = function() {
    var count = this._actors.length;
    var partyParams = PluginManager.parameters('CustomPartyScene');
    var offsetY = Number(partyParams['partyYOffset'] || 50);
    var space = (Graphics.boxWidth - 32) / VISIBLE;
    this._space = space;
    this._baseY = Graphics.boxHeight + mog('CharY', 0) + offsetY;
    var shift = Math.max(0, VISIBLE - count) * space / 2;   // центрируем, если меньше 4

    this._busts = this._actors.map(function(actor, i) {
        var spr = new Sprite(loadBust(actor.actorId()));
        spr._actor = actor;
        spr.anchor.x = 0.5;
        spr.anchor.y = 1;
        spr._centerX = 16 + shift + space * i + space / 2;
        spr.x = spr._centerX + mog('CharX', 0) - 50;
        spr.y = this._baseY;
        spr.opacity = 0;
        spr._wait = 5 + 5 * Math.min(i, VISIBLE - 1);
        this.addChild(spr);
        return spr;
    }, this);
};

// Плашки статуса: фон, уровень, имя, экипировка
Scene_ActorChoice.prototype.createStatus = function() {
    this._actors.forEach(function(actor, i) {
        var box = new Sprite();
        box.y = Graphics.boxHeight - 280 + mog('layoutStatusY', 0);
        box.opacity = 0;
        box.addChild(new Sprite(this._layoutBmp));

        var digits = String(actor.level).split('');
        var w = this._lvBmp.width / 10, h = this._lvBmp.height;
        digits.forEach(function(d, k) {
            var num = new Sprite(this._lvBmp);
            num.setFrame(Number(d) * w, 0, w, h);
            num.x = mog('LVNumberX', 95) - w * (digits.length - k);
            num.y = mog('LVNumberY', 33);
            box.addChild(num);
        }, this);

        var name = new Sprite(new Bitmap(120, 32));
        name.bitmap.fontSize = mog('NameFontSize', 20);
        var nameText = this._confirmText.convertEscapeCharacters(actor.name());
        name.bitmap.drawText(nameText, 0, 0, 120, 32, 'center');
        name.x = mog('NameX', 20);
        name.y = mog('NameY', 0);
        box.addChild(name);

        actor.equips().filter(Boolean).forEach(function(item, k) {
            var icon = new Sprite(this._iconSet);
            icon.setFrame(item.iconIndex % 16 * 32,
                          Math.floor(item.iconIndex / 16) * 32, 32, 32);
            icon.x = mog('EquipIconX', 20) + k * mog('EquipIconSpacing', 36);
            icon.y = mog('EquipIconY', 120);
            box.addChild(icon);
        }, this);

        this._statusLayer.addChild(box);
    }, this);
};

Scene_ActorChoice.prototype.createWindows = function() {
    var title = new Window_Base(0, 0, Math.min(560, Graphics.boxWidth), 72);
    if (request.mode === 'join') title.x = (Graphics.boxWidth - title.width) / 2;
    if (request.mode === 'recruit') placePickTitle(title);
    title.drawText(request.title, 0, 0, title.contentsWidth(), 'center');
    this.addWindow(title);

    this._confirmText = new Window_Base(0, 0, 480, 72);
    this._confirmText.x = (Graphics.boxWidth - 480) / 2;
    this._confirmText.y = Graphics.boxHeight / 2 - 72;
    this._confirmText.openness = 0;
    this.addWindow(this._confirmText);

    if (request.mode === 'recruit') {
        this._rerollButton = createRerollButton(this);
        drawRerollButton(this._rerollButton, true);
        this.addChild(createBattleBar());
        createGoldDisplay(this);
    }

    this._confirm = new Window_ChoiceConfirm();
    this._confirm.setHandler('ok', this.onConfirm.bind(this));
    this._confirm.setHandler('cancel', this.onDecline.bind(this));
    this.addWindow(this._confirm);
};

Scene_ActorChoice.prototype.createCloseButton = function() {
    var p = PluginManager.parameters('CustomPartyScene');
    this._closeParams = {
        right: Number(p['closeBtnMarginRight'] || 20),
        top: Number(p['closeBtnMarginTop'] || 20),
        scale: Number(p['closeBtnScale'] || 1)
    };
    this._closeButton = new Sprite(ImageManager.loadPicture(p['closeBtnImage'] || 'close'));
    this._closeButton.scale.x = this._closeButton.scale.y = this._closeParams.scale;
    this.addChild(this._closeButton);
};

Scene_ActorChoice.prototype.isCloseTouched = function() {
    var b = this._closeButton;
    if (!b) return false;
    var p = this._closeParams;
    if (p.afterGold) {   // EventPick: сразу после рамки монет
        b.x = GOLD_WIDTH + Number(params['pickCloseX'] || 0);
        b.y = Math.max(0, (72 - b.height * p.scale) / 2) + Number(params['pickCloseY'] || 0);
    } else {
        b.x = closeX !== '' ? Number(closeX) : Graphics.boxWidth - b.width * p.scale - p.right;
        b.y = closeY !== '' ? Number(closeY) : p.top;
    }
    return TouchInput.x >= b.x && TouchInput.x <= b.x + b.width * p.scale &&
           TouchInput.y >= b.y && TouchInput.y <= b.y + b.height * p.scale;
};

Scene_ActorChoice.prototype.createArrows = function() {
    var skin = ImageManager.loadSystem('Window');
    this._arrows = [-1, 1].map(function(dir) {
        var arrow = new Sprite(skin);
        arrow.setFrame(dir < 0 ? 121 : 155, 38, 22, 20);
        arrow.anchor.x = arrow.anchor.y = 0.5;
        arrow.scale.x = arrow.scale.y = arrowScale;
        arrow._dir = dir;
        arrow._homeX = dir < 0 ? 11 * arrowScale + 4
                               : Graphics.boxWidth - 11 * arrowScale - 4;
        arrow.x = arrow._homeX;
        arrow.y = Graphics.boxHeight - arrowY;
        arrow.visible = false;
        this.addChild(arrow);
        return arrow;
    }, this);
};

Scene_ActorChoice.prototype.maxScroll = function() {
    return Math.max(0, this._actors.length - VISIBLE);
};

Scene_ActorChoice.prototype.isInView = function(i) {
    return i >= this._scroll && i < this._scroll + VISIBLE;
};

Scene_ActorChoice.prototype.scrollBy = function(dir) {
    var next = Math.max(0, Math.min(this._scroll + dir, this.maxScroll()));
    if (next === this._scroll) return;
    this._scroll = next;
    this._index = -1;
    SoundManager.playCursor();
};

Scene_ActorChoice.prototype.updateArrows = function() {
    var wave = Math.sin(Graphics.frameCount * 0.12);
    this._arrows.forEach(function(arrow) {
        arrow.visible = arrow._dir < 0 ? this._scroll > 0
                                       : this._scroll < this.maxScroll();
        arrow.opacity = 180 + wave * 75;
        arrow.x = arrow._homeX + arrow._dir * wave * 3;
    }, this);
};

Scene_ActorChoice.prototype.arrowAt = function(x, y) {
    var rx = 11 * arrowScale + 12, ry = 10 * arrowScale + 12;
    return this._arrows.filter(function(arrow) {
        return arrow.visible && Math.abs(x - arrow._homeX) <= rx &&
               Math.abs(y - arrow.y) <= ry;
    })[0];
};

// Портреты перекрываются, поэтому берём ближайший по центру
Scene_ActorChoice.prototype.bustAt = function(x, y) {
    var best = -1, bestDist = Infinity;
    this._busts.forEach(function(spr, i) {
        if (!this.isInView(i)) return;
        var w = spr.width, h = spr.height;
        var dist = Math.abs(x - spr.x);
        if (dist <= w / 2 && y <= this._baseY && y >= this._baseY - h && dist < bestDist) {
            best = i;
            bestDist = dist;
        }
    }, this);
    return best;
};

Scene_ActorChoice.prototype.update = function() {
    var confirming = this._confirm.active;   // до обновления окон
    Scene_MenuBase.prototype.update.call(this);

    if (!this._statusReady && this._layoutBmp.isReady() &&
        this._lvBmp.isReady() && this._iconSet.isReady()) {
        this._statusReady = true;
        this.createStatus();
    }
    var closeHover = this.isCloseTouched();
    if (this._inputDelay > 0) {
        this._inputDelay--;
    } else if (!confirming) {
        if (request.mode === 'join') {
            this.updateJoinInput();
        } else {
            this.updateChoiceInput(closeHover);
        }
    }
    this.updateBusts();
    this.updateArrows();
    if (this._refusalTime > 0 && --this._refusalTime === 0) {
        this._confirmText.close();
    }
};

Scene_ActorChoice.prototype.updateChoiceInput = function(closeHover) {
    if (request.mode === 'recruit' && isMenuRequested(closeHover)) {
        request.scroll = this._scroll;
        openMenu();
        return;
    }
    if (canCancel && (Input.isTriggered('cancel') || TouchInput.isCancelled() ||
                      (closeHover && TouchInput.isTriggered()))) {
        SoundManager.playCancel();
        this.finish(0);
        return;
    }
    if (request.mode === 'recruit') {
        if (isRerollPressed(this._rerollButton)) {
            if (reroll('recruits')) {
                request.ids = pick.recruits;
                request.scroll = 0;
                SceneManager.goto(Scene_ActorChoice);
            }
            return;
        }
        if (isWindowTouched(this._rerollButton)) {
            this._index = -1;
            this._mouseMoved = false;
            return;
        }
    }
    var count = this._busts.length;
    var move = Input.isRepeated('right') ? 1 : Input.isRepeated('left') ? -1 : 0;
    if (move) {
        this._index = this._index < 0 ? this._scroll
                                      : (this._index + move + count) % count;
        // прокручиваем вслед за курсором
        this._scroll = Math.max(this._index - VISIBLE + 1,
                                Math.min(this._scroll, this._index));
        SoundManager.playCursor();
    }
    if (TouchInput.wheelY !== 0) {
        this.scrollBy(TouchInput.wheelY > 0 ? 1 : -1);
    }
    var arrow = this.arrowAt(TouchInput.x, TouchInput.y);
    if (arrow && TouchInput.isTriggered()) {
        this.scrollBy(arrow._dir);
        this._mouseMoved = false;
        return;
    }
    if (this._mouseMoved || TouchInput.isTriggered()) {
        this._index = arrow ? -1 : this.bustAt(TouchInput.x, TouchInput.y);
    }
    this._mouseMoved = false;

    var clicked = TouchInput.isTriggered() && this._index >= 0;
    if (clicked || (Input.isTriggered('ok') && this._index >= 0)) {
        this.askConfirm();
    }
};

// Окно присоединения: любой клик добавляет персонажей и закрывает окно
Scene_ActorChoice.prototype.updateJoinInput = function() {
    if (Input.isRepeated('right')) this.scrollBy(1);
    if (Input.isRepeated('left')) this.scrollBy(-1);
    if (TouchInput.wheelY !== 0) this.scrollBy(TouchInput.wheelY > 0 ? 1 : -1);
    var arrow = this.arrowAt(TouchInput.x, TouchInput.y);
    if (arrow && TouchInput.isTriggered()) {
        this.scrollBy(arrow._dir);
    } else if (TouchInput.isTriggered() || TouchInput.isCancelled() ||
               Input.isTriggered('ok') || Input.isTriggered('cancel')) {
        SoundManager.playOk();
        request.ids.forEach(function(id) { $gameParty.addActor(id); });
        refreshMap();
        this.finish(0);
    }
};

Scene_ActorChoice.prototype.updateBusts = function() {
    this._busts.forEach(function(spr, i) {
        if (spr._wait > 0) {
            spr._wait--;
            return;
        }
        var inView = this.isInView(i);
        var targetX = spr._centerX - this._scroll * this._space + mog('CharX', 0);
        spr.x += (targetX - spr.x) * 0.2;
        if (Math.abs(targetX - spr.x) < 0.5) spr.x = targetX;

        var active = i === this._index;
        var shown = this._index < 0 || active ? 255 : 170;
        var targetOpacity = inView ? shown : 0;
        spr.opacity += Math.max(-25, Math.min(25, targetOpacity - spr.opacity));
        var targetY = this._baseY - (active ? 10 : 0);
        spr.y += (targetY - spr.y) * 0.2;
        updateBadge(spr, false);

        var box = this._statusLayer.children[i];
        if (box) {
            box.x = spr.x - mog('CharX', 0) + mog('layoutStatusX', 0) - 70;
            box.opacity += inView ? 25 : -25;
        }
    }, this);
};

Scene_ActorChoice.prototype.askConfirm = function() {
    var win = this._confirmText;
    var actor = this._actors[this._index];
    if (request.mode === 'remove' && actor.isChosen()) {
        SoundManager.playBuzzer();
        this.showRefusal();
        return;
    }
    SoundManager.playOk();
    this._refusalTime = 0;
    var question = request.mode === 'remove' ? removeQuestion : questionText;
    var text = question.replace('%1', win.convertEscapeCharacters(actor.name()));
    win.contents.clear();
    win.drawText(text, 0, 0, win.contentsWidth(), 'center');
    win.open();
    this._confirm.select(0);
    this._confirm.open();
    this._confirm.activate();
};

Scene_ActorChoice.prototype.showRefusal = function() {
    var win = this._confirmText;
    win.contents.clear();
    win.drawText(chosenRefusal, 0, 0, win.contentsWidth(), 'center');
    win.open();
    this._refusalTime = 90;
};

Scene_ActorChoice.prototype.onDecline = function() {
    this._confirmText.close();
    this._confirm.close();
    this._confirm.deactivate();
};

Scene_ActorChoice.prototype.onConfirm = function() {
    var actor = this._actors[this._index];
    if (request.mode === 'remove') {
        excludeActor(actor.actorId());
    } else if (request.mode === 'recruit') {
        recruit(actor);
        spendPick();
        SceneManager._stack.pop();   // не возвращаемся к трём картинкам
    } else {
        if (onlyOne) clearChosen();
        actor._isChosenOne = true;
        $gameParty.addActor(actor.actorId());
    }
    refreshMap();
    this.finish(actor.actorId());
};

function refreshMap() {
    $gamePlayer.refresh();
    $gameMap.requestRefresh();
}

function excludeActor(id) {
    $gameParty.removeActor(id);
    // если боевой отряд опустел (все остальные в резерве), ставим первого
    var slots = $gameParty._battleMembers;
    if (slots && $gameParty.battleMembers().length === 0 && $gameParty._actors.length) {
        slots[Math.max(0, slots.indexOf(0))] = $gameParty._actors[0];
        $gamePlayer.refresh();
    }
}

Scene_ActorChoice.prototype.finish = function(actorId) {
    if (request.variableId) $gameVariables.setValue(request.variableId, actorId);
    $gameSystem._customPartyChanged = true;   // обновить меню MOG
    this._confirm.deactivate();
    this.popScene();
};

Scene_ActorChoice.prototype.terminate = function() {
    Scene_MenuBase.prototype.terminate.call(this);
    $gameTemp._actorChoiceOpen = false;
};

// отслеживание движения мыши
var _TouchInput_onMouseMove = TouchInput._onMouseMove;
TouchInput._onMouseMove = function(event) {
    _TouchInput_onMouseMove.call(this, event);
    var scene = SceneManager._scene;
    if (!(scene instanceof Scene_ActorChoice || scene instanceof Scene_PickPictures)) return;
    var x = Graphics.pageToCanvasX(event.pageX);
    var y = Graphics.pageToCanvasY(event.pageY);
    scene._mouseMoved = true;
    this._x = x;
    this._y = y;
};

// ---------------- Команды плагина ----------------
function parseArgs(args) {
    var result = { ids: [], variableId: 0 };
    args.join(' ').split(/[\s,]+/).forEach(function(token) {
        var m;
        if ((m = token.match(/^var=(\d+)$/i))) {
            result.variableId = Number(m[1]);
        } else if ((m = token.match(/^(\d+)(?:-(\d+))?$/))) {
            var from = Number(m[1]), to = Number(m[2] || m[1]);
            for (var id = from; id <= to; id++) {
                if ($dataActors[id] && !result.ids.contains(id)) result.ids.push(id);
            }
        }
    });
    return result;
}

function isInParty(id) {
    return $gameParty._actors.contains(id) ||
           ($gameParty._battleMembers || []).contains(id);
}

function randomCandidates(args) {
    var count = Number(args[0]) || 1;
    var rest = args.slice(1);
    var parsed = parseArgs(rest);
    var pool = parsed.ids.length ? parsed.ids : parseArgs([randomPool]).ids;
    if (!pool.length) {
        pool = $dataActors.filter(function(a) { return a && a.name; })
                          .map(function(a) { return a.id; });
    }
    pool = pool.filter(function(id) { return !isInParty(id); });
    var picked = [];
    while (picked.length < count && pool.length) {
        picked.push(pool.splice(Math.randomInt(pool.length), 1)[0]);
    }
    var title = joinTitle;
    rest.forEach(function(token) {
        var m = token.match(/^text=(.+)$/i);
        if (m) title = m[1].replace(/_/g, ' ');
    });
    return { mode: 'join', ids: picked, variableId: 0, title: title };
}

function openScene(interpreter, data) {
    request = data;
    $gameTemp._actorChoiceOpen = true;
    interpreter.setWaitMode('actorChoice');
    SceneManager.push(Scene_ActorChoice);
}

var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
Game_Interpreter.prototype.pluginCommand = function(command, args) {
    _pluginCommand.call(this, command, args);
    var data;
    if (command === 'ChooseActor') {
        data = parseArgs(args);
        data.mode = 'choose';
        data.title = titleText;
        if (data.ids.length) openScene(this, data);
    } else if (command === 'RandomJoin') {
        data = randomCandidates(args);
        if (data.ids.length) openScene(this, data);
    } else if (command === 'ExcludeActor') {
        var members = $gameParty.allMembers();
        var variableId = parseArgs(args).variableId;
        var possible = members.length > 1 &&
            members.some(function(a) { return !a.isChosen(); });
        if (possible) {
            openScene(this, {
                mode: 'remove',
                ids: members.map(function(a) { return a.actorId(); }),
                variableId: variableId,
                title: removeTitle
            });
        } else if (variableId) {
            $gameVariables.setValue(variableId, 0);
        }
    } else if (command === 'ClearChosen') {
        clearChosen();
    }
};

var _updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
Game_Interpreter.prototype.updateWaitMode = function() {
    if (this._waitMode === 'actorChoice') {
        if ($gameTemp._actorChoiceOpen) return true;
        this._waitMode = '';
        return false;
    }
    return _updateWaitMode.call(this);
};

// ---------------- Случайный порядок боев ----------------
function parseBattles(raw) {
    return JSON.parse(raw || '[]').map(function(entry) {
        var data = JSON.parse(entry);
        return { troopId: Number(data.troopId), iconId: Number(data.iconId || 0),
                 script: JSON.parse(data.script || '""') };
    });
}

var normalBattles = parseBattles(params['normalBattles']);
var finalBattles  = parseBattles(params['finalBattles']);
var iconVariable  = Number(params['iconVariable'] || 0);

Game_System.prototype.battleCount = function() {
    return (this._battleOrder || []).length;
};

Game_System.prototype.battle = function(number) {
    return (this._battleOrder || [])[number - 1] || null;
};

// count случайных боев без повторов
function pickBattles(pool, count, isFinal) {
    var rest = pool.filter(function(b) { return $dataTroops[b.troopId]; });
    var picked = [];
    while (picked.length < count && rest.length) {
        var b = rest.splice(Math.randomInt(rest.length), 1)[0];
        picked.push({ troopId: b.troopId, iconId: b.iconId, script: b.script,
                      isFinal: isFinal });
    }
    return picked;
}

function generateBattles(args) {
    var normalCount = args[0] !== undefined ? Number(args[0]) : normalBattles.length;
    var finalCount  = args[1] !== undefined ? Number(args[1]) : 1;
    var previous = $gameSystem.battleCount();
    $gameSystem._battleOrder = pickBattles(normalBattles, normalCount, false)
        .concat(pickBattles(finalBattles, finalCount, true));
    if (iconVariable) {
        var total = Math.max(previous, $gameSystem.battleCount());
        for (var i = 0; i < total; i++) {
            var battle = $gameSystem.battle(i + 1);
            $gameVariables.setValue(iconVariable + i, battle ? battle.iconId : 0);
        }
    }
}

function startBattle(interpreter, args) {
    var battle = $gameSystem.battle(Number(args[0]));
    if (!battle) {
        console.warn('StartBattle: нет боя с номером ' + args[0]);
        return;
    }
    if ($gameParty.inBattle() || interpreter._pendingBattle) return;
    var canEscape = false, canLose = false, resultVariable = 0;
    args.slice(1).forEach(function(token) {
        var m = token.match(/^result=(\d+)$/i);
        if (m) resultVariable = Number(m[1]);
        if (token.toLowerCase() === 'escape') canEscape = true;
        if (token.toLowerCase() === 'lose') canLose = true;
    });
    interpreter._pendingBattle = {
        number: Number(args[0]), canEscape: canEscape, canLose: canLose,
        resultVariable: resultVariable
    };
    if (battle.script) interpreter.runPickScript(battle.script);
}

function launchBattle(pending) {
    var battle = $gameSystem.battle(pending.number);
    if (!battle) return;
    var resultVariable = pending.resultVariable;
    $gameSystem._activeBattle = pending.number;
    BattleManager.setup(battle.troopId, pending.canEscape, pending.canLose);
    if (resultVariable) {
        BattleManager.setEventCallback(function(result) {
            $gameVariables.setValue(resultVariable, result);
        });
    }
    $gamePlayer.makeEncounterCount();
    SceneManager.push(Scene_Battle);
}

Game_System.prototype.setBattleDone = function(number) {
    var battle = this.battle(number);
    if (battle) battle.done = true;
};

var _endBattle = BattleManager.endBattle;
BattleManager.endBattle = function(result) {
    if ($gameSystem._activeBattle) {
        if (result === 0) {
            var won = $gameSystem.battle($gameSystem._activeBattle);
            if (won) won.reward = $gameTroop.goldTotal();
            $gameSystem.setBattleDone($gameSystem._activeBattle);
        }
        $gameSystem._activeBattle = 0;
    }
    _endBattle.call(this, result);
};

// ---------------- Полоса боев внизу экрана ----------------
var barY     = String(params['barY'] || '').trim();
var barScale = Number(params['barScale'] || 1.5);

var battleRewards = String(params['battleRewards'] || '300, 350, 500')
    .split(',').map(Number).filter(function(n) { return !isNaN(n); });

function baseReward(number) {
    return battleRewards[Math.min(number, battleRewards.length) - 1] || 0;
}

// Номер первого непройденного боя, 0 - таких нет
function nextBattleNumber() {
    var order = $gameSystem._battleOrder || [];
    for (var i = 0; i < order.length; i++) {
        if (!order[i].done) return i + 1;
    }
    return 0;
}

// Сумма над иконкой: с учётом карт "Деньги вперед" и "Испытать себя"
function shownReward(number) {
    var battle = $gameSystem.battle(number);
    if (battle.done && battle.reward !== undefined) return battle.reward;
    var rate = $gameSystem._goldRate === undefined ? 1 : $gameSystem._goldRate;
    var trial = number === nextBattleNumber() ? $gameSystem._trialRate || 1 : 1;
    return Math.floor(baseReward(number) * rate * trial);
}

function createBattleBar() {
    var bar = new Sprite();
    var order = $gameSystem._battleOrder || [];
    var space = Graphics.boxWidth - (GOLD_WIDTH + 72) * 2;
    var step = Math.min(68, space / Math.max(order.length, 1));
    var size = Math.max(16, Math.min(32 * barScale, 40, step - 8));
    var scale = size / 32;
    var next = nextBattleNumber() - 1;
    var startX = (Graphics.boxWidth - step * (order.length - 1)) / 2;
    var y = barY !== '' ? Number(barY) : 46;
    var frame = null, nextIcon = null;

    order.forEach(function(b, i) {
        var x = startX + step * i;
        if (i === next) {   // золотая рамка под следующим боем
            var side = Math.ceil(size) + 12;
            frame = new Sprite(new Bitmap(side, side));
            frame.bitmap.fillRect(0, 0, side, side, '#ffd54a');
            frame.bitmap.fillRect(3, 3, side - 6, side - 6, '#3a2c00');
            frame.anchor.x = frame.anchor.y = 0.5;
            frame.x = x;
            frame.y = y;
            bar.addChild(frame);
        }
        var icon = new Sprite(ImageManager.loadSystem('IconSet'));
        icon.setFrame(b.iconId % 16 * 32, Math.floor(b.iconId / 16) * 32, 32, 32);
        icon.anchor.x = icon.anchor.y = 0.5;
        icon.scale.x = icon.scale.y = scale;
        icon.x = x;
        icon.y = y;
        if (b.done) {
            icon.opacity = 80;
            icon.setColorTone([-60, -60, -60, 255]);
        } else if (i !== next) {
            icon.opacity = 190;
        } else {
            nextIcon = icon;
        }
        bar.addChild(icon);

        var label = new Sprite(new Bitmap(Math.ceil(step), 20));
        label.bitmap.fontSize = step < 52 ? 13 : 18;
        if (i === next) label.bitmap.textColor = '#ffd54a';
        label.bitmap.drawText(String(shownReward(i + 1)), 0, 0, Math.ceil(step), 20, 'center');
        label.anchor.x = 0.5;
        label.x = x;
        label.y = y - size / 2 - 26;
        label.opacity = b.done ? 110 : 255;
        bar.addChild(label);
    });

    bar.update = function() {
        if (!nextIcon) return;
        var wave = Math.sin(Graphics.frameCount * 0.12);
        frame.opacity = 190 + wave * 65;
        nextIcon.scale.x = nextIcon.scale.y = scale * (1.06 + wave * 0.06);
    };
    return bar;
}

var _battle_pluginCommand = Game_Interpreter.prototype.pluginCommand;
Game_Interpreter.prototype.pluginCommand = function(command, args) {
    _battle_pluginCommand.call(this, command, args);
    if (command === 'GenerateBattles') generateBattles(args);
    if (command === 'StartBattle') startBattle(this, args);
};

// Ждём всё, что запустил скрипт перед боем, и только потом начинаем бой
Game_Interpreter.prototype.updatePendingBattle = function() {
    if (!this._pendingBattle) return false;
    if (SceneManager.isSceneChanging() || $gameMessage.isBusy()) return true;
    if ($gameTemp.isCommonEventReserved()) {
        var common = $gameTemp.reservedCommonEvent();
        $gameTemp.clearCommonEvent();
        this.setupChild(common.list, this._eventId);
        return true;
    }
    var pending = this._pendingBattle;
    this._pendingBattle = null;
    launchBattle(pending);
    return SceneManager.isSceneChanging();
};

var _battle_updateWait = Game_Interpreter.prototype.updateWait;
Game_Interpreter.prototype.updateWait = function() {
    return _battle_updateWait.call(this) || this.updatePendingBattle();
};

// ---------------- Выбор из трёх картинок ----------------
var pickImages  = [1, 2, 3].map(function(n) { return String(params['pickImage' + n] || ''); });
var pickTitle   = String(params['pickTitle'] || 'Что выберете?');
var recruitPool = String(params['recruitPool'] || '').trim();
var levelCap    = Number(params['levelCap'] || 5);

function parseStructs(raw) {
    return JSON.parse(raw || '[]').map(function(entry) { return JSON.parse(entry); });
}
var shops  = parseStructs(params['shops']);
var events = parseStructs(params['events']);

var basePickMax = Number(params['pickMax'] || 3);

Game_System.prototype.pickMax = function() {
    return Math.max(0, basePickMax + (this._pickBonus || 0));
};

Game_System.prototype.pickCurrent = function() {
    return this._pickCurrent || 0;
};

Game_System.prototype.addPickMax = function(value) {
    var before = this.pickMax();
    this._pickBonus = (this._pickBonus || 0) + value;
    // во время EventPick прибавка сразу идёт и в текущее значение
    if ($gameTemp._pickActive) {
        this._pickCurrent = Math.max(0, this._pickCurrent + this.pickMax() - before);
    }
};

var baseRerollMax = Number(params['rerollMax'] || 1);
var rerollText    = String(params['rerollText'] || 'Реролл');
var rerollX       = String(params['rerollX'] || '').trim();
var rerollY       = String(params['rerollPosY'] || '').trim();

Game_System.prototype.rerollMax = function() {
    return Math.max(0, baseRerollMax + (this._rerollBonus || 0));
};

Game_System.prototype.rerollCurrent = function() {
    return this._rerollCurrent || 0;
};

Game_System.prototype.addRerollMax = function(value) {
    var before = this.rerollMax();
    this._rerollBonus = (this._rerollBonus || 0) + value;
    if ($gameTemp._pickActive) {
        this._rerollCurrent = Math.max(0, this.rerollCurrent() + this.rerollMax() - before);
    }
};

var baseChoiceCount = Number(params['choiceCount'] || 2);

Game_System.prototype.choiceCount = function() {
    return Math.max(1, baseChoiceCount + (this._choiceBonus || 0));
};

Game_System.prototype.addChoiceCount = function(value) {
    // прибавка не уходит ниже минимума, чтобы следующий +1 сразу действовал
    this._choiceBonus = Math.max(1 - baseChoiceCount, (this._choiceBonus || 0) + value);
};

function createRerollButton(scene) {
    var y = rerollY !== '' ? Number(rerollY) : Graphics.boxHeight - 76;
    var win = new Window_Base(0, y, 240, 72);
    win.x = rerollX !== '' ? Number(rerollX) : (Graphics.boxWidth - 240) / 2;
    scene.addWindow(win);
    return win;
}

function drawRerollButton(win, enabled) {
    var current = $gameSystem.rerollCurrent();
    win.contents.clear();
    win.changePaintOpacity(enabled && current > 0);
    win.drawText(rerollText + ' ' + current + '/' + $gameSystem.rerollMax(),
                 0, 0, win.contentsWidth(), 'center');
    win.changePaintOpacity(true);
}

function isWindowTouched(win) {
    return !!win && TouchInput.x >= win.x && TouchInput.x < win.x + win.width &&
           TouchInput.y >= win.y && TouchInput.y < win.y + win.height;
}

function isRerollPressed(win) {
    return Input.isTriggered('shift') ||
           (TouchInput.isTriggered() && isWindowTouched(win));
}

// Меняет pick[key] на новые варианты и тратит реролл; false - нельзя
function reroll(key) {
    var pool = key === 'recruits' ? recruitIds() : key === 'shops' ? shops : events;
    var old = pick[key];
    var other = pool.filter(function(entry) { return !old.contains(entry); });
    if ($gameSystem.rerollCurrent() <= 0 || !other.length) {
        SoundManager.playBuzzer();
        return false;
    }
    var count = $gameSystem.choiceCount();
    var result = randomSome(other, count);
    // если новых не хватает, добираем из прежних
    pick[key] = result.concat(randomSome(old, count - result.length));
    $gameSystem._rerollCurrent--;
    SoundManager.playOk();
    return true;
}

function spendPick() {
    $gameSystem._pickCurrent = Math.max(0, $gameSystem.pickCurrent() - 1);
}

var pick = null;   // варианты текущего EventPick (не перебрасываются при отмене)

function randomSome(list, count) {
    var rest = list.slice(), result = [];
    while (result.length < count && rest.length) {
        result.push(rest.splice(Math.randomInt(rest.length), 1)[0]);
    }
    return result;
}

function recruitIds() {
    var pool = parseArgs([recruitPool]).ids;
    if (!pool.length) {
        pool = $dataActors.filter(function(a) { return a && a.name; })
                          .map(function(a) { return a.id; });
    }
    return pool.filter(function(id) {
        return !isInParty(id) || $gameActors.actor(id).level < levelCap;
    });
}

function recruit(actor) {
    if (!isInParty(actor.actorId())) {
        $gameParty.addActor(actor.actorId());
    } else if (actor.level < levelCap) {
        actor.changeLevel(actor.level + 1, false);
    }
}

function shopGoods(shop) {
    var goods = [];
    [['items', $dataItems], ['weapons', $dataWeapons], ['armors', $dataArmors]]
        .forEach(function(group, type) {
            JSON.parse(shop[group[0]] || '[]').forEach(function(id) {
                if (group[1][Number(id)]) goods.push([type, Number(id), 0, 0]);
            });
        });
    return goods;
}

function openShop(shop) {
    // запоминаем фон и торговца, чтобы вернуть их после магазина
    $gameTemp._shopLook = [$gameSystem._shopBG, $gameSystem._shopTrader];
    if (shop.background) $gameSystem._shopBG = shop.background;
    if (shop.trader) $gameSystem._shopTrader = shop.trader;
    SceneManager.goto(Scene_Shop);
    SceneManager.prepareNextScene(shopGoods(shop), true);
}

var eventImage    = String(params['eventImage'] || '');
var eventFontSize = Number(params['eventFontSize'] || 22);
var eventPadding  = Number(params['eventPadding'] || 20);
var eventTextX    = Number(params['eventTextX'] || 0);
var eventTextY    = Number(params['eventTextY'] || 0);

// Пишет текст поверх карточки: перенос по словам, каждая строка по центру
function addCardText(card, text) {
    if (!text) return;
    card.bitmap.addLoadListener(function(bitmap) {
        var width = Math.max(60, bitmap.width - eventPadding * 2);
        var lineHeight = eventFontSize + 8;
        var painter = new Window_Base(0, 0, width + 36, 72);
        painter.resetFontSettings = function() {
            Window_Base.prototype.resetFontSettings.call(this);
            this.contents.fontSize = eventFontSize;
        };
        painter.calcTextHeight = function() { return lineHeight; };
        painter.createContents = function() {
            this.contents = new Bitmap(width, this._textHeight || lineHeight);
            this.resetFontSettings();
        };
        painter.createContents();

        var measure = function(line) {
            var icons = (line.match(/\x1bI\[\d+\]/gi) || []).length;
            var plain = line.replace(/\x1b[A-Z]+\[\d+\]|\x1b./gi, '');
            return painter.textWidth(plain) + icons * (Window_Base._iconWidth + 4);
        };
        var lines = [];
        painter.convertEscapeCharacters(text).split(/\r?\n/).forEach(function(paragraph) {
            var line = '';
            paragraph.split(' ').forEach(function(word) {
                var longer = line ? line + ' ' + word : word;
                if (line && measure(longer) > width) {
                    lines.push(line);
                    line = word;
                } else {
                    line = longer;
                }
            });
            lines.push(line);
        });

        painter._textHeight = lines.length * lineHeight;
        painter.createContents();
        var color = '';
        lines.forEach(function(line, i) {
            var x = Math.max(0, (width - measure(line)) / 2);
            painter.drawTextEx(color + line, x, i * lineHeight);
            var codes = line.match(/\x1bC\[\d+\]/gi);
            if (codes) color = codes[codes.length - 1];
        });

        var sprite = new Sprite(painter.contents);
        sprite.anchor.x = sprite.anchor.y = 0.5;
        sprite.x = eventTextX;
        sprite.y = eventTextY;
        card.addChild(sprite);
    });
}

// ESC, правый клик или клик по кнопке close
function isMenuRequested(closeHover) {
    return Input.isTriggered('cancel') || TouchInput.isCancelled() ||
           (closeHover && TouchInput.isTriggered());
}

function openMenu() {
    SoundManager.playOk();
    Window_MenuCommand.initCommandPosition();
    SceneManager.push(Scene_Menu);
}

// Сохранение посреди EventPick позволило бы перебрасывать карты загрузкой
var _isSaveEnabled = Game_System.prototype.isSaveEnabled;
Game_System.prototype.isSaveEnabled = function() {
    return _isSaveEnabled.call(this) && !($gameTemp && $gameTemp._pickActive);
};

var GOLD_WIDTH = 180;

// Деньги в рамке слева вверху, как счётчик выборов справа
function createGoldDisplay(scene) {
    var icon = Number(params['goldIcon'] || 313);
    var win = new Window_Base(0, 0, GOLD_WIDTH, 72);
    var value = String($gameParty.gold());
    var width = Math.min(win.textWidth(value), win.contentsWidth() - 36);
    var x = (win.contentsWidth() - width - 36) / 2;
    win.drawIcon(icon, x, 2);
    win.drawText(value, x + 36, 0, width);
    scene.addWindow(win);
}

// Заголовок под полоской боев
function placePickTitle(win) {
    win.width = Math.min(480, Graphics.boxWidth);
    win.x = (Graphics.boxWidth - win.width) / 2;
    win.y = 72;
    win.createContents();
    win.resetFontSettings();
}

function Scene_PickPictures() {
    this.initialize.apply(this, arguments);
}
Scene_PickPictures.prototype = Object.create(Scene_MenuBase.prototype);
Scene_PickPictures.prototype.constructor = Scene_PickPictures;

Scene_PickPictures.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    this._cards = new Sprite();
    this.addChild(this._cards);
    var title = new Window_Base(0, 0, 480, 72);
    placePickTitle(title);
    title.drawText(pickTitle, 0, 0, title.contentsWidth(), 'center');
    this.addWindow(title);
    var counter = new Window_Base(Graphics.boxWidth - 140, 0, 140, 72);
    counter.drawText($gameSystem.pickCurrent() + '/' + $gameSystem.pickMax(),
                     0, 0, counter.contentsWidth(), 'center');
    this.addWindow(counter);
    this._rerollButton = createRerollButton(this);
    this.addChild(createBattleBar());
    createGoldDisplay(this);
    Scene_ActorChoice.prototype.createCloseButton.call(this);
    this._closeParams.afterGold = true;
    this.showStage(pick.stage || 'main');
};

Scene_PickPictures.prototype.showStage = function(stage) {
    this._stage = stage;
    pick.stage = stage;   // чтобы вернуться сюда из меню
    this._index = -1;
    this._delay = 15;
    drawRerollButton(this._rerollButton, stage !== 'main');
    var names = stage === 'main' ? pickImages :
        pick[stage].map(function(entry) {
            return stage === 'events' ? eventImage : entry.image || '';
        });
    this._cards.removeChildren();
    names.forEach(function(name) {
        var card = new Sprite(ImageManager.loadPicture(name));
        if (!name) {   // картинка не задана: простая заглушка
            card.bitmap = new Bitmap(220, 300);
            card.bitmap.fillAll('#333333');
            if (stage !== 'events') {
                card.bitmap.drawText(String(this._cards.children.length + 1), 0, 120, 220, 60, 'center');
            }
        }
        card.anchor.x = card.anchor.y = 0.5;
        if (stage === 'events') {
            var entry = pick.events[this._cards.children.length];
            addCardText(card, JSON.parse(entry.text || '""'));
        }
        this._cards.addChild(card);
    }, this);
};

Scene_PickPictures.prototype.layoutCards = function() {
    var cards = this._cards.children;
    var slot = Graphics.boxWidth / Math.max(cards.length, 1);
    cards.forEach(function(card, i) {
        var scale = Math.min(1, (slot - 24) / (card.width || 1),
                             Graphics.boxHeight * 0.62 / (card.height || 1));
        var active = i === this._index;
        card.scale.x = card.scale.y = scale;
        card.x = slot * (i + 0.5);
        card.y = Graphics.boxHeight / 2 + 30 - (active ? 10 : 0);
        card.opacity = this._index < 0 || active ? 255 : 160;
    }, this);
};

Scene_PickPictures.prototype.cardAt = function(x, y) {
    var cards = this._cards.children;
    for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (Math.abs(x - c.x) <= c.width * c.scale.x / 2 &&
            Math.abs(y - c.y) <= c.height * c.scale.y / 2) return i;
    }
    return -1;
};

Scene_PickPictures.prototype.update = function() {
    Scene_MenuBase.prototype.update.call(this);
    this.layoutCards();
    var closeHover = Scene_ActorChoice.prototype.isCloseTouched.call(this);
    if (this._delay > 0) {
        this._delay--;
        return;
    }
    if (isMenuRequested(closeHover)) {
        openMenu();
        return;
    }
    if (this._stage !== 'main' && isRerollPressed(this._rerollButton)) {
        if (reroll(this._stage)) this.showStage(this._stage);
        return;
    }
    var count = this._cards.children.length;
    var move = Input.isRepeated('right') ? 1 : Input.isRepeated('left') ? -1 : 0;
    if (move) {
        this._index = this._index < 0 ? 0 : (this._index + move + count) % count;
        SoundManager.playCursor();
    }
    if (this._mouseMoved || TouchInput.isTriggered()) {
        this._index = this.cardAt(TouchInput.x, TouchInput.y);
        this._mouseMoved = false;
    }
    if (this._index >= 0 && (TouchInput.isTriggered() || Input.isTriggered('ok'))) {
        this.choose(this._index);
    }
};

Scene_PickPictures.prototype.choose = function(index) {
    if (this._stage === 'shops') {
        SoundManager.playOk();
        spendPick();
        openShop(pick.shops[index]);
    } else if (this._stage === 'events') {
        SoundManager.playOk();
        spendPick();
        $gameTemp._pickScript = JSON.parse(pick.events[index].script || '""');
        this.popScene();
    } else if (index === 0 && pick.recruits.length) {
        SoundManager.playOk();
        request = { mode: 'recruit', ids: pick.recruits, variableId: 0,
                    title: String(params['recruitTitle'] || 'Выберите персонажа') };
        SceneManager.push(Scene_ActorChoice);
        this._delay = 60;
    } else if (index === 1 && pick.shops.length) {
        SoundManager.playOk();
        this.showStage('shops');
    } else if (index === 2 && pick.events.length) {
        SoundManager.playOk();
        this.showStage('events');
    } else {
        SoundManager.playBuzzer();
    }
};

// новые варианты; false - показывать нечего
function openPick() {
    var count = $gameSystem.choiceCount();
    pick = {
        recruits: randomSome(recruitIds(), count),
        shops: randomSome(shops, count),
        events: randomSome(events, count)
    };
    if (!pick.recruits.length && !pick.shops.length && !pick.events.length) return false;
    SceneManager.push(Scene_PickPictures);
    return true;
}

var _pick_pluginCommand = Game_Interpreter.prototype.pluginCommand;
Game_Interpreter.prototype.pluginCommand = function(command, args) {
    _pick_pluginCommand.call(this, command, args);
    if (command === 'EventPick') {
        $gameSystem._pickCurrent = $gameSystem.pickMax();
        $gameSystem._rerollCurrent = $gameSystem.rerollMax();
        $gameTemp._pickScript = '';
        $gameTemp._pickAbort = false;
        $gameTemp._pickActive = true;
        this._pickLoop = $gameSystem._pickCurrent > 0 && openPick();
    }
};

// выполняется уже после возвращения на карту
Game_Interpreter.prototype.runPickScript = function(script) {
    try {
        eval(script);
    } catch (e) {
        console.error('ActorChoiceScene: ошибка в скрипте', e);
    }
};

// Пока идёт EventPick, событие не переходит к следующей команде
Game_Interpreter.prototype.updatePickLoop = function() {
    if (!this._pickLoop) return false;
    if (SceneManager.isSceneChanging() || $gameMessage.isBusy()) return true;
    if ($gameTemp._shopLook) {
        $gameSystem._shopBG = $gameTemp._shopLook[0];
        $gameSystem._shopTrader = $gameTemp._shopLook[1];
        $gameTemp._shopLook = null;
    }
    var script = $gameTemp._pickScript;
    if (script) {
        $gameTemp._pickScript = '';
        this.runPickScript(script);
        return true;
    }
    // общее событие из скрипта выполняем сразу, до следующего выбора
    if ($gameTemp.isCommonEventReserved()) {
        var common = $gameTemp.reservedCommonEvent();
        $gameTemp.clearCommonEvent();
        this.setupChild(common.list, this._eventId);
        return true;
    }
    if (!$gameTemp._pickAbort && $gameSystem.pickCurrent() > 0 && openPick()) {
        return true;
    }
    this._pickLoop = false;
    $gameTemp._pickActive = false;
    $gameSystem._pickCurrent = 0;
    return false;
};

var _pick_updateWait = Game_Interpreter.prototype.updateWait;
Game_Interpreter.prototype.updateWait = function() {
    return _pick_updateWait.call(this) || this.updatePickLoop();
};

// ---------------- Отряды ----------------
Game_System.prototype.squad = function(number) {
    return (this._squads && this._squads[number]) || [];
};

function chosenIds() {
    return $gameParty._actors.filter(function(id) {
        var actor = $gameActors.actor(id);
        return actor && actor.isChosen();
    });
}

// Текущий боевой отряд списком ID
function battleIds() {
    return $gameParty.battleMembers().map(function(a) { return a.actorId(); });
}

function setBattleIds(ids) {
    var slots = ids.slice(0, $gameParty.maxBattleMembers());
    while (slots.length < $gameParty.maxBattleMembers()) slots.push(0);
    $gameParty._battleMembers = slots;
    if ($gameParty.rearrangeActors) $gameParty.rearrangeActors();
    refreshMap();
}

// Сохранённый отряд: избранник первым, ушедшие из группы отброшены
function squadIds(number) {
    var ids = chosenIds();
    $gameSystem.squad(number).forEach(function(id) {
        if ($gameParty._actors.contains(id) && !ids.contains(id)) ids.push(id);
    });
    return ids;
}

function usedElsewhere(id, number) {
    if ($gameActors.actor(id).isChosen()) return false;
    return Object.keys($gameSystem._squads || {}).some(function(key) {
        return Number(key) !== number && $gameSystem._squads[key].contains(id);
    });
}

// Добавляет правила отрядов в сцену CustomPartyScene, не меняя её файл
function patchPartyScene(proto) {
    if (proto._squadPatched) return;
    proto._squadPatched = true;

    var reserveIds = proto.allReserveIds;
    proto.allReserveIds = function() {
        var number = $gameTemp._squadNumber;
        var ids = reserveIds.call(this);
        if (!number) return ids;
        return ids.filter(function(id) { return !usedElsewhere(id, number); });
    };

    var remove = proto.removeFromParty;
    proto.removeFromParty = function(actor) {
        if ($gameTemp._squadNumber && actor.isChosen()) {
            SoundManager.playBuzzer();
            return;
        }
        remove.call(this, actor);
    };

    var swap = proto.swapActors;
    proto.swapActors = function(a, b) {
        var battle = $gameParty._battleMembers;
        var inA = battle.contains(a.actorId()), inB = battle.contains(b.actorId());
        if ($gameTemp._squadNumber && inA !== inB && (inA ? a : b).isChosen()) {
            SoundManager.playBuzzer();
            return;
        }
        swap.call(this, a, b);
    };

    var createTitle = proto.createTitle;
    proto.createTitle = function() {
        createTitle.call(this);
        if (!$gameTemp._squadNumber) return;
        var win = this._titleWindow;
        win.contents.clear();
        win.drawText('Отряд ' + $gameTemp._squadNumber, 0, 0, 200, 'center');
    };
}

function editSquad(interpreter, number) {
    if (!number || $gameParty.inBattle() || interpreter._squadEdit) return;
    var previous = battleIds();
    $gameTemp._squadNumber = number;
    setBattleIds(squadIds(number).filter(function(id) {
        return !usedElsewhere(id, number);
    }));
    interpreter.pluginCommand('OpenPartyMenu', []);
    var scene = SceneManager._nextScene;
    if (!scene || !scene.allReserveIds) {
        console.warn('ComandParty: включите плагин CustomPartyScene');
        $gameTemp._squadNumber = 0;
        setBattleIds(previous);
        return;
    }
    patchPartyScene(scene.constructor.prototype);
    interpreter._squadEdit = { number: number, previous: previous };
}

var _squad_pluginCommand = Game_Interpreter.prototype.pluginCommand;
Game_Interpreter.prototype.pluginCommand = function(command, args) {
    _squad_pluginCommand.call(this, command, args);
    var number = Number(args[0]);
    if (command === 'ComandParty' || command === 'CommandParty') {
        editSquad(this, number);
    } else if (command === 'UseParty') {
        if (!$gameSystem.squad(number).length) {
            console.warn('UseParty: отряд ' + number + ' не составлен');
            return;
        }
        if (!$gameSystem._mainParty) $gameSystem._mainParty = battleIds();
        setBattleIds(squadIds(number));
    } else if (command === 'RestoreParty' && $gameSystem._mainParty) {
        setBattleIds($gameSystem._mainParty.filter(function(id) {
            return $gameParty._actors.contains(id);
        }));
        $gameSystem._mainParty = null;
    } else if (command === 'ClearSquads') {
        $gameSystem._squads = {};
    }
};

// После закрытия окна: запоминаем отряд и возвращаем прежний боевой состав
var _squad_updateWait = Game_Interpreter.prototype.updateWait;
Game_Interpreter.prototype.updateWait = function() {
    if (this._squadEdit) {
        if (SceneManager.isSceneChanging()) return true;
        $gameSystem._squads = $gameSystem._squads || {};
        $gameSystem._squads[this._squadEdit.number] = battleIds();
        $gameTemp._squadNumber = 0;
        setBattleIds(this._squadEdit.previous);
        this._squadEdit = null;
    }
    return _squad_updateWait.call(this);
};

// ---------------- Функции для скриптов событий ----------------
// +n / -n уровней; выше levelCap не поднимает
Game_Actor.prototype.shiftLevel = function(n) {
    var target = this.level + n;
    if (n > 0) target = Math.max(this.level, Math.min(target, levelCap));
    if (target !== this.level) this.changeLevel(Math.max(1, target), false);
};

Game_Party.prototype.shiftLevels = function(n) {
    this.allMembers().forEach(function(a) { a.shiftLevel(n); });
};

Game_Party.prototype.chosen = function() {
    return this.allMembers().filter(function(a) { return a.isChosen(); })[0] || null;
};

// Случайный персонаж (не избранник) уходит; последнего не забирает
Game_Party.prototype.loseRandomMember = function() {
    var list = this.allMembers().filter(function(a) { return !a.isChosen(); });
    if (!list.length || this.allMembers().length <= 1) return null;
    var actor = list[Math.randomInt(list.length)];
    excludeActor(actor.actorId());
    refreshMap();
    return actor;
};

Game_Interpreter.prototype.openRandomShop = function() {
    var shop = randomSome(shops, 1)[0];
    if (!shop) return;
    $gameTemp._shopLook = [$gameSystem._shopBG, $gameSystem._shopTrader];
    if (shop.background) $gameSystem._shopBG = shop.background;
    if (shop.trader) $gameSystem._shopTrader = shop.trader;
    SceneManager.push(Scene_Shop);   // push: после магазина вернёмся на карту
    SceneManager.prepareNextScene(shopGoods(shop), true);
};

// Постоянный множитель монет за бои
Game_System.prototype.multiplyBattleGold = function(rate) {
    this._goldRate = (this._goldRate === undefined ? 1 : this._goldRate) * rate;
};

// Следующий бой: монеты x rate, избранник не участвует
Game_System.prototype.prepareTrial = function(rate) {
    this._trialRate = rate;
};

var _goldTotal = Game_Troop.prototype.goldTotal;
Game_Troop.prototype.goldTotal = function() {
    var number = $gameSystem._activeBattle;
    var base = number ? baseReward(number) : _goldTotal.call(this);
    var rate = $gameSystem._goldRate === undefined ? 1 : $gameSystem._goldRate;
    return Math.floor(base * rate * ($gameSystem._activeTrial || 1));
};

var _trial_setup = BattleManager.setup;
BattleManager.setup = function(troopId, canEscape, canLose) {
    // пока есть непройденные бои серии, случайные стычки испытание не тратят
    if ($gameSystem._trialRate && ($gameSystem._activeBattle || !nextBattleNumber())) {
        $gameSystem._activeTrial = $gameSystem._trialRate;
        $gameSystem._trialRate = 0;
        var before = battleIds();
        var team = before.filter(function(id) { return !$gameActors.actor(id).isChosen(); });
        if (!team.length) {
            team = $gameParty._actors.filter(function(id) {
                return !$gameActors.actor(id).isChosen();
            }).slice(0, 1);
        }
        if (team.length) {   // если кроме избранника никого нет, он дерётся
            $gameSystem._beforeTrial = before;
            setBattleIds(team);
        }
    }
    _trial_setup.call(this, troopId, canEscape, canLose);
};

var _trial_endBattle = BattleManager.endBattle;
BattleManager.endBattle = function(result) {
    _trial_endBattle.call(this, result);
    $gameSystem._activeTrial = 0;
    if ($gameSystem._beforeTrial) {
        setBattleIds($gameSystem._beforeTrial.filter(function(id) {
            return $gameParty._actors.contains(id);
        }));
        $gameSystem._beforeTrial = null;
    }
};

// ---------------- Переключатель при побеге из боя ----------------
var escapeSwitch = Number(params['escapeSwitch'] || 0);

var _escape_endBattle = BattleManager.endBattle;
BattleManager.endBattle = function(result) {
    // _escaped ставится только при удачном побеге, не при "Прервать бой"
    if (escapeSwitch && this._escaped) $gameSwitches.setValue(escapeSwitch, true);
    _escape_endBattle.call(this, result);
};

})();