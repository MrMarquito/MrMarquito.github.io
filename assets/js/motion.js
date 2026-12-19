(() => {
    const hero = document.getElementById('signal');
    if (!hero.canPlayType('video/mp4') || typeof IntersectionObserver !== 'function') return;

    const navbar = document.querySelector('.navbar');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    let failed = false;
    let observer;

    function sync() {
        const box = hero.getBoundingClientRect();
        const visible = box.bottom > navbar.offsetHeight && box.top < innerHeight;
        if (failed || reduced.matches || connection?.saveData || document.hidden || !visible) {
            hero.pause();
            return;
        }
        if (!hero.src) hero.src = hero.dataset.src;
        if (!hero.paused) return;
        hero.play().catch(error => {
            // A visibility change can interrupt a pending play.
            if (error.name === 'AbortError') return;
            failed = true;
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

    hero.addEventListener('error', () => {
        failed = true;
        hero.removeAttribute('src');
        hero.load();
    });
    reduced.addEventListener('change', sync);
    connection?.addEventListener?.('change', sync);
    document.addEventListener('visibilitychange', sync);
    observeHero();
    if (typeof ResizeObserver === 'function') new ResizeObserver(observeHero).observe(navbar);
    else window.addEventListener('resize', observeHero);
})();
