(() => {
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const root = document.documentElement;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Idioma ---------- */
    let lang = localStorage.getItem('lang') || 'es';
    const t = (es, en) => (lang === 'es' ? es : en);

    $$('[data-en]').forEach(el => { el.dataset.es = el.innerHTML; });

    function applyLang() {
        $$('[data-en]').forEach(el => { el.innerHTML = lang === 'es' ? el.dataset.es : el.dataset.en; });
        root.lang = lang;
        $('#langLabel').textContent = lang === 'es' ? 'EN' : 'ES';
        $('#langToggle').setAttribute('aria-label', t('Cambiar a inglés', 'Switch to Spanish'));
        localStorage.setItem('lang', lang);
    }
    const toggleLang = () => { lang = lang === 'es' ? 'en' : 'es'; applyLang(); };
    $('#langToggle').addEventListener('click', toggleLang);

    /* ---------- Tema ---------- */
    const themeBtn = $('#themeToggle');
    function syncThemeIcon() {
        const dark = root.getAttribute('data-theme') === 'dark';
        const svg = dark
            ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'
            : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
        themeBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg>`;
    }
    themeBtn.addEventListener('click', () => toggleTheme());
    function toggleTheme() {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        syncThemeIcon();
    }
    syncThemeIcon();

    /* ---------- Menú móvil ---------- */
    const links = $('#navLinks');
    $('#menuToggle').addEventListener('click', () => links.classList.toggle('open'));
    $$('a', links).forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

    /* ---------- Scroll: barra de progreso + nav ---------- */
    const progress = $('#progress');
    const nav = $('#nav');
    function onScroll() {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
        nav.classList.toggle('scrolled', h.scrollTop > 8);
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Sección activa en el nav ---------- */
    const navMap = new Map($$('a', links).map(a => [a.getAttribute('href').slice(1), a]));
    const navSections = $$('main section[id]');
    let navLock = null; // sección elegida con clic: se respeta hasta que el usuario haga scroll
    function setActiveNav(id) {
        navMap.forEach(a => a.classList.remove('active'));
        const a = navMap.get(id);
        if (a) a.classList.add('active');
    }
    function lockNav(id) { navLock = id; setActiveNav(id); }
    navMap.forEach((a, id) => a.addEventListener('click', () => lockNav(id)));
    // Otros enlaces internos (logo, volver arriba) quitan el bloqueo
    document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]');
        if (a && !a.closest('#navLinks')) navLock = null;
    });
    ['wheel', 'touchstart', 'keydown'].forEach(ev =>
        addEventListener(ev, e => {
            if (ev === 'keydown' && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) return;
            navLock = null;
        }, { passive: true }));
    function updateActiveNav() {
        if (navLock) return setActiveNav(navLock);
        const h = document.documentElement;
        const atBottom = h.scrollTop + h.clientHeight >= h.scrollHeight - 4;
        let current = null;
        if (atBottom) current = navSections[navSections.length - 1];
        else navSections.forEach(sec => { if (sec.getBoundingClientRect().top <= h.clientHeight * 0.4) current = sec; });
        setActiveNav(current && current.id);
    }
    addEventListener('scroll', updateActiveNav, { passive: true });
    addEventListener('resize', updateActiveNav);
    updateActiveNav();

    /* ---------- Aparición al hacer scroll ---------- */
    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
        });
    }, { threshold: 0.12 });
    $$('.reveal').forEach((el, i) => {
        el.style.transitionDelay = (el.closest('.skills') ? (i % 2) * 80 : 0) + 'ms';
        revealObs.observe(el);
    });

    /* ---------- Rotador de tecnologías ---------- */
    const words = ['Java + Spring Boot', 'Angular', 'Flutter', '.NET', 'React', 'Node.js', 'SQL Server', 'PostgreSQL'];
    const rot = $('#rotator');
    let wi = 0;
    if (!reduceMotion) {
        setInterval(() => {
            rot.classList.add('out');
            setTimeout(() => {
                wi = (wi + 1) % words.length;
                rot.textContent = words[wi];
                rot.classList.remove('out');
            }, 300);
        }, 2200);
    }

    /* ---------- Etiquetas de tecnología por experiencia ---------- */
    $$('.job').forEach(job => {
        const tags = job.dataset.tags.split(',').map(x => x.trim()).filter(Boolean);
        $('.tags', job).innerHTML = tags.map(tg => `<span class="tag">${tg}</span>`).join('');
    });

    /* ---------- Toast ---------- */
    const toast = $('#toast');
    let toastTimer;
    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }

    /* ---------- Copiar email ---------- */
    const EMAIL = 'djtorrs8@gmail.com';
    async function copyEmail() {
        try {
            await navigator.clipboard.writeText(EMAIL);
            showToast(t('Correo copiado ✓', 'Email copied ✓'));
        } catch {
            location.href = 'mailto:' + EMAIL;
        }
    }
    $('#copyEmail').addEventListener('click', copyEmail);
    // "Contactar": abre la app de correo y además copia el correo, por si no tiene app configurada
    $('#contactBtn').addEventListener('click', () => {
        if (!navigator.clipboard) return showToast(EMAIL);
        navigator.clipboard.writeText(EMAIL)
            .then(() => showToast(t(`Correo copiado: ${EMAIL}`, `Email copied: ${EMAIL}`)))
            .catch(() => showToast(EMAIL));
    });

    /* ---------- Descargar CV (imprimir a PDF) ---------- */
    function downloadCV() {
        $$('.reveal').forEach(el => el.classList.add('visible'));
        showToast(t('Elige "Guardar como PDF"', 'Choose "Save as PDF"'));
        setTimeout(() => print(), 400);
    }
    $('#printBtn').addEventListener('click', downloadCV);
    const goTo = id => { lockNav(id); $('#' + id).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };

    /* ---------- Brillo que sigue al mouse en tarjetas ---------- */
    $$('.job-card, .skill-group, .edu').forEach(card => {
        card.classList.add('glow');
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    /* ---------- Foto con inclinación 3D ---------- */
    const photo = $('.hero-photo');
    if (!reduceMotion && matchMedia('(hover: hover)').matches) {
        photo.addEventListener('pointermove', e => {
            const r = photo.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
            photo.style.transform = `perspective(700px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) scale(1.03)`;
        });
        photo.addEventListener('pointerleave', () => { photo.style.transform = ''; });
    }

    /* ---------- Paleta de comandos (Ctrl + K) ---------- */
    const palette = $('#palette'), palIn = $('#palIn'), palList = $('#palList');
    let palItems = [], palSel = 0;
    const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    function buildItems() {
        const sec = (id, es, en, icon) => ({ label: t('Ir a ', 'Go to ') + t(es, en), icon, run: () => goTo(id) });
        return [
            sec('experiencia', 'Experiencia', 'Experience', 'fa-briefcase'),
            sec('habilidades', 'Habilidades', 'Skills', 'fa-code'),
            sec('educacion', 'Educación', 'Education', 'fa-graduation-cap'),
            sec('contacto', 'Contacto', 'Contact', 'fa-paper-plane'),
            { label: t('Cambiar tema claro/oscuro', 'Toggle light/dark theme'), icon: 'fa-circle-half-stroke', run: toggleTheme },
            { label: t('Switch to English', 'Cambiar a español'), icon: 'fa-language', run: toggleLang },
            { label: t('Copiar correo', 'Copy email'), icon: 'fa-copy', run: copyEmail },
            { label: t('Descargar CV (PDF)', 'Download resume (PDF)'), icon: 'fa-file-arrow-down', run: downloadCV },
            { label: 'GitHub', icon: 'fa-github', brand: true, run: () => open('https://github.com/DTorrs', '_blank', 'noopener') },
            { label: 'WhatsApp', icon: 'fa-whatsapp', brand: true, run: () => open('https://wa.me/573184326655', '_blank', 'noopener') },
        ];
    }
    function renderPalette() {
        const q = norm(palIn.value.trim());
        palItems = buildItems().filter(it => !q || q.split(/\s+/).every(w => norm(it.label).includes(w)));
        palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
        palList.innerHTML = palItems.length
            ? palItems.map((it, i) => `<li role="option" data-i="${i}" class="${i === palSel ? 'sel' : ''}" aria-selected="${i === palSel}"><i class="fa-${it.brand ? 'brands' : 'solid'} ${it.icon}"></i>${esc(it.label)}</li>`).join('')
            : `<li class="empty">${t('Sin resultados', 'No results')}</li>`;
        const sel = $('.sel', palList);
        if (sel) sel.scrollIntoView({ block: 'nearest' });
    }
    let lastFocus;
    function openPalette() {
        lastFocus = document.activeElement;
        palette.hidden = false;
        palIn.value = ''; palSel = 0;
        palIn.placeholder = t('Busca una sección o acción…', 'Search a section or action…');
        renderPalette();
        requestAnimationFrame(() => { palette.classList.add('open'); palIn.focus(); });
    }
    function closePalette() {
        palette.classList.remove('open');
        palette.hidden = true;
        if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    function runPalette(i) {
        const it = palItems[i];
        if (!it) return;
        closePalette();
        it.run();
    }
    $('#paletteBtn').addEventListener('click', openPalette);
    $('#palClose').addEventListener('click', closePalette);
    palIn.addEventListener('input', () => { palSel = 0; renderPalette(); });
    palIn.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); palSel = (palSel + 1) % Math.max(1, palItems.length); renderPalette(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel - 1 + palItems.length) % Math.max(1, palItems.length); renderPalette(); }
        else if (e.key === 'Enter') { e.preventDefault(); runPalette(palSel); }
    });
    palList.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) runPalette(+li.dataset.i); });
    palList.addEventListener('pointermove', e => {
        const li = e.target.closest('li[data-i]');
        if (li && +li.dataset.i !== palSel) { palSel = +li.dataset.i; renderPalette(); }
    });
    palette.addEventListener('click', e => { if (e.target === palette) closePalette(); });
    addEventListener('keydown', e => {
        const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.hidden ? openPalette() : closePalette(); }
        else if (e.key === 'Escape' && !palette.hidden) closePalette();
        else if (e.key === '/' && !typing && palette.hidden) { e.preventDefault(); openPalette(); }
    });

    /* ---------- Cursor: punto + anillo con retraso ---------- */
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const dot = document.createElement('div'), ring = document.createElement('div');
        dot.className = 'cursor-dot'; ring.className = 'cursor-ring';
        document.body.append(dot, ring);
        let mx = -100, my = -100, rx = mx, ry = my;
        const hoverSel = 'a, button, [role="button"], .palette-list li[data-i], label, summary';
        addEventListener('pointermove', e => {
            mx = e.clientX; my = e.clientY;
            dot.style.transform = `translate(${mx}px, ${my}px)`;
            root.classList.add('has-cursor');
            const h = !!e.target.closest(hoverSel);
            ring.classList.toggle('hover', h); dot.classList.toggle('hover', h);
        });
        addEventListener('pointerdown', () => ring.classList.add('down'));
        addEventListener('pointerup', () => ring.classList.remove('down'));
        document.addEventListener('pointerleave', () => root.classList.remove('has-cursor'));
        (function loop() {
            const k = reduceMotion ? 1 : 0.18;
            rx += (mx - rx) * k; ry += (my - ry) * k;
            ring.style.transform = `translate(${rx}px, ${ry}px)`;
            requestAnimationFrame(loop);
        })();
    }

    $('#year').textContent = new Date().getFullYear();
    applyLang();
})();
