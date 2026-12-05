const $ = s => document.querySelector(s);

/* ---------- Reflexión: manuscrito / texto ---------- */
$('#seg').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    document.querySelectorAll('#seg button').forEach(x => x.classList.toggle('on', x === b));
    $('#v-fotos').hidden = b.dataset.v !== 'fotos';
    $('#v-dig').hidden = b.dataset.v !== 'dig';
});

/* ---------- Video guía: reproductor inline + modal ---------- */
(() => {
    const modal = $('#vmodal');
    const modalVideo = $('#vmodal-video');
    const mainVideo = $('#main-video');
    if (!modal || !modalVideo) return;

    let closing = false;

    function openVideoModal() {
        if (modal.open || closing) return;
        if (mainVideo) mainVideo.pause();
        modal.classList.remove('closing');
        modal.showModal();
        document.body.classList.add('vid-locked');
        modalVideo.currentTime = 0;
        const playing = modalVideo.play();
        if (playing && playing.catch) playing.catch(() => { });
    }

    function closeVideoModal() {
        if (!modal.open || closing) return;
        closing = true;
        modal.classList.add('closing');
        setTimeout(() => {
            modal.close();
            modal.classList.remove('closing');
            closing = false;
        }, 180);
    }

    document.querySelectorAll('[data-video-open]').forEach(btn => {
        btn.addEventListener('click', openVideoModal);
    });

    const closeBtn = modal.querySelector('.vid-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeVideoModal);

    modal.addEventListener('click', e => {
        if (e.target === modal) closeVideoModal();
    });

    modal.addEventListener('cancel', e => {
        e.preventDefault();
        closeVideoModal();
    });

    modal.addEventListener('close', () => {
        document.body.classList.remove('vid-locked');
        modalVideo.pause();
        modalVideo.currentTime = 0;
    });
})();

/* ---------- Tema ---------- */
$('#theme').onclick = () => {
    const r = document.documentElement;
    const d = getComputedStyle(r).getPropertyValue('--bg').trim() === '#0e1724';
    r.dataset.theme = d ? 'light' : 'dark';
};

/* ---------- Scrollspy ---------- */
const L = [...document.querySelectorAll('aside a')];
const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) L.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-20% 0px -70% 0px' });
document.querySelectorAll('main h2').forEach(h => io.observe(h));

/* ============================================================
   Trivia «¿Quién lidera el momento?»
   ============================================================ */
(() => {

    /* ---------- Confeti (canvas propio, funciona sin internet) ---------- */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const confetti = (() => {
        const canvas = document.createElement('canvas');
        canvas.className = 'confetti-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        const COLORS = ['#f26a2a', '#ffbe3d', '#2f7ad1', '#52d6a3', '#b9a6ff', '#ff7b9c', '#7fd8ff'];
        let width = 0, height = 0, particles = [], rafId = 0, last = 0;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        window.addEventListener('resize', resize);
        resize();

        function spawn(x, y, opts = {}) {
            const count = opts.count || 30;
            const angle = (opts.angle ?? -90) * Math.PI / 180;
            const spread = (opts.spread ?? 60) * Math.PI / 180;
            const power = opts.power || [5, 11];
            for (let i = 0; i < count; i++) {
                const a = angle + (Math.random() - .5) * spread;
                const speed = power[0] + Math.random() * (power[1] - power[0]);
                const kind = Math.random();
                particles.push({
                    x, y,
                    vx: Math.cos(a) * speed,
                    vy: Math.sin(a) * speed,
                    size: 5 + Math.random() * 7,
                    color: COLORS[(Math.random() * COLORS.length) | 0],
                    rot: Math.random() * Math.PI * 2,
                    spin: (Math.random() - .5) * .32,
                    tilt: Math.random() * Math.PI,
                    tiltSpin: .04 + Math.random() * .09,
                    shape: kind < .22 ? 'circle' : kind < .55 ? 'ribbon' : 'rect'
                });
            }
            start();
        }

        function start() {
            if (rafId) return;
            last = performance.now();
            rafId = requestAnimationFrame(frame);
        }

        function frame(now) {
            const dt = Math.min((now - last) / 16.667, 2.2);
            last = now;
            ctx.clearRect(0, 0, width, height);

            particles = particles.filter(p => {
                p.vx *= Math.pow(.985, dt);
                p.vy = p.vy * Math.pow(.985, dt) + .23 * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rot += p.spin * dt;
                p.tilt += p.tiltSpin * dt;
                if (p.y > height + 50 || p.x < -70 || p.x > width + 70) return false;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.scale(Math.cos(p.tilt), 1);
                ctx.globalAlpha = Math.max(0, Math.min(1, (height + 50 - p.y) / 90));
                ctx.fillStyle = p.color;
                if (p.shape === 'circle') {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * .4, 0, Math.PI * 2);
                    ctx.fill();
                } else if (p.shape === 'ribbon') {
                    ctx.fillRect(-p.size * .5, -p.size * .16, p.size, p.size * .32);
                } else {
                    ctx.fillRect(-p.size * .5, -p.size * .34, p.size, p.size * .68);
                }
                ctx.restore();
                return true;
            });

            if (particles.length) {
                rafId = requestAnimationFrame(frame);
            } else {
                rafId = 0;
                ctx.clearRect(0, 0, width, height);
            }
        }

        function celebrate(x, y) {
            if (reduceMotion.matches) return;
            spawn(x, y, { count: 44, angle: -90, spread: 100, power: [6, 14] });
            spawn(0, height * .78, { count: 38, angle: -62, spread: 30, power: [9, 15] });
            spawn(width, height * .78, { count: 38, angle: -118, spread: 30, power: [9, 15] });
        }

        function rain(big = false) {
            if (reduceMotion.matches) return;
            const total = big ? 100 : 55;
            for (let i = 0; i < total; i++) {
                spawn(
                    Math.random() * width,
                    -20 - Math.random() * height * .45,
                    { count: 1, angle: 90, spread: 24, power: [1, 4] }
                );
            }
        }

        return { celebrate, rain };
    })();

    /* ---------- Datos ---------- */
    const PROC = {
        'Percepción': { icon: '👁️', color: '#2f7ad1', tag: 'Proceso básico · captar' },
        'Motivación': { icon: '⚡', color: '#f26a2a', tag: 'Proceso activador · impulsar' },
        'Inteligencia': { icon: '🧠', color: '#159570', tag: 'Proceso superior · resolver' }
    };
    const OPTS = Object.keys(PROC);

    const QUESTIONS = [
        {
            text: 'Una vecina nota que la tienda de la esquina cerró y la calle quedó sin luz; de inmediato cambia su ruta a casa.',
            answer: 'Percepción',
            hint: 'Fíjate en el primer dato que entra por los sentidos.',
            exp: 'La percepción detecta la señal de riesgo; la motivación (protección) y la inteligencia (elegir otra ruta) completan la respuesta.'
        },
        {
            text: 'Tras dos fracasos, un estudiante sigue estudiando por las noches porque quiere ser psicólogo.',
            answer: 'Motivación',
            hint: '¿Qué proceso sostiene el esfuerzo aunque todavía no haya resultados?',
            exp: 'La motivación aporta dirección y persistencia; la percepción de avances y el razonamiento sobre estrategias la sostienen.'
        },
        {
            text: 'Un grupo comunitario analiza datos de un barrio y diseña un plan para reducir conflictos entre vecinos.',
            answer: 'Inteligencia',
            hint: '¿Qué proceso organiza los datos y diseña un plan?',
            exp: 'La inteligencia sintetiza y planifica, pero depende de datos bien percibidos y de la energía motivacional del grupo.'
        },
        {
            text: 'Durante una asamblea, una psicóloga distingue tonos de voz y posturas para entender quién está más afectado.',
            answer: 'Percepción',
            hint: 'La psicóloga aún no interviene: está captando señales.',
            exp: 'Es captación y atribución de sentido; luego la motivación empática y el análisis guían su intervención.'
        }
    ];

    const TOTAL = QUESTIONS.length;
    const quizEl = $('#quiz');
    const stepsEl = $('#tsteps');
    const scoreEl = $('#score');
    const resetBtn = $('#treset');
    const SAVE_KEY = 'quien-lidera-trivia-v1';

    let step = -1;
    let hits = 0;
    let wrongFirst = new Set();
    let solved = new Set();
    let locked = false;
    let transitioning = false;
    let cardEl = null;

    stepsEl.innerHTML = QUESTIONS.map((_, i) => `<span class="tstep" data-i="${i}" aria-hidden="true"></span>`).join('');
    const stepEls = [...stepsEl.children];

    /* ---------- Progreso guardado ---------- */
    function saveGame(phase, extra = {}) {
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify({
                phase,
                step,
                solved: [...solved],
                wrong: [...wrongFirst],
                flipped: extra.flipped === true
            }));
        } catch (e) { /* almacenamiento no disponible */ }
    }

    function loadGame() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return null;
            const data = JSON.parse(raw);
            return data && (data.phase === 'quiz' || data.phase === 'end') ? data : null;
        } catch (e) {
            return null;
        }
    }

    function clearGame() {
        try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* noop */ }
    }

    function restoreGame(data) {
        const cleanSet = value => new Set(
            (Array.isArray(value) ? value : []).filter(n => Number.isInteger(n) && n >= 0 && n < TOTAL)
        );
        solved = cleanSet(data.solved);
        wrongFirst = cleanSet(data.wrong);
        hits = [...solved].filter(i => !wrongFirst.has(i)).length;

        if (data.phase === 'end') {
            step = TOTAL;
            paintHUD();
            renderEnd(true);
            return;
        }

        step = Number.isInteger(data.step) ? Math.max(0, Math.min(data.step, TOTAL - 1)) : 0;
        paintHUD();
        renderQuestion(step, { flipped: data.flipped === true && solved.has(step) });
    }

    /* ---------- HUD ---------- */
    function paintHUD() {
        stepEls.forEach((el, i) => {
            el.classList.toggle('done', i < step || step === TOTAL);
            el.classList.toggle('active', i === step);
        });
        scoreEl.innerHTML = `<span class="tscore-ico" aria-hidden="true">🏆</span><span class="tscore-txt"><b>${hits}</b> / ${TOTAL}</span>`;
        resetBtn.hidden = step < 0;
    }

    function bumpScore() {
        scoreEl.classList.remove('bump');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('bump');
    }

    function resetState() {
        hits = 0;
        wrongFirst = new Set();
        solved = new Set();
        locked = false;
        transitioning = false;
        cardEl = null;
    }

    /* ---------- Pantalla de inicio ---------- */
    function renderStart() {
        resetState();
        step = -1;
        paintHUD();
        quizEl.innerHTML = `
            <div class="tstart">
                <div class="tstart-orbit" aria-hidden="true">
                    <span class="torbit o1">👁️</span>
                    <span class="torbit o2">⚡</span>
                    <span class="torbit o3">🧠</span>
                    <span class="tstart-core"><span>?</span></span>
                </div>
                <p class="tstart-kicker">Trivia · 4 casos</p>
                <h3 class="tstart-title">¿Quién lidera el momento?</h3>
                <p class="tstart-sub">Lee cada situación, elige el proceso que toma el mando y gira la tarjeta para descubrir por qué. Acierta al primer intento y llena el marcador.</p>
                <button class="tstart-btn" type="button">▶&nbsp; Empezar la trivia</button>
                <p class="tstart-note">Solo el primer intento suma acierto · También puedes usar las teclas 1, 2 y 3</p>
            </div>`;

        quizEl.querySelector('.tstart-btn').addEventListener('click', () => {
            const start = quizEl.querySelector('.tstart');
            if (start.classList.contains('leave')) return;
            hits = 0;
            wrongFirst = new Set();
            solved = new Set();
            step = 0;
            paintHUD();
            saveGame('quiz');
            start.classList.add('leave');
            setTimeout(() => { if (start.isConnected) renderQuestion(0); }, 260);
        });
    }

    /* ---------- Tarjeta de pregunta ---------- */
    function renderQuestion(i, opts = {}) {
        const q = QUESTIONS[i];
        const meta = PROC[q.answer];
        const isLast = i === TOTAL - 1;

        locked = true;
        transitioning = false;
        paintHUD();

        const card = document.createElement('div');
        card.className = 'tcard is-enter';
        card.innerHTML = `
            <div class="tcard-inner">
                <div class="tface tfront">
                    <div class="tmeta">
                        <span class="tkase">Caso ${i + 1} de ${TOTAL}</span>
                        <span class="tmeta-line"></span>
                        <span class="tmeta-hint">¿Quién lidera?</span>
                    </div>
                    <p class="tq">${q.text}</p>
                    <div class="topts" role="group" aria-label="Elige el proceso que lidera la situación">
                        ${OPTS.map((o, k) => `
                            <button class="topt" type="button" data-opt="${o}" style="--oc:${PROC[o].color}">
                                <span class="tkbd" aria-hidden="true">${k + 1}</span>
                                <span class="topt-ico" aria-hidden="true">${PROC[o].icon}</span>
                                <span class="topt-lbl">${o}</span>
                                <span class="topt-arrow" aria-hidden="true">→</span>
                            </button>`).join('')}
                    </div>
                    <p class="thint" role="status" aria-live="polite"></p>
                </div>

                <div class="tface tback" style="--ac:${meta.color}">
                    <div class="tres">
                        <span class="tres-ico" aria-hidden="true">${meta.icon}</span>
                        <div>
                            <span class="tres-kick">✅ ¡Correcto! Lidera</span>
                            <h3 class="tres-name">${q.answer}</h3>
                            <span class="tres-sub">${meta.tag}</span>
                        </div>
                    </div>
                    <p class="texp">${q.exp}</p>
                    <div class="tchips" aria-label="Procesos que participan">
                        ${OPTS.map(o => `<span class="tchip ${o === q.answer ? 'lead' : ''}">${PROC[o].icon} ${o}</span>`).join('')}
                    </div>
                    <button class="tnext" type="button">${isLast ? 'Ver resultados' : 'Siguiente caso'} <span class="tnext-arrow" aria-hidden="true">→</span></button>
                </div>
            </div>`;

        quizEl.replaceChildren(card);
        cardEl = card;
        void card.offsetWidth;
        requestAnimationFrame(() => card.classList.remove('is-enter'));

        card.querySelector('.topts').addEventListener('click', e => {
            const btn = e.target.closest('.topt');
            if (!btn || locked || btn.disabled) return;
            choose(btn, q, i, card);
        });

        card.querySelector('.tnext').addEventListener('click', () => {
            if (transitioning) return;
            goNext(i, card);
        });

        if (opts.flipped) {
            markSolved(card, q);
            setTimeout(() => {
                if (!card.isConnected) return;
                card.classList.add('flipped');
                setTimeout(() => {
                    if (card.isConnected) card.classList.add('ready');
                }, 950);
            }, 300);
        } else {
            if (wrongFirst.has(i)) {
                const hint = card.querySelector('.thint');
                hint.innerHTML = `<b>💡 Pista:</b> ${q.hint}`;
                hint.classList.add('show');
            }
            setTimeout(() => { if (card.isConnected) locked = false; }, 450);
        }
    }

    function markSolved(card, q) {
        card.querySelectorAll('.topt').forEach(b => {
            b.disabled = true;
            if (b.dataset.opt === q.answer) {
                b.classList.add('ok');
                b.querySelector('.topt-arrow').textContent = '✓';
            } else {
                b.classList.add('dim');
            }
        });
        const hint = card.querySelector('.thint');
        if (hint) hint.classList.remove('show');
    }

    function choose(btn, q, index, card) {
        /* Respuesta incorrecta: pista y reintento, sin girar la tarjeta */
        if (btn.dataset.opt !== q.answer) {
            wrongFirst.add(index);
            btn.classList.add('no');
            btn.disabled = true;

            card.classList.remove('shake');
            void card.offsetWidth;
            card.classList.add('shake');

            const hint = card.querySelector('.thint');
            hint.innerHTML = `<b>💡 Pista:</b> ${q.hint}`;
            hint.classList.add('show');
            saveGame('quiz');
            return;
        }

        /* Respuesta correcta: se bloquea y la tarjeta gira */
        locked = true;
        const rect = btn.getBoundingClientRect();
        const isNew = !solved.has(index);

        solved.add(index);
        markSolved(card, q);

        if (isNew && !wrongFirst.has(index)) {
            hits++;
            bumpScore();
        }
        paintHUD();
        saveGame('quiz', { flipped: true });

        setTimeout(() => {
            if (!card.isConnected) return;
            card.classList.add('flipped');
            confetti.celebrate(rect.left + rect.width / 2, rect.top + rect.height / 2);
            setTimeout(() => {
                if (!card.isConnected) return;
                card.classList.add('ready');
                const next = card.querySelector('.tnext');
                if (next) next.focus({ preventScroll: true });
            }, 950);
        }, 280);
    }

    function goNext(i, card) {
        transitioning = true;
        card.classList.add('leave');

        setTimeout(() => {
            if (!card.isConnected) return;
            const last = i === TOTAL - 1;
            if (last) {
                step = TOTAL;
                saveGame('end');
                paintHUD();
                renderEnd();
            } else {
                step = i + 1;
                saveGame('quiz');
                paintHUD();
                renderQuestion(i + 1);
            }
        }, 380);
    }

    /* ---------- Pantalla final ---------- */
    function renderEnd(quiet = false) {
        cardEl = null;
        locked = false;

        const emoji = hits >= 3 ? '🏆' : hits === 2 ? '🎓' : '🌱';
        const title = hits === 4 ? '¡Nivel experto!'
            : hits === 3 ? '¡Muy cerca del 4/4!'
                : hits === 2 ? '¡Buen ojo clínico!'
                    : '¡Sigue explorando!';
        const msg = hits === 4
            ? 'Percibes, te motivas y resuelves como un psicólogo en acción. Los tres procesos dialogan en cada caso.'
            : hits === 3
                ? 'Tienes muy claro qué proceso lidera. Repasa el caso que se te escapó para completar la tríada.'
                : hits === 2
                    ? 'Buen ojo clínico. Recuerda que percibir, motivarse y resolver forman un sistema: ninguno actúa solo.'
                    : 'Los tres procesos actúan juntos. Vuelve a intentarlo y observa cómo se encadenan en cada situación.';

        quizEl.innerHTML = `
            <div class="tend">
                <div class="tend-badge" aria-hidden="true">${emoji}</div>
                <p class="tstart-kicker">Reto completado</p>
                <h3 class="tend-title">${title}</h3>
                <p class="tend-score"><b>${hits}</b> aciertos de ${TOTAL}</p>
                <div class="tstars" aria-hidden="true">
                    ${QUESTIONS.map((_, i) => `<span class="tstar ${i < hits ? 'on' : ''}" style="--sd:${.12 * i}s">⭐</span>`).join('')}
                </div>
                <p class="tend-msg">${msg}</p>
                <button class="tstart-btn" type="button">↻&nbsp; Jugar de nuevo</button>
            </div>`;

        quizEl.querySelector('.tstart-btn').addEventListener('click', () => {
            const end = quizEl.querySelector('.tend');
            if (end.dataset.leaving) return;
            end.dataset.leaving = '1';
            step = 0;
            hits = 0;
            wrongFirst = new Set();
            solved = new Set();
            paintHUD();
            saveGame('quiz');
            end.style.transition = 'opacity .28s ease, transform .28s ease';
            end.style.opacity = '0';
            end.style.transform = 'scale(.97) translateY(-8px)';
            setTimeout(() => { if (end.isConnected) renderQuestion(0); }, 260);
        });

        if (!quiet) {
            setTimeout(() => confetti.rain(hits >= 3), 350);
            if (hits === 4) setTimeout(() => confetti.rain(true), 900);
        }
    }

    /* ---------- Teclado: 1, 2 y 3 ---------- */
    document.addEventListener('keydown', e => {
        if (!cardEl || !cardEl.isConnected || locked) return;
        if (e.key !== '1' && e.key !== '2' && e.key !== '3') return;
        const btn = cardEl.querySelectorAll('.topt')[Number(e.key) - 1];
        if (btn && !btn.disabled) {
            e.preventDefault();
            btn.click();
        }
    });

    /* ---------- Reiniciar y arranque con progreso guardado ---------- */
    resetBtn.addEventListener('click', () => {
        if (step < 0) return;
        if (!window.confirm('¿Reiniciar la trivia? Se borrará el progreso guardado.')) return;
        clearGame();
        renderStart();
    });

    const savedGame = loadGame();
    if (savedGame) restoreGame(savedGame);
    else renderStart();
})();
