//=============================================================================
// A_GlossarySystem.js
// ----------------------------------------------------------------------------
// Объединённый плагин глоссария для RPG Maker MV.
//
// Включает (в порядке объединения):
//   1. SceneGlossary.js (Triacontane 2.23.2 + правки: IconScale, HideIcon,
//      \EQP_*, processNormalCharacter, processTouch, _refreshArrows).
//   2. GlossaryTabsFooter (v4.10): <SGTabs>, <SGFooterTabs>, подменю, {FIX},
//      \col[N], плавное мигание полоски.
//   3. A_fix_glossary_hover (GlossaryUXFix v5.2): блокировка описания,
//      _cursorHidden, close-кнопка Scene_Glossary, подсветка цветом 6.
//   4. BattleGlossaryButton (v2.8.0): GlossaryOverlay, кнопка в бою, фон,
//      close-кнопка оверлея, блокировка ввода в бою, CTB/MOG/HP.
//   5. StateGlossaryClick (v1.7): клик по иконкам состояний (HUD актёров и
//      врагов Olivia_OctoBattle), race-guard drawItemText, skip-touch.
//   6. SkillGlossaryShift (v1.4): удержание Shift на навыке → глоссарий.
//   7. TranslationManager stub: translateIfNeed / getTranslatePromise.
//   8. SRD SG tags translation: динамический перевод SGDescription* и SGCategory.
//   9. Enemy / state / skill name translation для SRD.
//
// Требует (должны грузиться ДО):
//   - MOG_BattleHud.js
//   - SRD_TranslationEngine.js
//   - YEP_ItemCore.js (если используется)
//   - Olivia_OctoBattle (если используется)
//   - CTB-плагины (Window_CTBIcon / Window_CTBClone), если используются
//   - TimingModeTwoIcons.js (если используется)
//
// Заменяет:
//   SceneGlossary.js, GlossaryTabsFooter.js, A_fix_glossary_hover.js,
//   BattleGlossaryButton.js, StateGlossaryClick.js, SkillGlossaryShift.js,
//   все stub-патчи TranslationManager и SRD-перевода.
//=============================================================================

/*:
 * @plugindesc A_GlossarySystem — единый глоссарий (сцена + бой + табы + перевод)
 * @author Triacontane + custom
 *
 * @param GlossaryInfo
 * @desc 用語辞典情報です。任意の用語辞典を追加できます。必ず1件以上の用語を登録してください。
 * @type struct<GlossaryData>[]
 * @default ["{\"GlossaryType\":\"1\",\"CommandName\":\"Glossary\",\"UseCategory\":\"true\",\"CommandSwitchId\":\"0\",\"BackPicture\":\"\",\"SelectAction\":\"0\",\"SelectSwitchId\":\"0\",\"SelectVariableId\":\"0\",\"ConfirmMessage\":\"false\",\"ConfirmUse\":\"Использовано\",\"ConfirmNoUse\":\"Не использовано\",\"ConfirmX\":\"0\",\"ConfirmY\":\"0\",\"GlossaryHelp\":\"\",\"CategoryHelp\":\"\",\"ConfirmHelp\":\"\",\"UsingHelp\":\"\",\"CompleteView\":\"false\",\"CompleteMessage\":\"Изучено \\\\c[2]%1\\\\c[0] ％\",\"ShowingItemNumber\":\"false\",\"UsableDefault\":\"true\",\"UseItemHistory\":\"false\",\"GlossaryListWidth\":\"240\",\"VisibleItemNotYet\":\"\"}"]
 *
 *
 * @param Layout
 * @desc レイアウト設定関連項目です。まとめ用の項目なのでここには何も入力しないでください。
 *
 * @param FontSize
 * @desc 用語集のフォントサイズです。
 * @default 26
 * @type number
 * @parent Layout
 *
 * @param AutoResizePicture
 * @desc ウィンドウ内にピクチャを表示する際、表示可能なように自動で縮小されます。テキスト位置を指定した場合は無効です。
 * @default true
 * @type boolean
 * @parent Layout
 *
 * @param PicturePosition
 * @desc 画像の表示位置です。(top:ウィンドウの先頭 bottom:ウィンドウの下部 text:テキストの末尾)
 * @default top
 * @type select
 * @option top
 * @option bottom
 * @option text
 * @parent Layout
 *
 * @param TextPosition
 * @desc テキストの表示Y座標です。0の場合は画像の表示位置によって自動設定されます。
 * @default 0
 * @type number
 *
 * @param PictureAlign
 * @desc 画像の揃えです。(left:左揃え center:中央揃え right:右揃え)
 * @default center
 * @type select
 * @option left
 * @option center
 * @option right
 * @parent Layout
 *
 * @param PicturePriority
 * @desc 画像の表示プライオリティです。(top:テキストの上 bottom:テキストの下)
 * @default top
 * @type select
 * @option top
 * @option bottom
 * @parent Layout
 *
 * @param ThroughBackPicture
 * @desc 背景ピクチャの背後に通常の背景（マップ画面）を表示します。
 * @default false
 * @type boolean
 * @parent Layout
 *
 * @param FramelessDesign
 * @desc 各種ウィンドウの枠と背景を非表示にします。
 * @default false
 * @type boolean
 * @parent Layout
 *
 * @param NewGlossaryColor
 * @desc 新着用語を明示するためのカラーです。システムカラーから選択してください。
 * @default 2
 * @type number
 * @parent Layout
 *
 * @param PageWrap
 * @desc 複数のページが存在する場合、最後のページまで到達していたら最初のページに戻します。
 * @default true
 * @type boolean
 * @parent Layout
 *
 * @param IconScale
 * @text アイコンの拡大率
 * @desc アイコン(\i[n])の表示倍率です。1.0で標準サイズ。
 * @default 0.8
 * @type number
 * @parent Layout
 *
 * @param AutoAddition
 * @desc 文章の表示の命令中に同一単語が出現した場合に自動登録します。(ON/OFF)
 * @default false
 * @type boolean
 *
 * @param AutoAdditionEnemy
 * @desc 敵キャラを撃破したときに敵キャラと同名の単語を自動登録します。(ON/OFF)
 * @default false
 * @type boolean
 *
 * @param SwitchAutoAdd
 * @desc 用語アイテムの自動登録が行われた際に指定した番号のスイッチがONになります。
 * @default 0
 * @type switch
 * @parent AutoAddition
 *
 * @param VariableAutoAdd
 * @desc 用語アイテムの自動登録が行われた際に指定した番号の変数にアイテムIDが設定されます。
 * @default 0
 * @type variable
 * @parent AutoAddition
 *
 * @param CategoryOrder
 * @desc カテゴリ並び順を任意に変更したい場合はカテゴリ名を指定してください。
 * @default
 * @type string[]
 *
 * @param CategoryUnusable
 * @desc ここで指定したカテゴリは「アイテム使用」が有効でも使用できなくなります。
 * @default
 * @type string[]
 *
 * @param ShowPageNumber
 * @desc 複数ページの用語の場合、用語辞典の下部にページ番号を表示します。
 * @default true
 * @type boolean
 *
 * @param HideIcon
 * @text アイコン非表示
 * @desc 用語アイテムのデータベース上の設定にかかわらず、アイコンを非表示にします。
 * @default false
 * @type boolean
 *
 * @param closeBtnImage
 * @desc [Scene] Файл кнопки закрытия (img/pictures/, без расширения).
 * @default close
 *
 * @param closeBtnMarginRight
 * @desc [Scene] Отступ кнопки закрытия справа.
 * @type number
 * @default 20
 *
 * @param closeBtnMarginTop
 * @desc [Scene] Отступ кнопки закрытия сверху.
 * @type number
 * @default 20
 *
 * @param closeBtnScale
 * @desc [Scene] Масштаб кнопки закрытия.
 * @type number
 * @decimals 2
 * @default 1
 *
 * @param Button Image
 * @desc [Battle] Имя файла кнопки глоссария в img/pictures/ (без .png).
 * @default
 *
 * @param Button X
 * @desc [Battle] Координата X кнопки.
 * @type number
 * @default 0
 *
 * @param Button Y
 * @desc [Battle] Координата Y кнопки.
 * @type number
 * @default 0
 *
 * @param Close Button Image
 * @desc [Battle] Файл кнопки закрытия оверлея.
 * @default close
 *
 * @param Close Button Margin Right
 * @desc [Battle] Отступ кнопки закрытия оверлея справа.
 * @type number
 * @default 20
 *
 * @param Close Button Margin Top
 * @desc [Battle] Отступ кнопки закрытия оверлея сверху.
 * @type number
 * @default 20
 *
 * @param Close Button Scale
 * @desc [Battle] Масштаб кнопки закрытия оверлея.
 * @type number
 * @decimals 2
 * @default 1
 *
 * @param Background Image
 * @desc [Battle] Фоновое изображение оверлея (img/pictures/, без расширения). Пусто = выкл.
 * @default MenuBackground
 *
 * @param Background Fill Screen
 * @desc [Battle] Растягивать фон на весь экран.
 * @type boolean
 * @default true
 *
 * @param ClickOffsetX
 * @desc [State] Смещение области клика по X (пиксели).
 * @type number
 * @default 0
 *
 * @param ClickOffsetY
 * @desc [State] Смещение области клика по Y (пиксели).
 * @type number
 * @default 0
 *
 * @param EnableForEnemies
 * @desc [State] Разрешить клик по иконкам состояний над врагами.
 * @type boolean
 * @default false
 *
 * @param requireShiftHold
 * @desc [Skill] Устарело. Оставлено для совместимости.
 * @type boolean
 * @default true
 *
 * @noteParam SGピクチャ
 * @noteRequire 1
 * @noteDir img/pictures/
 * @noteType file
 * @noteData items
 *
 * @noteParam SGPicture
 * @noteRequire 1
 * @noteDir img/pictures/
 * @noteType file
 * @noteData items
 *
 * @help
 * A_GlossarySystem — единый плагин глоссария.
 *
 * Включает: базовый SceneGlossary, табы/футер/подменю, hover-фикс с close-кнопкой
 * (Scene_Glossary), боевой оверлей с кнопкой и фоном, клик по иконкам состояний,
 * Shift-удержание на навыке, перевод SG-тегов и имён через SRD Translation Engine.
 *
 * Порядок загрузки:
 *   MOG_BattleHud.js → SRD_TranslationEngine.js → YEP_ItemCore.js →
 *   Olivia_OctoBattle → CTB-плагины → A_GlossarySystem.js
 *
 * Заменяет: SceneGlossary.js, GlossaryTabsFooter.js, A_fix_glossary_hover.js,
 *   BattleGlossaryButton.js, StateGlossaryClick.js, SkillGlossaryShift.js,
 *   и все stub-патчи TranslationManager / SRD.
 *
 * Плагин-команды и теги — как в SceneGlossary.js.
 *
 * Дополнительные теги:
 *   <SGTabs: 252,31,4, ROW, 176,177,178>  // верхние табы
 *   <SGTabs: 10,11,12, ROW=6>              // верхние табы, 6 в ряд
 *   <SGFooterTabs: 6:45=7+8+9,46=10>       // футер с подменю
 *   <SGFooterTabs: 1:45,46>                // футер без подменю
 *   {FIX} текст                            // прижать строку к низу
 *   {FIX:15} текст                         // строка на 15-й позиции
 *   \col[N] A|B|C \col[0]                  // вертикальные колонки
 *
 * @noteParam SGピクチャ
 * @noteRequire 1
 * @noteDir img/pictures/
 * @noteType file
 * @noteData items
 */

/*~struct~GlossaryData:
 *
 * @param GlossaryType
 * @desc 用語種別です。<SG種別:n>で指定した用語が表示されます。
 * @default 1
 * @type number
 * @min 1
 *
 * @param CommandName
 * @desc メニュー画面に表示されるコマンド名です。空にするとメニュー画面に表示されなくなります。
 * @default 用語辞典
 *
 * @param UseCategory
 * @desc 用語をカテゴリごとに分けて表示します。
 * @default false
 * @type boolean
 *
 * @param CommandSwitchId
 * @desc 辞書コマンドの出現条件スイッチ番号です。0にすると無条件で表示されます。
 * @default 0
 * @type switch
 *
 * @param BackPicture
 * @desc 背景として表示するピクチャ（/img/pictures/）を指定できます。
 * @default
 * @require 1
 * @dir img/pictures/
 * @type file
 *
 * @param SelectAction
 * @desc 用語を選択したときの動作です。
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
 * @desc 用語アイテムの選択時の動作がスイッチ設定の場合にONになるスイッチ番号です。
 * @default 0
 * @type switch
 * @parent SelectAction
 *
 * @param SelectVariableId
 * @desc 用語アイテムの選択時の動作がアイテム使用の場合にアイテムIDが設定される変数番号です。
 * @default 0
 * @type variable
 * @parent SelectAction
 *
 * @param ConfirmMessage
 * @desc 用語アイテムを使用する際に確認メッセージが表示されるようになります。
 * @default false
 * @type boolean
 *
 * @param ConfirmUse
 * @desc 確認メッセージで使う場合のメッセージです。
 * @default 使う
 * @parent ConfirmMessage
 *
 * @param ConfirmNoUse
 * @desc 確認メッセージで使わない場合のメッセージです。
 * @default やめる
 * @parent ConfirmMessage
 *
 * @param ConfirmX
 * @desc 確認メッセージの表示X座標補正値です。
 * @default 0
 * @type number
 * @parent ConfirmMessage
 *
 * @param ConfirmY
 * @desc 確認メッセージの表示Y座標補正値です。
 * @default 0
 * @type number
 * @parent ConfirmMessage
 *
 * @param GlossaryHelp
 * @desc 用語リスト選択時のヘルプ画面に表示するテキストです。
 * @default ゲーム中に登場する用語を解説しています。
 *
 * @param CategoryHelp
 * @desc 用語カテゴリ選択時のヘルプ画面に表示するテキストです。
 * @default カテゴリを選択してください。
 * @parent GlossaryHelp
 *
 * @param ConfirmHelp
 * @desc 用語アイテムの選択確認時に表示するテキストです。
 * @default
 * @parent GlossaryHelp
 *
 * @param UsingHelp
 * @desc 用語アイテムの使用後に表示するテキストです。
 * @default
 * @parent GlossaryHelp
 *
 * @param CompleteView
 * @desc カテゴリごとの収集率を表示します。
 * @default false
 * @type boolean
 *
 * @param CompleteMessage
 * @desc 収集率を表示する文言です。「%1」が収集率に変換されます。
 * @default 収集率 \c[2]%1\c[0] ％
 * @parent CompleteView
 *
 * @param ShowingItemNumber
 * @desc 用語集アイテムの所持数を表示します。
 * @default false
 * @type boolean
 *
 * @param UsableDefault
 * @desc 用語集アイテムの初期状態での使用可否です。
 * @default true
 * @type boolean
 *
 * @param UseItemHistory
 * @desc ONにすると一度入手した用語アイテムを失っても辞書には表示されたままになります。
 * @default false
 * @type boolean
 *
 * @param GlossaryListWidth
 * @desc 用語集リストのウィンドウ横幅です。
 * @default 240
 * @type number
 * @parent Layout
 *
 * @param VisibleItemNotYet
 * @text 未入手アイテムの表示
 * @desc 未入手アイテムを指定した名前（？？？等）で表示します。
 * @default
 */

/**
 * 用語集画面です。
 * @constructor
 */
function Scene_Glossary() {
    this.initialize.apply(this, arguments);
}

/**
 * 用語集カテゴリウィンドウです。
 * @constructor
 */
function Window_GlossaryCategory() {
    this.initialize.apply(this, arguments);
}

/**
 * 用語集リストウィンドウです。
 * @constructor
 */
function Window_GlossaryList() {
    this.initialize.apply(this, arguments);
}

/**
 * 用語集確認ウィンドウです。
 * @constructor
 */
function Window_GlossaryConfirm() {
    this.initialize.apply(this, arguments);
}

/**
 * 用語集ウィンドウです。
 * @constructor
 */
function Window_Glossary() {
    this.initialize.apply(this, arguments);
}

/**
 * 用語集収集率ウィンドウです。
 * @constructor
 */
function Window_GlossaryComplete() {
    this.initialize.apply(this, arguments);
}

(function() {
    'use strict';
    var metaTagPrefix = 'SG';

    //=============================================================================
    // Хелперы мета-тегов и параметров
    //=============================================================================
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
        if (arg !== String(arg)) {
            return arg;
        }
        arg = convertEscapeCharactersAndParse(arg, false);
        return upperFlg ? arg.toUpperCase() : arg;
    };

    var convertEscapeCharactersAndParse = function(text, toNumber) {
        if (text === null || text === undefined) {
            text = toNumber ? '0' : '';
        }
        if (SceneManager._scene._windowLayer) {
            var winObj = SceneManager._scene._windowLayer.children[0];
            text       = winObj.convertEscapeCharacters(text);
        } else {
            text = convertEscapeCharacters(text);
        }
        return toNumber ? parseFloat(text) : text;
    };

    var convertEscapeCharacters = function(text) {
        text = text.replace(/\\/g, '\x1b');
        text = text.replace(/\x1b\x1b/g, '\\');
        text = text.replace(/\x1bV\[(\d+)]/gi, function() {
            return $gameVariables.value(parseInt(arguments[1]));
        }.bind(this));
        text = text.replace(/\x1bV\[(\d+)]/gi, function() {
            return $gameVariables.value(parseInt(arguments[1]));
        }.bind(this));
        text = text.replace(/\x1bN\[(\d+)]/gi, function() {
            return this.actorName(parseInt(arguments[1]));
        }.bind(this));
        text = text.replace(/\x1bP\[(\d+)]/gi, function() {
            return this.partyMemberName(parseInt(arguments[1]));
        }.bind(this));
        text = text.replace(/\x1bG/gi, TextManager.currencyUnit);
        return text;
    };

    var arrayEquals = function(a, b) {
        if (a.length !== b.length) return false;
        for (var i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) return false;
        }
        return true;
    };

    //=============================================================================
    // Параметры плагина
    //=============================================================================
    var createPluginParameter = function(pluginName) {
        var paramReplacer = function(key, value) {
            if (value === 'null') {
                return value;
            }
            if (value[0] === '"' && value[value.length - 1] === '"') {
                return value;
            }
            try {
                return JSON.parse(value);
            } catch (e) {
                return value;
            }
        };
        var parameter     = JSON.parse(JSON.stringify(PluginManager.parameters(pluginName), paramReplacer));
        PluginManager.setParameters(pluginName, parameter);
        return parameter;
    };

    var param = createPluginParameter('A_GlossarySystem');
    if (!param.GlossaryInfo) {
        param.GlossaryInfo = [];
    }
    if (typeof param.IconScale === 'undefined') {
        param.IconScale = 1.0;
    } else {
        param.IconScale = parseFloat(param.IconScale) || 1.0;
    }

    // Параметры объединённых подсистем
    var CLOSE_IMG_SCENE      = String(param['closeBtnImage'] || 'close');
    var CLOSE_MARGIN_RIGHT_S = Number(param['closeBtnMarginRight'] || 20);
    var CLOSE_MARGIN_TOP_S   = Number(param['closeBtnMarginTop'] || 20);
    var CLOSE_SCALE_S        = Number(param['closeBtnScale'] || 1);

    var BTN_IMG              = String(param['Button Image'] || '');
    var BTN_X                = Number(param['Button X'] || 0);
    var BTN_Y                = Number(param['Button Y'] || 0);

    var CLOSE_IMG_OVERLAY    = String(param['Close Button Image'] || 'close');
    var CLOSE_MARGIN_RIGHT_O = Number(param['Close Button Margin Right'] || 20);
    var CLOSE_MARGIN_TOP_O   = Number(param['Close Button Margin Top'] || 20);
    var CLOSE_SCALE_O        = Number(param['Close Button Scale'] || 1);

    var BG_IMAGE             = String(param['Background Image'] || '');
    var BG_FILL_SCREEN       = String(param['Background Fill Screen'] || 'true') === 'true';

    var CLICK_OFFSET_X       = Number(param['ClickOffsetX'] || 0);
    var CLICK_OFFSET_Y       = Number(param['ClickOffsetY'] || 0);
    var ENABLE_FOR_ENEMIES   = (param['EnableForEnemies'] === 'true');

    //=============================================================================
    // Tabs plugin: константы и хелперы
    //=============================================================================
    var SG_TABS_HEIGHT = 50;
    var HITBOX_PADDING = 12;
    var SG_FIX_TAG     = /\{FIX(?::(\d+))?\}[ \t]*/i;

    function splitFixedLines(text) {
        var body = [], fixed = [];
        String(text).split('\n').forEach(function (line) {
            var m = line.match(SG_FIX_TAG);
            if (!m) {
                body.push(line);
                return;
            }
            fixed.push({ text: line.replace(SG_FIX_TAG, '').replace(/\r$/, ''), row: m[1] ? Number(m[1]) : 0 });
        });
        var result = body.join('\n');
        if (fixed.length > 0) result = result.replace(/\s+$/, '');
        return { body: result, fixed: fixed };
    }

    function drawIconFixed(contents, iconIndex, x, y, scale, alpha) {
        if (alpha === undefined) alpha = 255;
        var bitmap = ImageManager.loadSystem('IconSet');
        var pw = Window_Base._iconWidth;
        var ph = Window_Base._iconHeight;
        var sx = (iconIndex % 16) * pw;
        var sy = Math.floor(iconIndex / 16) * ph;
        var dw = Math.floor(pw * scale);
        var dh = Math.floor(ph * scale);
        var dx = Math.floor(x + (pw - dw) / 2);
        var dy = Math.floor(y + (ph - dh) / 2);

        var ctx = contents._context;
        var oldSmooth = ctx.imageSmoothingEnabled;
        var oldAlpha = contents.paintOpacity;

        ctx.imageSmoothingEnabled = false;
        contents.paintOpacity = alpha;

        contents.blt(bitmap, sx, sy, pw, ph, dx, dy, dw, dh);

        contents.paintOpacity = oldAlpha;
        ctx.imageSmoothingEnabled = oldSmooth;
    }

    //=============================================================================
    // Game_Interpreter
    //=============================================================================
    var _Game_Interpreter_pluginCommand      = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.apply(this, arguments);
        this.pluginCommandSceneGlossary(command, args);
    };

    Game_Interpreter.prototype.pluginCommandSceneGlossary = function(command, args) {
        switch (command.toUpperCase()) {
            case 'GLOSSARY_CALL' :
            case '用語集画面の呼び出し' :
                $gameParty.clearGlossaryIndex();
                $gameParty.setSelectedGlossaryType(getArgNumber(args[0], 1));
                if (args[1]) {
                    var index = $gameParty.setGlossaryCategoryIndexByName(args[1]);
                    if (index >= 0) {
                        $gameParty.setGlossaryListIndex(getArgNumber(args[2]) || 0);
                    }
                }
                SceneManager.push(Scene_Glossary);
                break;
            case 'GLOSSARY_GAIN_ALL' :
            case '用語集全取得' :
                $gameParty.gainGlossaryAll();
                break;
            case 'GLOSSARY_LOSE_ALL' :
            case '用語集全破棄' :
                $gameParty.loseGlossaryAll();
                break;
            case 'GLOSSARY_BACK' :
            case '用語集画面に戻る' :
                if (args[0]) {
                    $gameParty.setSelectedGlossaryType(getArgNumber(args[0], 1));
                }
                SceneManager.push(Scene_Glossary);
                break;
            case 'GLOSSARY_ITEM_CHANGE_CATEGORY' :
            case '用語アイテムのカテゴリ変更' :
                $gameParty.changeGlossaryCategory(getArgNumber(args[0], 1), args[1]);
                break;
            case 'GLOSSARY_ITEM_CHANGE_USABLE' :
            case '用語アイテムの使用禁止' :
                $gameParty.changeGlossaryItemUsable(getArgNumber(args[0], 1), getArgBoolean(args[1]));
                break;
        }
    };

    //=============================================================================
    // DataManager
    //=============================================================================
    DataManager.getItemTypeCode = function(item) {
        if (this.isItem(item)) {
            return 0;
        } else if (this.isWeapon(item)) {
            return 1;
        } else if (this.isArmor(item)) {
            return 2;
        } else {
            return 3;
        }
    };

    //=============================================================================
    // Game_Message
    //=============================================================================
    var _Game_Message_clear      = Game_Message.prototype.clear;
    Game_Message.prototype.clear = function() {
        _Game_Message_clear.call(this);
        this._isStartBattleMessage = false;
    };

    Game_Message.prototype.startBattleMessage = function() {
        this._isStartBattleMessage = true;
    };

    Game_Message.prototype.isStartBattleMessage = function() {
        return this._isStartBattleMessage;
    };

    //=============================================================================
    // Game_System
    //=============================================================================
    var _Game_System_onAfterLoad      = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function() {
        _Game_System_onAfterLoad.apply(this, arguments);
        $gameParty.initAllItemHistory();
    };

    //=============================================================================
    // Game_Party
    //=============================================================================
    var _Game_Party_initAllItems      = Game_Party.prototype.initAllItems;
    Game_Party.prototype.initAllItems = function() {
        _Game_Party_initAllItems.apply(this, arguments);
        this.initAllItemHistory();
    };

    Game_Party.prototype.initAllItemHistory = function() {
        this._itemHistory   = this._itemHistory || {};
        this._weaponHistory = this._weaponHistory || {};
        this._armorHistory  = this._armorHistory || {};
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
        var type     = this.getSelectedGlossaryType();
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
            if (this.isNoCollect(item)) {
                return;
            }
            if (this.hasGlossary(item)) {
                hasCount++;
            }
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
        if (!typeName) {
            typeName = 1;
        }
        this.setSelectedGlossaryType(typeName);
        return this.getHasGlossaryPercent(categoryName);
    };

    Game_Party.prototype.hasGlossaryCategory = function(item, categoryName) {
        return this.getGlossaryCategoryList(item).contains(categoryName);
    };

    Game_Party.prototype.getAllGlossaryCategory = function() {
        var list          = [];
        var visibleNotYet = this.isUseGlossaryVisibleItemNotYet();
        this.getAllGlossaryList(true, !visibleNotYet, '').forEach(function(item) {
            this.getGlossaryCategoryList(item).forEach(function(category) {
                if (category && !list.contains(category)) {
                    list.push(category);
                }
            }, this);
        }, this);
        return param.CategoryOrder.length > 0 ? list.sort(this._compareOrderGlossaryCategory.bind(this)) : list;
    };

    Game_Party.prototype._compareOrderGlossaryCategory = function(a, b) {
        var order       = param.CategoryOrder;
        var orderLength = order.length + 1;
        var orderA      = order.indexOf(a) + 1 || orderLength;
        var orderB      = order.indexOf(b) + 1 || orderLength;
        return orderA - orderB;
    };

    Game_Party.prototype.gainGlossaryFromText = function(text, likeFlag) {
        this.getAllHiddenGlossaryList().forEach(function(item) {
            if (!this.hasItem(item) && this.isAutoGlossaryWord(item)) {
                if (likeFlag && !text.contains(item.name)) {
                    return;
                }
                if (!likeFlag && text !== item.name) {
                    return;
                }
                this.setAutoAdditionTrigger(item);
                this.gainGlossary(item);
            }
        }.bind(this));
    };

    Game_Party.prototype.setAutoAdditionTrigger = function(item) {
        if (param.SwitchAutoAdd > 0) {
            $gameSwitches.setValue(param.SwitchAutoAdd, true);
        }
        if (param.VariableAutoAdd > 0) {
            $gameVariables.setValue(param.VariableAutoAdd, item.id);
        }
    };

    Game_Party.prototype.isAutoGlossaryWord = function(item) {
        return !getMetaValues(item, ['手動', 'Manual']);
    };

    Game_Party.prototype.gainGlossaryAll = function() {
        this.getAllGlossaryList(false, false, '').forEach(function(item) {
            if (this.hasItem(item)) {
                return;
            }
            if (this.isGlossaryHiddenItem(item)) {
                this.gainGlossary(item);
            } else {
                this.gainItemHistory(item);
            }
        }.bind(this));
    };

    Game_Party.prototype.loseGlossaryAll = function() {
        this.getAllGlossaryList(false, false, '').forEach(function(item) {
            if (this.hasItem(item)) {
                this.loseGlossary(item);
            }
        }.bind(this));
    };

    Game_Party.prototype.gainGlossary = function(item) {
        this.gainItem(item, 1, false);
    };

    Game_Party.prototype.loseGlossary = function(item) {
        this.loseItem(item, this.maxItems(), false);
    };

    var _Game_Party_gainItem      = Game_Party.prototype.gainItem;
    Game_Party.prototype.gainItem = function(item, amount, includeEquip) {
        _Game_Party_gainItem.apply(this, arguments);
        if (amount > 0) this.gainItemHistory(item);
    };

    Game_Party.prototype.gainItemHistory = function(item) {
        var container = this.itemHistoryContainer(item);
        if (container) {
            container[item.id] = true;
        }
    };

    Game_Party.prototype.itemHistoryContainer = function(item) {
        return this.swapItemHash(this.itemContainer.bind(this), [item]);
    };

    Game_Party.prototype.swapItemHash = function(caller, args) {
        var prevItems   = this._items;
        var prevWeapons = this._weapons;
        var prevArmor   = this._armors;
        this._items     = this._itemHistory;
        this._weapons   = this._weaponHistory;
        this._armors    = this._armorHistory;
        var result      = caller.apply(this, args);
        this._items     = prevItems;
        this._weapons   = prevWeapons;
        this._armors    = prevArmor;
        return result;
    };

    Game_Party.prototype.setConfirmedGlossaryItem = function(item) {
        if (!this._confirmedGlossaryItems) {
            this._confirmedGlossaryItems = [];
        }
        if (!this.hasGlossary(item)) {
            return false;
        }
        if (!this._confirmedGlossaryItems.contains(item.id)) {
            this._confirmedGlossaryItems.push(item.id);
            return true;
        }
        return false;
    };

    Game_Party.prototype.isConfirmedGlossaryItem = function(item) {
        if (!this.hasGlossary(item)) {
            return true;
        }
        return this._confirmedGlossaryItems ? this._confirmedGlossaryItems.contains(item.id) : false;
    };

    Game_Party.prototype.setGlossaryCategoryIndex = function(index) {
        this.initGlossaryIndex();
        this._glossaryCategoryIndex[this.getSelectedGlossaryType()] = index;
    };

    Game_Party.prototype.setGlossaryCategoryIndexByName = function(name) {
        var list  = this.getAllGlossaryCategory();
        var index = list.indexOf(name);
        if (index >= 0) {
            this.setGlossaryCategoryIndex(index);
        }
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
        this._glossaryListIndex[type]     = -1;
        this._glossaryCategoryIndex[type] = -1;
    };

    Game_Party.prototype.initGlossaryIndex = function() {
        if (!this._glossaryCategoryIndex) {
            this._glossaryCategoryIndex = {};
        }
        if (!this._glossaryListIndex) {
            this._glossaryListIndex = {};
        }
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
        this._glossarySetting = glossary.filter(function(glossaryItem) {
            return glossaryItem.GlossaryType === type;
        })[0];
        if (!this._glossarySetting) {
            this._glossarySetting = glossary[index] || glossary[0];
        }
        return this._glossarySetting.GlossaryType;
    };

    Game_Party.prototype.getSelectedGlossaryType = function() {
        return this._selectedGlossaryType || 0;
    };

    Game_Party.prototype.isUseGlossaryCategory = function() {
        return this._glossarySetting.UseCategory;
    };

    Game_Party.prototype.getGlossaryBackPicture = function() {
        return this._glossarySetting.BackPicture;
    };

    Game_Party.prototype.getGlossarySelectAction = function() {
        return this._glossarySetting.SelectAction;
    };

    Game_Party.prototype.setGlossarySelectSwitchValue = function(value) {
        $gameSwitches.setValue(this._glossarySetting.SelectSwitchId, value);
    };

    Game_Party.prototype.setGlossarySelectVariableValue = function(itemId) {
        $gameVariables.setValue(this._glossarySetting.SelectVariableId, itemId);
    };

    Game_Party.prototype.isUseGlossaryConfirm = function() {
        return this._glossarySetting.ConfirmMessage;
    };

    Game_Party.prototype.getGlossaryConfirmMessages = function() {
        return [this._glossarySetting.ConfirmUse, this._glossarySetting.ConfirmNoUse];
    };

    Game_Party.prototype.getGlossaryConfirmPosition = function() {
        return {
            x: this._glossarySetting.ConfirmX || 0,
            y: this._glossarySetting.ConfirmY || 0,
        };
    };

    Game_Party.prototype.getGlossaryHelpMessages = function() {
        var setting = this._glossarySetting;
        return [setting.GlossaryHelp, setting.CategoryHelp, setting.ConfirmHelp, setting.UsingHelp];
    };

    Game_Party.prototype.isUseGlossaryComplete = function() {
        return this._glossarySetting.CompleteView;
    };

    Game_Party.prototype.getGlossaryCompleteMessage = function() {
        return this._glossarySetting.CompleteMessage;
    };

    Game_Party.prototype.isUseGlossaryItemNumber = function() {
        return this._glossarySetting.ShowingItemNumber;
    };

    Game_Party.prototype.isUseGlossaryVisibleItemNotYet = function() {
        return !!this._glossarySetting.VisibleItemNotYet;
    };

    Game_Party.prototype.getTextItemNotYet = function() {
        return this._glossarySetting.VisibleItemNotYet;
    };

    Game_Party.prototype.changeGlossaryCategory = function(itemId, newCategory) {
        if (!this._customGlossaryCategoryList) {
            this._customGlossaryCategoryList = [];
        }
        this._customGlossaryCategoryList[itemId] = newCategory;
    };

    Game_Party.prototype.changeGlossaryItemUsable = function(itemId, usable) {
        if (!this._customGlossaryUsableList) {
            this._customGlossaryUsableList = [];
        }
        this._customGlossaryUsableList[itemId] = usable;
    };

    Game_Party.prototype.isUsableGlossaryItem = function(itemId) {
        var usable = this._customGlossaryUsableList ? this._customGlossaryUsableList[itemId] : undefined;
        return usable !== undefined ? usable : this._glossarySetting.UsableDefault;
    };

    Game_Party.prototype.getGlossaryListWidth = function() {
        return this._glossarySetting.GlossaryListWidth || 160;
    };

    Game_Party.prototype.isHideGlossaryIcon = function() {
        return this._glossarySetting.HideIcon;
    };

    //=============================================================================
    // Game_Troop / BattleManager
    //=============================================================================
    Game_Troop.prototype.addEnemyGlossary = function() {
        this.deadMembers().forEach(function(enemy) {
            $gameParty.gainGlossaryFromText(enemy.originalName(), false);
        });
    };

    var _BattleManager_makeRewards = BattleManager.makeRewards;
    BattleManager.makeRewards = function() {
        _BattleManager_makeRewards.apply(this, arguments);
        if (param.AutoAdditionEnemy) {
            $gameTroop.addEnemyGlossary();
        }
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
        var glossaryItem = param.GlossaryInfo[index];
        if (!glossaryItem || !glossaryItem.CommandName) {
            return false;
        }
        return !glossaryItem.CommandSwitchId || $gameSwitches.value(glossaryItem.CommandSwitchId);
    };

    var _Scene_Menu_createCommandWindow      = Scene_Menu.prototype.createCommandWindow;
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
    var _Window_MenuCommand_addOriginalCommands      = Window_MenuCommand.prototype.addOriginalCommands;
    Window_MenuCommand.prototype.addOriginalCommands = function() {
        _Window_MenuCommand_addOriginalCommands.apply(this, arguments);
        param.GlossaryInfo.forEach(function(glossaryInfo, index) {
            var glossaryName = glossaryInfo.CommandName;
            if (Scene_Menu.isVisibleGlossaryCommand(index)) {
                if (typeof TranslationManager !== 'undefined' && typeof TranslationManager.translateIfNeed === 'function') {
                    TranslationManager.translateIfNeed(glossaryName, function(translatedText) {
                        glossaryName = translatedText;
                    });
                }
                this.addCommand(glossaryName, 'glossary' + String(index + 1), this.isGlossaryEnabled(index));
            }
        }, this);
    };

    Window_MenuCommand.prototype.isGlossaryEnabled = function() {
        return true;
    };

    //=============================================================================
    // Window_EventItem / Window_BattleItem
    //=============================================================================
    var _Window_EventItem_includes      = Window_EventItem.prototype.includes;
    Window_EventItem.prototype.includes = function(item) {
        return _Window_EventItem_includes.apply(this, arguments) && !$gameParty.isGlossaryHiddenItem(item);
    };

    var _Window_BattleItem_includes      = Window_BattleItem.prototype.includes;
    Window_BattleItem.prototype.includes = function(item) {
        return _Window_BattleItem_includes.apply(this, arguments) && !$gameParty.isGlossaryHiddenItem(item);
    };

    //=============================================================================
    // Window_Message / Window_ScrollText
    //=============================================================================
    var _Window_Message_startMessage      = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function() {
        _Window_Message_startMessage.apply(this, arguments);
        if (param.AutoAddition) $gameParty.gainGlossaryFromText(this.convertEscapeCharacters(this._textState.text), !$gameMessage.isStartBattleMessage());
    };

    var _Window_ScrollText_startMessage      = Window_ScrollText.prototype.startMessage;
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
        if (param.FramelessDesign) {
            this.backOpacity = 0;
            this.opacity     = 0;
        }
    };

    //=============================================================================
    // Window_Selectable (activateAndShow / deactivateAndHide / processCancel / processTouch / processOk)
    //=============================================================================
    Window_Selectable.prototype.activateAndShow = function() {
        this.activate();
        this.show();
    };

    Window_Selectable.prototype.deactivateAndHide = function() {
        this.deactivate();
        this.hide();
    };

    var _Window_Selectable_processCancel = Window_Selectable.prototype.processCancel;
    Window_Selectable.prototype.processCancel = function() {
        var battle = SceneManager._scene;
        if (battle instanceof Scene_Battle && battle._glossaryCancelBlock > 0) {
            return;
        }
        if (battle instanceof Scene_Battle && battle._glossaryOverlay && battle._glossaryOverlay._active) {
            if (this._glossaryOverlayWindow) {
                _Window_Selectable_processCancel.call(this);
            }
            return;
        }
        _Window_Selectable_processCancel.call(this);
    };

    var _Window_Selectable_processTouch = Window_Selectable.prototype.processTouch;
    Window_Selectable.prototype.processTouch = function() {
        var battle = SceneManager._scene;
        if (battle instanceof Scene_Battle && battle._glossaryActive && !this._glossaryOverlayWindow) {
            return false;
        }
        return _Window_Selectable_processTouch.call(this);
    };

    var _Window_Selectable_processOk = Window_Selectable.prototype.processOk;
    Window_Selectable.prototype.processOk = function() {
        var battle = SceneManager._scene;
        if (battle instanceof Scene_Battle && battle._glossaryOverlay && battle._glossaryOverlay._active) {
            if (!this._glossaryOverlayWindow) {
                return;
            }
        }
        _Window_Selectable_processOk.call(this);
    };

    //=============================================================================
    // Scene_Glossary
    //=============================================================================
    Scene_Glossary.prototype             = Object.create(Scene_ItemBase.prototype);
    Scene_Glossary.prototype.constructor = Scene_Glossary;

    Scene_Glossary.prototype._selectedItemForColor        = null;
    Scene_Glossary.prototype._glossaryDescriptionLocked   = false;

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
        this.createCloseButton();  // A_fix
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
            if (param.ThroughBackPicture) {
                Scene_ItemBase.prototype.createBackground.apply(this, arguments);
            }
            var sprite    = new Sprite();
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

    Scene_Glossary.prototype.getBackPictureName = function() {
        return $gameParty.getGlossaryBackPicture();
    };

    Scene_Glossary.prototype.updateHelp = function(helpText) {
        if (this._helpTexts[0]) {
            if (typeof TranslationManager !== 'undefined') {
                TranslationManager.getTranslatePromise(helpText).then(function(translatedText) {
                    this._helpWindow.setText(translatedText.replace(/\\n/g, '\n'));
                }.bind(this));
            } else {
                this._helpWindow.setText(helpText.replace(/\\n/g, '\n'));
            }
        } else {
            this._helpWindow.visible = false;
            this._helpWindow.height  = 0;
        }
    };

    Scene_Glossary.prototype.setInitActivateWindow = function() {
        var clearIndex = !($gameParty.getGlossaryListIndex() >= 0);
        if ($gameParty.isUseGlossaryCategory() && clearIndex) {
            this.activateCategoryWindow(clearIndex);
        } else {
            this.activateListWindow(clearIndex);
            this._glossaryListWindow.selectLastIndex();
        }
    };

    Scene_Glossary.prototype.onOkGlossaryCategory = function() {
        this._glossaryDescriptionLocked = true;
        this.activateListWindow(true);
        this._selectedItemForColor = null;
        this._glossaryListWindow._cursorHidden = true;
        this._glossaryListWindow.select(-1);
        if (this._glossaryWindow) this._glossaryWindow.clearItem();
    };

    Scene_Glossary.prototype.onOkGlossaryList = function() {
        // A_fix заменил поведение: подтверждение в момент OK, блокировка описания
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

    Scene_Glossary.prototype.onItemOk = function() {
        this._confirmWindow.hide();
        this._confirmWindow.deactivate();
        var action = $gameParty.getGlossarySelectAction();
        $gameParty.setGlossarySelectVariableValue(this.item().id);
        $gameParty.setGlossarySelectSwitchValue(true);
        if (action === 1) {
            $gameParty.setLastItem(this.item());
            this.determineItem();
        } else {
            this.activateListWindow();
        }
        if (this._helpTexts[3]) {
            this.updateHelp(this._helpTexts[3]);
        }
    };

    Scene_Glossary.prototype.onItemCancel = function() {
        $gameParty.setGlossarySelectVariableValue(-1);
        $gameParty.setGlossarySelectSwitchValue(false);
        this.updateHelp(this._helpTexts[0]);
        this.activateListWindow();
    };

    Scene_Glossary.prototype.playSeForItem = function() {
        SoundManager.playUseItem();
    };

    Scene_Glossary.prototype.isCursorLeft = function() {
        return true;
    };

    Scene_Glossary.prototype.user = Scene_Item.prototype.user;

    Scene_Glossary.prototype.onCancelGlossaryList = function() {
        if (this._glossaryWindow && this._glossaryWindow._itemData) {
            this._glossaryWindow.clearItem();
            this._selectedItemForColor = null;
            this._glossaryDescriptionLocked = false;
            this._glossaryListWindow._cursorHidden = true;
            this._glossaryListWindow.select(-1);
            this._glossaryListWindow.refresh();
        }
        if ($gameParty.isUseGlossaryCategory()) {
            this.activateCategoryWindow(false);
        } else {
            this.escapeScene();
        }
    };

    Scene_Glossary.prototype.activateCategoryWindow = function(indexInit) {
        this._glossaryCategoryWindow.activateAndShow();
        if (indexInit) {
            this._glossaryCategoryWindow.select(0);
        }
        this._glossaryListWindow.deactivateAndHide();
        this._glossaryListWindow.deselect();
        this.refreshCompleteWindow();
        this._confirmWindow.deactivateAndHide();
        this.updateHelp(this._helpTexts[1]);
    };

    Scene_Glossary.prototype.activateListWindow = function(indexInit) {
        if (indexInit) {
            this._glossaryDescriptionLocked = true;
            this._selectedItemForColor = null;
            this._glossaryListWindow._cursorHidden = true;
        }

        this._glossaryListWindow.setItemHandler(this.onOkGlossaryList.bind(this));
        this._glossaryListWindow.refresh();
        this._glossaryListWindow.activateAndShow();
        if (indexInit) {
            this._glossaryListWindow.select(0);
        }
        this._glossaryCategoryWindow.deactivateAndHide();
        this.refreshCompleteWindow();
        this._confirmWindow.deactivateAndHide();
        this.updateHelp(this._helpTexts[0]);

        if (indexInit) {
            this._glossaryListWindow.select(-1);
            this._glossaryListWindow._cursorHidden = true;
            if (this._glossaryWindow) this._glossaryWindow.clearItem();
        }
    };

    Scene_Glossary.prototype.activateConfirmWindow = function() {
        this._glossaryListWindow.deactivate();
        this._confirmWindow.updatePlacement();
        this._confirmWindow.select(0);
        this._confirmWindow.activateAndShow();
        if (this._helpTexts[2]) {
            this.updateHelp(this._helpTexts[2]);
        }
    };

    Scene_Glossary.prototype.escapeScene = function() {
        this.popScene();
    };

    Scene_Glossary.prototype.refreshCompleteWindow = function() {
        if (this._glossaryCompleteWindow.visible) {
            this._glossaryCompleteWindow.refresh();
        }
    };

    // A_fix: close button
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
        return local.x >= 0 && local.y >= 0 &&
               local.x < s.width && local.y < s.height;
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

    Scene_Glossary.prototype.onCloseButtonClick = function() {
        SoundManager.playCancel();
        this.popScene();
    };

    Scene_Glossary.prototype.update = function() {
        Scene_ItemBase.prototype.update.call(this);
        this.updateCloseButton();
    };

    Scene_Glossary.prototype.terminate = function() {
        if (this._closeButton) {
            this.removeChild(this._closeButton);
            this._closeButton = null;
        }
        Scene_ItemBase.prototype.terminate.call(this);
    };

    //=============================================================================
    // Window_GlossaryCategory
    //=============================================================================
    Window_GlossaryCategory.prototype             = Object.create(Window_Selectable.prototype);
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
        if (lastIndex >= 0) {
            this.select(Math.min(lastIndex, this.maxItems() - 1));
        }
    };

    Window_GlossaryCategory.prototype.maxItems = function() {
        return this._data ? this._data.length : 1;
    };

    Window_GlossaryCategory.prototype.item = function() {
        var index = this.index();
        return this._data && index >= 0 ? this._data[index] : null;
    };

    Window_GlossaryCategory.prototype.isCurrentItemEnabled = function() {
        return !!this.item();
    };

    Window_GlossaryCategory.prototype.makeItemList = function() {
        this._data = $gameParty.getAllGlossaryCategory();
    };

    Window_GlossaryCategory.prototype.select = function(index) {
        Window_Selectable.prototype.select.apply(this, arguments);
        this._glossaryListWindow.setGlossaryOnly(this.item());
        if (index >= 0) {
            $gameParty.setGlossaryCategoryIndex(index);
            this.callHandler('select');
        }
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
    Window_GlossaryList.prototype             = Object.create(Window_ItemList.prototype);
    Window_GlossaryList.prototype.constructor = Window_GlossaryList;

    Window_GlossaryList.prototype._cursorHidden = false;

    Window_GlossaryList.prototype.initialize = function(gWindow) {
        this._glossaryWindow = gWindow;
        var height           = gWindow.height;
        if ($gameParty.isUseGlossaryComplete()) {
            height -= this.lineHeight() + this.standardPadding() * 2;
        }
        var width = $gameParty.getGlossaryListWidth();
        Window_ItemList.prototype.initialize.call(this, 0, gWindow.y, width, height);
        this.refresh();
        this.selectLastIndex();
        this.setFramelessDesign();
    };

    Window_GlossaryList.prototype.selectLastIndex = function() {
        var lastIndex = $gameParty.getGlossaryListIndex();
        if (lastIndex >= 0) {
            this.select(Math.min(lastIndex, this.maxItems() - 1));
        }
    };

    Window_GlossaryList.prototype.maxCols = function() {
        return 1;
    };

    Window_GlossaryList.prototype.numberWidth = function() {
        return this.needsNumber() ? Window_ItemList.prototype.numberWidth.apply(this, arguments) : 0;
    };

    Window_GlossaryList.prototype.needsNumber = function() {
        return $gameParty.isUseGlossaryItemNumber();
    };

    // drawIcon: используем фикс артефактов из Tabs
    Window_GlossaryList.prototype.drawIcon = function(iconIndex, x, y) {
        var scale = param.IconScale;
        drawIconFixed(this.contents, iconIndex, x, y, scale, 255);
    };

    Window_GlossaryList.prototype.lineHeight = function() {
        var scale = param.IconScale;
        if (scale > 1.0) {
            return Window_Base.prototype.lineHeight.call(this) * scale;
        }
        return Window_Base.prototype.lineHeight.call(this);
    };

    Window_GlossaryList.prototype.drawItemName = function(item, x, y, width) {
        if (!item) {
            return;
        }
        var iconBoxWidth = this.isShowIcon(item) ? Window_Base._iconWidth * param.IconScale + 4 : 0;
        var name;
        if ($gameParty.hasGlossary(item)) {
            if (iconBoxWidth > 0) {
                this.drawIcon(item.iconIndex, x + 2, y);
            }
            name = item.name;
        } else {
            name = $gameParty.getTextItemNotYet();
        }
        this.setGlossaryColor(item);
        this.drawTextExIfNeed(name, x + iconBoxWidth, y, width - iconBoxWidth);
        this.changePaintOpacity(1);
        this.resetTextColor();

        // A_fix: подсветка выбранного
        var scene = SceneManager._scene;
        var selected = null;
        if (scene instanceof Scene_Glossary) {
            selected = scene._selectedItemForColor;
        } else if (scene instanceof Scene_Battle && scene._glossaryOverlay) {
            selected = scene._glossaryOverlay._selectedItemForColor;
        }
        if (selected === item) {
            var text = item.name;
            text = this.convertEscapeCharacters(text);
            this.contents.clearRect(x + iconBoxWidth, y, width - iconBoxWidth, this.lineHeight());
            this.changeTextColor(this.textColor(6));
            this.drawText(text, x + iconBoxWidth, y, width - iconBoxWidth, 'left');
            this.resetTextColor();
        }
    };

    Window_GlossaryList.prototype.isShowIcon = function(item) {
        return item.iconIndex > 0 && !$gameParty.isHideGlossaryIcon();
    };

    Window_GlossaryList.prototype.setGlossaryColor = function(item) {
        this.changePaintOpacity(this.isEnabled(item));
        this.changeTextColor(this.textColor(this.getGlossaryColorIndex(item)));
    };

    // A_fix заменил полностью
    Window_GlossaryList.prototype.getGlossaryColorIndex = function(item) {
        var scene = SceneManager._scene;
        if (scene instanceof Scene_Glossary && scene._selectedItemForColor === item) return 6;
        if (scene instanceof Scene_Battle && scene._glossaryOverlay && scene._glossaryOverlay._selectedItemForColor === item) return 6;
        return 0;
    };

    Window_GlossaryList.prototype.isEnabled = function(item) {
        if (!$gameParty.hasGlossary(item)) {
            return false;
        }
        if (!this.canItemUse()) {
            return true;
        }
        if (!$gameParty.isUsableGlossaryItem(item.id)) {
            return false;
        }
        var action = $gameParty.getGlossarySelectAction();
        return action === 1 ? Window_ItemList.prototype.isEnabled.call(this, item) : true;
    };

    Window_GlossaryList.prototype.includes = function(item) {
        if ($gameParty.isIndependentItem(item)) {
            return false;
        }
        return $gameParty.isGlossaryItem(item) && this.isCategoryMatch(item) && $gameParty.isSameGlossaryType(item);
    };

    Window_GlossaryList.prototype.isCategoryMatch = function(item) {
        return !$gameParty.isUseGlossaryCategory() || $gameParty.hasGlossaryCategory(item, this._category);
    };

    // A_fix: select с блокировкой описания
    Window_GlossaryList.prototype.select = function(index) {
        if (this._cursorHidden && index >= 0) {
            this._cursorHidden = false;
        }
        Window_Selectable.prototype.select.call(this, index);
        if (index >= 0) {
            $gameParty.setGlossaryListIndex(index);
        }

        var locked = false;
        var scene = SceneManager._scene;
        if (scene instanceof Scene_Glossary) {
            locked = scene._glossaryDescriptionLocked || false;
        } else if (scene instanceof Scene_Battle) {
            locked = ensureBattleOverlayState(scene);
        } else {
            locked = true;
        }

        if (!locked) {
            if (this.item() && this._glossaryWindow) {
                this._glossaryWindow.refreshPage(this.item(), this.index());
            } else if (!this.item() && this._glossaryWindow) {
                this._glossaryWindow.clearItem();
            }
        }
    };

    // A_fix: onTouch
    Window_GlossaryList.prototype.onTouch = function(triggered) {
        var hitIndex = this.hitTest(TouchInput.x, TouchInput.y);
        if (hitIndex >= 0) {
            this.select(hitIndex);

            var scene = SceneManager._scene;
            var isBattle = scene instanceof Scene_Battle;
            var locked = false;
            if (scene instanceof Scene_Glossary) {
                locked = scene._glossaryDescriptionLocked || false;
            } else if (isBattle) {
                locked = ensureBattleOverlayState(scene);
            } else {
                locked = true;
            }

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

    Window_GlossaryList.prototype.cursorRight = function(wrap) {
        this._glossaryWindow.cursorRight(wrap);
    };

    Window_GlossaryList.prototype.cursorLeft = function(wrap) {
        this._glossaryWindow.cursorLeft(wrap);
    };

    Window_GlossaryList.prototype.getCategory = function() {
        return this._category !== 'none' ? this._category : null;
    };

    Window_GlossaryList.prototype.makeItemList = function() {
        this._data = this.getItemList().filter(function(item) {
            var isInclude = this.includes(item);
            if (isInclude) {
                item.sortOrder = getArgNumber(getMetaValues(item, ['Order', '表示順'])) || item.id;
            }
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

    Window_GlossaryList.prototype.removeHandler = function(symbol) {
        delete this._handlers[symbol];
    };

    // A_fix: всегда ставим ok-handler
    Window_GlossaryList.prototype.setItemHandler = function(handler) {
        this.setHandler('ok', handler);
    };

    Window_GlossaryList.prototype.setGlossaryOnly = function(category) {
        this._category = category;
    };

    Window_GlossaryList.prototype.drawEquippedActor = function() {
    };

    // A_fix: _updateCursor
    var _Window_GlossaryList__updateCursor = Window_GlossaryList.prototype._updateCursor;
    Window_GlossaryList.prototype._updateCursor = function() {
        if (this._cursorHidden) {
            this.setCursorRect(0, 0, 0, 0);
            return;
        }
        _Window_GlossaryList__updateCursor.call(this);
    };

    //=============================================================================
    // Window_GlossaryConfirm
    //=============================================================================
    Window_GlossaryConfirm.prototype             = Object.create(Window_Command.prototype);
    Window_GlossaryConfirm.prototype.constructor = Window_GlossaryConfirm;

    Window_GlossaryConfirm.prototype.initialize = function(listWindow) {
        this._listWindow = listWindow;
        Window_Command.prototype.initialize.call(this, 0, 0);
    };

    Window_GlossaryConfirm.prototype.windowWidth = function() {
        return 120;
    };

    Window_GlossaryConfirm.prototype.updatePlacement = function() {
        this.x   = this._listWindow.x + 64;
        var line = this._listWindow.index() - this._listWindow.topRow();
        if (line >= this._listWindow.maxPageRows() - 2) {
            line -= 3;
        }
        this.y = this._listWindow.y + line * this._listWindow.itemHeight() + 32;
        var pos = $gameParty.getGlossaryConfirmPosition();
        if (pos.x !== 0) {
            this.x = pos.x;
        }
        if (pos.y !== 0) {
            this.y = pos.y;
        }
    };

    Window_GlossaryConfirm.prototype.makeCommandList = function() {
        var confirmMessages = $gameParty.getGlossaryConfirmMessages();
        this.addCommand(confirmMessages[0], 'use');
        this.addCommand(confirmMessages[1], 'noUse');
    };

    //=============================================================================
    // Window_GlossaryComplete
    //=============================================================================
    Window_GlossaryComplete.prototype             = Object.create(Window_Base.prototype);
    Window_GlossaryComplete.prototype.constructor = Window_GlossaryComplete;

    Window_GlossaryComplete.prototype.initialize = function(listWindow) {
        var x            = listWindow.x;
        var y            = listWindow.y + listWindow.height;
        var width        = listWindow.width;
        var height       = Graphics.boxHeight - y;
        this._listWindow = listWindow;
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.setFramelessDesign();
    };

    Window_GlossaryComplete.prototype.clear = function() {
        this.contents.clear();
    };

    Window_GlossaryComplete.prototype.refresh = function() {
        this.clear();
        var percent = $gameParty.getHasGlossaryPercent(this._listWindow.getCategory());
        this.drawTextEx($gameParty.getGlossaryCompleteMessage().format(percent.padZero(3)), 0, 0);
    };

    //=============================================================================
    // Window_Glossary — объединённый класс
    //=============================================================================
    Window_Glossary.prototype             = Object.create(Window_Base.prototype);
    Window_Glossary.prototype.constructor = Window_Glossary;

    Window_Glossary.effectCodeDesc = {
        11: 'HP回復', 12: 'MP回復', 13: 'TP回復',
        21: 'ステート付与', 22: 'ステート解除',
        31: '強化', 32: '弱体', 33: '強化の解除', 34: '弱体の解除',
        41: '特殊効果', 42: '成長', 43: 'スキル習得', 44: 'コモンイベント'
    };

    Window_Glossary._paramNames = ['MHP','MMP','ATK','DEF','MAG','MDF','AGI','LUK'];

    Window_Glossary.prototype.initialize = function(x, y) {
        var height      = Graphics.boxHeight - y;
        var width       = Graphics.boxWidth - x;
        this._maxPages  = 1;
        this._itemData  = null;
        this._pageIndex = 0;
        this._enemy     = null;
        this._tabBlinkFrame = 0;
        this._tabBlinkOpacity = 1;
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
            var optEnemy = $dataEnemies.filter(function(enemy) {
                return enemy && enemy.name === this._itemData.name;
            }, this);
            enemy = optEnemy.length > 0 ? optEnemy[0] : null;
        } else {
            enemy = $dataEnemies[parseInt(id)] || null;
        }
        if (!this._enemy) {
            this._enemy = enemy;
        }
        return enemy;
    };

    Window_Glossary.prototype.getPlusPictureData = function(imageIndex, index) {
        return this.getMetaContents(['追加' + imageIndex + 'ピクチャ', 'Plus' + imageIndex + 'Picture'], index);
    };

    Window_Glossary.prototype.getDescription = function(index) {
        var description = this.getMetaContents(['説明', 'Description'], index);
        if (!description) {
            return '';
        }
        var data = this._itemData;
        description = description.replace(/\x1bEFFECT_TYPE\[(\d+)]/gi, function() {
            var code = data.effects[parseInt(arguments[1])].code;
            return Window_Glossary.effectCodeDesc[code];
        }.bind(this));
        description = description.replace(/\x1bDATA\[(\w+)]/gi, function() {
            return data[arguments[1]];
        }.bind(this));
        description = description.replace(/\x1bSCRIPT{(.+?)}/gi, function() {
            return eval(arguments[1]);
        }.bind(this));
        description = description.replace(/\x1bCOMMON\[(\d+)]/gi, function() {
            this._itemData = $dataItems[parseInt(arguments[1])];
            return this.getCommonDescription();
        }.bind(this));
        this._itemData = data;
        if (this._enemy) {
            description = this.convertEnemyData(description);
        }

        // \EQP_* расширения
        description = description.replace(/\x1bEQP_NAME\[(\d+),\s*(\d+)\]/gi, function(match, actorId, slotId) {
            var actor = $gameActors.actor(parseInt(actorId));
            if (!actor) return '???';
            var equip = actor.equips()[parseInt(slotId)];
            return equip ? equip.name : '---';
        });
        description = description.replace(/\x1bEQP_DESC\[(\d+),\s*(\d+)\]/gi, function(match, actorId, slotId) {
            var actor = $gameActors.actor(parseInt(actorId));
            if (!actor) return '';
            var equip = actor.equips()[parseInt(slotId)];
            if (!equip) return '';
            return equip.description.replace(/\\n/g, '\n');
        });
        description = description.replace(/\x1bEQP_ICON\[(\d+),\s*(\d+)\]/gi, function(match, actorId, slotId) {
            var actor = $gameActors.actor(parseInt(actorId));
            if (!actor) return '';
            var equip = actor.equips()[parseInt(slotId)];
            return equip ? '\x1bi[' + equip.iconIndex + ']' : '';
        });
        description = description.replace(/\x1bEQP_DESC_LINE\[(\d+),\s*(\d+),\s*(\d+)\]/gi, function(match, actorId, slotId, lineIdx) {
            var actor = $gameActors.actor(parseInt(actorId));
            if (!actor) return '';
            var equip = actor.equips()[parseInt(slotId)];
            if (!equip) return '';
            var desc = equip.description.replace(/\\n/g, '\n');
            var lines = desc.split('\n');
            return lines[parseInt(lineIdx)] || '';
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
        var item  = this._itemData;
        var value = getMetaValues(item, names, index);
        if (!value) return null;
        var contents = getArgString(value);
        return contents && contents !== '0' ? contents : null;
    };

    Window_Glossary.prototype.refreshPage = function(item, index) {
        this._forceDraw = true;
        this._subPages = null;
        this._subPageIndex = -1;

        this._listIndex = index;
        this._itemData  = item;
        this._enemy     = null;
        this._maxPages  = item && $gameParty.hasGlossary(item) ? this.calcMaxPages(0) : 1;
        this.drawItem(0, true);
        this.applyViewingSwitch();

        this._forceDraw = false;
    };

    Window_Glossary.prototype.applyViewingSwitch = function() {
        var metaValue = this.getMetaContents(['用語閲覧スイッチ', 'ViewingSwitch'], 0);
        if (metaValue) {
            $gameSwitches.setValue(parseInt(metaValue), true);
        }
    };

    Window_Glossary.prototype.cursorRight = function(wrap) {
        if (this._maxPages === 1) return;
        if (this.canMoveRight()) {
            this.drawItem(this._pageIndex + 1);
        } else if (wrap && param.PageWrap) {
            this.drawItem(0);
        }
    };

    Window_Glossary.prototype.cursorLeft = function(wrap) {
        if (this._maxPages === 1) return;
        if (this.canMoveLeft()) {
            this.drawItem(this._pageIndex - 1);
        } else if (wrap && param.PageWrap) {
            this.drawItem(this._maxPages - 1);
        }
    };

    Window_Glossary.prototype.canMoveLeft = function() {
        return this._pageIndex > 0;
    };

    Window_Glossary.prototype.canMoveRight = function() {
        return this._pageIndex < this._maxPages - 1;
    };

    Window_Glossary.prototype.drawItem = function(pageIndex, noSound) {
        // Tabs: skip по индексу
        if (!this._forceDraw && this._pageIndex !== undefined && pageIndex !== this._pageIndex) {
            return;
        }
        this._forceDraw = false;

        // Tabs: валидация подменю
        if (this._subPages) {
            var base = this._footerBasePage;
            var data = this.sgFooterTabs();
            var valid = false;
            if (base != null && data[base]) {
                for (var j = 0; j < data[base].length; j++) {
                    if (data[base][j].subPages && arrayEquals(data[base][j].subPages, this._subPages)) {
                        valid = true;
                        break;
                    }
                }
            }
            if (!valid) {
                this._subPages = null;
                this._subPageIndex = -1;
            }
        }

        // Очистка
        this.contents.clear();
        if (this.hasSGTabs()) {
            this.contents.clearRect(0, 0, this.contents.width, SG_TABS_HEIGHT + 100);
        }
        this._textYOffset = 0;

        // Базовая отрисовка
        this._pageIndex = pageIndex;
        this.updateArrows();
        if (this._itemData) {
            if ($gameParty.hasGlossary(this._itemData)) {
                var bitmap = this.getGlossaryBitmap(pageIndex);
                var listIndex = this._listIndex;
                if (bitmap) {
                    bitmap.addLoadListener(this.drawItemSub.bind(this, bitmap, listIndex, pageIndex));
                } else {
                    this.drawItemSub(null, listIndex, pageIndex);
                }
                if (!noSound) SoundManager.playCursor();
            } else {
                this.drawNoItemText();
            }
        }

        // Tabs: верхние табы + футер/подменю
        this.drawSGTabs();
        if (this._subPages) {
            this.drawFooterSubMenu();
        } else {
            this.drawFooterTabs();
        }

        this.hideAllArrows();
    };

    Window_Glossary.prototype.drawNoItemText = function() {
        var text = this.getMetaContents(['未入手説明', 'NoItemText']);
        if (text) {
            this.drawItemText(text, 0);
        }
    };

    Window_Glossary.prototype.clearItem = function() {
        this._listIndex = -1;
        this.contents.clear();
        this.hiddenArrows();
        this._itemData = null;
        this._maxPages = 1;
        this._pageIndex = 0;
    };

    Window_Glossary.prototype.getGlossaryBitmap = function(index) {
        var pictureName = this.getPictureName(index);
        var enemy       = this.getEnemyData(index);
        if (pictureName) {
            return ImageManager.loadPicture(pictureName, 0);
        } else {
            if (enemy) {
                var methodName = $gameSystem.isSideView() ? 'loadSvEnemy' : 'loadEnemy';
                return ImageManager[methodName](enemy.battlerName, enemy.battlerHue);
            } else {
                return null;
            }
        }
    };

    Window_Glossary.prototype.updateArrows = function() {
        this.hideAllArrows();
    };

    Window_Glossary.prototype.hiddenArrows = function() {
        this.downArrowVisible = false;
        this.upArrowVisible   = false;
    };

    // Tabs: drawItemSub с clip-контекстом
    Window_Glossary.prototype.drawItemSub = function(bitmap, listIndex, pageIndex) {
        if (this._listIndex !== listIndex || this._pageIndex !== pageIndex) {
            return;
        }

        var text    = this.getDescription(this._pageIndex);
        var textPos = this.getTextPosition();
        var startY  = this.contentStartY();
        var availableH = this.contentAreaHeight();

        var ctx = this.contents._context;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, startY, this.contentsWidth(), availableH);
        ctx.clip();

        var textHandler, pictureHandler, y;
        switch (this.getPicturePosition()) {
            case 'top':
                if (!textPos) textPos = this.calcItemPictureHeight(bitmap, text);
                textHandler    = this.drawItemText.bind(this, text, startY + textPos);
                pictureHandler = this.drawPicture.bind(this, bitmap, text, startY);
                break;
            case 'bottom':
                textHandler    = this.drawItemText.bind(this, text, startY + textPos);
                y              = startY + availableH - this.calcItemPictureHeight(bitmap, text);
                pictureHandler = this.drawPicture.bind(this, bitmap, text, y);
                break;
            case 'text':
            default:
                textHandler    = this.drawItemText.bind(this, text, startY + textPos);
                y              = startY + this.calcItemTextHeight(text) + textPos;
                pictureHandler = this.drawPicture.bind(this, bitmap, text, y);
                break;
        }

        if (this.getPicturePriority() === 'bottom') {
            pictureHandler();
            textHandler();
        } else {
            textHandler();
            pictureHandler();
        }

        this.drawPlusPictures();
        ctx.restore();
    };

    Window_Glossary.prototype.drawPageNumber = function() {};

    Window_Glossary.prototype.drawPlusPictures = function() {
        var pictureData = null;
        var imageIndex  = 1;
        do {
            pictureData = this.getPlusPictureData(imageIndex, this._pageIndex);
            if (pictureData) {
                imageIndex++;
                this.drawPlusPicture.apply(this, pictureData.split(','));
            }
        } while (pictureData);
    };

    Window_Glossary.prototype.drawPlusPicture = function(pictureName, xText, yText) {
        if (!pictureName) {
            pictureName = '';
        }
        var bitmap = ImageManager.loadPicture(pictureName);
        if (!bitmap) {
            return;
        }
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

    // drawIcon: используем фикс из Tabs
    Window_Glossary.prototype.drawIcon = function(iconIndex, x, y) {
        var scale = param.IconScale;
        drawIconFixed(this.contents, iconIndex, x, y, scale, 255);
    };

    Window_Glossary.prototype.lineHeight = function() {
        var scale = param.IconScale;
        if (scale > 1.0) {
            return Window_Base.prototype.lineHeight.call(this) * scale;
        }
        return Window_Base.prototype.lineHeight.call(this);
    };

    // drawItemText — объединённый (Tabs + SceneGlossary + StateGlossaryClick guard)
    Window_Glossary.prototype.drawItemText = function(text, y) {
        if (!text) return;
        var capturedPageIndex = this._pageIndex;
        var capturedItemId    = this._itemData ? this._itemData.id : null;

        if (SG_FIX_TAG.test(text)) {
            var parts = splitFixedLines(text);
            this._drawItemTextTranslated(parts.body, y, capturedPageIndex, capturedItemId);
            var lh = this.lineHeight();
            var bottomCount = parts.fixed.filter(function (f) { return !f.row; }).length;
            var bottomY = this.contentStartY() + this.contentAreaHeight() - bottomCount * lh;
            parts.fixed.forEach(function (f) {
                var lineY;
                if (f.row) {
                    lineY = y + (f.row - 1) * lh;
                } else {
                    lineY = bottomY;
                    bottomY += lh;
                }
                this._drawItemTextTranslated(f.text, lineY, capturedPageIndex, capturedItemId);
            }, this);
        } else {
            this._drawItemTextTranslated(text, y, capturedPageIndex, capturedItemId);
        }
    };

    Window_Glossary.prototype._drawItemTextTranslated = function(text, y, capturedPageIndex, capturedItemId) {
        if (!text) return;
        text = this.convertGlossaryColumns(text);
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
        var enemy     = this._enemy;
        var gameEnemy = new Game_Enemy(enemy.id, 0, 0);
        text = text.replace(/\x1b(MHP|MMP|ATK|DEF|MAG|MDF|AGI|LUK)\[(\d+)]/gi, function() {
            var index = Window_Glossary._paramNames.indexOf(arguments[1].toUpperCase());
            var paramV = enemy.params[index];
            return paramV.padZero(parseInt(arguments[2]));
        });
        text = text.replace(/\x1bEXP\[(\d+)]/gi, function() {
            return enemy.exp.padZero(parseInt(arguments[1]));
        });
        text = text.replace(/\x1bMONEY\[(\d+)]/gi, function() {
            return enemy.gold.padZero(parseInt(arguments[1]));
        });
        text = text.replace(/\x1bDROP\[(\d+)]/gi, function() {
            var drop = enemy.dropItems[parseInt(arguments[1]) - 1];
            if (drop) {
                var item = gameEnemy.itemObject(drop.kind, drop.dataId);
                return item ? '\\i[' + item.iconIndex + ']' + item.name : '';
            }
            return '';
        });
        // Исправлено: было /(\s+?)/ — матчило только пробелы
        text = text.replace(/\x1bSCRIPT{(.+?)}/gi, function() {
            return eval(arguments[1]);
        });
        return text;
    };

    Window_Glossary.prototype.processNormalCharacter = function(textState) {
        var c = textState.text[textState.index];
        var w = this.textWidth(c);
        if (this._multiCol && this._colWidth > 0) {
            if (c !== '|') {
                var colRightEdge = this._colBaseX + (this._colIndex + 1) * this._colWidth;
                if (textState.x + w > colRightEdge) {
                    textState.x = this._colBaseX + this._colIndex * this._colWidth;
                    textState.y += textState.height;
                    textState.height = this.calcTextHeight(textState, false);
                }
            }
            Window_Base.prototype.processNormalCharacter.apply(this, arguments);
        } else {
            if (textState.x + w > this.contentsWidth()) {
                this.processNewLine(textState);
                textState.index--;
            }
            Window_Base.prototype.processNormalCharacter.apply(this, arguments);
        }
    };

    Window_Glossary.prototype.drawPicture = function(bitmap, text, y) {
        if (!bitmap) return;
        var item  = this._itemData;
        var scale = this.getPictureScale(item, bitmap, text);
        var dw    = bitmap.width * scale;
        var dh    = bitmap.height * scale;
        var x     = 0;
        switch (this.getPictureAlign(item)) {
            case 'left':
                x = 0;
                break;
            case 'center':
                x = this.contentsWidth() / 2 - dw / 2;
                break;
            case 'right':
                x = this.contentsWidth() - dw;
                break;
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
        var scale     = 1;
        var metaValue = getMetaValues(item, ['ピクチャ拡大率', 'PictureScale'], this._pageIndex);
        if (metaValue) {
            scale = getArgNumber(metaValue);
        } else if (param.AutoResizePicture && this.getTextPosition() === 0) {
            var mw = this.contentsWidth();
            var mh = this.contentsHeight() - this.calcItemTextHeight(text);
            scale  = Math.min(mw / bitmap.width, mh / bitmap.height, 1);
        }
        return scale;
    };

    // update + processTouch (с guard от StateGlossaryClick и Tabs-логикой)
    Window_Glossary.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        this.processTouch();

        // Tabs: мигание полоски
        this._tabBlinkFrame++;
        this._tabBlinkOpacity = 0.5 + 0.5 * Math.cos(this._tabBlinkFrame * 0.08);
        this.refreshTabIcons();

        this.updateSGTabsTouch();
        if (this._subPages) {
            if (Input.isTriggered('left')) {
                this._subPageIndex = (this._subPageIndex - 1 + this._subPages.length) % this._subPages.length;
                SoundManager.playCursor();
                this.drawItem(this._pageIndex);
            } else if (Input.isTriggered('right')) {
                this._subPageIndex = (this._subPageIndex + 1) % this._subPages.length;
                SoundManager.playCursor();
                this.drawItem(this._pageIndex);
            }
        }
    };

    Window_Glossary.prototype.processTouch = function() {
        var scene = SceneManager._scene;
        if (scene && scene._stateGlossarySkipTouch > 0) return;

        if (this._listIndex < 0 || !TouchInput.isTriggered()) {
            return;
        }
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

    //=============================================================================
    // Tabs: <SGTabs>, <SGFooterTabs>, отрисовка и геометрия
    //=============================================================================
    Window_Glossary.prototype.sgTabsList = function () {
        var item = this._itemData;
        if (!item) return { tabs: [], perRow: 0, manualRows: false };

        var str = this.getMetaContents(['Tabs'], 0);
        if (!str) return { tabs: [], perRow: 0, manualRows: false };

        var perRow = 0;
        var rows = [];
        var currentRow = [];
        var manualRows = false;

        str.split(',').forEach(function (part) {
            part = part.trim();
            if (part.toUpperCase() === 'ROW') {
                manualRows = true;
                if (currentRow.length > 0) {
                    rows.push(currentRow);
                    currentRow = [];
                }
                return;
            }
            if (part.toUpperCase().indexOf('ROW=') === 0) {
                var val = parseInt(part.split('=')[1]);
                if (!isNaN(val) && val > 0) perRow = val;
                return;
            }
            var num = parseInt(part);
            if (!isNaN(num)) currentRow.push(num);
        });

        if (currentRow.length > 0) rows.push(currentRow);

        if (manualRows) {
            return { tabs: rows, perRow: 0, manualRows: true };
        } else {
            var finalPerRow = perRow > 0 ? perRow : 4;
            var flat = [];
            rows.forEach(function(row) { flat = flat.concat(row); });
            return { tabs: flat, perRow: finalPerRow, manualRows: false };
        }
    };

    Window_Glossary.prototype.hasSGTabs = function () {
        var data = this.sgTabsList();
        if (data.manualRows) {
            return data.tabs.some(function(row) { return row.length > 0; });
        } else {
            return data.tabs.length > 1;
        }
    };

    Window_Glossary.prototype.sgFooterTabs = function () {
        var item = this._itemData;
        if (!item) return {};

        var str = this.getMetaContents(['FooterTabs'], 0);
        if (!str) return {};

        var result = {};

        str.split(';').forEach(function (block) {
            if (!block) return;
            var parts = block.split(':');
            if (parts.length < 2) return;
            var basePage = parseInt(parts[0].trim());
            if (isNaN(basePage)) return;

            var entries = [];

            parts[1].split(',').forEach(function (pair) {
                if (!pair) return;
                pair = pair.trim();
                var p = pair.split('=');
                var icon, target;

                if (p.length === 1) {
                    icon = parseInt(p[0]);
                    if (isNaN(icon)) return;
                    target = String(icon);
                } else if (p.length === 2) {
                    icon = parseInt(p[0].trim());
                    if (isNaN(icon)) return;
                    target = p[1].trim();
                } else {
                    return;
                }

                if (target.indexOf('+') >= 0) {
                    var subPages = target.split('+').map(function (s) {
                        return parseInt(s.trim());
                    }).filter(function (n) { return !isNaN(n); });
                    if (subPages.length > 0) {
                        entries.push({ icon: icon, subPages: subPages });
                    }
                } else {
                    var page = parseInt(target);
                    if (!isNaN(page)) entries.push({ icon: icon, page: page });
                }
            });

            if (entries.length > 0) result[basePage] = entries;
        });

        return result;
    };

    Window_Glossary.prototype.hasFooterTabs = function () {
        return !!this.currentFooterData();
    };

    Window_Glossary.prototype.currentFooterData = function () {
        var data = this.sgFooterTabs();
        if (this._footerBasePage != null && data[this._footerBasePage]) {
            return data[this._footerBasePage];
        }
        if (data[this._pageIndex]) {
            this._footerBasePage = this._pageIndex;
            this._footerIndex = -1;
            return data[this._pageIndex];
        }
        return null;
    };

    Window_Glossary.prototype.topReservedHeight = function () {
        return this.hasSGTabs() ? SG_TABS_HEIGHT + 40 : 0;
    };

    Window_Glossary.prototype.bottomReservedHeight = function () {
        return (this.hasFooterTabs() || this._subPages) ? 80 : 0;
    };

    Window_Glossary.prototype.contentAreaHeight = function () {
        return Math.max(0, this.contentsHeight() - this.topReservedHeight() - this.bottomReservedHeight());
    };

    Window_Glossary.prototype.contentStartY = function () {
        return this.topReservedHeight();
    };

    Window_Glossary.prototype.hideAllArrows = function () {
        this.downArrowVisible = false;
        this.upArrowVisible = false;
        this.leftArrowVisible = false;
        this.rightArrowVisible = false;
    };

    Window_Glossary.prototype.drawSGTabs = function () {
        var data = this.sgTabsList();
        if (data.manualRows) {
            var rows = data.tabs;
            var startX = 20, startY = 10;
            var spacingX = 64, spacingY = 80;
            for (var r = 0; r < rows.length; r++) {
                var rowIcons = rows[r];
                for (var c = 0; c < rowIcons.length; c++) {
                    var x = startX + c * spacingX;
                    var y = startY + r * spacingY;
                    var globalIndex = 0;
                    for (var rr = 0; rr < r; rr++) globalIndex += rows[rr].length;
                    globalIndex += c;
                    var active = (globalIndex === this._pageIndex);
                    this.drawSGTabIcon(rowIcons[c], x, y, active);
                }
            }
        } else if (data.tabs.length > 0) {
            var tabs = data.tabs;
            var perRow = data.perRow;
            var startX = 20, startY = 10;
            var spacingX = 64, spacingY = 80;
            for (var i = 0; i < tabs.length; i++) {
                var row = Math.floor(i / perRow);
                var col = i % perRow;
                var x = startX + col * spacingX;
                var y = startY + row * spacingY;
                this.drawSGTabIcon(tabs[i], x, y, i === this._pageIndex);
            }
        }
    };

    Window_Glossary.prototype.drawFooterTabs = function () {
        var data = this.currentFooterData();
        if (!data) return;
        var startX = 20;
        var y = this.contents.height - 80;
        var spacing = 64;
        for (var i = 0; i < data.length; i++) {
            var x = startX + i * spacing;
            var active = (this._footerIndex === i && !data[i].subPages);
            this.drawSGTabIcon(data[i].icon, x, y, active);
        }
    };

    Window_Glossary.prototype.drawFooterSubMenu = function () {
        var pages = this._subPages;
        if (!pages || pages.length === 0) return;
        var startX = 20;
        var y = this.contents.height - 80;
        var spacing = 48;
        for (var i = 0; i < pages.length; i++) {
            var x = startX + i * spacing;
            var active = (this._subPageIndex === i);
            var text = String(pages[i]);
            this.contents.fontSize = active ? 26 : 22;
            this.contents.paintOpacity = active ? 255 : 180;
            this.contents.drawText(text, x, y, spacing, 52, 'center');
            this.contents.paintOpacity = 255;
        }
    };

    Window_Glossary.prototype.drawSGTabIcon = function (iconIndex, x, y, active) {
        var size = active ? 52 : 44;
        var offset = active ? 0 : 4;
        var alpha = active ? 255 : 180;

        var bitmap = ImageManager.loadSystem('IconSet');
        var pw = Window_Base._iconWidth;
        var ph = Window_Base._iconHeight;
        var sx = (iconIndex % 16) * pw;
        var sy = Math.floor(iconIndex / 16) * ph;

        var dx = Math.floor(x + offset);
        var dy = Math.floor(y + offset);
        var dw = Math.floor(size);
        var dh = Math.floor(size);

        var ctx = this.contents._context;
        var oldSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        var oldAlpha = this.contents.paintOpacity;
        this.contents.paintOpacity = alpha;

        this.contents.blt(bitmap, sx, sy, pw, ph, dx, dy, dw, dh);

        if (active) {
            var blinkAlpha = Math.floor(this._tabBlinkOpacity * 255);
            this.contents.paintOpacity = blinkAlpha;
            this.contents.fillRect(x, y + 56, 52, 3, this.normalColor());
        }

        this.contents.paintOpacity = oldAlpha;
        ctx.imageSmoothingEnabled = oldSmooth;
    };

    Window_Glossary.prototype.refreshTabIcons = function () {
        if (this.hasSGTabs()) {
            this.contents.clearRect(0, 0, this.contents.width, SG_TABS_HEIGHT + 40);
            this.drawSGTabs();
        }
        if (this.hasFooterTabs() || this._subPages) {
            var bottomY = this.contents.height - 80;
            this.contents.clearRect(0, bottomY, this.contents.width, 80);
            if (this._subPages) {
                this.drawFooterSubMenu();
            } else {
                this.drawFooterTabs();
            }
        }
    };

    Window_Glossary.prototype.updateSGTabsTouch = function () {
        if (!TouchInput.isTriggered()) return;

        var scene = SceneManager._scene;
        if (scene && (scene._stateGlossarySkipTouch > 0 || scene._glossaryCancelBlock > 0)) return;

        var localX = this.canvasToLocalX(TouchInput.x);
        var localY = this.canvasToLocalY(TouchInput.y);

        var data = this.sgTabsList();
        if (data.manualRows) {
            var rows = data.tabs;
            var startX = 20, startY = 10;
            var spacingX = 64, spacingY = 80;
            for (var r = 0; r < rows.length; r++) {
                var rowIcons = rows[r];
                for (var c = 0; c < rowIcons.length; c++) {
                    var x = startX + c * spacingX;
                    var y = startY + r * spacingY;
                    if (localX >= x - HITBOX_PADDING && localX <= x + 52 + HITBOX_PADDING &&
                        localY >= y - HITBOX_PADDING && localY <= y + 52 + HITBOX_PADDING) {
                        SoundManager.playCursor();
                        var globalIndex = 0;
                        for (var rr = 0; rr < r; rr++) globalIndex += rows[rr].length;
                        globalIndex += c;
                        this._pageIndex = globalIndex;
                        this._footerIndex = -1;
                        this._footerBasePage = null;
                        this._subPages = null;
                        this.drawItem(this._pageIndex);
                        return;
                    }
                }
            }
        } else if (data.tabs.length > 0) {
            var tabs = data.tabs;
            var perRow = data.perRow;
            var startX = 20, startY = 10;
            var spacingX = 64, spacingY = 80;
            for (var i = 0; i < tabs.length; i++) {
                var row = Math.floor(i / perRow);
                var col = i % perRow;
                var x = startX + col * spacingX;
                var y = startY + row * spacingY;
                if (localX >= x - HITBOX_PADDING && localX <= x + 52 + HITBOX_PADDING &&
                    localY >= y - HITBOX_PADDING && localY <= y + 52 + HITBOX_PADDING) {
                    SoundManager.playCursor();
                    this._pageIndex = i;
                    this._footerIndex = -1;
                    this._footerBasePage = null;
                    this._subPages = null;
                    this.drawItem(this._pageIndex);
                    return;
                }
            }
        }

        if (!this._subPages) {
            var fdata = this.currentFooterData();
            if (fdata) {
                var startX = 20;
                var y = this.contents.height - 80;
                var spacing = 64;
                for (var i = 0; i < fdata.length; i++) {
                    var x = startX + i * spacing;
                    if (localX >= x - HITBOX_PADDING && localX <= x + 52 + HITBOX_PADDING &&
                        localY >= y - HITBOX_PADDING && localY <= y + 52 + HITBOX_PADDING) {
                        SoundManager.playCursor();
                        var item = fdata[i];
                        if (item.subPages) {
                            this._subPages = item.subPages;
                            this._subPageIndex = 0;
                            this._footerIndex = i;
                            this.drawItem(this._pageIndex);
                            return;
                        } else {
                            this._footerIndex = i;
                            this._pageIndex = item.page;
                            this._subPages = null;
                            this.drawItem(this._pageIndex);
                            return;
                        }
                    }
                }
            }
        }

        if (this._subPages) {
            var startX = 20;
            var y = this.contents.height - 80;
            var spacing = 48;
            for (var i = 0; i < this._subPages.length; i++) {
                var x = startX + i * spacing;
                if (localX >= x - 4 && localX <= x + 48 + 4 &&
                    localY >= y - 4 && localY <= y + 52 + 4) {
                    SoundManager.playCursor();
                    this._subPageIndex = i;
                    this._pageIndex = this._subPages[i];
                    this.drawItem(this._pageIndex);
                    return;
                }
            }
        }
    };

    // Tabs: refreshArrows (без подчёркивания) — сохраняем как было
    Window_Glossary.prototype.refreshArrows = function() {
        this.hideAllArrows();
    };

    //=============================================================================
    // Tabs: \col[N] + {FIX}
    //=============================================================================
    Window_Glossary.prototype.drawTextEx = function (text, x, y) {
        this._multiCol  = false;
        this._colCount  = 0;
        this._colIndex  = 0;
        this._colBaseX  = 0;
        this._colWidth  = 0;
        return Window_Base.prototype.drawTextEx.call(this, this.convertGlossaryColumns(text), x, y);
    };

    Window_Glossary.prototype.convertGlossaryColumns = function (text) {
        if (!text) return text;
        var ESC = '\x1b';
        text = text.replace(/\\col\[/gi, ESC + 'col[');

        function verticalize(_m, n, body, offset, source) {
            var before = source.slice(source.lastIndexOf('\n', offset - 1) + 1, offset);
            var blockIndent = /^[ \t]*$/.test(before) ? before : '';

            var count = parseInt(n) || 0;
            if (count <= 1) return body;

            var lines = body.split('\n');
            var columns = [];
            for (var c = 0; c < count; c++) columns.push([]);

            for (var i = 0; i < lines.length; i++) {
                var cells = lines[i].split('|');
                for (var c = 0; c < count; c++) {
                    var cell = (cells[c] !== undefined) ? cells[c].trim() : '';
                    var indent = lines[i].match(/^[ \t]*/)[0];
                    if (i === 0 && c > 0) indent = blockIndent;
                    columns[c].push(cell ? indent + cell : '');
                }
            }

            var parts = [];
            for (var c = 0; c < count; c++) {
                var colLines = columns[c].filter(function (s) { return s.length > 0; });
                if (colLines.length > 0) parts.push(colLines.join('\n'));
            }
            return parts.join('\n\n');
        }

        text = text.replace(
            new RegExp(ESC + 'col\\[([2-9]|\\d{2,})\\]([\\s\\S]*?)' + ESC + 'col\\[(?:0|1)\\]', 'gi'),
            verticalize
        );
        text = text.replace(
            new RegExp(ESC + 'col\\[([2-9]|\\d{2,})\\]([\\s\\S]*)$', 'gi'),
            verticalize
        );
        text = text.replace(new RegExp(ESC + 'col\\[(?:0|1)\\]', 'gi'), '');
        return text;
    };

    Window_Glossary.prototype.calcItemTextHeight = function (text) {
        if (text && SG_FIX_TAG.test(text)) {
            text = splitFixedLines(text).body;
        }
        text = this.convertGlossaryColumns(text);
        var textState = {index: 0, x: 0, y: 0, left: 0, text: text};
        return this.calcTextHeight(textState, true) + 4;
    };

    //=============================================================================
    // Scene_Battle + GlossaryOverlay (BattleGlossaryButton)
    //=============================================================================
    function GlossaryOverlay(scene) {
        this._scene = scene;
        this._active = false;
        this._windows = {};
        this._hiddenWindows = [];
        this._savedActiveWindow = null;
        this._savedActiveWindowType = '';
        this._helpWasVisible = false;
        this._savedPhase = '';
        this._bgSprite = null;
    }

    GlossaryOverlay.prototype.show = function(glossaryType) {
        if (this._active) return;
        if (glossaryType !== undefined) {
            $gameParty.setSelectedGlossaryType(glossaryType);
        } else if (!$gameParty._glossarySetting) {
            $gameParty.setSelectedGlossaryType(1);
        }
        this._savedPhase = BattleManager._phase;
        this._scene._glossaryActive = true;
        this.hideAllBattleWindows();
        this.createBackground();
        this.createWindows();
        this.createCloseButton();
        this._active = true;
        if ($gameParty.isUseGlossaryCategory()) {
            this.activateCategoryWindow(true);
        } else {
            this.activateListWindow(true);
            this._windows.list.selectLastIndex();
        }
    };

    GlossaryOverlay.prototype.hide = function() {
        if (!this._active) return;
        this._active = false;
        this._scene._glossaryActive = false;
        this.removeBackground();
        this.removeCloseButton();
        this.removeGlossaryWindows();
        this.restoreAllBattleWindows();

        this._scene._glossaryCancelBlock = 10;

        if (this._savedPhase === 'input' && BattleManager._phase !== 'input') {
            BattleManager._phase = 'input';
        }

        var scene = this._scene;
        if (typeof scene.updateWindowSlideEffect === 'function') scene.updateWindowSlideEffect();
        if (typeof scene.updateLayoutWindow === 'function') scene.updateLayoutWindow();
        if (typeof scene.updateBattleHud === 'function') scene.updateBattleHud();
    };

    GlossaryOverlay.prototype.createBackground = function() {
        if (!BG_IMAGE) return;
        if (this._bgSprite) return;

        var scene = this._scene;
        var bmp = ImageManager.loadPicture(BG_IMAGE);
        var sprite = new Sprite(bmp);
        sprite.opacity = 255;

        bmp.addLoadListener(function() {
            if (!bmp.width || !bmp.height) return;
            if (BG_FILL_SCREEN) {
                sprite.scale.x = Graphics.boxWidth  / bmp.width;
                sprite.scale.y = Graphics.boxHeight / bmp.height;
            }
        });

        var windowIdx    = scene.children.indexOf(scene._windowLayer);
        var spritesetIdx = scene._spriteset ? scene.children.indexOf(scene._spriteset) : -1;

        var insertAt;
        if (windowIdx >= 0 && spritesetIdx >= 0 && spritesetIdx < windowIdx) {
            insertAt = spritesetIdx + 1;
        } else if (windowIdx >= 0) {
            insertAt = windowIdx;
        } else {
            insertAt = scene.children.length;
        }
        scene.addChildAt(sprite, insertAt);

        this._bgSprite = sprite;
    };

    GlossaryOverlay.prototype.removeBackground = function() {
        if (!this._bgSprite) return;
        if (this._bgSprite.parent) {
            this._bgSprite.parent.removeChild(this._bgSprite);
        }
        this._bgSprite = null;
    };

    GlossaryOverlay.prototype.hideAllBattleWindows = function() {
        var scene = this._scene;
        this._hiddenWindows = [];

        this._savedActiveWindow = null;
        this._savedActiveWindowType = '';

        if (scene._actorCommandWindow && scene._actorCommandWindow.active && scene._actorCommandWindow.visible) {
            this._savedActiveWindow = scene._actorCommandWindow;
            this._savedActiveWindowType = 'command';
        } else if (scene._skillWindow && scene._skillWindow.active && scene._skillWindow.visible) {
            this._savedActiveWindow = scene._skillWindow;
            this._savedActiveWindowType = 'skill';
        } else if (scene._itemWindow && scene._itemWindow.active && scene._itemWindow.visible) {
            this._savedActiveWindow = scene._itemWindow;
            this._savedActiveWindowType = 'item';
        } else if (scene._actorWindow && scene._actorWindow.active && scene._actorWindow.visible) {
            this._savedActiveWindow = scene._actorWindow;
            this._savedActiveWindowType = 'target';
        } else if (scene._enemyWindow && scene._enemyWindow.active && scene._enemyWindow.visible) {
            this._savedActiveWindow = scene._enemyWindow;
            this._savedActiveWindowType = 'enemyTarget';
        } else {
            var windows = scene._windows || [];
            for (var i = 0; i < windows.length; i++) {
                var win = windows[i];
                if (win.active && win.visible && !win._glossaryOverlayWindow) {
                    this._savedActiveWindow = win;
                    this._savedActiveWindowType = 'custom';
                    break;
                }
            }
        }

        this._helpWasVisible = scene._helpWindow && scene._helpWindow.visible;

        var windows = scene._windows;
        if (windows) {
            for (var i = 0; i < windows.length; i++) {
                var win = windows[i];
                if (win._glossaryOverlayWindow) continue;
                if (win.visible) {
                    this._hiddenWindows.push(win);
                    win.visible = false;
                    if (typeof win.deactivate === 'function') win.deactivate();
                    win.active = false;
                }
            }
        }

        if (scene.children) {
            for (var j = 0; j < scene.children.length; j++) {
                var child = scene.children[j];
                if ((typeof Window_CTBIcon !== 'undefined' && child instanceof Window_CTBIcon) ||
                    (typeof Window_CTBClone !== 'undefined' && child instanceof Window_CTBClone)) {
                    if (child.visible) {
                        this._hiddenWindows.push(child);
                        child.visible = false;
                        if (typeof child.deactivate === 'function') child.deactivate();
                        child.active = false;
                    }
                }
            }
        }

        this._hiddenSprites = [];
        var keep = [scene._spriteset, scene._windowLayer, scene._glossaryBtn];

        (scene.children || []).forEach(function(child){
            if (!child) return;
            if (keep.indexOf(child) >= 0) return;
            if (child.visible) {
                this._hiddenSprites.push(child);
                child.visible = false;
            }
        }, this);

        if (scene._layoutField && scene._layoutField.visible) {
            this._hiddenSprites.push(scene._layoutField);
            scene._layoutField.visible = false;
        }
        if (scene._turnIndicator) {
            scene._turnIndicator.visible = false;
        }
    };

    GlossaryOverlay.prototype.restoreAllBattleWindows = function() {
        var scene = this._scene;
        this._hiddenWindows.forEach(function(win) { win.visible = true; });
        this._hiddenWindows = [];
        if (this._hiddenSprites) {
            this._hiddenSprites.forEach(function(sprite){ if (sprite) sprite.visible = true; });
            this._hiddenSprites = [];
        }

        if ($gameTemp._bhud_position_active !== undefined) $gameTemp._bhud_position_active = null;
        if ($gameTemp._bhud_enemyTurn !== undefined) $gameTemp._bhud_enemyTurn = false;

        if (this._helpWasVisible && scene._helpWindow) scene._helpWindow.visible = true;

        if (this._savedActiveWindow && this._savedActiveWindowType) {
            switch (this._savedActiveWindowType) {
                case 'skill':
                    if (scene._actorCommandWindow) {
                        scene._actorCommandWindow.show(); scene._actorCommandWindow.open(); scene._actorCommandWindow.deactivate();
                    }
                    if (scene._skillWindow) {
                        scene._skillWindow.show(); scene._skillWindow.open(); scene._skillWindow.activate();
                    }
                    break;
                case 'item':
                    if (scene._actorCommandWindow) {
                        scene._actorCommandWindow.show(); scene._actorCommandWindow.open(); scene._actorCommandWindow.deactivate();
                    }
                    if (scene._itemWindow) {
                        scene._itemWindow.show(); scene._itemWindow.open(); scene._itemWindow.activate();
                    }
                    break;
                case 'target':
                    if (scene._actorCommandWindow) scene._actorCommandWindow.visible = false;
                    if (scene._skillWindow) scene._skillWindow.visible = false;
                    if (scene._itemWindow) scene._itemWindow.visible = false;
                    if (scene._actorWindow) { scene._actorWindow.visible = true; scene._actorWindow.activate(); }
                    break;
                case 'command':
                    if (scene._actorCommandWindow) { scene._actorCommandWindow.visible = true; scene._actorCommandWindow.activate(); }
                    if (scene._skillWindow) scene._skillWindow.visible = false;
                    if (scene._itemWindow) scene._itemWindow.visible = false;
                    if (scene._actorWindow) scene._actorWindow.visible = false;
                    break;
                case 'custom':
                    if (this._savedActiveWindow) this._savedActiveWindow.activate();
                    break;
                case 'enemyTarget':
                    if (scene._actorCommandWindow) scene._actorCommandWindow.visible = false;
                    if (scene._skillWindow) scene._skillWindow.visible = false;
                    if (scene._itemWindow) scene._itemWindow.visible = false;
                    if (scene._enemyWindow) { scene._enemyWindow.visible = true; scene._enemyWindow.activate(); }
                    break;
            }
        } else {
            if (BattleManager.isInputting()) {
                if (scene._actorCommandWindow) { scene._actorCommandWindow.visible = true; scene._actorCommandWindow.activate(); }
            } else if (BattleManager._phase === 'partyCommand') {
                if (scene._partyCommandWindow) { scene._partyCommandWindow.visible = true; scene._partyCommandWindow.activate(); }
            }
        }

        if (this._savedActiveWindowType !== 'skill' && scene._skillWindow) { scene._skillWindow.visible = false; scene._skillWindow.deactivate(); }
        if (this._savedActiveWindowType !== 'item' && scene._itemWindow) { scene._itemWindow.visible = false; scene._itemWindow.deactivate(); }

        if (typeof scene.updateBattleHud === 'function') scene.updateBattleHud();
    };

    GlossaryOverlay.prototype.createWindows = function() {
        var scene = this._scene;
        var listWidth = $gameParty.getGlossaryListWidth();

        var glossaryWin = new Window_Glossary(listWidth, 0);
        glossaryWin._glossaryOverlayWindow = true;
        scene.addWindow(glossaryWin);
        this._windows.glossary = glossaryWin;

        var listWin = new Window_GlossaryList(glossaryWin);
        listWin._glossaryOverlayWindow = true;
        listWin.setHandler('cancel', this.onCancelList.bind(this));
        scene.addWindow(listWin);
        this._windows.list = listWin;

        var catWin = new Window_GlossaryCategory(listWin);
        catWin._glossaryOverlayWindow = true;
        catWin.setHandler('cancel', this.onCancelCategory.bind(this));
        catWin.setHandler('ok', this.onOkCategory.bind(this));
        catWin.setHandler('select', this.refreshComplete.bind(this));
        scene.addWindow(catWin);
        this._windows.category = catWin;

        var confirmWin = new Window_GlossaryConfirm(listWin);
        confirmWin._glossaryOverlayWindow = true;
        confirmWin.setHandler('cancel', this.onConfirmCancel.bind(this));
        confirmWin.setHandler('use', this.onConfirmUse.bind(this));
        confirmWin.setHandler('noUse', this.onConfirmCancel.bind(this));
        scene.addWindow(confirmWin);
        this._windows.confirm = confirmWin;

        var compWin = new Window_GlossaryComplete(listWin);
        compWin._glossaryOverlayWindow = true;
        if (!$gameParty.isUseGlossaryComplete()) compWin.visible = false;
        scene.addWindow(compWin);
        this._windows.complete = compWin;

        listWin.deactivateAndHide();
        catWin.deactivateAndHide();
        confirmWin.deactivateAndHide();
    };

    GlossaryOverlay.prototype.removeGlossaryWindows = function() {
        var scene = this._scene;
        ['glossary','list','category','confirm','complete'].forEach(function(key) {
            var win = this._windows[key];
            if (win) {
                if (win.parent) win.parent.removeChild(win);
                if (scene._windows) {
                    var idx = scene._windows.indexOf(win);
                    if (idx >= 0) scene._windows.splice(idx, 1);
                }
                delete this._windows[key];
            }
        }.bind(this));
    };

    GlossaryOverlay.prototype.createCloseButton = function() {
        var bmp = ImageManager.loadPicture(CLOSE_IMG_OVERLAY);
        this._closeButton = new Sprite(bmp);
        this._closeButton.scale.x = CLOSE_SCALE_O;
        this._closeButton.scale.y = CLOSE_SCALE_O;
        this._closeButton.opacity = 255;
        this._closeBtnHovered = false;
        this._scene.addChild(this._closeButton);
    };

    GlossaryOverlay.prototype.isCloseButtonTouched = function() {
        var s = this._closeButton;
        if (!s || !s.visible || !s.bitmap || !s.bitmap.isReady()) return false;
        var local = s.worldTransform.applyInverse({ x: TouchInput.x, y: TouchInput.y });
        return local.x >= 0 && local.y >= 0 &&
               local.x < s.width && local.y < s.height;
    };

    GlossaryOverlay.prototype.updateCloseButton = function() {
        var s = this._closeButton;
        if (!s || !s.bitmap) return false;
        if (s.bitmap.isReady()) {
            var w = s.bitmap.width * CLOSE_SCALE_O;
            s.x = Graphics.boxWidth - w - CLOSE_MARGIN_RIGHT_O;
            s.y = CLOSE_MARGIN_TOP_O;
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

    GlossaryOverlay.prototype.onCloseButtonClick = function() {
        SoundManager.playCancel();
        var list = this._windows.list;
        var category = this._windows.category;
        var confirm = this._windows.confirm;
        if (confirm && confirm.active) this.onConfirmCancel();
        else if (list && list.active) this.onCancelList();
        else if (category && category.active) this.onCancelCategory();
        else this.hide();
    };

    GlossaryOverlay.prototype.removeCloseButton = function() {
        if (this._closeButton) {
            if (this._closeButton.parent) this._closeButton.parent.removeChild(this._closeButton);
            this._closeButton = null;
        }
    };

    GlossaryOverlay.prototype.activateCategoryWindow = function(resetIndex) {
        this._windows.category.activateAndShow();
        if (resetIndex) this._windows.category.select(0);
        this._windows.list.deactivateAndHide();
        this._windows.confirm.deactivateAndHide();
        this.refreshComplete();
    };

    GlossaryOverlay.prototype.activateListWindow = function(resetIndex) {
        this._windows.list.setHandler('ok', this.onOkList.bind(this));
        this._windows.list.refresh();
        this._windows.list.activateAndShow();
        if (resetIndex) this._windows.list.select(0);
        this._windows.category.deactivateAndHide();
        this._windows.confirm.deactivateAndHide();
        this.refreshComplete();
    };

    GlossaryOverlay.prototype.activateConfirmWindow = function() {
        this._windows.list.deactivate();
        this._windows.confirm.updatePlacement();
        this._windows.confirm.select(0);
        this._windows.confirm.activateAndShow();
    };

    GlossaryOverlay.prototype.onCancelCategory = function() { this.hide(); };
    GlossaryOverlay.prototype.onOkCategory = function() { this.activateListWindow(true); };
    GlossaryOverlay.prototype.onCancelList = function() {
        if ($gameParty.isUseGlossaryCategory()) this.activateCategoryWindow(false);
        else this.hide();
    };
    GlossaryOverlay.prototype.onOkList = function() {
        if ($gameParty.isUseGlossaryConfirm()) this.activateConfirmWindow();
        else this.onConfirmUse();
    };
    GlossaryOverlay.prototype.onConfirmUse = function() {
        this._windows.confirm.deactivateAndHide();
        var item = this._windows.list.item();
        $gameParty.setGlossarySelectVariableValue(item.id);
        $gameParty.setGlossarySelectSwitchValue(true);
        this.activateListWindow(false);
    };
    GlossaryOverlay.prototype.onConfirmCancel = function() {
        $gameParty.setGlossarySelectVariableValue(-1);
        $gameParty.setGlossarySelectSwitchValue(false);
        this.activateListWindow(false);
    };
    GlossaryOverlay.prototype.refreshComplete = function() {
        if (this._windows.complete.visible) this._windows.complete.refresh();
    };

    // A_fix: расширение прототипа GlossaryOverlay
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
            if (this._windows.list) {
                this._windows.list._cursorHidden = true;
                this._windows.list.select(-1);
            }
            if (this._windows.glossary) this._windows.glossary.clearItem();
            _onOkCategory.call(this);
            if (this._windows.list) {
                this._windows.list._cursorHidden = true;
                this._windows.list.select(-1);
            }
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
                if (this._windows.list) {
                    this._windows.list.select(-1);
                    this._windows.list._cursorHidden = true;
                }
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

    //=============================================================================
    // Scene_Battle: кнопка, commandCancel, createSpriteset, update
    //=============================================================================
    var _Scene_Battle_commandCancel = Scene_Battle.prototype.commandCancel;
    Scene_Battle.prototype.commandCancel = function() {
        if (this._glossaryCancelBlock > 0) return;
        if (this._glossaryOverlay && this._glossaryOverlay._active) {
            var overlay = this._glossaryOverlay;
            var list = overlay._windows.list;
            var category = overlay._windows.category;
            var confirm = overlay._windows.confirm;
            if (confirm.active) overlay.onConfirmCancel();
            else if (list.active) overlay.onCancelList();
            else if (category.active) overlay.onCancelCategory();
            else overlay.hide();
            return;
        }
        _Scene_Battle_commandCancel.call(this);
    };

    var _Scene_Battle_createSpriteset = Scene_Battle.prototype.createSpriteset;
    Scene_Battle.prototype.createSpriteset = function() {
        _Scene_Battle_createSpriteset.call(this);
        this.createGlossaryButton();
        this._glossaryCancelBlock = 0;
        this._glossaryActive = false;
        this._stateGlossarySkipTouch = 0;
    };

    Scene_Battle.prototype.createGlossaryButton = function() {
        if (!BTN_IMG) return;
        this._glossaryBtn = new Sprite(ImageManager.loadPicture(BTN_IMG));
        this._glossaryBtn.anchor.set(0.5);
        this._glossaryBtn.x = BTN_X;
        this._glossaryBtn.y = BTN_Y;
        this.addChild(this._glossaryBtn);
    };

    Scene_Battle.prototype.hideAllOverlaySprites = function() {
        if (this._layoutField) {
            var sprites = ['_com_layout', '_party_layout', '_help_layout',
                           '_skill_layout', '_item_layout', '_actor_layout', '_enemy_layout'];
            for (var i = 0; i < sprites.length; i++) {
                var spr = this[sprites[i]];
                if (spr && spr.visible) spr.visible = false;
            }
        }
    };

    Scene_Battle.prototype.hideCTBWindows = function() {
        var children = this.children || [];
        for (var i = 0; i < children.length; i++) {
            var child = children[i];
            if ((typeof Window_CTBIcon !== 'undefined' && child instanceof Window_CTBIcon) ||
                (typeof Window_CTBClone !== 'undefined' && child instanceof Window_CTBClone)) {
                child.visible = false;
            }
        }
        if (typeof _ctbCloneWindow !== 'undefined' && _ctbCloneWindow && _ctbCloneWindow.visible) {
            _ctbCloneWindow.visible = false;
        }
    };

    Scene_Battle.prototype.updateGlossaryButton = function() {
        if (!this._glossaryBtn || !$gameParty.inBattle()) return;
        if (!this._glossaryBtn.bitmap.isReady()) return;

        var overlayActive = this._glossaryOverlay && this._glossaryOverlay._active;

        var targetWindowActive = false;
        if (this._actorWindow && this._actorWindow.active && this._actorWindow.visible) targetWindowActive = true;
        if (this._enemyWindow && this._enemyWindow.active && this._enemyWindow.visible) targetWindowActive = true;

        var inputWindowActive =
            (this._actorCommandWindow && this._actorCommandWindow.active) ||
            (this._skillWindow && this._skillWindow.active) ||
            (this._itemWindow && this._itemWindow.active);

        var canUse = inputWindowActive && !$gameMessage.isBusy() && !overlayActive && !targetWindowActive;
        this._glossaryBtn.visible = canUse;
        if (!canUse) return;

        var s = this._glossaryBtn;
        var bx = s.x - s.width / 2;
        var by = s.y - s.height / 2;
        var touching = TouchInput.x >= bx && TouchInput.x <= bx + s.width &&
                       TouchInput.y >= by && TouchInput.y <= by + s.height;
        s.scale.set(touching && TouchInput.isPressed() ? 0.9 : 1.0);
        if (TouchInput.isTriggered() && touching) {
            SoundManager.playOk();
            if (!this._glossaryOverlay) this._glossaryOverlay = new GlossaryOverlay(this);
            this._glossaryOverlay.show(1);
        }
    };

    // Обновление Scene_Battle (объединяет BattleGlossaryButton и StateGlossaryClick)
    var _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function() {
        _Scene_Battle_update.call(this);

        if (this._glossaryCancelBlock > 0) this._glossaryCancelBlock--;
        this.updateGlossaryButton();

        if (this._glossaryActive) {
            this.hideCTBWindows();
            this.hideAllOverlaySprites();
            if (this._turnIndicator) this._turnIndicator.visible = false;
            if (this._glossaryOverlay && this._glossaryOverlay._active) {
                this._glossaryOverlay.updateCloseButton();
            }
        }

        if (this._stateGlossarySkipTouch > 0) this._stateGlossarySkipTouch--;
    };

    var _Scene_Battle_isMenuEnabled = Scene_Battle.prototype.isMenuEnabled;
    Scene_Battle.prototype.isMenuEnabled = function() {
        if (this._glossaryOverlay && this._glossaryOverlay._active) return false;
        return _Scene_Battle_isMenuEnabled.call(this);
    };

    var _Scene_Battle_isAnyInputWindowActive = Scene_Battle.prototype.isAnyInputWindowActive;
    Scene_Battle.prototype.isAnyInputWindowActive = function() {
        if (this._glossaryOverlay && this._glossaryOverlay._active) return true;
        return _Scene_Battle_isAnyInputWindowActive.call(this);
    };

    var _SceneManager_push = SceneManager.push;
    SceneManager.push = function(sceneClass) {
        if (sceneClass === Scene_Menu) {
            var battle = SceneManager._scene;
            if (battle instanceof Scene_Battle && battle._glossaryOverlay && battle._glossaryOverlay._active) return;
        }
        _SceneManager_push.call(this, sceneClass);
    };

    // Экспорт для внешних плагинов
    window.GlossaryOverlay = GlossaryOverlay;

    //=============================================================================
    // StateGlossaryClick: клик по иконкам состояний
    //=============================================================================
    if (typeof Battle_Hud !== 'undefined') {
        var ICON_SIZE = 32;

        function parseNewGlossaryEntries(note) {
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
            var mCat  = state.note.match(/<glossaryCategory:\s*([^>\r\n]+)>/i);
            return {
                stateId:      stateId,
                itemId:       Number(mItem[1]),
                pageNum:      mDesc ? Number(mDesc[1]) : 1,
                glossaryType: mType ? Number(mType[1]) : 1,
                category:     mCat  ? mCat[1].trim()      : null
            };
        }

        function makeData(stateId, entry) {
            return {
                stateId:      stateId,
                itemId:       entry.itemId,
                pageNum:      entry.pageNum,
                glossaryType: entry.glossaryType,
                category:     entry.category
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
                    var w = (sprite.width  || 0) * scaleX;
                    var h = (sprite.height || 0) * scaleY;
                    return {
                        x: p0.x - anchorX * w,
                        y: p0.y - anchorY * h,
                        scaleX: scaleX,
                        scaleY: scaleY
                    };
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
            var top  = p.y + CLICK_OFFSET_Y;
            return tx >= left && tx < left + w && ty >= top && ty < top + h;
        }

        function findGlossaryItemIndex(listWindow, itemId) {
            var data = listWindow._data || [];
            for (var i = 0; i < data.length; i++) {
                if (data[i] && data[i].id === itemId) return i;
            }
            return -1;
        }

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
            if (this._stateType === 1) {
                this.handleLineModeClick(tx, ty, stateList, scene);
            } else {
                this.handleTimingModeClick(tx, ty, stateList, scene);
            }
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
            try {
                gWin.refreshPage(item, itemIdx);
                refreshOK = true;
            } catch (e) {}

            if (!refreshOK || !gWin._itemData) {
                try {
                    gWin._listIndex = itemIdx;
                    gWin._itemData  = item;
                    gWin._enemy     = null;
                    gWin._maxPages  = $gameParty.hasGlossary(item) ? gWin.calcMaxPages(0) : 1;
                    gWin._pageIndex = 0;
                    gWin.drawItem(0, true);
                } catch (e) {}
            }
            if (typeof listWin.refresh === 'function') listWin.refresh();

            if (data.pageNum > 1) {
                var maxPages = gWin._maxPages || 1;
                var pageIdx  = Math.min(data.pageNum - 1, maxPages - 1);
                if (pageIdx > 0) {
                    try {
                        gWin.contents.clear();
                        gWin._pageIndex      = pageIdx;
                        gWin._footerBasePage = null;
                        gWin._footerIndex    = -1;
                        gWin._subPages       = null;
                        gWin._subPageIndex   = -1;
                        gWin._forceDraw      = true;
                        gWin.drawItem(pageIdx, true);
                        gWin._forceDraw      = false;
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

        // Enemy patch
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

                var activeStates = spr._enemy.states().filter(function(s){ return s.iconIndex > 0; });
                if (activeStates.length === 0) continue;
                var curIcon = icon._iconIndex;
                var st = activeStates.find(function(s){ return s.iconIndex === curIcon; }) || activeStates[0];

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
                var parts = m[1].split('|').map(function(s){ return s.trim(); });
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
                        navFn = c.navigateToItemAndPage.bind(c);
                        break;
                    }
                }
            }
            if (!navFn && typeof Battle_Hud.prototype.navigateToItemAndPage === 'function') {
                var fakeThis = { findCategoryIndex: Battle_Hud.prototype.findCategoryIndex };
                navFn = Battle_Hud.prototype.navigateToItemAndPage.bind(fakeThis);
            }
            if (navFn) navFn(scene._glossaryOverlay, data);
        }

        // Одна обёртка update_sprites, вызывающая оба обработчика
        var _update_sprites_sgc = Battle_Hud.prototype.update_sprites;
        Battle_Hud.prototype.update_sprites = function() {
            _update_sprites_sgc.call(this);
            this.processStateIconClick();
            processEnemyClick();
        };
    }

    //=============================================================================
    // SkillGlossaryShift: удержание Shift на навыке
    //=============================================================================
    if (typeof Battle_Hud !== 'undefined') {
        var HOLD_DURATION_SECONDS = 1.2;
        var HOLD_FRAMES_REQUIRED  = Math.round(HOLD_DURATION_SECONDS * 60);
        var SHIFT_MARGIN = 8;

        function parseNewSkillEntries(note) {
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

        function makeSkillData(skill, entry) {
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
            var entries = parseNewSkillEntries(skill.note);
            if (entries.length > 0) {
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].actorId === actorId) return makeSkillData(skill, entries[i]);
                }
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].actorId === 0) return makeSkillData(skill, entries[i]);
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

        function getHud(scene) {
            return scene && scene._battle_hud && scene._battle_hud[0];
        }

        function getActorIdForWindow(w) {
            return (w._actor && w._actor._actorId)
                || (BattleManager.actor() && BattleManager.actor()._actorId)
                || 0;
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

            var w = iconSize;
            var h = iconSize;
            var cx = SHIFT_MARGIN + w / 2;
            var cy_bottom = SHIFT_MARGIN + h;
            var cy_top = SHIFT_MARGIN;
            var x_left = SHIFT_MARGIN;
            var x_right = SHIFT_MARGIN + w;

            var max_dist = (w / 2) + h + (w / 2);
            var dist = p * max_dist;

            var ctx = bmp.context;
            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(255,255,255,0.95)';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Левая линия
            ctx.beginPath();
            ctx.moveTo(cx, cy_bottom);
            var remain = dist;
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(cx - step, cy_bottom); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, h); ctx.lineTo(x_left, cy_bottom - step); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(x_left + step, cy_top); remain -= step; }
            ctx.stroke();

            // Правая линия
            ctx.beginPath();
            ctx.moveTo(cx, cy_bottom);
            remain = dist;
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(cx + step, cy_bottom); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, h); ctx.lineTo(x_right, cy_bottom - step); remain -= step; }
            if (remain > 0) { var step = Math.min(remain, w / 2); ctx.lineTo(x_right - step, cy_top); remain -= step; }
            ctx.stroke();

            bmp.fontSize     = 16;
            bmp.textColor    = '#ffffff';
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

            if (!this._canHoldForGlossary()) {
                this._resetGlossaryHold();
                return;
            }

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

    //=============================================================================
    // TranslationManager stub (для SRD Translation Engine)
    //=============================================================================
    if (typeof TranslationManager === 'undefined') {
        window.TranslationManager = {};
    }
    if (typeof TranslationManager.translateIfNeed !== 'function') {
        TranslationManager.translateIfNeed = function(text) {
            if (typeof SRD !== 'undefined' && SRD.TranslationEngine && SRD.TranslationEngine.translate) {
                return SRD.TranslationEngine.translate(text);
            }
            return text;
        };
    }
    if (typeof TranslationManager.getTranslatePromise !== 'function') {
        TranslationManager.getTranslatePromise = function(text) {
            return Promise.resolve(TranslationManager.translateIfNeed(text));
        };
    }

    //=============================================================================
    // SRD: динамический перевод SGDescription* и SGCategory
    //=============================================================================
    if (typeof SRD !== 'undefined' && SRD.TranslationEngine) {
        var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
        DataManager.isDatabaseLoaded = function() {
            if (!_DataManager_isDatabaseLoaded.call(this)) return false;
            if (!DataManager._glossaryTranslationPatched) {
                patchGlossaryItems($dataItems);
                patchGlossaryItems($dataWeapons);
                patchGlossaryItems($dataArmors);
                DataManager._glossaryTranslationPatched = true;
            }
            return true;
        };

        function patchGlossaryItems(dataArray) {
            if (!dataArray) return;
            var defaultLang = SRD.TranslationEngine.sourceName || 'English';
            for (var idx = 0; idx < dataArray.length; idx++) {
                var item = dataArray[idx];
                if (!item || !item.note) continue;
                var translations = parseGlossaryTranslations(item.note);
                var tagsToTranslate = [];
                for (var key in item.meta) {
                    if (key.indexOf('SGDescription') === 0 || key === 'SGCategory') {
                        tagsToTranslate.push(key);
                    }
                }
                tagsToTranslate.forEach(function(tag) {
                    if (!(tag in item.meta)) return;
                    var originalValue = item.meta[tag];
                    Object.defineProperty(item.meta, tag, {
                        get: function() {
                            var lang = ConfigManager.getLanguage ? ConfigManager.getLanguage() : null;
                            if (!lang || lang === defaultLang || !translations[lang]) {
                                return originalValue;
                            }
                            return translations[lang][tag] || originalValue;
                        },
                        configurable: true
                    });
                });
            }
        }

        function parseGlossaryTranslations(note) {
            var allTranslations = {};
            var blockRegex = /<(\w+)\s+Translation>([\s\S]*?)<\/\1\s+Translation>/gi;
            var blockMatch;
            while ((blockMatch = blockRegex.exec(note)) !== null) {
                var lang = blockMatch[1];
                var body = blockMatch[2];
                var fields = {};
                var fieldRegex = /\[([^\]\r\n]+)\]:([\s\S]*?)(?=\r?\n\[|$)/g;
                var fieldMatch;
                while ((fieldMatch = fieldRegex.exec(body)) !== null) {
                    var key = fieldMatch[1].trim();
                    var value = fieldMatch[2].replace(/[\r\n]+$/, '');
                    fields[key] = value;
                }
                allTranslations[lang] = fields;
            }
            return allTranslations;
        }
    }

    //=============================================================================
    // SRD: динамический перевод SGDescription* и SGCategory
    // Проверка SRD отложена до isDatabaseLoaded (к этому моменту все плагины уже
    // загружены, даже если A_GlossarySystem стоит выше SRD_TranslationEngine).
    //=============================================================================
    var _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function() {
        if (!_DataManager_isDatabaseLoaded.call(this)) return false;
        if (!DataManager._glossaryTranslationPatched) {
            if (typeof SRD !== 'undefined' && SRD.TranslationEngine) {
                patchGlossaryItems($dataItems);
                patchGlossaryItems($dataWeapons);
                patchGlossaryItems($dataArmors);
            }
            DataManager._glossaryTranslationPatched = true;
        }
        return true;
    };

    function patchGlossaryItems(dataArray) {
        if (!dataArray) return;
        var defaultLang = SRD.TranslationEngine.sourceName || 'English';
        for (var idx = 0; idx < dataArray.length; idx++) {
            var item = dataArray[idx];
            if (!item || !item.note) continue;
            var translations = parseGlossaryTranslations(item.note);
            var tagsToTranslate = [];
            for (var key in item.meta) {
                if (key.indexOf('SGDescription') === 0 || key === 'SGCategory') {
                    tagsToTranslate.push(key);
                }
            }
            tagsToTranslate.forEach(function(tag) {
                if (!(tag in item.meta)) return;
                var originalValue = item.meta[tag];
                Object.defineProperty(item.meta, tag, {
                    get: function() {
                        var lang = ConfigManager.getLanguage ? ConfigManager.getLanguage() : null;
                        if (!lang || lang === defaultLang || !translations[lang]) {
                            return originalValue;
                        }
                        return translations[lang][tag] || originalValue;
                    },
                    configurable: true
                });
            });
        }
    }

    function parseGlossaryTranslations(note) {
        var allTranslations = {};
        var blockRegex = /<(\w+)\s+Translation>([\s\S]*?)<\/\1\s+Translation>/gi;
        var blockMatch;
        while ((blockMatch = blockRegex.exec(note)) !== null) {
            var lang = blockMatch[1];
            var body = blockMatch[2];
            var fields = {};
            var fieldRegex = /\[([^\]\r\n]+)\]:([\s\S]*?)(?=\r?\n\[|$)/g;
            var fieldMatch;
            while ((fieldMatch = fieldRegex.exec(body)) !== null) {
                var key = fieldMatch[1].trim();
                var value = fieldMatch[2].replace(/[\r\n]+$/, '');
                fields[key] = value;
            }
            allTranslations[lang] = fields;
        }
        return allTranslations;
    }

    //=============================================================================
    // SRD: перевод имён врагов, состояний, навыков в бою
    //=============================================================================
    var _srdLang = function() { return ConfigManager.getLanguage ? ConfigManager.getLanguage() : null; };

    function _srdTranslateField(data, field) {
        if (!data || !data._tt_translations || !_srdLang()) return data ? data[field] : undefined;
        var trans = data._tt_translations[_srdLang()];
        return (trans && trans[field]) || data[field];
    }

    var _enemyName = Game_Enemy.prototype.name;
    Game_Enemy.prototype.name = function() {
        return _srdTranslateField(this.enemy(), 'name') || _enemyName.call(this);
    };

    var _stateName = Game_Battler.prototype.stateText;
    Game_Battler.prototype.stateText = function(stateId) {
        var state = $dataStates[stateId];
        if (!state || !state.autoRemovalTiming) return '';
        var name = _srdTranslateField(state, 'name');
        return name || _stateName.call(this, stateId);
    };

    var _getStateText = Game_BattlerBase.prototype.allIcons;
    Game_BattlerBase.prototype.allIcons = function() {
        var icons = _getStateText.call(this);
        if (!this.isActor && this._states) {
            this._states.forEach(function(stateId) {
                var state = $dataStates[stateId];
                if (state && state.iconIndex > 0) {
                    var name = _srdTranslateField(state, 'name');
                    if (name) state.name = name;
                }
            });
        }
        return icons;
    };

    var _displayAction = Window_BattleLog.prototype.displayAction;
    Window_BattleLog.prototype.displayAction = function(subject, item) {
        var originalName = item.name;
        var translated = _srdTranslateField(item, 'name');
        if (translated) item.name = translated;
        _displayAction.call(this, subject, item);
        item.name = originalName;
    };
    }

})();