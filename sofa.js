(function () {
    'use strict';

    function initSofaBar() {
        if (document.getElementById('sofa-bar')) return;

        var bar = document.createElement('div');
        bar.id = 'sofa-bar';
        Object.assign(bar.style, {
            position: 'fixed',
            top: '2px',
            left: '12px',
            display: 'flex',
            gap: '8px',
            zIndex: '2147483647'
        });

        function createBtn(symbol, title, onClick) {
            var btn = document.createElement('div');
            btn.innerHTML = symbol;
            btn.title = title;
            Object.assign(btn.style, {
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'rgba(20, 20, 20, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#fff',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
            });
            btn.onclick = function (e) {
                e.stopPropagation();
                onClick();
            };
            return btn;
        }

        bar.appendChild(createBtn('&#8592;', 'Назад', function () {
            if (window.Lampa && Lampa.Controller) {
                Lampa.Controller.back();
            } else {
                window.history.back();
            }
        }));

        bar.appendChild(createBtn('&#10005;', 'Выход', function () {
            window.close();
        }));

        document.body.appendChild(bar);
    }

    if (window.appready) {
        initSofaBar();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') initSofaBar();
        });
    } else {
        setTimeout(initSofaBar, 2000);
    }
})();
document.addEventListener('click', function () {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {});
    }
}, { once: true });
