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
            top: '18px', // Выровнено строго по горизонтали со штатными иконками шапки
            left: '43%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '18px',
            zIndex: '2147483647'
        });

        // Векторные иконки с толщиной линий как у иконок Lampa
        var backSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>';
        var closeSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

        function createBtn(svgContent, title, hoverColor, onClick) {
            var btn = document.createElement('div');
            btn.innerHTML = svgContent;
            btn.title = title;

            Object.assign(btn.style, {
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.1)', // Мягкий фон как у иконки профиля справа
                border: 'none', // Убрали лишнюю тонкую рамку, чтобы не выбивалась из стиля
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
            });

            btn.onmouseenter = function () {
                btn.style.backgroundColor = hoverColor;
                btn.style.transform = 'scale(1.12)';
            };
            btn.onmouseleave = function () {
                btn.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                btn.style.transform = 'scale(1)';
            };

            btn.onclick = function (e) {
                e.stopPropagation();
                onClick();
            };
            return btn;
        }

        bar.appendChild(createBtn(backSvg, 'Назад', 'rgba(255, 255, 255, 0.28)', function () {
            if (window.Lampa && Lampa.Controller) {
                Lampa.Controller.back();
            } else {
                window.history.back();
            }
        }));

        bar.appendChild(createBtn(closeSvg, 'Выход', 'rgba(220, 53, 69, 0.85)', function () {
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
