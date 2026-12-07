(function () {
    'use strict';

    if (window.sofa_controls_loaded) return;
    window.sofa_controls_loaded = true;

    function initSofaBar() {
        if (document.getElementById('sofa-bar')) return;

        var bar = document.createElement('div');
        bar.id = 'sofa-bar';
        Object.assign(bar.style, {
            position: 'fixed',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)', // Ровно по центру экрана в пустой зоне шапки
            display: 'flex',
            gap: '16px',
            zIndex: '2147483647'
        });

        function createBtn(symbol, title, hoverColor, onClick) {
            var btn = document.createElement('div');
            btn.innerHTML = symbol;
            btn.title = title;

            Object.assign(btn.style, {
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: '#ffffff',
                fontSize: '22px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)',
                transition: 'all 0.2s ease'
            });

            btn.onmouseenter = function () {
                btn.style.backgroundColor = hoverColor;
                btn.style.transform = 'scale(1.15)';
                btn.style.borderColor = '#ffffff';
            };
            btn.onmouseleave = function () {
                btn.style.backgroundColor = 'rgba(255, 255, 255, 0.14)';
                btn.style.transform = 'scale(1)';
                btn.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            };

            btn.onclick = function (e) {
                e.stopPropagation();
                onClick();
            };
            return btn;
        }

        bar.appendChild(createBtn('&#8592;', 'Назад', 'rgba(255, 255, 255, 0.35)', function () {
            if (window.Lampa && Lampa.Controller) {
                Lampa.Controller.back();
            } else {
                window.history.back();
            }
        }));

        bar.appendChild(createBtn('&#10005;', 'Выход', 'rgba(220, 53, 69, 0.85)', function () {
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
