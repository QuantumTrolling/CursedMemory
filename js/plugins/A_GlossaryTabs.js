//=============================================================================
// A_GlossaryTabs.js
// Верхние табы, футер, подменю, {FIX}, \col[N], мигание полоски.
// Загружать ПОСЛЕ A_GlossaryCore.js.
//=============================================================================

/*:
 * @plugindesc A_GlossaryTabs — табы, футер, подменю, {FIX}, \col[N]
 * @author custom
 * @help
 * Требует: A_GlossaryCore.js (загружен раньше).
 *
 * Теги:
 *   <SGTabs: 252,31,4, ROW, 176,177,178>   — верхние табы
 *   <SGTabs: 10,11,12, ROW=6>              — 6 в ряд
 *   <SGFooterTabs: 6:45=7+8+9,46=10>       — футер с подменю
 *   <SGFooterTabs: 1:45,46>                — футер без подменю
 *   {FIX} текст                            — прижать строку к низу
 *   {FIX:15} текст                         — на 15-й позиции
 *   \col[N] A|B|C \col[0]                  — вертикальные колонки
 */

(function() {
    'use strict';
    if (typeof Window_Glossary === 'undefined') return;

    var coreParam = PluginManager.parameters('A_GlossaryCore');
    var ICON_SCALE = parseFloat(coreParam['IconScale']) || 1.0;

    var SG_TABS_HEIGHT = 50;
    var HITBOX_PADDING = 12;
    var SG_FIX_TAG = /\{FIX(?::(\d+))?\}[ \t]*/i;

    function splitFixedLines(text) {
        var body = [], fixed = [];
        String(text).split('\n').forEach(function(line) {
            var m = line.match(SG_FIX_TAG);
            if (!m) { body.push(line); return; }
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

    //---------------------------------------------------------------------------
    // initialize — добавить поля мигания
    //---------------------------------------------------------------------------
    var _core_initialize = Window_Glossary.prototype.initialize;
    Window_Glossary.prototype.initialize = function(x, y) {
        _core_initialize.call(this, x, y);
        this._tabBlinkFrame = 0;
        this._tabBlinkOpacity = 1;
    };

    //---------------------------------------------------------------------------
    // drawItem — обёртка с skip-guard, валидацией подменю, отрисовкой табов
    //---------------------------------------------------------------------------
    var _core_drawItem = Window_Glossary.prototype.drawItem;
    Window_Glossary.prototype.drawItem = function(pageIndex, noSound) {
        if (!this._forceDraw && this._pageIndex !== undefined && pageIndex !== this._pageIndex) return;
        this._forceDraw = false;

        if (this._subPages) {
            var base = this._footerBasePage;
            var data = this.sgFooterTabs();
            var valid = false;
            if (base != null && data[base]) {
                for (var j = 0; j < data[base].length; j++) {
                    if (data[base][j].subPages && arrayEquals(data[base][j].subPages, this._subPages)) {
                        valid = true; break;
                    }
                }
            }
            if (!valid) { this._subPages = null; this._subPageIndex = -1; }
        }

        if (this.hasSGTabs()) this.contents.clearRect(0, 0, this.contents.width, SG_TABS_HEIGHT + 100);
        this._textYOffset = 0;

        _core_drawItem.call(this, pageIndex, noSound);

        this.drawSGTabs();
        if (this._subPages) this.drawFooterSubMenu();
        else this.drawFooterTabs();
        this.hideAllArrows();
    };

    function arrayEquals(a, b) {
        if (a.length !== b.length) return false;
        for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
        return true;
    }

    //---------------------------------------------------------------------------
    // drawItemSub — переопределение с clip
    //---------------------------------------------------------------------------
    Window_Glossary.prototype.drawItemSub = function(bitmap, listIndex, pageIndex) {
        if (this._listIndex !== listIndex || this._pageIndex !== pageIndex) return;
        var text = this.getDescription(this._pageIndex);
        var textPos = this.getTextPosition();
        var startY = this.contentStartY();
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
                textHandler = this.drawItemText.bind(this, text, startY + textPos);
                pictureHandler = this.drawPicture.bind(this, bitmap, text, startY);
                break;
            case 'bottom':
                textHandler = this.drawItemText.bind(this, text, startY + textPos);
                y = startY + availableH - this.calcItemPictureHeight(bitmap, text);
                pictureHandler = this.drawPicture.bind(this, bitmap, text, y);
                break;
            case 'text':
            default:
                textHandler = this.drawItemText.bind(this, text, startY + textPos);
                y = startY + this.calcItemTextHeight(text) + textPos;
                pictureHandler = this.drawPicture.bind(this, bitmap, text, y);
                break;
        }
        if (this.getPicturePriority() === 'bottom') { pictureHandler(); textHandler(); }
        else { textHandler(); pictureHandler(); }
        this.drawPlusPictures();
        ctx.restore();
    };

    //---------------------------------------------------------------------------
    // drawItemText — обёртка: col[N] + {FIX}, вызывает Core.drawItemText
    //---------------------------------------------------------------------------
    var _core_drawItemText = Window_Glossary.prototype.drawItemText;
    Window_Glossary.prototype.drawItemText = function(text, y) {
        if (!text) return;
        if (SG_FIX_TAG.test(text)) {
            var parts = splitFixedLines(text);
            _core_drawItemText.call(this, this.convertGlossaryColumns(parts.body), y);
            var lh = this.lineHeight();
            var bottomCount = parts.fixed.filter(function(f) { return !f.row; }).length;
            var bottomY = this.contentStartY() + this.contentAreaHeight() - bottomCount * lh;
            parts.fixed.forEach(function(f) {
                var lineY;
                if (f.row) lineY = y + (f.row - 1) * lh;
                else { lineY = bottomY; bottomY += lh; }
                _core_drawItemText.call(this, this.convertGlossaryColumns(f.text), lineY);
            }, this);
        } else {
            _core_drawItemText.call(this, this.convertGlossaryColumns(text), y);
        }
    };

    //---------------------------------------------------------------------------
    // calcItemTextHeight — обёртка
    //---------------------------------------------------------------------------
    var _core_calcItemTextHeight = Window_Glossary.prototype.calcItemTextHeight;
    Window_Glossary.prototype.calcItemTextHeight = function(text) {
        if (text && SG_FIX_TAG.test(text)) text = splitFixedLines(text).body;
        text = this.convertGlossaryColumns(text);
        return _core_calcItemTextHeight.call(this, text);
    };

    //---------------------------------------------------------------------------
    // processNormalCharacter — обёртка: col[N] + перенос
    //---------------------------------------------------------------------------
    var _core_processNormalCharacter = Window_Glossary.prototype.processNormalCharacter;
    Window_Glossary.prototype.processNormalCharacter = function(textState) {
        if (this._multiCol && this._colWidth > 0) {
            var c = textState.text[textState.index];
            var w = this.textWidth(c);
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
            _core_processNormalCharacter.call(this, textState);
        }
    };

    //---------------------------------------------------------------------------
    // drawTextEx — обёртка: col[N]
    //---------------------------------------------------------------------------
    Window_Glossary.prototype.drawTextEx = function(text, x, y) {
        this._multiCol = false;
        this._colCount = 0;
        this._colIndex = 0;
        this._colBaseX = 0;
        this._colWidth = 0;
        return Window_Base.prototype.drawTextEx.call(this, this.convertGlossaryColumns(text), x, y);
    };

    Window_Glossary.prototype.convertGlossaryColumns = function(text) {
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
                var colLines = columns[c].filter(function(s) { return s.length > 0; });
                if (colLines.length > 0) parts.push(colLines.join('\n'));
            }
            return parts.join('\n\n');
        }
        text = text.replace(new RegExp(ESC + 'col\\[([2-9]|\\d{2,})\\]([\\s\\S]*?)' + ESC + 'col\\[(?:0|1)\\]', 'gi'), verticalize);
        text = text.replace(new RegExp(ESC + 'col\\[([2-9]|\\d{2,})\\]([\\s\\S]*)$', 'gi'), verticalize);
        text = text.replace(new RegExp(ESC + 'col\\[(?:0|1)\\]', 'gi'), '');
        return text;
    };

    //---------------------------------------------------------------------------
    // refreshPage — обёртка
    //---------------------------------------------------------------------------
    var _core_refreshPage = Window_Glossary.prototype.refreshPage;
    Window_Glossary.prototype.refreshPage = function(item, index) {
        this._forceDraw = true;
        this._subPages = null;
        this._subPageIndex = -1;
        _core_refreshPage.call(this, item, index);
        this._forceDraw = false;
    };

    //---------------------------------------------------------------------------
    // update — обёртка: мигание + табы + подменю навигация
    //---------------------------------------------------------------------------
    var _core_update = Window_Glossary.prototype.update;
    Window_Glossary.prototype.update = function() {
        _core_update.call(this);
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

    //---------------------------------------------------------------------------
    // updateArrows / refreshArrows / drawPageNumber — переопределение
    //---------------------------------------------------------------------------
    Window_Glossary.prototype.updateArrows = function() { this.hideAllArrows(); };
    Window_Glossary.prototype.refreshArrows = function() { this.hideAllArrows(); };
    Window_Glossary.prototype.drawPageNumber = function() {};
    Window_Glossary.prototype.hideAllArrows = function() {
        this.downArrowVisible = false;
        this.upArrowVisible = false;
        this.leftArrowVisible = false;
        this.rightArrowVisible = false;
    };

    //---------------------------------------------------------------------------
    // drawIcon / lineHeight — переопределение с imageSmoothingEnabled=false
    //---------------------------------------------------------------------------
    Window_Glossary.prototype.drawIcon = function(iconIndex, x, y) {
        drawIconFixed(this.contents, iconIndex, x, y, ICON_SCALE, 255);
    };
    Window_Glossary.prototype.lineHeight = function() {
        if (ICON_SCALE > 1.0) return Window_Base.prototype.lineHeight.call(this) * ICON_SCALE;
        return Window_Base.prototype.lineHeight.call(this);
    };
    Window_GlossaryList.prototype.drawIcon = function(iconIndex, x, y) {
        drawIconFixed(this.contents, iconIndex, x, y, ICON_SCALE, 255);
    };
    Window_GlossaryList.prototype.lineHeight = function() {
        if (ICON_SCALE > 1.0) return Window_Base.prototype.lineHeight.call(this) * ICON_SCALE;
        return Window_Base.prototype.lineHeight.call(this);
    };

    //---------------------------------------------------------------------------
    // Tabs: парсинг и отрисовка
    //---------------------------------------------------------------------------
    Window_Glossary.prototype.sgTabsList = function() {
        var item = this._itemData;
        if (!item) return { tabs: [], perRow: 0, manualRows: false };
        var str = this.getMetaContents(['Tabs'], 0);
        if (!str) return { tabs: [], perRow: 0, manualRows: false };
        var perRow = 0;
        var rows = [];
        var currentRow = [];
        var manualRows = false;
        str.split(',').forEach(function(part) {
            part = part.trim();
            if (part.toUpperCase() === 'ROW') {
                manualRows = true;
                if (currentRow.length > 0) { rows.push(currentRow); currentRow = []; }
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
        if (manualRows) return { tabs: rows, perRow: 0, manualRows: true };
        var finalPerRow = perRow > 0 ? perRow : 4;
        var flat = [];
        rows.forEach(function(row) { flat = flat.concat(row); });
        return { tabs: flat, perRow: finalPerRow, manualRows: false };
    };

    Window_Glossary.prototype.hasSGTabs = function() {
        var data = this.sgTabsList();
        if (data.manualRows) return data.tabs.some(function(row) { return row.length > 0; });
        return data.tabs.length > 1;
    };

    Window_Glossary.prototype.sgFooterTabs = function() {
        var item = this._itemData;
        if (!item) return {};
        var str = this.getMetaContents(['FooterTabs'], 0);
        if (!str) return {};
        var result = {};
        str.split(';').forEach(function(block) {
            if (!block) return;
            var parts = block.split(':');
            if (parts.length < 2) return;
            var basePage = parseInt(parts[0].trim());
            if (isNaN(basePage)) return;
            var entries = [];
            parts[1].split(',').forEach(function(pair) {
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
                } else return;
                if (target.indexOf('+') >= 0) {
                    var subPages = target.split('+').map(function(s) { return parseInt(s.trim()); }).filter(function(n) { return !isNaN(n); });
                    if (subPages.length > 0) entries.push({ icon: icon, subPages: subPages });
                } else {
                    var page = parseInt(target);
                    if (!isNaN(page)) entries.push({ icon: icon, page: page });
                }
            });
            if (entries.length > 0) result[basePage] = entries;
        });
        return result;
    };

    Window_Glossary.prototype.hasFooterTabs = function() { return !!this.currentFooterData(); };
    Window_Glossary.prototype.currentFooterData = function() {
        var data = this.sgFooterTabs();
        if (this._footerBasePage != null && data[this._footerBasePage]) return data[this._footerBasePage];
        if (data[this._pageIndex]) {
            this._footerBasePage = this._pageIndex;
            this._footerIndex = -1;
            return data[this._pageIndex];
        }
        return null;
    };

    Window_Glossary.prototype.topReservedHeight = function() {
        return this.hasSGTabs() ? SG_TABS_HEIGHT + 40 : 0;
    };
    Window_Glossary.prototype.bottomReservedHeight = function() {
        return (this.hasFooterTabs() || this._subPages) ? 80 : 0;
    };
    Window_Glossary.prototype.contentAreaHeight = function() {
        return Math.max(0, this.contentsHeight() - this.topReservedHeight() - this.bottomReservedHeight());
    };
    Window_Glossary.prototype.contentStartY = function() { return this.topReservedHeight(); };

    Window_Glossary.prototype.drawSGTabs = function() {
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
                    this.drawSGTabIcon(rowIcons[c], x, y, globalIndex === this._pageIndex);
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
                this.drawSGTabIcon(tabs[i], startX + col * spacingX, startY + row * spacingY, i === this._pageIndex);
            }
        }
    };

    Window_Glossary.prototype.drawFooterTabs = function() {
        var data = this.currentFooterData();
        if (!data) return;
        var startX = 20, y = this.contents.height - 80, spacing = 64;
        for (var i = 0; i < data.length; i++) {
            this.drawSGTabIcon(data[i].icon, startX + i * spacing, y, this._footerIndex === i && !data[i].subPages);
        }
    };

    Window_Glossary.prototype.drawFooterSubMenu = function() {
        var pages = this._subPages;
        if (!pages || pages.length === 0) return;
        var startX = 20, y = this.contents.height - 80, spacing = 48;
        for (var i = 0; i < pages.length; i++) {
            var x = startX + i * spacing;
            var active = (this._subPageIndex === i);
            this.contents.fontSize = active ? 26 : 22;
            this.contents.paintOpacity = active ? 255 : 180;
            this.contents.drawText(String(pages[i]), x, y, spacing, 52, 'center');
            this.contents.paintOpacity = 255;
        }
    };

    Window_Glossary.prototype.drawSGTabIcon = function(iconIndex, x, y, active) {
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
            this.contents.paintOpacity = Math.floor(this._tabBlinkOpacity * 255);
            this.contents.fillRect(x, y + 56, 52, 3, this.normalColor());
        }
        this.contents.paintOpacity = oldAlpha;
        ctx.imageSmoothingEnabled = oldSmooth;
    };

    Window_Glossary.prototype.refreshTabIcons = function() {
        if (this.hasSGTabs()) {
            this.contents.clearRect(0, 0, this.contents.width, SG_TABS_HEIGHT + 40);
            this.drawSGTabs();
        }
        if (this.hasFooterTabs() || this._subPages) {
            var bottomY = this.contents.height - 80;
            this.contents.clearRect(0, bottomY, this.contents.width, 80);
            if (this._subPages) this.drawFooterSubMenu();
            else this.drawFooterTabs();
        }
    };

    Window_Glossary.prototype.updateSGTabsTouch = function() {
        if (!TouchInput.isTriggered()) return;
        var scene = SceneManager._scene;
        if (scene && (scene._stateGlossarySkipTouch > 0 || scene._glossaryCancelBlock > 0)) return;
        var localX = this.canvasToLocalX(TouchInput.x);
        var localY = this.canvasToLocalY(TouchInput.y);
        var data = this.sgTabsList();
        if (data.manualRows) {
            var rows = data.tabs;
            var startX = 20, startY = 10, spacingX = 64, spacingY = 80;
            for (var r = 0; r < rows.length; r++) {
                var rowIcons = rows[r];
                for (var c = 0; c < rowIcons.length; c++) {
                    var x = startX + c * spacingX, y = startY + r * spacingY;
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
            var tabs = data.tabs, perRow = data.perRow;
            var startX = 20, startY = 10, spacingX = 64, spacingY = 80;
            for (var i = 0; i < tabs.length; i++) {
                var row = Math.floor(i / perRow), col = i % perRow;
                var x = startX + col * spacingX, y = startY + row * spacingY;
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
                var startX = 20, y = this.contents.height - 80, spacing = 64;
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
            var startX = 20, y = this.contents.height - 80, spacing = 48;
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

})();