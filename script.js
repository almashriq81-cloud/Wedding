(function () {
    'use strict';
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];

    /* ---------- Loader ---------- */
    const loader = $('#loader');
    const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    const domReady = new Promise(r => {
        if (document.readyState === 'complete') r();
        else window.addEventListener('load', r, { once: true });
    });
    Promise.race([Promise.all([fontsReady.catch(() => { }), domReady]), new Promise(r => setTimeout(r, 3000))])
        .then(() => { loader.classList.add('done'); setTimeout(() => loader.remove(), 700); });

    /* ---------- Floating petals ---------- */
    $$('.petals-layer').forEach(layer => {
        const n = window.innerWidth < 500 ? 10 : 14;
        for (let i = 0; i < n; i++) {
            const p = document.createElement('span');
            p.className = 'petal';
            const s = 8 + Math.random() * 10;
            p.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s * .8}px;
        --sway:${(Math.random() * 120 - 60)}px;
        animation-duration:${8 + Math.random() * 9}s;animation-delay:${-Math.random() * 12}s;
        background:radial-gradient(circle at 30% 30%,#fbdde1,${Math.random() < .5 ? '#e8a0ae' : '#d98b9b'});`;
            layer.appendChild(p);
        }
    });

    /* ---------- BOOK OPEN ---------- */
    const book = $('#book'), bookView = $('#bookView'), inviteView = $('#inviteView');
    let opened = false;

    function openBook() {
        if (opened) return;
        opened = true;
        book.classList.add('opening');
        bookView.classList.add('zooming');
        startMusic();
        setTimeout(() => {
            bookView.classList.add('gone');
            inviteView.classList.add('visible');
            inviteView.setAttribute('aria-hidden', 'false');
            document.documentElement.classList.remove('locked');
            document.body.classList.remove('locked');
            window.scrollTo(0, 0);
            startReveals();
            $('#musicBtn').hidden = false;
        }, 1650);
    }
    book.addEventListener('click', openBook);
    book.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBook(); } });

    /* ---------- Letter-by-letter names ---------- */
    function typeReveal(el, text, delay) {
        el.textContent = '';
        [...text].forEach((ch, i) => {
            const s = document.createElement('span');
            s.className = 'ltr';
            s.textContent = ch === ' ' ? '\u00A0' : ch;
            s.style.animationDelay = (delay + i * 55) + 'ms';
            el.appendChild(s);
        });
    }

    /* ---------- Section reveals ---------- */
    function startReveals() {
        typeReveal($('#brideName'), 'Dr. Sana Ijaz', 200);
        typeReveal($('#groomName'), 'Zeeshan Javed Guraya', 1000);
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: 0.18 });
        $$('.reveal').forEach(el => io.observe(el));
    }

    /* ---------- PULL TO REVEAL ---------- */
    const tassel = $('#tassel'), paper = $('#scrollPaper'), saveSec = $('#saveDateSection');
    const MIN = 34, MAX = 260;
    let curH = MIN, dragging = false, moved = false, startY = 0, startH = 0, revealed = false;

    function setH(h) {
        curH = h;
        paper.style.height = h + 'px';
        tassel.style.top = (h + 2) + 'px';
    }
    tassel.addEventListener('pointerdown', e => {
        dragging = true; moved = false; startY = e.clientY; startH = curH;
        tassel.setPointerCapture(e.pointerId); e.preventDefault();
    });
    tassel.addEventListener('pointermove', e => {
        if (!dragging) return;
        const dy = e.clientY - startY;
        if (Math.abs(dy) > 5) moved = true;
        setH(Math.max(MIN, Math.min(MAX, startH + dy)));
    });
    ['pointerup', 'pointercancel'].forEach(ev => tassel.addEventListener(ev, () => {
        if (!dragging) return;
        dragging = false;
        if (!moved) { revealed ? (revealed = false, setH(MIN), saveSec.classList.remove('revealed')) : doReveal(); return; }
        if (curH > MAX * 0.5) doReveal(); else setH(MIN);
    }));

    function doReveal() {
        if (revealed) return;
        revealed = true;
        setH(MAX);
        saveSec.classList.add('revealed');
        burst();
        $('#countdown').hidden = false;
        $('#calBtn').hidden = false;
        tick();
    }

    function burst() {
        const zone = $('#burstZone'); if (!zone) return;
        const cols = ['#D4AF65', '#8B1E35', '#F6C9CF', '#E8A0AE', '#ffffff'];
        for (let i = 0; i < 26; i++) {
            const c = document.createElement('i');
            c.className = 'confetti';
            c.style.background = cols[i % cols.length];
            c.style.left = (42 + Math.random() * 16) + '%';
            c.style.setProperty('--dx', (Math.random() * 300 - 150) + 'px');
            c.style.setProperty('--dy', (50 + Math.random() * 170) + 'px');
            c.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
            c.style.animationDelay = (Math.random() * 0.15) + 's';
            zone.appendChild(c);
            setTimeout(() => c.remove(), 1500);
        }
    }

    /* ---------- COUNTDOWN ---------- */
    const TARGET = Date.parse('2027-01-20T12:00:00+05:00');
    const cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
    function tick() {
        const diff = TARGET - Date.now();
        if (diff <= 0) {
            $('#countdown').hidden = true;
            $('#cdDone').hidden = false;
            return;
        }
        cd.d.textContent = Math.floor(diff / 864e5);
        cd.h.textContent = String(Math.floor(diff / 36e5) % 24).padStart(2, '0');
        cd.m.textContent = String(Math.floor(diff / 6e4) % 60).padStart(2, '0');
        cd.s.textContent = String(Math.floor(diff / 1e3) % 60).padStart(2, '0');
    }
    setInterval(tick, 1000);

    /* ---------- ADD TO CALENDAR ---------- */
    $('#calBtn').addEventListener('click', () => {
        const ics = [
            'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SanaZeeshan//Baraat//EN', 'CALSCALE:GREGORIAN',
            'BEGIN:VEVENT',
            'UID:baraat-sana-zeeshan-2027@wedding-invite',
            'DTSTAMP:20260101T000000Z',
            'DTSTART:20270120T070000Z',
            'DTEND:20270120T080000Z',
            'SUMMARY:Baraat — Dr. Sana Ijaz & Zeeshan Javed Guraya',
            'LOCATION:Mughal Azam Marquee\\, Near THQ Hospital\\, Mian Channu\\, Pakistan',
            'DESCRIPTION:Arrival of Baraat at 12:00 PM. Wednesday\\, 20 January 2027.',
            'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        a.download = 'baraat-sana-zeeshan.ics';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });

    /* ---------- COPY ADDRESS ---------- */
    const ADDRESS = 'Mughal Azam Marquee, Near THQ Hospital, Mian Channu, Pakistan';
    $('#copyBtn').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(ADDRESS);
        } catch {
            const t = document.createElement('textarea');
            t.value = ADDRESS; document.body.appendChild(t); t.select();
            document.execCommand('copy'); t.remove();
        }
        const ok = $('#copyOk');
        ok.hidden = false; setTimeout(() => (ok.hidden = true), 2200);
    });

    /* ---------- MUSIC ---------- */
    const audio = $('#song'), musicBtn = $('#musicBtn');
    let playing = false, audioFailed = false;
    audio.addEventListener('error', () => { audioFailed = true; musicBtn.hidden = true; });

    function fadeUp() {
        const iv = setInterval(() => {
            audio.volume = Math.min(0.45, audio.volume + 0.03);
            if (audio.volume >= 0.45) clearInterval(iv);
        }, 90);
    }
    function startMusic() {
        if (audioFailed) return;
        audio.volume = 0;
        audio.play().then(() => { playing = true; musicBtn.classList.add('on'); fadeUp(); })
            .catch(() => { });
    }
    musicBtn.addEventListener('click', () => {
        if (audioFailed) return;
        if (playing) { audio.pause(); playing = false; musicBtn.classList.remove('on'); }
        else { audio.play().then(() => { playing = true; musicBtn.classList.add('on'); fadeUp(); }).catch(() => { }); }
    });
})();