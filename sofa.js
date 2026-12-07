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
            top: '14px',
            left: '115px', // Встанут ровно между иконкой меню и заголовком
            display: 'flex',
            gap: '10px',
            zIndex: '2147483647'
        });

        function createBtn(symbol, title, hoverColor, onClick) {
            var btn = document.createElement('div');
            btn.innerHTML = symbol;
            btn.title = title;

            Object.assign(btn.style, {
                width: '34px',
                height: '34px',
                borderRadius: '50%', // Круглая форма в стиле Lampa
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#ffffff',
                fontSize: '18px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)',
                transition: 'all 0.2s ease'
            });

            // Подсветка и увеличение при наведении мыши
            btn.onmouseenter = function () {
                btn.style.backgroundColor = hoverColor;
                btn.style.transform = 'scale(1.12)';
                btn.style.borderColor = '#ffffff';
            };
            btn.onmouseleave = function () {
                btn.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                btn.style.transform = 'scale(1)';
                btn.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            };

            btn.onclick = function (e) {
                e.stopPropagation();
                onClick();
            };
            return btn;
        }

        // Кнопка Назад (подсвечивается белым/серым)
        bar.appendChild(createBtn('&#8592;', 'Назад', 'rgba(255, 255, 255, 0.35)', function () {
            if (window.Lampa && Lampa.Controller) {
                Lampa.Controller.back();
            } else {
                window.history.back();
            }
        }));

        // Кнопка Выход (при наведении подсвечивается мягким красным)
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
