(function () {
    'use strict';

    if (window.sofa_parsers_loaded) return;
    window.sofa_parsers_loaded = true;

    var parsers = [
        { id: 'bylampa_jacred', name: 'ByLampa JacRed (87.120.84.218)', url: 'http://' + '87.120.84.218:9117', key: '333', interview: 'all', lang: 'lg' },
        { id: 'bylampa_jackett', name: 'ByLampa Jackett (8443)', url: 'http://' + '87.120.84.218:8443', key: '777', interview: 'all', lang: 'df' },
        { id: 'jacred_freebie', name: 'Jacred Freebie (Tomsk)', url: 'http://' + 'jacred.' + 'freebie.tom.ru', key: '', interview: 'all', lang: 'lg' },
        { id: 'ru_jac_black', name: 'Jac Black RU (ru.jac.black)', url: 'https://' + 'ru.' + 'jac.black', key: '', interview: 'all', lang: 'lg' },
        { id: 'jacred_xyz', name: 'Jacred XYZ (jacred.xyz)', url: 'https://' + 'jacred.xyz', key: '', interview: 'all', lang: 'lg' },
        { id: 'jac_red', name: 'JacRed Official (jac.red)', url: 'https://' + 'jac.red', key: '', interview: 'all', lang: 'lg' },
        { id: 'jr_maxvol', name: 'Jacred Maxvol Pro', url: 'https://' + 'jr.' + 'maxvol.pro', key: '', interview: 'healthy', lang: 'df' },
        { id: 'jacred_ru', name: 'Jacred RU (jac-red.ru)', url: 'http://' + 'jac-red.ru', key: '', interview: 'all', lang: 'lg' },
        { id: 'jac_black_port', name: 'Jac Black (9117)', url: 'http://' + 'jacblack.ru:9117', key: '', interview: 'all', lang: 'lg' },
        { id: 'local_torr', name: 'Локальный (127.0.0.1:8090)', url: 'http://' + '127.0.0.1:8090', key: '', interview: 'all', lang: 'lg' }
    ];

    function checkParser(item, cb) {
        var xhr = new XMLHttpRequest();
        xhr.timeout = 3500;
        xhr.open('GET', item.url + '/api/v2.0/indexers/all/results?apikey=' + (item.key || '') + '&Query=test', true);
        xhr.onload = function () { cb(xhr.status >= 200 && xhr.status < 300); };
        xhr.onerror = xhr.ontimeout = function () { cb(false); };
        xhr.send();
    }

    function applyParser(item) {
        Lampa.Storage.set('parser_use', true);
        Lampa.Storage.set('parser_torrent_type', 'jackett');
        Lampa.Storage.set('jackett_url', item.url.replace(/^https?:\/\//, ''));
        Lampa.Storage.set('jackett_key', item.key || '');
        Lampa.Storage.set('jackett_interview', item.interview || 'all');
        Lampa.Storage.set('parse_lang', item.lang || 'lg');
        Lampa.Storage.set('parse_in_search', true);
        Lampa.Storage.set('sofa_selected_parser', item.id);
    }

    function openManualInput(ctrl) {
        Lampa.Input.edit({
            title: 'Введите адрес парсера',
            value: Lampa.Storage.get('jackett_url', ''),
            free: true,
            nosave: true
        }, function (val) {
            if (val && val.trim()) {
                var host = val.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
                applyParser({ id: 'custom_manual', name: 'Ручной: ' + host, url: 'http://' + host, key: Lampa.Storage.get('jackett_key', '') });
                Lampa.Noty.show('Установлен: ' + host);
                if (Lampa.Settings && Lampa.Settings.update) Lampa.Settings.update();
            }
            Lampa.Controller.toggle(ctrl);
        });
    }

    function openParserMenu() {
        var ctrl = Lampa.Controller.enabled().name;
        Lampa.Noty.show('Проверка парсеров...');

        Promise.all(parsers.map(function (item) {
            return new Promise(function (resolve) {
                checkParser(item, function (ok) {
                    var dot = ok ? '<span style="color:#4caf50;">● </span>' : '<span style="color:#f44336;">● </span>';
                    resolve({ title: dot + item.name, parser: item, alive: ok });
                });
            });
        })).then(function (items) {
            items.sort(function (a, b) { return (b.alive === a.alive) ? 0 : (b.alive ? 1 : -1); });
            items.unshift({ title: '<span style="color:#ff9800;">✎ </span> Ввести свой адрес вручную...', manual: true });

            Lampa.Select.show({
                title: 'Выбор рабочего парсера',
                items: items,
                onBack: function () { Lampa.Controller.toggle(ctrl); },
                onSelect: function (sel) {
                    if (sel.manual) return openManualInput(ctrl);
                    applyParser(sel.parser);
                    Lampa.Noty.show('Активен: ' + sel.parser.name);
                    Lampa.Controller.toggle(ctrl);
                    if (Lampa.Settings && Lampa.Settings.update) Lampa.Settings.update();
                }
            });
        });
    }

    function init() {
        Lampa.SettingsApi.addParam({
            component: 'parser',
            param: { name: 'sofa_parser_menu', type: 'button' },
            field: { name: 'Выбрать рабочий парсер (список)', description: 'Автопроверка серверов + ручной ввод' },
            onChange: openParserMenu
        });

        setTimeout(function () {
            var curId = Lampa.Storage.get('sofa_selected_parser', '');
            if (curId === 'custom_manual') return;
            var cur = parsers.find(function (p) { return p.id === curId; });
            function tryNext(i) {
                if (i >= parsers.length) return;
                checkParser(parsers[i], function (ok) {
                    if (ok) {
                        applyParser(parsers[i]);
                        Lampa.Noty.show('Рабочий парсер: ' + parsers[i].name);
                    } else {
                        tryNext(i + 1);
                    }
                });
            }
            if (cur) checkParser(cur, function (ok) { if (!ok) tryNext(0); });
            else tryNext(0);
        }, 2500);
    }

    if (window.appready) init();
    else if (window.Lampa && Lampa.Listener) Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init(); });
})();
