(() => {
    const TAU = Math.PI * 2;
    const canvas = document.getElementById('globe-canvas');

    if (canvas) {
        const ctx = canvas.getContext('2d');
        const root = document.documentElement;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const hero = document.getElementById('about');
        let width = 1;
        let height = 1;
        let cx = 0;
        let cy = 0;
        let radius = 1;
        let rafId = 0;
        let currentTime = 0;
        let lastTime = 0;
        let lastDraw = 0;
        let lastTick = 0;
        let looping = false;
        let inView = true;
        let pointerX = 0;
        let pointerY = 0;
        let targetX = 0;
        let targetY = 0;
        let resizeFrame = 0;

        const points = [];
        for (let lat = -72; lat <= 72; lat += 12) {
            const phi = (lat * Math.PI) / 180;
            const count = Math.max(6, Math.round(Math.cos(phi) * 46));
            for (let i = 0; i < count; i++) {
                const theta = (i / count) * TAU;
                const x = Math.cos(phi) * Math.cos(theta);
                const y = Math.sin(phi);
                const z = Math.cos(phi) * Math.sin(theta);
                const tone = Math.max(0, Math.min(1, (x * 0.8 - y * 0.55 + 1) / 2));
                points.push({ x, y, z, tone, phase: theta * 2 + lat });
            }
        }

        const curves = [];
        [-60, -30, 0, 30, 60].forEach(lat => {
            const phi = (lat * Math.PI) / 180;
            const curve = [];
            for (let i = 0; i <= 64; i++) {
                const theta = (i / 64) * TAU;
                curve.push([Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)]);
            }
            curves.push(curve);
        });
        [-60, -20, 20, 60].forEach(lon => {
            const theta = (lon * Math.PI) / 180;
            const curve = [];
            for (let i = 0; i <= 40; i++) {
                const phi = (i / 40) * Math.PI - Math.PI / 2;
                curve.push([Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)]);
            }
            curves.push(curve);
        });

        const stars = Array.from({ length: 54 }, (_, i) => {
            const seed = Math.sin(i * 91.73 + 13.1) * 43758.5453;
            const seed2 = Math.sin(i * 17.11 + 3.3) * 15731.743;
            return {
                x: seed - Math.floor(seed),
                y: seed2 - Math.floor(seed2),
                size: 0.6 + ((i * 7) % 11) / 9,
                alpha: 0.24 + ((i * 13) % 19) / 44,
                speed: 0.35 + ((i * 5) % 9) / 7
            };
        });

        function mixColor(from, to, t) {
            return [
                Math.round(from[0] + (to[0] - from[0]) * t),
                Math.round(from[1] + (to[1] - from[1]) * t),
                Math.round(from[2] + (to[2] - from[2]) * t)
            ].join(',');
        }

        function getPalette() {
            const light = root.dataset.theme === 'light';
            const violet = light ? [107, 53, 205] : [193, 113, 255];
            const cyan = light ? [0, 122, 145] : [86, 224, 255];
            const blue = light ? [24, 93, 181] : [55, 157, 255];
            return {
                violet,
                cyan,
                blue,
                violetRgb: violet.join(','),
                cyanRgb: cyan.join(','),
                blueRgb: blue.join(','),
                star: light ? 'rgba(26, 48, 105, ' : 'rgba(220, 235, 255, '
            };
        }

        function project(unit, cosY, sinY, cosX, sinX) {
            const x1 = unit[0] * cosY - unit[2] * sinY;
            const z1 = unit[0] * sinY + unit[2] * cosY;
            const y2 = unit[1] * cosX - z1 * sinX;
            const z2 = unit[1] * sinX + z1 * cosX;
            const perspective = 1 / (1.72 - z2 * 0.43);
            return [cx + x1 * radius * perspective, cy + y2 * radius * perspective, z2];
        }

        function draw(time) {
            const palette = getPalette();
            const rotY = time * 0.2 + pointerY;
            const rotX = -0.18 + pointerX * 0.65;
            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);
            const light = root.dataset.theme === 'light';

            ctx.clearRect(0, 0, width, height);

            ctx.fillStyle = palette.star;
            for (const star of stars) {
                const alpha = star.alpha * (0.58 + 0.36 * Math.sin(time * star.speed + star.size * 8));
                ctx.globalAlpha = Math.max(0, alpha);
                ctx.fillRect(star.x * width, star.y * height, star.size, star.size);
            }
            ctx.globalAlpha = 1;

            const glow = ctx.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius * 1.8);
            glow.addColorStop(0, `rgba(${palette.violetRgb}, ${light ? 0.08 : 0.16})`);
            glow.addColorStop(0.48, `rgba(${palette.blueRgb}, ${light ? 0.04 : 0.075})`);
            glow.addColorStop(1, `rgba(${palette.cyanRgb}, 0)`);
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, width, height);

            const orbits = [
                { rx: 1.46, ry: 0.48, rot: -0.44, dash: [2, 7], color: palette.violetRgb, alpha: light ? 0.62 : 0.72, width: 1.15, offset: 0.3 },
                { rx: 1.3, ry: 0.7, rot: 0.45, dash: [4, 9], color: palette.cyanRgb, alpha: light ? 0.56 : 0.63, width: 1, offset: 2.1 },
                { rx: 1.18, ry: 0.33, rot: -0.08, dash: [1, 8], color: palette.blueRgb, alpha: light ? 0.3 : 0.38, width: 0.9, offset: 4.0 }
            ];

            orbits.forEach((orbit, index) => {
                const rotation = orbit.rot + Math.sin(time * 0.23 + index * 1.7) * 0.045;
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(rotation);
                ctx.beginPath();
                ctx.ellipse(0, 0, radius * orbit.rx, radius * orbit.ry, 0, 0, TAU);
                ctx.setLineDash(orbit.dash);
                ctx.lineWidth = orbit.width;
                ctx.strokeStyle = `rgba(${orbit.color}, ${orbit.alpha})`;
                ctx.stroke();
                ctx.restore();

                const angle = time * (0.28 - index * 0.035) + orbit.offset;
                const ox = Math.cos(angle) * radius * orbit.rx;
                const oy = Math.sin(angle) * radius * orbit.ry;
                const nodeX = cx + ox * Math.cos(rotation) - oy * Math.sin(rotation);
                const nodeY = cy + ox * Math.sin(rotation) + oy * Math.cos(rotation);
                ctx.beginPath();
                ctx.arc(nodeX, nodeY, 4.6, 0, TAU);
                ctx.fillStyle = `rgba(${orbit.color}, ${light ? 0.14 : 0.16})`;
                ctx.fill();
                ctx.beginPath();
                ctx.arc(nodeX, nodeY, 2, 0, TAU);
                ctx.fillStyle = `rgba(${orbit.color}, ${light ? 0.95 : 0.98})`;
                ctx.fill();
            });

            ctx.setLineDash([]);
            ctx.lineWidth = 0.85;
            curves.forEach(curve => {
                ctx.beginPath();
                let drawing = false;
                for (const unit of curve) {
                    const [px, py, pz] = project(unit, cosY, sinY, cosX, sinX);
                    if (pz > -0.28) {
                        if (drawing) ctx.lineTo(px, py);
                        else {
                            ctx.moveTo(px, py);
                            drawing = true;
                        }
                    } else {
                        drawing = false;
                    }
                }
                ctx.strokeStyle = `rgba(${palette.cyanRgb}, ${light ? 0.15 : 0.18})`;
                ctx.stroke();
            });

            for (const point of points) {
                const unit = [point.x, point.y, point.z];
                const [px, py, pz] = project(unit, cosY, sinY, cosX, sinX);
                if (pz < -0.15) continue;
                const depth = Math.max(0, Math.min(1, (pz + 0.15) / 1.15));
                const alpha = 0.08 + Math.pow(depth, 1.25) * 0.86;
                const size = 0.7 + depth * 1.3 + Math.sin(time * 0.9 + point.phase) * 0.12;
                const color = mixColor(palette.violet, palette.cyan, point.tone);
                ctx.beginPath();
                ctx.arc(px, py, Math.max(0.45, size), 0, TAU);
                ctx.fillStyle = `rgba(${color}, ${alpha})`;
                ctx.fill();
            }

            for (const index of [8, 15, 24, 37, 48]) {
                const point = points[index % points.length];
                const [px, py, pz] = project([point.x, point.y, point.z], cosY, sinY, cosX, sinX);
                if (pz < 0.1) continue;
                const pulse = 0.8 + Math.sin(time * 1.7 + index) * 0.25;
                ctx.beginPath();
                ctx.arc(px, py, 5.2 * pulse, 0, TAU);
                ctx.fillStyle = `rgba(${palette.cyanRgb}, 0.14)`;
                ctx.fill();
                ctx.beginPath();
                ctx.arc(px, py, 1.8, 0, TAU);
                ctx.fillStyle = light ? 'rgba(255,255,255,0.95)' : 'rgba(245,252,255,0.98)';
                ctx.fill();
            }
        }

        function prefersReducedMotion() {
            return reduceMotion.matches;
        }

        function prefersLowPower() {
            return Boolean(navigator.connection && navigator.connection.saveData);
        }

        function isCompactView() {
            return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 620;
        }

        function resize() {
            const rect = canvas.getBoundingClientRect();
            width = Math.max(280, Math.round(rect.width || 460));
            height = Math.max(250, Math.round(rect.height || 390));
            const ratio = Math.min(window.devicePixelRatio || 1, prefersLowPower() ? 1 : 1.75);
            const pixelWidth = Math.round(width * ratio);
            const pixelHeight = Math.round(height * ratio);
            if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
                canvas.width = pixelWidth;
                canvas.height = pixelHeight;
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            cx = width * 0.52;
            cy = height * 0.5;
            radius = Math.min(width, height) * (width < 520 ? 0.4 : 0.5);
            draw(currentTime);
            canvas.dataset.ready = 'true';
        }

        function frame(now) {
            if (!looping) return;
            rafId = requestAnimationFrame(frame);
            const delta = Math.min(0.1, (now - lastTime) / 1000 || 0);
            lastTime = now;
            currentTime += delta * (prefersReducedMotion() ? 0.25 : 1);
            if (!prefersReducedMotion()) {
                pointerX += (targetX - pointerX) * 0.075;
                pointerY += (targetY - pointerY) * 0.075;
            }
            const minFrameMs = (prefersReducedMotion() || prefersLowPower() || isCompactView()) ? 32 : 0;
            if (now - lastDraw < minFrameMs) return;
            lastDraw = now;
            lastTick = now;
            draw(currentTime);
        }

        function startLoop() {
            if (looping) return;
            looping = true;
            lastTime = performance.now();
            lastDraw = 0;
            lastTick = lastTime;
            rafId = requestAnimationFrame(frame);
        }

        function stopLoop() {
            looping = false;
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        }

        function updateMotionState() {
            const shouldAnimate = inView && !document.hidden;
            canvas.dataset.motion = prefersReducedMotion() ? 'reduced' : 'animated';
            canvas.dataset.active = String(shouldAnimate);
            if (shouldAnimate) {
                startLoop();
            } else {
                stopLoop();
                draw(currentTime);
            }
        }

        function resyncMotion() {
            stopLoop();
            updateMotionState();
        }

        function queueResize() {
            cancelAnimationFrame(resizeFrame);
            resizeFrame = requestAnimationFrame(() => {
                resize();
                if (!looping) draw(currentTime);
            });
        }

        resize();
        updateMotionState();

        if (hero) {
            hero.addEventListener('pointermove', event => {
                if (prefersReducedMotion()) return;
                const rect = hero.getBoundingClientRect();
                targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.6;
                targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.32;
            }, { passive: true });
            hero.addEventListener('pointerleave', () => {
                targetX = 0;
                targetY = 0;
            }, { passive: true });
        }

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(entries => {
                const entry = entries[0];
                inView = entry.isIntersecting || entry.intersectionRatio > 0;
                updateMotionState();
            }, { threshold: 0.01 }).observe(canvas);
        }

        document.addEventListener('visibilitychange', resyncMotion);
        window.addEventListener('pageshow', resyncMotion);
        window.addEventListener('focus', resyncMotion);
        document.addEventListener('resume', resyncMotion);
        document.addEventListener('freeze', stopLoop);
        if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', resyncMotion);
        else if (reduceMotion.addListener) reduceMotion.addListener(resyncMotion);
        navigator.connection?.addEventListener?.('change', resyncMotion);
        window.addEventListener('resize', queueResize, { passive: true });
        window.addEventListener('orientationchange', queueResize, { passive: true });
        const canvasHost = canvas.parentElement;
        if ('ResizeObserver' in window && canvasHost) new ResizeObserver(queueResize).observe(canvasHost);
        new MutationObserver(() => {
            if (!looping) draw(currentTime);
        }).observe(root, {
            attributes: true,
            attributeFilter: ['data-theme']
        });

        // Mobile browsers can suspend a pending animation frame without firing
        // visibilitychange. Restart the loop when the watchdog sees a stale frame.
        window.setInterval(() => {
            if (!looping || document.hidden || !inView) return;
            if (performance.now() - lastTick > 1200) resyncMotion();
        }, 1000);
    }

    /* Scroll reveals */
    const revealItems = Array.from(document.querySelectorAll('.reveal'));
    if (revealItems.length) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        if ('IntersectionObserver' in window && !reduce.matches) {
            document.body.classList.add('reveal-ready');
            const revealObserver = new IntersectionObserver(entries => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
            revealItems.forEach(item => revealObserver.observe(item));
        } else {
            revealItems.forEach(item => item.classList.add('is-visible'));
        }
    }

    /* Pointer spotlight on cards */
    const spotlightCards = document.querySelectorAll('.project-card');
    spotlightCards.forEach(card => {
        card.addEventListener('pointermove', event => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const rect = card.getBoundingClientRect();
            const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
            const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
            card.style.setProperty('--mx', `${x}px`);
            card.style.setProperty('--my', `${y}px`);
        }, { passive: true });
        card.addEventListener('pointerleave', () => {
            card.style.removeProperty('--mx');
            card.style.removeProperty('--my');
        }, { passive: true });
    });
})();
