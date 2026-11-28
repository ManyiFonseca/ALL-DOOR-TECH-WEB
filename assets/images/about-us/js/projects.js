document.addEventListener('DOMContentLoaded', function () {
    const items = Array.from(document.querySelectorAll('.pj-item'));
    const filters = Array.from(document.querySelectorAll('.pj-filter'));
    const dialog = document.getElementById('pj-dialog');
    if (!items.length || !dialog) return;

    const photo = document.getElementById('pj-photo');
    const caption = document.getElementById('pj-caption');
    const thumbs = document.getElementById('pj-thumbs');
    let set = items;
    let index = 0;

    // ---------- Filtros ----------
    function applyFilter(category) {
        const valid = filters.some(f => f.dataset.filter === category) ? category : 'all';
        filters.forEach(f => f.setAttribute('aria-pressed', f.dataset.filter === valid));
        items.forEach(i => { i.hidden = valid !== 'all' && i.dataset.category !== valid; });
    }
    filters.forEach(f => f.addEventListener('click', function () {
        applyFilter(f.dataset.filter);
        history.replaceState(null, '', f.dataset.filter === 'all' ? location.pathname : '#' + f.dataset.filter);
    }));
    window.addEventListener('hashchange', () => applyFilter(location.hash.slice(1)));
    applyFilter(location.hash.slice(1));

    // ---------- Visor ----------
    function fit() {
        // Evita ampliar de más las fotos pequeñas
        photo.style.width = photo.naturalWidth ? Math.round(photo.naturalWidth * 1.6) + 'px' : '';
    }
    photo.addEventListener('load', fit);

    function show(i) {
        index = (i + set.length) % set.length;
        const item = set[index];
        const alt = item.querySelector('img').alt;
        photo.style.width = '';
        photo.src = item.getAttribute('href');
        photo.alt = alt;
        caption.textContent = (index + 1) + ' / ' + set.length + ' · ' + alt;
        Array.from(thumbs.children).forEach((b, n) => b.setAttribute('aria-current', n === index));
        const current = thumbs.children[index];
        if (current) current.scrollIntoView({ block: 'nearest', inline: 'center' });
    }

    function open(list, i) {
        set = list;
        thumbs.replaceChildren(...set.map((item, n) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-label', 'Photo ' + (n + 1));
            const img = document.createElement('img');
            img.src = item.querySelector('img').getAttribute('src');
            img.alt = '';
            img.loading = 'lazy';
            button.appendChild(img);
            button.addEventListener('click', () => show(n));
            return button;
        }));
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        show(i);
    }

    document.querySelectorAll('.pj-item, .pj-zoom').forEach(link => {
        link.addEventListener('click', function (event) {
            if (typeof dialog.showModal !== 'function' || event.ctrlKey || event.metaKey) return;
            event.preventDefault();
            if (link.classList.contains('pj-item')) {
                const list = items.filter(i => !i.hidden);
                open(list, list.indexOf(link));
            } else {
                const list = Array.from(link.closest('.pj-pair').querySelectorAll('.pj-zoom'));
                open(list, list.indexOf(link));
            }
        });
    });

    document.getElementById('pj-prev').addEventListener('click', () => show(index - 1));
    document.getElementById('pj-next').addEventListener('click', () => show(index + 1));
    document.getElementById('pj-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { document.body.style.overflow = ''; });
    dialog.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') show(index - 1);
        if (event.key === 'ArrowRight') show(index + 1);
    });

    // Deslizar en celular
    let startX = null;
    const frame = document.getElementById('pj-frame');
    frame.addEventListener('touchstart', e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    frame.addEventListener('touchend', function (e) {
        if (startX === null) return;
        const diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) > 50) show(index + (diff < 0 ? 1 : -1));
        startX = null;
    }, { passive: true });
});
