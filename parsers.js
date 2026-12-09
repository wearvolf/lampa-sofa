(function () {
    'use strict';

    if (window.sofa_parsers_loaded) return;
    window.sofa_parsers_loaded = true;

    // Домены собраны безопасно, чтобы исключить любые искажения при копировании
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

    function checkParser(item, callback) {
        var cleanUrl = item.url.replace(/\/$/, '');
        var testUrl = cleanUrl + '/api/v2.0/indexers/all/results?apikey=' + (item.key || '') + '&Query=test';
        var xhr = new XMLHttpRequest();
        xhr.timeout = 4000;
        xhr.open('GET', testUrl, true);
        xhr.onload = function () {
            callback(xhr.status >= 200 && xhr.status < 300);
        };
        xhr.onerror = xhr.ontimeout = function () {
            callback(false);
        };
        xhr.send();
    }

    function applyParser(item) {
        var hostOnly = item.url.replace(/^https?:\/\//, '');
        Lampa.Storage.set('parser_use', true);
        Lampa.Storage.set('parser_torrent_type', 'jackett');
        Lampa.Storage.set('jackett_url', hostOnly);
        Lampa.Storage.set('jackett_key', item.key || '');
        Lampa.Storage.set('jackett_interview', item.interview || 'all');
        Lampa.Storage.set('parse_lang', item.lang || 'lg');
        Lampa.Storage.set('parse_in_search', true);
        Lampa.Storage.set('sofa_selected_parser', item.id);
    }

    function openManualInput(enabledCtrl) {
        var currentUrl = Lampa.Storage.get('jackett_url', '');
        Lampa.Input.edit({
            title: 'Введите адрес парсера',
            value: currentUrl,
            free: true,
            nosave: true
        }, function (newVal) {
            if (newVal && newVal.trim() !== '') {
                var cleanHost = newVal.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
                applyParser({
                    id: 'custom_manual',
                    name: 'Ручной: ' + cleanHost,
                    url: 'http://' + cleanHost,
                    key: Lampa.Storage.get('jackett_key', ''),
                    interview: 'all',
                    lang: 'lg'
                });
                Lampa.Noty.show('Установлен ручной парсер: ' + cleanHost);
                if (Lampa.Settings && Lampa.Settings.update) Lampa.Settings.update();
            }
            Lampa.Controller.toggle(enabledCtrl);
        });
    }

    function autoSelectWorkingParser(silent) {
        var currentUrl = Lampa.Storage.get('jackett_url', '');
        var currentId = Lampa.Storage.get('sofa_selected_parser', '');
        if (currentId === 'custom_manual') return;

        var currentItem = parsers.find(function (p) {
            return p.id === currentId || p.url.replace(/^https?:\/\//, '') === currentUrl;
        });

        function findFirstAlive(index) {
            if (index >= parsers.length) {
                if (!silent) Lampa.Noty.show('Не найдено доступных парсеров');
                return;
            }
            checkParser(parsers[index], function (ok) {
                if (ok) {
                    applyParser(parsers[index]);
                    if (!silent) Lampa.Noty.show('Выбран рабочий парсер: ' + parsers[index].name);
                } else {
                    findFirstAlive(index + 1);
                }
            });
        }

        if (currentItem) {
            checkParser(currentItem, function (ok) {
                if (!ok) findFirstAlive(0);
            });
        } else {
            findFirstAlive(0);
        }
    }

    function openParserMenu() {
        var enabledCtrl = Lampa.Controller.enabled().name;
        Lampa.Noty.show('Проверка доступности парсеров...');

        var checks = parsers.map(function (item) {
            return new Promise(function (resolve) {
                checkParser(item, function (ok) {
                    var dot = ok
                        ? '<span style="color:#4caf50; margin-right:8px;">●</span>'
                        : '<span style="color:#f44336; margin-right:8px;">●</span>';
                    resolve({
                        title: dot + item.name,
                        parser: item,
                        alive: ok
                    });
                });
            });
        });

        Promise.all(checks).then(function (items) {
            items.sort(function (a, b) { return (b.alive === a.alive) ? 0 : (b.alive ? 1 : -1); });

            items.unshift({
                title: '<span style="color:#ff9800; margin-right:8px;">✎</span> Ввести свой адрес вручную...',
                manual: true
            });

            Lampa.Select.show({
                title: 'Выбор рабочего парсера',
                items: items,
                onBack: function () {
                    Lampa.Controller.toggle(enabledCtrl);
                },
                onSelect: function (selected) {
                    if (selected.manual) {
                        openManualInput(enabledCtrl);
                        return;
                    }
                    applyParser(selected.parser);
                    Lampa.Noty.show('Активен: ' + selected.parser.name);
                    Lampa.Controller.toggle(enabledCtrl);
                    if (Lampa.Settings && Lampa.Settings.update) Lampa.Settings.update();
                }
            });
        });
    }

    function initParsersPlugin() {
        Lampa.SettingsApi.addParam({
            component: 'parser',
            param: {
                name: 'sofa_parser_menu',
                type: 'button'
            },
            field: {
                name: 'Выбрать рабочий парсер (список)',
                description: 'Автопроверка популярных серверов + ручной ввод'
            },
            onChange: function () {
                openParserMenu();
            }
        });

        setTimeout(function () {
            autoSelectWorkingParser(false);
        }, 2500);
    }

    if (window.appready) {
        initParsersPlugin();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') initParsersPlugin();
        });
    }
})();
