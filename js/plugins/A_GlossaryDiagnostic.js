/*:
 * @plugindesc A_GlossaryDiagnostic — проверка загрузки A_GlossarySystem
 * @author custom
 * @help
 * Загрузить ПОСЛЕ A_GlossarySystem.js.
 * Открыть консоль (F8) — увидеть отчёт.
 */

(function() {
    'use strict';

    window.addEventListener('error', function(e) {
        if (e.filename && /A_Glossary/i.test(e.filename)) {
            console.error('=== A_Glossary SYNTAX ERROR ===');
            console.error('File:', e.filename);
            console.error('Line:', e.lineno, 'Col:', e.colno);
            console.error('Message:', e.message);
            console.error('================================');
        }
    });

    window.__checkGlossary = function() {
        var checks = {
            'Scene_Glossary (constructor)': typeof Scene_Glossary !== 'undefined',
            'Window_Glossary (constructor)': typeof Window_Glossary !== 'undefined',
            'Window_GlossaryList': typeof Window_GlossaryList !== 'undefined',
            'Window_GlossaryCategory': typeof Window_GlossaryCategory !== 'undefined',
            'Scene_Menu.commandGlossary': typeof Scene_Menu !== 'undefined' && typeof Scene_Menu.prototype.commandGlossary === 'function',
            'Scene_Menu.createCommandWindow (wrapped)': typeof Scene_Menu !== 'undefined' && Scene_Menu.prototype.createCommandWindow && Scene_Menu.prototype.createCommandWindow.toString().indexOf('glossary') >= 0,
            'GlossaryOverlay (global)': typeof window.GlossaryOverlay === 'function',
            'Window_Glossary.drawItem': typeof Window_Glossary !== 'undefined' && typeof Window_Glossary.prototype.drawItem === 'function',
            'Window_Glossary.drawItemSub': typeof Window_Glossary !== 'undefined' && typeof Window_Glossary.prototype.drawItemSub === 'function',
            'Window_Glossary.drawItemText': typeof Window_Glossary !== 'undefined' && typeof Window_Glossary.prototype.drawItemText === 'function',
            'Window_Glossary.getDescription': typeof Window_Glossary !== 'undefined' && typeof Window_Glossary.prototype.getDescription === 'function',
            'Window_Glossary.sgTabsList': typeof Window_Glossary !== 'undefined' && typeof Window_Glossary.prototype.sgTabsList === 'function',
            'Window_Glossary.convertGlossaryColumns': typeof Window_Glossary !== 'undefined' && typeof Window_Glossary.prototype.convertGlossaryColumns === 'function',
            'Game_Party.setSelectedGlossaryType': typeof Game_Party !== 'undefined' && typeof Game_Party.prototype.setSelectedGlossaryType === 'function',
            'DataManager.getItemTypeCode': typeof DataManager.getItemTypeCode === 'function'
        };
        console.log('=== A_GlossarySystem diagnostic ===');
        var ok = true;
        for (var k in checks) {
            console.log((checks[k] ? 'OK ' : 'XX ') + k);
            if (!checks[k]) ok = false;
        }
        console.log('=== Overall:', ok ? 'OK' : 'PROBLEMS FOUND');
        return checks;
    };

    var _SceneManager_startGame = SceneManager.startGame;
    SceneManager.startGame = function() {
        _SceneManager_startGame.apply(this, arguments);
        window.__checkGlossary();
    };
})();