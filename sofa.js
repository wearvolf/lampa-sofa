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
            top: '12px',
            left: '43%', // Сдвинули чуть левее от иконки поиска
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '20px',
            zIndex: '2147483647'
        });

        function createBtn(symbol, title, hoverColor, onClick) {
            var btn = document.createElement('div');
            btn.innerHTML = symbol;
            btn.title = title;

            Object.assign(btn.style, {
                width: '52px', // Сделали крупнее
                height: '52px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                border: '1.5px solid rgba(255, 255, 255, 0.35)',
                color: '#ffffff',
                fontSize: '26px',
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
                btn.style.transform = 'scale(1.12)';
                btn.style.borderColor = '#ffffff';
            };
            btn.onmouseleave = function () {
                btn.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
                btn.style.transform = 'scale(1)';
                btn.style.borderColor = 'rgba(255, 255, 255, 0.35)';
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
