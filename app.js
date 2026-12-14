/* ==========================================================================
   Naveen Anuja - Portfolio interactions
   ========================================================================== */
(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(hover: none)').matches;
    const $ = (sel, ctx) => (ctx || document).querySelector(sel);
    const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

    /* ---------------------------------------------------------------- Preloader */
    const preloader = $('#preloader');

    function hidePreloader() {
        document.body.classList.remove('is-locked');
        if (!preloader || preloader.classList.contains('is-done')) return;
        preloader.classList.add('is-done');
        setTimeout(() => preloader.remove(), 700);
    }

    window.addEventListener('load', () => setTimeout(hidePreloader, 450));
    setTimeout(hidePreloader, 4000);

    /* ------------------------------------------------------------------ Navbar */
    const navbar = $('#navbar');
    const progressBar = $('#scroll-progress');
    const backToTop = $('#back-to-top');
    const navLinks = $$('.nav-link');
    const sections = $$('main section[id]');

    function navHeight() {
        return navbar ? navbar.offsetHeight : 80;
    }

    function onScroll() {
        const y = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (navbar) navbar.classList.toggle('is-scrolled', y > 24);
        if (progressBar) progressBar.style.width = (docHeight > 0 ? (y / docHeight) * 100 : 0) + '%';
        if (backToTop) backToTop.classList.toggle('is-visible', y > 600);

        let currentId = sections.length ? sections[0].id : '';
        const marker = y + navHeight() + 140;
        sections.forEach(section => {
            if (section.offsetTop <= marker) currentId = section.id;
        });
        navLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + currentId);
        });

        updateTimelineProgress();
    }

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
            onScroll();
            scrollTicking = false;
        });
    }, { passive: true });

    /* ------------------------------------------------------------- Mobile menu */
    const menuToggle = $('#menu-toggle');
    const mobileMenu = $('#mobile-menu');

    function setMenu(open) {
        if (!mobileMenu || !menuToggle) return;
        mobileMenu.classList.toggle('is-open', open);
        menuToggle.classList.toggle('is-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        mobileMenu.setAttribute('aria-hidden', String(!open));
        document.body.classList.toggle('is-locked', open);
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
    }

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') setMenu(false);
    });

    /* ------------------------------------------------------- Anchor navigation */
    function scrollToId(id) {
        const target = document.getElementById(id);
        if (!target) return;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight() + 1;
        window.scrollTo({ top: Math.max(top, 0), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    $$('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
            const id = link.getAttribute('href').slice(1);
            if (!id || !document.getElementById(id)) return;
            e.preventDefault();
            const wasOpen = mobileMenu && mobileMenu.classList.contains('is-open');
            setMenu(false);
            setTimeout(() => scrollToId(id), wasOpen ? 260 : 0);
            history.replaceState(null, '', '#' + id);
        });
    });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ------------------------------------------------------------ Reveal on scroll */
    const revealables = $$('[data-animate]');

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const delay = parseInt(el.dataset.delay || '0', 10);
                setTimeout(() => el.classList.add('is-visible'), delay);
                observer.unobserve(el);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

        revealables.forEach(el => revealObserver.observe(el));
    } else {
        revealables.forEach(el => el.classList.add('is-visible'));
    }

    // Stagger grid children that share a parent
    ['.projects-grid', '.skills-cards', '.timeline'].forEach(selector => {
        const parent = $(selector);
        if (!parent) return;
        $$('[data-animate]', parent).forEach((child, index) => {
            child.dataset.delay = String(index * 90);
        });
    });

    // Mark timeline items visible so their dots light up
    if ('IntersectionObserver' in window) {
        const itemObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('is-visible');
            });
        }, { threshold: 0.25 });
        $$('.timeline-item').forEach(item => itemObserver.observe(item));
    }

    /* ---------------------------------------------------------- Timeline progress */
    const timeline = $('.timeline');
    const timelineProgress = $('.timeline-progress');

    function updateTimelineProgress() {
        if (!timeline || !timelineProgress) return;
        const rect = timeline.getBoundingClientRect();
        const trigger = window.innerHeight * 0.72;
        const filled = Math.min(Math.max(trigger - rect.top, 0), rect.height);
        timelineProgress.style.height = (rect.height ? (filled / rect.height) * 100 : 0) + '%';
    }

    /* -------------------------------------------------------------- Typing line */
    const typedTarget = $('#typed-text');
    const phrases = [
        'Full-Stack Product Engineering',
        'RESTful API Design & Architecture',
        'React  Node.js  Express  Spring Boot',
        'Live Commercial SaaS Products',
        'Flutter Cross-Platform Development'
    ];

    if (typedTarget) {
        if (prefersReducedMotion) {
            typedTarget.textContent = phrases[0];
        } else {
            let phraseIndex = 0;
            let charIndex = 0;
            let deleting = false;

            (function typeLoop() {
                const phrase = phrases[phraseIndex];
                charIndex += deleting ? -1 : 1;
                typedTarget.textContent = phrase.slice(0, charIndex);

                let wait = deleting ? 35 : 65;
                if (!deleting && charIndex === phrase.length) {
                    wait = 1900;
                    deleting = true;
                } else if (deleting && charIndex === 0) {
                    deleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    wait = 320;
                }
                setTimeout(typeLoop, wait);
            })();
        }
    }

    /* ----------------------------------------------------------------- Counters */
    function animateCounter(el) {
        const target = parseFloat(el.dataset.count || '0');
        const suffix = el.dataset.suffix || '';
        const duration = 1500;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    const counters = $$('.stat-value');
    if (counters.length) {
        if ('IntersectionObserver' in window) {
            const counterObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                });
            }, { threshold: 0.5 });
            counters.forEach(el => counterObserver.observe(el));
        } else {
            counters.forEach(el => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
        }
    }

    /* ------------------------------------------------------------- Skill bars */
    const skillBars = $$('.progress-fill');
    if (skillBars.length) {
        if ('IntersectionObserver' in window) {
            const barObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const bar = entry.target;
                    setTimeout(() => { bar.style.width = bar.dataset.width + '%'; }, 120);
                    observer.unobserve(bar);
                });
            }, { threshold: 0.4 });
            skillBars.forEach(bar => barObserver.observe(bar));
        } else {
            skillBars.forEach(bar => { bar.style.width = bar.dataset.width + '%'; });
        }
    }

    /* --------------------------------------------------------- Project filters */
    const filterButtons = $$('.filter-btn');
    const projectCards = $$('#projects-grid .project-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;
            filterButtons.forEach(b => b.classList.toggle('is-active', b === button));

            projectCards.forEach((card, index) => {
                const matches = filter === 'all' || (card.dataset.category || '').includes(filter);
                if (matches) {
                    card.classList.remove('is-hidden');
                    card.classList.add('is-visible');
                    if (!prefersReducedMotion) {
                        card.style.animation = 'none';
                        void card.offsetWidth;
                        card.style.animation = `cardIn .5s var(--ease) ${index * 60}ms backwards`;
                    }
                } else {
                    card.classList.add('is-hidden');
                }
            });
        });
    });

    /* ------------------------------------------------------------- Cursor glow */
    const cursorGlow = $('#cursor-glow');
    if (cursorGlow && !isCoarsePointer && !prefersReducedMotion) {
        let glowX = window.innerWidth / 2;
        let glowY = window.innerHeight / 2;
        let targetX = glowX;
        let targetY = glowY;

        document.addEventListener('mousemove', e => {
            targetX = e.clientX;
            targetY = e.clientY;
            cursorGlow.style.opacity = '1';
        });

        (function glowLoop() {
            glowX += (targetX - glowX) * 0.12;
            glowY += (targetY - glowY) * 0.12;
            cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
            requestAnimationFrame(glowLoop);
        })();
    }

    /* ------------------------------------------------------------- Card tilt 3D */
    if (!isCoarsePointer && !prefersReducedMotion) {
        $$('.project-card, .featured-card, .skill-card').forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width - 0.5;
                const py = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(900px) rotateX(${-py * 5}deg) rotateY(${px * 5}deg) translateY(-8px)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    /* -------------------------------------------------------- Three.js backdrop */
    const canvas = $('#hero-canvas');

    if (canvas && typeof THREE !== 'undefined' && !prefersReducedMotion) {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 1, 3000);
        camera.position.z = 700;

        const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.setSize(window.innerWidth, window.innerHeight);

        const particleCount = window.innerWidth < 768 ? 900 : 2400;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const palette = [
            [0.22, 0.74, 0.97], // sky
            [0.39, 0.40, 0.95], // indigo
            [0.66, 0.33, 0.97]  // purple
        ];

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3] = (Math.random() - 0.5) * 2200;
            positions[i3 + 1] = (Math.random() - 0.5) * 1600;
            positions[i3 + 2] = (Math.random() - 0.5) * 1600;

            const tone = palette[Math.floor(Math.random() * palette.length)];
            colors[i3] = tone[0];
            colors[i3 + 1] = tone[1];
            colors[i3 + 2] = tone[2];
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 1.9,
            sizeAttenuation: false,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(geometry, material);
        scene.add(particles);

        let pointerX = 0;
        let pointerY = 0;

        window.addEventListener('mousemove', e => {
            pointerX = (e.clientX / window.innerWidth) * 2 - 1;
            pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
        }, { passive: true });

        let running = true;
        document.addEventListener('visibilitychange', () => {
            running = !document.hidden;
            if (running) render();
        });

        function render() {
            if (!running) return;
            requestAnimationFrame(render);

            particles.rotation.y += 0.00042;
            particles.rotation.x += 0.00016;

            camera.position.x += (pointerX * 110 - camera.position.x) * 0.035;
            camera.position.y += (pointerY * 70 - camera.position.y) * 0.035;
            camera.lookAt(scene.position);

            renderer.render(scene, camera);
        }

        render();

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            }, 180);
        });
    }

    /* ---------------------------------------------------- Three.js 3D portrait */
    (function initAvatar3D() {
        const wrap = $('.avatar-wrap');
        const photo = wrap ? wrap.querySelector('.avatar-img') : null;
        if (!wrap || !photo || typeof THREE === 'undefined' || prefersReducedMotion) return;

        const source = new Image();
        source.decoding = 'async';
        source.onload = () => {
            // Sample the photo's pixels (also proves the image is WebGL-safe; fails on file://)
            const GRID = window.innerWidth < 768 ? 70 : 92;
            let pixels;
            try {
                const c = document.createElement('canvas');
                c.width = c.height = GRID;
                const ctx = c.getContext('2d');
                ctx.drawImage(source, 0, 0, GRID, GRID);
                pixels = ctx.getImageData(0, 0, GRID, GRID).data;
            } catch (err) {
                return; // keep the static <img>
            }
            try { build(pixels, GRID); } catch (err) { /* WebGL unavailable: keep <img> */ }
        };
        source.src = photo.currentSrc || photo.src;

        function build(pixels, GRID) {
            const canvas = document.createElement('canvas');
            canvas.className = 'avatar-canvas';
            canvas.setAttribute('aria-hidden', 'true');

            const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            wrap.appendChild(canvas);

            const FOV = 35;
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
            camera.position.z = 4;

            // Photo diameter in world units (78% of wrap, canvas is 130% of wrap)
            const SIZE = 2 * 4 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (0.78 / 1.3);
            const R = SIZE / 2;

            const root = new THREE.Group();
            scene.add(root);

            /* -- Photo plane: dissolve reveal, holo rim, hover ripple, RGB split */
            const texture = new THREE.Texture(source);
            texture.minFilter = THREE.LinearFilter;
            texture.generateMipmaps = false;
            texture.needsUpdate = true;

            const photoUniforms = {
                uTex: { value: texture },
                uTime: { value: 0 },
                uReveal: { value: 0 },
                uHover: { value: 0 },
                uMouse: { value: new THREE.Vector2(0.5, 0.5) }
            };

            const photoMat = new THREE.ShaderMaterial({
                uniforms: photoUniforms,
                transparent: true,
                depthTest: false,
                vertexShader: `
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }`,
                fragmentShader: `
                    uniform sampler2D uTex;
                    uniform float uTime, uReveal, uHover;
                    uniform vec2 uMouse;
                    varying vec2 vUv;
                    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
                    float noise(vec2 p) {
                        vec2 i = floor(p), f = fract(p);
                        f = f * f * (3.0 - 2.0 * f);
                        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
                    }
                    void main() {
                        vec2 c = vUv - 0.5;
                        float d = length(c) * 2.0;
                        if (d > 1.0) discard;

                        float md = distance(vUv, uMouse);
                        float ripple = sin(md * 34.0 - uTime * 6.0) * 0.006 * uHover * smoothstep(0.5, 0.0, md);
                        vec2 uv = vUv + normalize(c + 1e-5) * ripple;

                        float ca = 0.002 + 0.006 * uHover * d;
                        vec3 col;
                        col.r = texture2D(uTex, uv + c * ca).r;
                        col.g = texture2D(uTex, uv).g;
                        col.b = texture2D(uTex, uv - c * ca).b;

                        float ang = atan(c.y, c.x);
                        vec3 rimCol = mix(vec3(0.22, 0.74, 0.97), vec3(0.66, 0.33, 0.97), 0.5 + 0.5 * sin(ang + uTime * 1.3));

                        // dissolve reveal from the centre outward with a glowing edge
                        float n = noise(vUv * 7.0) * 0.6 + noise(vUv * 19.0) * 0.4;
                        float v = n * 0.45 + d * 0.55;
                        float th = uReveal * 1.35 - 0.12;
                        float shown = 1.0 - smoothstep(th - 0.05, th, v);
                        float edge = (1.0 - smoothstep(0.0, 0.06, abs(v - th))) * step(uReveal, 0.999);

                        // holographic scan sweep + fine scanlines
                        float sy = fract(uTime * 0.11) * 1.6 - 0.3;
                        float sweep = smoothstep(0.05, 0.0, abs(vUv.y - sy));
                        col += rimCol * sweep * 0.22;
                        col *= 0.96 + 0.04 * sin(vUv.y * 420.0 + uTime * 2.0);

                        // inner rim glow
                        col = mix(col, rimCol, smoothstep(0.84, 1.0, d) * 0.55);
                        col += edge * rimCol * 1.8;

                        float alpha = clamp(shown + edge, 0.0, 1.0) * (1.0 - smoothstep(0.985, 1.0, d));
                        gl_FragColor = vec4(col, alpha);
                    }`
            });
            const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), photoMat);
            photoMesh.renderOrder = 2;
            root.add(photoMesh);

            /* -- Pixel particles that swirl in and assemble into the portrait */
            const pts = [];
            for (let y = 0; y < GRID; y++) {
                for (let x = 0; x < GRID; x++) {
                    const u = (x + 0.5) / GRID - 0.5;
                    const v = 0.5 - (y + 0.5) / GRID;
                    if (u * u + v * v > 0.25) continue;
                    const i = (y * GRID + x) * 4;
                    pts.push([u * SIZE, v * SIZE, pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255]);
                }
            }
            const count = pts.length;
            const target = new Float32Array(count * 3);
            const start = new Float32Array(count * 3);
            const pColor = new Float32Array(count * 3);
            const delay = new Float32Array(count);
            const pSize = new Float32Array(count);
            for (let i = 0; i < count; i++) {
                const p = pts[i];
                target.set([p[0], p[1], 0], i * 3);
                pColor.set([p[2], p[3], p[4]], i * 3);
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                const rad = 2.2 + Math.random() * 2.5;
                start.set([
                    rad * Math.sin(phi) * Math.cos(theta),
                    rad * Math.sin(phi) * Math.sin(theta),
                    rad * Math.cos(phi) * 0.6
                ], i * 3);
                delay[i] = Math.min(0.45, Math.hypot(p[0], p[1]) / R * 0.3 + Math.random() * 0.15);
                pSize[i] = 0.8 + Math.random() * 0.6;
            }
            const pGeo = new THREE.BufferGeometry();
            pGeo.setAttribute('position', new THREE.BufferAttribute(target, 3));
            pGeo.setAttribute('aStart', new THREE.BufferAttribute(start, 3));
            pGeo.setAttribute('aColor', new THREE.BufferAttribute(pColor, 3));
            pGeo.setAttribute('aDelay', new THREE.BufferAttribute(delay, 1));
            pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));

            const particleUniforms = {
                uProgress: { value: 0 },
                uTime: { value: 0 },
                uFade: { value: 1 },
                uScale: { value: 1 }
            };
            const particleMat = new THREE.ShaderMaterial({
                uniforms: particleUniforms,
                transparent: true,
                depthTest: false,
                depthWrite: false,
                vertexShader: `
                    attribute vec3 aStart;
                    attribute vec3 aColor;
                    attribute float aDelay;
                    attribute float aSize;
                    uniform float uProgress, uTime, uScale, uFade;
                    varying vec3 vColor;
                    varying float vAlpha;
                    void main() {
                        float t = clamp((uProgress - aDelay) / 0.55, 0.0, 1.0);
                        float e = 1.0 - pow(1.0 - t, 3.0);
                        vec3 p = mix(aStart, position, e);
                        float a = (1.0 - e) * 3.2;
                        p.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xy;
                        p.z += sin(uTime * 2.0 + position.x * 9.0) * 0.06 * (1.0 - e);
                        vec4 mv = modelViewMatrix * vec4(p, 1.0);
                        gl_Position = projectionMatrix * mv;
                        gl_PointSize = aSize * uScale / -mv.z;
                        vColor = mix(vec3(0.4, 0.7, 1.0), aColor, e);
                        vAlpha = uFade * (0.25 + 0.75 * e);
                    }`,
                fragmentShader: `
                    varying vec3 vColor;
                    varying float vAlpha;
                    void main() {
                        float r = length(gl_PointCoord - 0.5);
                        if (r > 0.5) discard;
                        gl_FragColor = vec4(vColor * 1.15, vAlpha * smoothstep(0.5, 0.2, r));
                    }`
            });
            const particles = new THREE.Points(pGeo, particleMat);
            particles.renderOrder = 3;
            root.add(particles);

            /* -- Orbit rings with glowing satellites */
            function makeRing(radius, n, color, tiltX, tiltY) {
                const g = new THREE.Group();
                const pos = new Float32Array(n * 3);
                for (let i = 0; i < n; i++) {
                    const a = (i / n) * Math.PI * 2;
                    const j = radius + (Math.random() - 0.5) * 0.025;
                    pos.set([Math.cos(a) * j, Math.sin(a) * j, (Math.random() - 0.5) * 0.02], i * 3);
                }
                const geo = new THREE.BufferGeometry();
                geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
                const dots = new THREE.Points(geo, new THREE.PointsMaterial({
                    color: color, size: 0.045, transparent: true, opacity: 0.75,
                    depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending
                }));
                const sat = new THREE.Points(
                    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([radius, 0, 0, -radius, 0, 0]), 3)),
                    new THREE.PointsMaterial({
                        color: 0xffffff, size: 0.14, transparent: true, opacity: 0.95,
                        depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending
                    })
                );
                g.add(dots, sat);
                g.rotation.set(tiltX, tiltY, 0);
                g.renderOrder = 4;
                dots.renderOrder = sat.renderOrder = 4;
                root.add(g);
                return g;
            }
            const ringA = makeRing(R * 1.24, 240, 0x38bdf8, 1.15, 0.35);
            const ringB = makeRing(R * 1.38, 260, 0xa855f7, 1.95, -0.5);
            ringA.userData.speed = 0.55;
            ringB.userData.speed = -0.38;

            /* -- Wireframe shell behind the portrait */
            const shell = new THREE.LineSegments(
                new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(R * 1.32, 1)),
                new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.16, depthTest: false })
            );
            shell.renderOrder = 1;
            shell.position.z = -0.25;
            root.add(shell);

            /* -- Sizing */
            function resize() {
                const w = canvas.clientWidth || wrap.clientWidth * 1.3;
                const h = canvas.clientHeight || w;
                renderer.setSize(w, h, false);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                const spacing = SIZE / GRID;
                const pxPerUnitAtOne = (h * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
                particleUniforms.uScale.value = spacing * pxPerUnitAtOne * 1.45;
            }
            resize();
            if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);
            else window.addEventListener('resize', resize);

            wrap.classList.add('is-3d');

            /* -- Interaction */
            let tiltX = 0, tiltY = 0, hoverTarget = 0;
            const mouse = photoUniforms.uMouse.value;
            window.addEventListener('pointermove', e => {
                const r = wrap.getBoundingClientRect();
                const cx = r.left + r.width / 2;
                const cy = r.top + r.height / 2;
                tiltY = THREE.MathUtils.clamp((e.clientX - cx) / window.innerWidth, -0.5, 0.5) * 0.9;
                tiltX = THREE.MathUtils.clamp((e.clientY - cy) / window.innerHeight, -0.5, 0.5) * 0.7;
                const ps = r.width * 0.78;
                const u = (e.clientX - cx) / ps + 0.5;
                const v = 0.5 - (e.clientY - cy) / ps;
                hoverTarget = Math.hypot(u - 0.5, v - 0.5) < 0.6 ? 1 : 0;
                if (hoverTarget) mouse.set(u, v);
            }, { passive: true });
            wrap.addEventListener('pointerleave', () => { hoverTarget = 0; });

            // Click / tap the portrait to replay the assemble effect
            let introStart = -1;
            wrap.addEventListener('click', () => { introStart = clock.getElapsedTime(); });

            /* -- Loop (only while visible) */
            const clock = new THREE.Clock();
            let inView = true;
            let rafId = 0;
            function loop() {
                rafId = 0;
                if (!inView || document.hidden) return;
                rafId = requestAnimationFrame(loop);

                const t = clock.getElapsedTime();
                if (introStart < 0) introStart = t;
                const it = t - introStart;

                const progress = THREE.MathUtils.clamp((it - 0.15) / 2.1, 0, 1);
                const reveal = THREE.MathUtils.clamp((it - 1.9) / 1.3, 0, 1);
                particleUniforms.uProgress.value = progress;
                particleUniforms.uFade.value = 1 - reveal;
                particleUniforms.uTime.value = t;
                particles.visible = reveal < 1;
                photoUniforms.uReveal.value = reveal;
                photoUniforms.uTime.value = t;
                photoUniforms.uHover.value += (hoverTarget - photoUniforms.uHover.value) * 0.08;

                const s = 0.86 + 0.14 * (1 - Math.pow(1 - progress, 3));
                root.scale.setScalar(s);
                root.position.y = Math.sin(t * 1.05) * 0.035;
                root.rotation.y += (tiltY - root.rotation.y) * 0.06;
                root.rotation.x += (tiltX - root.rotation.x) * 0.06;

                ringA.rotation.z = t * ringA.userData.speed;
                ringB.rotation.z = t * ringB.userData.speed;
                shell.rotation.y = t * 0.12;
                shell.rotation.x = t * 0.07;

                renderer.render(scene, camera);
            }
            function kick() { if (!rafId) rafId = requestAnimationFrame(loop); }

            if ('IntersectionObserver' in window) {
                new IntersectionObserver(entries => {
                    inView = entries[0].isIntersecting;
                    if (inView) kick();
                }).observe(wrap);
            }
            document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
            kick();
        }
    })();

    /* ------------------------------------------------------------------- Misc */
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    document.body.classList.add('is-locked');
    onScroll();
    updateTimelineProgress();

    /* ------------------------------------------------------------- Toast system */
    const TOAST_ICONS = {
        success: 'fa-circle-check',
        error: 'fa-circle-xmark',
        warning: 'fa-triangle-exclamation',
        info: 'fa-circle-info'
    };

    function ensureToastStack() {
        let stack = document.getElementById('toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.id = 'toast-stack';
            stack.className = 'toast-stack';
            stack.setAttribute('aria-live', 'polite');
            stack.setAttribute('aria-atomic', 'false');
            document.body.appendChild(stack);
        }
        return stack;
    }

    function dismissToast(toast) {
        if (!toast || toast.classList.contains('is-leaving')) return;
        toast.classList.add('is-leaving');
        setTimeout(() => toast.remove(), 360);
    }

    window.showToast = function showToast(options) {
        const {
            type = 'info',
            title = '',
            message = '',
            duration = 5200
        } = options || {};

        const stack = ensureToastStack();
        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;
        toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

        const icon = TOAST_ICONS[type] || TOAST_ICONS.info;
        toast.innerHTML = `
            <div class="toast__icon" aria-hidden="true"><i class="fa-solid ${icon}"></i></div>
            <div class="toast__body">
                <p class="toast__title"></p>
                <p class="toast__message"></p>
            </div>
            <button type="button" class="toast__close" aria-label="Dismiss notification">
                <i class="fa-solid fa-xmark"></i>
            </button>
            <span class="toast__progress" style="animation-duration:${duration}ms"></span>
        `;

        toast.querySelector('.toast__title').textContent = title;
        toast.querySelector('.toast__message').textContent = message;

        const closeBtn = toast.querySelector('.toast__close');
        closeBtn.addEventListener('click', () => dismissToast(toast));

        stack.appendChild(toast);

        let timer = setTimeout(() => dismissToast(toast), duration);
        toast.addEventListener('mouseenter', () => clearTimeout(timer));
        toast.addEventListener('mouseleave', () => {
            timer = setTimeout(() => dismissToast(toast), 1800);
        });

        return toast;
    };
})();
