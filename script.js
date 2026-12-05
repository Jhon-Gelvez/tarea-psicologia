const $ = s => document.querySelector(s);
        $('#seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#seg button').forEach(x => x.classList.toggle('on', x === b)); $('#v-fotos').hidden = b.dataset.v !== 'fotos'; $('#v-dig').hidden = b.dataset.v !== 'dig' });
        const Q = [
            ["Una vecina nota que la tienda de la esquina cerró y la calle quedó sin luz; de inmediato cambia su ruta a casa.", "Percepción", "La percepción detecta la señal de riesgo; la motivación (protección) y la inteligencia (elegir otra ruta) completan la respuesta."],
            ["Tras dos fracasos, un estudiante sigue estudiando por las noches porque quiere ser psicólogo.", "Motivación", "La motivación aporta dirección y persistencia; la percepción de avances y el razonamiento sobre estrategias la sostienen."],
            ["Un grupo comunitario analiza datos de un barrio y diseña un plan para reducir conflictos entre vecinos.", "Inteligencia", "La inteligencia sintetiza y planifica, pero depende de datos bien percibidos y de la energía motivacional del grupo."],
            ["Durante una asamblea, una psicóloga distingue tonos de voz y posturas para entender quién está más afectado.", "Percepción", "Es captación y atribución de sentido; luego la motivación empática y el análisis guían su intervención."]];
        let hits = 0; const qz = $('#quiz');
        Q.forEach((q, i) => {
            const d = document.createElement('div'); d.className = 'q'; d.innerHTML = `<p><b>Caso ${i + 1}.</b> ${q[0]}</p><div class="opts">${['Percepción', 'Motivación', 'Inteligencia'].map(o => `<button>${o}</button>`).join('')}</div><div class="fb"></div>`;
            let done = false; d.querySelector('.opts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ok = b.textContent === q[1]; d.querySelectorAll('button').forEach(x => x.classList.remove('no')); if (ok) { b.classList.add('ok'); d.querySelector('.fb').textContent = '✅ ' + q[2]; if (!done) { hits++; done = true; $('#score').textContent = `Aciertos: ${hits} / 4` } } else { b.classList.add('no'); d.querySelector('.fb').textContent = 'Intenta de nuevo: piensa qué proceso inicia o lidera la situación.' } }); qz.appendChild(d)
        });
        $('#vbtn').onclick = () => { const m = $('#vurl').value.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); $('#vbox').innerHTML = m ? `<iframe src="https://www.youtube.com/embed/${m[1]}" allowfullscreen title="Video"></iframe>` : '<p>Enlace no válido.</p>' };
        $('#theme').onclick = () => { const r = document.documentElement, d = getComputedStyle(r).getPropertyValue('--bg').trim() === '#0e1724'; r.dataset.theme = d ? 'light' : 'dark' };
        const L = [...document.querySelectorAll('aside a')]; const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) L.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)) }), { rootMargin: '-20% 0px -70% 0px' }); document.querySelectorAll('main h2').forEach(h => io.observe(h));
    
