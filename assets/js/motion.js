(() => {
    const hero = document.getElementById('signal');
    const toggle = document.getElementById('motion-toggle');
    if (!hero.canPlayType('video/mp4') || typeof IntersectionObserver !== 'function') return;

    const navbar = document.querySelector('.navbar');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    let saveData = connection?.saveData;
    let manuallyPaused = false;
    let enabled = !reduced.matches && !saveData;
    let observer;

    function sync() {
        toggle.textContent = enabled ? 'Pause background' : 'Play background';
        const box = hero.getBoundingClientRect();
        const visible = box.bottom > navbar.offsetHeight && box.top < innerHeight;
        if (!enabled || toggle.hidden || document.hidden || !visible) {
            hero.pause();
            return;
        }
        if (!hero.src) hero.src = hero.dataset.src;
        if (!hero.paused) return;
        hero.play().catch(error => {
            // A visibility change or manual pause can interrupt a pending play.
            if (error.name === 'AbortError') return;
            enabled = false;
            toggle.textContent = 'Play background';
        });
    }

    function observeHero() {
        observer?.disconnect();
        observer = new IntersectionObserver(sync, {
            rootMargin: `-${navbar.offsetHeight}px 0px 0px`,
            threshold: 0.000001
        });
        observer.observe(hero);
    }

    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        enabled = !enabled;
        manuallyPaused = !enabled;
        sync();
    });
    hero.addEventListener('error', () => {
        toggle.hidden = true;
        hero.removeAttribute('src');
        hero.load();
    });
    function preferencesChanged() {
        enabled = !manuallyPaused && !reduced.matches && !saveData;
        sync();
    }
    reduced.addEventListener('change', preferencesChanged);
    connection?.addEventListener?.('change', () => {
        if (saveData === connection.saveData) return;
        saveData = connection.saveData;
        preferencesChanged();
    });
    document.addEventListener('visibilitychange', sync);
    observeHero();
    if (typeof ResizeObserver === 'function') new ResizeObserver(observeHero).observe(navbar);
    else window.addEventListener('resize', observeHero);
})();
