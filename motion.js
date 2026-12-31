// Everything that moves. One loop drives the waves, the boat, the timeline and the lines behind the page.
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, still = () => root.classList.contains('still');
  const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Sky ---------- */
  const clock = $('#clock'), sun = $('#sun'), sea = $('.sea'), glint = $('.glint');
  const tampa = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: 'America/New_York' });
  const now = () => { const p = Object.fromEntries(tampa.formatToParts(new Date()).map(p => [p.type, +p.value])); return p.hour + p.minute / 60; };
  const skyAt = h => h < 6 || h >= 20 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk';
  let hour = now(), picked = false;
  // The sun crosses the bay from 5 AM on the left to 11 PM on the right; after 8 PM it is the moon.
  const place = () => {
    const w = sea.clientWidth, size = sun.querySelector('i').offsetWidth, h = clamp(hour < 5 ? 23 : hour, 5, 23), p = (h - 5) / 18;
    const x = w * (.09 + p * .82), up = h < 20 ? Math.sin(clamp((h - 5.4) / 14.4, 0, 1) * Math.PI) * 78 : (h - 20) / 3 * 66, rise = w < 761 ? up * .4 : up;
    sun.style.transform = `translate(${(x - size / 2).toFixed(1)}px,${(-34 - rise).toFixed(1)}px)`;
    sun.classList.toggle('flip', p > .55); glint.style.transform = `translateX(${x.toFixed(1)}px)`;
    const m = Math.round(hour * 60) % 1440, hh = m / 60 | 0;
    clock.textContent = `${hh % 12 || 12}:${String(m % 60).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'} in Tampa`;
    sun.setAttribute('aria-valuenow', h.toFixed(1)); sun.setAttribute('aria-valuetext', clock.textContent);
  };
  const setHour = h => { picked = true; hour = clamp(h, 5, 23); root.dataset.sky = skyAt(hour); place(); };
  place(); setInterval(() => { if (!picked) { hour = now(); root.dataset.sky = skyAt(hour); place(); } }, 20000);
  let grab = null;
  sun.onpointerdown = e => { grab = e.clientX - sun.querySelector('i').getBoundingClientRect().left - sun.querySelector('i').offsetWidth / 2; sun.setPointerCapture(e.pointerId); sun.classList.add('held'); };
  sun.onpointermove = e => { if (grab !== null) setHour(5 + ((e.clientX - grab) / sea.clientWidth - .09) / .82 * 18); };
  sun.onpointerup = sun.onpointercancel = () => { grab = null; sun.classList.remove('held'); };
  sun.onkeydown = e => {
    const step = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5, PageUp: 3, PageDown: -3 }[e.key];
    if (step) { e.preventDefault(); setHour((hour < 5 ? 23 : hour) + step); }
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); setHour(e.key === 'Home' ? 5 : 23); }
  };
  addEventListener('resize', place);
  addEventListener('sky', e => {
    if (e.detail === 'storm') { picked = true; root.dataset.sky = 'storm'; } else setHour({ dawn: 7, day: 12.5, dusk: 18.5, night: 22 }[e.detail]);
  });
  $('.stars').innerHTML = Array.from({ length: 70 }, () => `<circle cx="${rand(0, 100)}%" cy="${rand(0, 100)}%" r="${rand(.5, 1.7)}" opacity="${rand(.3, 1)}"/>`).join('');

  /* ---------- Page pieces ---------- */
  const risers = $$('main h2, .line article > *, .lead article, .demo, .site, .grid article, .edu > div, .ways > div, .risk, .close > *');
  risers.forEach(e => e.classList.add('rise'));
  const count = b => {
    const m = b.textContent.match(/^(\$?)([\d.]+)(.*)$/), end = +m[2], dp = (m[2].split('.')[1] || '').length, t0 = performance.now();
    const step = t => {
      const p = clamp((t - t0) / 1100, 0, 1);
      b.textContent = m[1] + (end * (1 - (1 - p) ** 3)).toFixed(dp) + m[3];
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    e.target.classList.add('in');
    if (!still()) (e.target.matches('.fig') ? [e.target] : [...e.target.querySelectorAll('.fig')]).forEach(f => count(f.querySelector('b')));
  }), { threshold: .12 });
  risers.forEach(e => seen.observe(e));

  /* ---------- Layout numbers, refreshed on resize ---------- */
  const cv = $('#flow'), g = cv.getContext('2d'), hero = $('.hero'), line = $('.line'), track = $('.track i'), boat = $('.boat'),
    near = $('.near path'), far = $('.far path'), gauge = $('#gauge'), bar = gauge.querySelector('s'), stops = $$('.line article'), photo = $('.intro img');
  let W, H, heroH, lineTop, lineH, boatX, pageH, stopY, milY, endY;
  const top = e => e.getBoundingClientRect().top + scrollY;
  const measure = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    heroH = hero.offsetHeight; lineTop = top(line); lineH = line.offsetHeight; boatX = line.getBoundingClientRect().left + 32;
    milY = top($('#mil')); endY = top($('#skills')); pageH = root.scrollHeight; stopY = stops.map(a => top(a) - lineTop + 48);
  };
  const mouse = { x: -999, y: -999, on: false };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === 'mouse'; }, { passive: true });
  root.addEventListener('pointerleave', () => { mouse.on = false; });

  /* ---------- Bay and boat ---------- */
  let rough = 1, born = null;
  const wave = (x, t, k) => (Math.sin(x * .0052 + t * .9 + k) * 7 + Math.sin(x * .0113 - t * 1.25 + k * 2) * 4) * rough;
  const surface = (el, base, t, k, h) => {
    let d = '';
    for (let i = 0; i <= 36; i++) d += `${i ? 'L' : 'M'}${i * 40} ${(base + wave(i / 36 * W, t, k)).toFixed(1)}`;
    el.setAttribute('d', `${d}V${h}H0Z`);
  };
  const drawSurface = (t, dt) => {
    rough += ((root.dataset.sky === 'storm' ? 1.7 : 1) - rough) * Math.min(1, dt);
    surface(far, 34, t * .8, 2, 90); surface(near, 24, t, 0, 70);
    const e = 1 - (1 - clamp((t - born) / 1.8, 0, 1)) ** 3;
    boat.style.transform = `translate(${(e - 1) * 460}px,${wave(boatX + 180, t, 0) * .75}px) rotate(${(Math.sin(t * 1.1) * 1.1 * rough * rough + (1 - e) * -5).toFixed(2)}deg)`;
  };

  /* ---------- Lines behind the page: the bay's waves, carried on. They part around the cursor. ---------- */
  const rows = 13, push = { x: 0, y: 0, k: 0 };
  const drawFlow = (t, dt) => {
    g.clearRect(0, 0, W, H);
    const edge = heroH - scrollY;
    if (edge > H) return;
    push.k += ((mouse.on ? 1 : 0) - push.k) * Math.min(1, dt * 4);
    push.x += (mouse.x - push.x) * Math.min(1, dt * 7); push.y += (mouse.y - push.y) * Math.min(1, dt * 7);
    g.lineWidth = 1.2;
    const gap = H / (rows - 2), shift = (scrollY * .25) % gap, first = Math.floor(scrollY * .25 / gap);
    for (let i = 0; i <= rows; i++) {
      const n = i + first, base = i * gap - shift, hot = n % 6 === 0;
      if (base < edge - 60) continue;
      g.strokeStyle = hot ? '#ff9a75' : '#9fdadb';
      g.globalAlpha = (hot ? .24 : .11) * clamp((base - edge) / 160, 0, 1);
      g.beginPath();
      for (let x = -20; x <= W + 24; x += 24) {
        const y = base + Math.sin(x * .0042 + t * .32 + n * .55) * 22 + Math.sin(x * .0105 - t * .24 + n * 1.3) * 9 + Math.sin(x * .023 + t * .4 + n * 2.1) * 3;
        const dx = x - push.x, dy = y - push.y, near = Math.exp(-(dx * dx + dy * dy) / 16000) * push.k;
        g.lineTo(x, y + (dy < 0 ? -1 : 1) * near * 34);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  };

  /* ---------- Submarine: its light finds things and labels them, like the UF lab's detector ---------- */
  const sub = { a: Math.PI, show: 0 }, bubbles = [];
  const finds = [['Buoy', .06, .02, .96], ['Anchor', .94, .13, .91], ['Gate', .05, .27, .94], ['Marker', .95, .4, .89], ['Crate', .06, .54, .92], ['Buoy', .94, .68, .95], ['Anchor', .05, .82, .9]].map(([name, x, at, conf]) => ({ name, x, at, conf, glow: 0 }));
  const shapes = {
    Buoy: () => { g.fillStyle = '#ff7a4d'; g.beginPath(); g.arc(0, -4, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-17, -8, 34, 8); g.strokeStyle = '#cfe6e8'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 13); g.lineTo(0, 30); g.stroke(); },
    Anchor: () => { g.strokeStyle = '#c3d6da'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, -20, 5, 0, 7); g.moveTo(0, -14); g.lineTo(0, 22); g.moveTo(-11, -6); g.lineTo(11, -6); g.moveTo(-20, 8); g.quadraticCurveTo(-14, 24, 0, 23); g.quadraticCurveTo(14, 24, 20, 8); g.stroke(); },
    Gate: () => { g.lineWidth = 5; g.strokeStyle = '#ffb59b'; g.beginPath(); g.moveTo(-24, 24); g.lineTo(-24, -20); g.lineTo(0, -20); g.stroke(); g.strokeStyle = '#e9f6f6'; g.beginPath(); g.moveTo(0, -20); g.lineTo(24, -20); g.lineTo(24, 24); g.stroke(); },
    Marker: () => { g.save(); g.rotate(-.5); g.fillStyle = '#ffb347'; g.fillRect(-27, -6, 54, 12); g.fillStyle = '#0c2b36'; g.fillRect(-9, -6, 5, 12); g.fillRect(5, -6, 5, 12); g.restore(); },
    Crate: () => { g.fillStyle = '#b88b5d'; g.fillRect(-20, -18, 40, 36); g.strokeStyle = '#7d5a38'; g.lineWidth = 4; g.strokeRect(-18, -16, 36, 32); g.beginPath(); g.moveTo(-16, 14); g.lineTo(16, -14); g.stroke(); }
  };
  const drawSub = (t, dt) => {
    const want = W > 900 && scrollY + H * .55 > milY && scrollY + H * .25 < endY ? 1 : 0;
    sub.show += (want - sub.show) * (dt ? Math.min(1, dt * 1.8) : 1);
    if (sub.show < .02) return;
    const x = W - 118 + (1 - sub.show) * 320 + Math.sin(t * .4) * 14, y = H * .74 + Math.sin(t * .9) * 10, nose = x - 58;
    const aim = mouse.on ? Math.atan2(mouse.y - y, mouse.x - nose) : Math.PI + Math.sin(t * .5) * .5;
    const turn = Math.atan2(Math.sin(aim - sub.a), Math.cos(aim - sub.a)); sub.a += turn * Math.min(1, dt * 3.5);
    const reach = Math.max(760, W * .95);
    g.save(); g.translate(nose, y); g.rotate(sub.a);
    const beam = g.createLinearGradient(0, 0, reach, 0);
    beam.addColorStop(0, `rgba(255,240,200,${.34 * sub.show})`); beam.addColorStop(.5, `rgba(255,240,200,${.11 * sub.show})`); beam.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = beam; g.beginPath(); g.moveTo(0, -5); g.lineTo(reach, -reach * .17); g.lineTo(reach, reach * .17); g.lineTo(0, 5); g.fill(); g.restore();
    // Things to find sit in the margins, so they never cover the text.
    if (W > 1300) for (const f of finds) {
      const fx = f.x * W, fy = milY + f.at * (endY - milY) + 120 - scrollY + Math.sin(t * .8 + f.at * 20) * 6;
      if (fy < -60 || fy > H + 60) { f.glow = 0; continue; }
      const off = Math.atan2(Math.sin(Math.atan2(fy - y, fx - nose) - sub.a), Math.cos(Math.atan2(fy - y, fx - nose) - sub.a)), hit = Math.abs(off) < .19 || Math.hypot(mouse.x - fx, mouse.y - fy) < 50;
      f.glow += ((hit ? 1 : 0) - f.glow) * Math.min(1, dt * 6);
      g.save(); g.translate(fx, fy); g.globalAlpha = (.16 + f.glow * .84) * sub.show; shapes[f.name]();
      if (f.glow > .05) {
        g.globalAlpha = f.glow * sub.show; g.strokeStyle = '#ff9a75'; g.lineWidth = 2; g.lineCap = 'butt'; g.beginPath();
        for (const [p, q] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.moveTo(-36 * p + 12 * p, -36 * q); g.lineTo(-36 * p, -36 * q); g.lineTo(-36 * p, -36 * q + 12 * q); }
        g.stroke(); g.font = '500 13px "Schibsted Grotesk",sans-serif';
        const text = `${f.name} ${Math.round(f.conf * f.glow * 100)}%`, tw = g.measureText(text).width + 12, left = Math.max(6 - fx, Math.min(-37, W - 10 - tw - fx));
        g.fillStyle = '#ff9a75'; g.fillRect(left, -60, tw, 20); g.fillStyle = '#06212b'; g.fillText(text, left + 6, -45);
      }
      g.restore();
    }
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * .9) * .03);
    g.fillStyle = '#0a2f3a'; g.fillRect(-34, 13, 74, 8); g.fillRect(-20, -27, 26, 13); g.fillRect(-4, -38, 4, 12); g.fillRect(-12, -38, 12, 4);
    g.fillStyle = '#ff7a4d'; g.beginPath(); g.roundRect(-56, -17, 104, 32, 16); g.fill();
    g.fillStyle = '#d95a31'; g.beginPath(); g.roundRect(-56, 1, 104, 14, [0, 0, 14, 14]); g.fill();
    g.fillStyle = '#06212b'; for (const px of [-14, 6, 26]) { g.beginPath(); g.arc(px, -4, 5, 0, 7); g.fill(); }
    g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(-47, -1, 11, 0, 7); g.fill();
    g.fillStyle = '#06212b'; g.beginPath(); g.arc(-47 + Math.cos(sub.a) * 4, -1 + Math.sin(sub.a) * 4, 5, 0, 7); g.fill();
    g.fillStyle = '#bfe0e2'; g.fillRect(47, -3, 9, 5); g.beginPath(); g.ellipse(58, 0, 3, Math.abs(Math.sin(t * 16)) * 14 + 3, 0, 0, 7); g.fill();
    g.restore();
    if (dt && Math.random() < .1) bubbles.push({ x: x + 62, y, r: rand(1.5, 5), p: rand(0, 6) });
    g.strokeStyle = '#d9f3f3'; g.lineWidth = 1.2; g.globalAlpha = .55 * sub.show;
    for (let i = bubbles.length; i--;) { const b = bubbles[i]; b.y -= dt * 80; b.x += dt * 14 + Math.sin(t * 4 + b.p) * .4; if (b.y < -10) { bubbles.splice(i, 1); continue; } g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
  };

  /* ---------- Loop ---------- */
  const progress = () => {
    const y = clamp(scrollY + H * .6 - lineTop, 0, lineH);
    track.style.transform = `scaleY(${still() ? 1 : y / lineH})`;
    stops.forEach((a, i) => a.classList.toggle('hit', still() || y > stopY[i]));
    gauge.classList.toggle('on', scrollY > heroH * .55);
    bar.style.transform = `scaleY(${clamp((scrollY - heroH * .5) / (pageH - heroH * .5 - H), 0, 1)})`;
  };
  let last = 0, clockT = 0, id = 0;
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clockT += dt;
    if (born === null) born = clockT;
    if (scrollY < heroH) {
      drawSurface(clockT, dt);
      $('.city').style.transform = `translateY(${(scrollY * .12).toFixed(1)}px)`;
      // Only the rings move: tilting the photo itself would soften it.
      if (mouse.on) { photo.style.setProperty('--rx', `${((mouse.x / W - .5) * 18).toFixed(1)}px`); photo.style.setProperty('--ry', `${((mouse.y / H - .5) * 14).toFixed(1)}px`); }
    }
    drawFlow(clockT, dt); drawSub(clockT, dt); progress();
    id = requestAnimationFrame(tick);
  };
  const button = $('#motion');
  const rest = () => { born = clockT - 9; boat.style.transform = ''; drawFlow(clockT, 0); drawSub(clockT, 0); progress(); };
  const apply = () => {
    button.textContent = still() ? 'Play motion' : 'Pause motion';
    cancelAnimationFrame(id);
    if (still()) rest(); else { last = performance.now(); id = requestAnimationFrame(tick); }
  };
  button.onclick = () => { root.classList.toggle('still'); apply(); };
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(id); if (!document.hidden && !still()) { last = performance.now(); id = requestAnimationFrame(tick); } });
  measure(); apply();
  addEventListener('scroll', () => { if (still()) { drawFlow(clockT, 0); drawSub(clockT, 0); progress(); } }, { passive: true });
  new ResizeObserver(() => { measure(); if (still()) rest(); }).observe(document.body);
  addEventListener('resize', measure);

  /* ---------- Block miner: real SHA-256 proof of work ---------- */
  const K = [], I = [];
  for (let n = 2; K.length < 64; n++) {
    let prime = true;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) { prime = false; break; }
    if (!prime) continue;
    const frac = v => (v - Math.floor(v)) * 2 ** 32 | 0;
    if (I.length < 8) I.push(frac(Math.sqrt(n)));
    K.push(frac(Math.cbrt(n)));
  }
  const w = new Int32Array(64), rot = (x, n) => x >>> n | x << 32 - n;
  const sha = text => {
    const bytes = new TextEncoder().encode(text), len = bytes.length, size = (len + 8 >> 6) + 1 << 6, buf = new Uint8Array(size), view = new DataView(buf.buffer);
    buf.set(bytes); buf[len] = 128; view.setUint32(size - 4, len * 8);
    const h = I.slice();
    for (let o = 0; o < size; o += 64) {
      for (let i = 0; i < 64; i++) {
        if (i < 16) w[i] = view.getInt32(o + i * 4);
        else { const a = w[i - 15], b = w[i - 2]; w[i] = w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ a >>> 3) + w[i - 7] + (rot(b, 17) ^ rot(b, 19) ^ b >>> 10) | 0; }
      }
      let [a, b, c, d, e, f, q, z] = h;
      for (let i = 0; i < 64; i++) {
        const x = z + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + (e & f ^ ~e & q) + K[i] + w[i] | 0, y = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
        z = q; q = f; f = e; e = d + x | 0; d = c; c = b; b = a; a = x + y | 0;
      }
      [a, b, c, d, e, f, q, z].forEach((v, i) => { h[i] = h[i] + v | 0; });
    }
    return h;
  };
  const hex = h => h.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  const demo = $('.mine'), lanes = $$('.lanes i'), blocks = $('#blocks'), note = $('#mined');
  let prev = '0'.repeat(64), height = 0;
  $$('.votes button').forEach(b => {
    b.onclick = () => {
      const all = $$('.votes button'), t0 = performance.now(), data = `${prev}|vote:${b.textContent}|`;
      let nonce = 0;
      all.forEach(x => { x.disabled = true; }); demo.classList.add('busy'); lanes.forEach(l => l.classList.remove('won'));
      note.textContent = 'Mining…';
      const work = () => {
        const until = performance.now() + 9;
        while (performance.now() < until) for (let i = 0; i < 50; i++, nonce++) {
          const h = sha(data + nonce);
          if (h[0] >>> 16) continue;
          const id = hex(h), li = document.createElement('li'), zeros = document.createElement('b'), secs = (performance.now() - t0) / 1000;
          zeros.textContent = id.slice(0, 4);
          li.append(`Block ${++height}, ${b.textContent}: `, zeros, id.slice(4));
          blocks.prepend(li); while (blocks.children.length > 3) blocks.lastChild.remove();
          lanes[nonce % 8].classList.add('won'); demo.classList.remove('busy'); all.forEach(x => { x.disabled = false; });
          note.textContent = `Lane ${nonce % 8 + 1} won after ${(nonce + 1).toLocaleString('en-US')} tries in ${secs.toFixed(1)} seconds. The next block builds on this hash.`;
          prev = id;
          return;
        }
        setTimeout(work);
      };
      work();
    };
  });
}
