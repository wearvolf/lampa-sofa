(function () {
    'use strict';

    if (window.sofa_parsers_loaded) return;
    window.sofa_parsers_loaded = true;

    // Список серверов парсеров (можно редактировать и добавлять свои)
    var parsers = [
        { id: 'bylampa_jacred', name: 'ByLampa JacRed (87.120.84.218)', url: 'http://87.120.84.218:9117', key: '333', interview: 'all', lang: 'lg' },
        { id: 'bylampa_jackett', name: 'ByLampa Jackett (8443)', url: 'http://87.120.84.218:8443', key: '777', interview: 'all', lang: 'df' },
        { id: 'jr_maxvol', name: 'Jacred Maxvol Pro', url: 'https://maxvol.pro', key: '', interview: 'healthy', lang: 'df' },
        { id: 'jacred_ru', name: 'Jacred RU', url: 'http://jac-red.ru', key: '', interview: 'all', lang: 'lg' },
        { id: 'jacred_freebie', name: 'Jacred Freebie', url: 'http://freebie.tom.ru', key: '', interview: 'all', lang: 'lg' },
        { id: 'jac_black', name: 'Jac Black', url: 'http://jacblack.ru:9117', key: '', interview: 'all', lang: 'lg' },
        { id: 'local_torr', name: 'Локальный (127.0.0.1:8090)', url: 'http://127.0.0.1:8090', key: '', interview: 'all', lang: 'lg' }
    ];

    // Проверка доступности конкретного сервера (таймаут 3 сек)
    function checkParser(item, callback) {
        var cleanUrl = item.url.replace(/\/$/, '');
        var testUrl = cleanUrl + '/api/v2.0/indexers/status:healthy/results?apikey=' + (item.key || '');
        var xhr = new XMLHttpRequest();
        xhr.timeout = 3000;
        xhr.open('GET', testUrl, true);
        xhr.onload = function () {
            callback(xhr.status === 200);
        };
        xhr.onerror = xhr.ontimeout = function () {
            callback(false);
        };
        xhr.send();
    }

    // Применение выбранного парсера в настройки Lampa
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

    // Автоматический подбор первого рабочего сервера, если текущий не отвечает
    function autoSelectWorkingParser(silent) {
        var currentId = Lampa.Storage.get('sofa_selected_parser', '');
        var currentItem = parsers.find(function (p) { return p.id === currentId; });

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

    // Открытие меню выбора с живой проверкой статусов (🟢 / 🔴)
    function openParserMenu() {
        var enabledCtrl = Lampa.Controller.enabled().name;
        Lampa.Noty.show('Проверка доступности парсеров...');

        var checks = parsers.map(function (item) {
            return new Promise(function (resolve) {
                checkParser(item, function (ok) {
                    var dot = ok ? '🟢 ' : '🔴 ';
                    resolve({
                        title: dot + item.name,
                        parser: item,
                        alive: ok
                    });
                });
            });
        });

        Promise.all(checks).then(function (items) {
            // Сортируем: рабочие (зелёные) всегда сверху списка
            items.sort(function (a, b) { return (b.alive === a.alive) ? 0 : (b.alive ? 1 : -1); });

            Lampa.Select.show({
                title: 'Выбор рабочего парсера',
                items: items,
                onBack: function () {
                    Lampa.Controller.toggle(enabledCtrl);
                },
                onSelect: function (selected) {
                    applyParser(selected.parser);
                    Lampa.Noty.show('Активен: ' + selected.parser.name);
                    Lampa.Controller.toggle(enabledCtrl);
                    if (Lampa.Settings && Lampa.Settings.update) Lampa.Settings.update();
                }
            });
        });
    }

    function initParsersPlugin() {
        // Добавляем кнопку выбора в Настройки -> Парсер
        Lampa.SettingsApi.addParam({
            component: 'parser',
            param: {
                name: 'sofa_parser_menu',
                type: 'button'
            },
            field: {
                name: 'Выбрать рабочий парсер (список)',
                description: 'Автопроверка серверов с индикацией статуса'
            },
            onChange: function () {
                openParserMenu();
            }
        });

        // При старте Lampa проверяем текущий парсер и, если он упал, переключаем на живой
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
