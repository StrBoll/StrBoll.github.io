// Everything that moves. One loop drives the waves, boat, line, fish and submarine.
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, still = () => root.classList.contains('still');
  const rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Sky ---------- */
  const skies = ['dawn', 'day', 'dusk', 'night', 'storm'], names = { storm: 'Storm', dawn: 'Dawn', day: 'Midday', dusk: 'Sunset', night: 'Night' };
  const clock = $('#clock');
  let picked = false;
  const tell = () => {
    if (!picked) clock.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date()) + ' in Tampa';
  };
  tell(); setInterval(tell, 20000);
  $('#sun').title = 'Change the time of day';
  const setSky = s => { picked = true; root.dataset.sky = s; clock.textContent = names[s] + ' in Tampa'; };
  $('#sun').onclick = () => setSky(skies[(skies.indexOf(root.dataset.sky) + 1) % skies.length]);
  addEventListener('sky', e => setSky(e.detail));
  $('.stars').innerHTML = Array.from({ length: 70 }, () => `<circle cx="${rand(0, 100)}%" cy="${rand(0, 100)}%" r="${rand(.5, 1.7)}" opacity="${rand(.3, 1)}"/>`).join('');

  /* ---------- Page pieces ---------- */
  $('.scan').innerHTML = Array.from({ length: 50 }, (_, i) => `<i style="--n:${(i * 7) % 25}"></i>`).join('');
  const risers = $$('main h2, .line article > *, .lead article, .demo, .site, .grid article, dl div, .edu > div, footer .wrap');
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
  const cv = $('#water'), g = cv.getContext('2d'), hero = $('.hero'), line = $('.line'), rig = $('#rig'), cord = $('#cord'),
    lure = $('#lure'), boat = $('.boat'), near = $('.near path'), far = $('.far path'), leap = $('.leap'), gauge = $('#gauge'),
    stops = $$('.line article'), mil = $('#mil'), skills = $('#skills'), photo = $('.intro img');
  let W, H, heroH, lineTop, lineH, boatH, boatX, milY, skillsY, pageH, stopY;
  const top = e => e.getBoundingClientRect().top + scrollY;
  const measure = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    heroH = hero.offsetHeight; lineTop = top(line); lineH = line.offsetHeight; boatH = boat.clientHeight || 190;
    boatX = line.getBoundingClientRect().left + 32; milY = top(mil); skillsY = top(skills) + skills.offsetHeight;
    pageH = root.scrollHeight; stopY = stops.map(a => top(a) - lineTop + 48);
  };

  /* ---------- Fish ---------- */
  const kinds = [
    { name: 'Snook', deep: .2, back: '#3f8f98', belly: '#a9d5d3', mark: 'stripe' },
    { name: 'Tarpon', deep: .27, back: '#4a93a3', belly: '#c3e2e2' },
    { name: 'Redfish', deep: .25, back: '#b0725a', belly: '#e0b79f', mark: 'spot' },
    { name: 'Sheepshead', deep: .38, back: '#5a949c', belly: '#b4d3d3', mark: 'bars' }
  ];
  const grouper = { name: 'Grouper', deep: .34, back: '#6d6a4f', belly: '#b5ab86', mark: 'spot' };
  const mullet = { name: 'Mullet', deep: .22, back: '#4c98a0', belly: '#8cc4c6' };
  const small = innerWidth < 760;
  const fish = [];
  const add = (kind, size) => fish.push({
    kind, size, school: kind === mullet, x: rand(0, innerWidth), y: rand(0, innerHeight), vx: rand(.4, 1) * (Math.random() < .5 ? -1 : 1), vy: 0,
    speed: kind === mullet ? 1.15 : rand(.45, .85), z: rand(.45, .85), p: rand(0, 9), glow: 0, conf: rand(.86, .98), caught: 0
  });
  for (let i = 0; i < (small ? 5 : 9); i++) add(kinds[i % 4], rand(70, 135) * (small ? .7 : 1));
  for (let i = 0; i < (small ? 12 : 26); i++) add(mullet, rand(22, 32));
  add(grouper, small ? 120 : 190); fish.at(-1).speed = .4;
  const snow = Array.from({ length: small ? 30 : 70 }, () => ({ x: Math.random(), y: Math.random(), r: rand(.6, 2.2), z: rand(.2, .9) }));
  const bubbles = [];
  const puff = (x, y, n) => { for (let i = 0; i < n && bubbles.length < 90; i++) bubbles.push({ x: x + rand(-14, 14), y: y + rand(-10, 10), r: rand(1.5, 6), v: rand(.8, 2.2), p: rand(0, 6) }); };

  const drawFish = (f, t) => {
    const { kind: k, size: s } = f, d = s * k.deep, wag = Math.sin(t * (f.school ? 11 : 5) + f.p) * d * .5, face = f.vx < 0 ? 1 : -1;
    g.save();
    g.translate(f.x, f.y);
    g.scale(face, 1);
    g.rotate(f.caught ? -1.3 : clamp(-f.vy * .35, -.5, .5) * 1);
    g.globalAlpha = (f.school ? .5 : .2 + f.z * .16 + f.glow * .6) * (f.caught ? 1 : clamp((f.y - f.size * f.kind.deep * 1.4 - heroH + scrollY) / 60, 0, 1));
    // The nose points left; the tail swings.
    g.fillStyle = k.back;
    g.beginPath(); g.moveTo(s * .3, 0); g.lineTo(s * .54, -d * .75 + wag); g.quadraticCurveTo(s * .45, wag * .6, s * .54, d * .75 + wag); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-s * .12, -d * .7); g.quadraticCurveTo(s * .04, -d * 1.35, s * .16, -d * .5); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-s * .5, 0); g.bezierCurveTo(-s * .3, -d, s * .05, -d * 1.05, s * .36, wag * .15); g.bezierCurveTo(s * .05, d * 1.05, -s * .3, d, -s * .5, 0); g.fill();
    g.fillStyle = k.belly;
    g.beginPath(); g.moveTo(-s * .5, 0); g.quadraticCurveTo(0, d * .25, s * .36, wag * .15); g.bezierCurveTo(s * .05, d * 1.05, -s * .3, d, -s * .5, 0); g.fill();
    if (!f.school) {
      g.strokeStyle = g.fillStyle = '#06212b';
      if (k.mark === 'stripe') { g.lineWidth = 1.6; g.beginPath(); g.moveTo(-s * .24, -d * .08); g.quadraticCurveTo(0, -d * .1, s * .35, wag * .12); g.stroke(); }
      if (k.mark === 'spot') { g.beginPath(); g.arc(s * .27, -d * .1, d * .15, 0, 7); g.fill(); }
      if (k.mark === 'bars') { g.lineWidth = s * .035; for (let i = 0; i < 5; i++) { const x = -s * .22 + i * s * .1, h = d * (.68 - Math.abs(i - 1.6) * .1); g.beginPath(); g.moveTo(x, -h); g.lineTo(x + 2, h); g.stroke(); } }
      g.beginPath(); g.arc(-s * .36, -d * .16, Math.max(1.8, s * .022), 0, 7); g.fill();
    }
    g.restore();
  };

  // A tidy box and label, like an object detector's output.
  const drawBox = f => {
    const w = f.size * 1.18, h = Math.max(30, f.size * f.kind.deep * 2.7), x = f.x - w / 2, y = f.y - h / 2, c = 11, text = `${f.kind.name} ${f.conf.toFixed(2)}`;
    g.globalAlpha = f.glow; g.strokeStyle = '#ff9a75'; g.lineWidth = 2;
    g.beginPath();
    for (const [a, b, p, q] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { g.moveTo(a + c * p, b); g.lineTo(a, b); g.lineTo(a, b + c * q); }
    g.stroke();
    g.font = '500 13px "Schibsted Grotesk",sans-serif';
    const tw = g.measureText(text).width + 12;
    g.fillStyle = '#ff9a75'; g.fillRect(x, y - 24, tw, 20);
    g.fillStyle = '#06212b'; g.fillText(text, x + 6, y - 10);
    g.globalAlpha = 1;
  };

  /* ---------- Pointer: look at fish, or click one to catch it ---------- */
  const mouse = { x: -999, y: -999, on: false };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }, { passive: true });
  root.addEventListener('pointerleave', () => { mouse.on = false; mouse.x = -999; });
  let caught = 0;
  const under = y => y > heroH - scrollY;
  addEventListener('click', e => {
    if (still() || e.target.closest('a,button') || !under(e.clientY)) return;
    const f = fish.find(f => !f.caught && Math.hypot(f.x - e.clientX, f.y - e.clientY) < Math.max(26, f.size * .5));
    puff(e.clientX, e.clientY, f ? 16 : 5);
    if (!f) return;
    f.caught = 1; f.glow = 1; caught++;
    dispatchEvent(new CustomEvent('catch', { detail: f.kind.name }));
    $('#catch').textContent = `You caught ${caught} fish on the way down. `;
  });

  /* ---------- Submarine, a nod to the UF lab project ---------- */
  const sub = { a: Math.PI, show: 0 };
  const drawSub = (t, dt) => {
    const y0 = scrollY, want = W > 900 && y0 + H * .55 > milY && y0 + H * .3 < skillsY ? 1 : 0;
    sub.show += (want - sub.show) * Math.min(1, dt * 1.6);
    if (sub.show < .02) return;
    const x = W - 120 + (1 - sub.show) * 320 + Math.sin(t * .4) * 18, y = H * .74 + Math.sin(t * .9) * 10;
    const aim = mouse.on ? Math.atan2(mouse.y - y, mouse.x - x + 60) : Math.PI + Math.sin(t * .5) * .5;
    let turn = aim - sub.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    sub.a += turn * Math.min(1, dt * 3);
    g.save(); g.translate(x - 60, y); g.rotate(sub.a);
    const beam = g.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, `rgba(255,240,200,${.26 * sub.show})`); beam.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = beam; g.beginPath(); g.moveTo(0, -5); g.lineTo(640, -120); g.lineTo(640, 120); g.lineTo(0, 5); g.fill(); g.restore();
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * .9) * .03);
    g.fillStyle = '#0a2f3a'; g.fillRect(-34, 13, 74, 8); g.fillRect(-20, -26, 26, 12);
    g.fillStyle = '#ff7a4d'; g.beginPath(); g.roundRect(-56, -17, 104, 32, 16); g.fill();
    g.fillStyle = '#d95a31'; g.beginPath(); g.roundRect(-56, 1, 104, 14, [0, 0, 14, 14]); g.fill();
    g.fillStyle = '#e9f6f6'; g.beginPath(); g.arc(-46, -1, 11, 0, 7); g.fill();
    g.fillStyle = '#06212b'; g.beginPath(); g.arc(-48, -1, 6, 0, 7); g.fill();
    g.fillStyle = '#bfe0e2'; g.fillRect(47, -3, 9, 5);
    const spin = Math.abs(Math.sin(t * 16)) * 14 + 3; g.beginPath(); g.ellipse(58, 0, 3, spin, 0, 0, 7); g.fill();
    g.restore();
    if (Math.random() < .08) puff(x + 62, y, 1);
  };

  /* ---------- Surface ---------- */
  let rough = 1;
  const wave = (x, t, k) => (Math.sin(x * .0052 + t * .9 + k) * 7 + Math.sin(x * .0113 - t * 1.25 + k * 2) * 4) * rough;
  const surface = (el, base, t, k, h) => {
    let d = '';
    for (let i = 0; i <= 36; i++) d += `${i ? 'L' : 'M'}${i * 40} ${(base + wave(i / 36 * W, t, k)).toFixed(1)}`;
    el.setAttribute('d', `${d}V${h}H0Z`);
  };
  let jump = { t: -2.5, x: .55, dir: 1 }, born = null;
  const drawSurface = (t, dt) => {
    rough += ((root.dataset.sky === 'storm' ? 1.7 : 1) - rough) * Math.min(1, dt);
    surface(far, 34, t * .8, 2, 90); surface(near, 24, t, 0, 70);
    const e = 1 - (1 - clamp((t - born) / 1.8, 0, 1)) ** 3, bob = wave(boatX + 180, t, 0) * .75;
    boat.style.transform = `translate(${(e - 1) * 460}px,${bob}px) rotate(${(Math.sin(t * 1.1) * 1.1 * rough * rough + (1 - e) * -5).toFixed(2)}deg)`;
    // Now and then a tarpon jumps.
    jump.t += dt / 1.5;
    if (jump.t > 1) jump = { t: -rand(2.5, 5), x: rand(.42, .68), dir: Math.random() < .5 ? 1 : -1 };
    const p = jump.t, vis = p > 0 && p < 1;
    leap.style.opacity = vis ? 1 : 0;
    if (vis) leap.style.transform = `translate(${W * jump.x + jump.dir * (p - .5) * 190}px,${180 - Math.sin(p * Math.PI) * 130}px) scaleX(${-jump.dir}) rotate(${(.5 - p) * 105}deg)`;
    return bob;
  };

  /* ---------- Line and lure ---------- */
  let lureY = null, sway = 0, lastY = scrollY;
  const drawLine = (t, dt, bob) => {
    const start = -56 - boatH * (156 / 190) + bob, goal = clamp(scrollY + H * .56 - lineTop, -40, lineH - 6);
    if (lureY === null) lureY = start;
    if (t - born > 1.5) lureY += (goal - lureY) * Math.min(1, dt * 4.5);
    const x = y => 32 + Math.sin(y * .011 - t * 1.4) * (3 + sway) * clamp((y - start) / 300, 0, 1) * clamp((lureY - y) / 200 + .35, 0, 1);
    let d = `M32 ${start.toFixed(1)}`;
    const n = Math.max(6, Math.min(46, (lureY - start) / 34 | 0));
    for (let i = 1; i <= n; i++) { const y = start + (lureY - start) * i / n; d += `L${x(y).toFixed(1)} ${y.toFixed(1)}`; }
    rig.style.opacity = t - born > 1.45 ? 1 : 0;
    cord.setAttribute('d', d);
    lure.setAttribute('transform', `translate(${x(lureY).toFixed(1)} ${(lureY + 12).toFixed(1)}) rotate(${(Math.sin(t * 2.2) * (6 + sway)).toFixed(1)})`);
    stops.forEach((a, i) => a.classList.toggle('hit', lureY > stopY[i] - 14));
  };

  /* ---------- Jellyfish and the seabed ---------- */
  const jellies = Array.from({ length: small ? 3 : 6 }, (_, i) => ({ x: rand(.04, .96), y: (i + .5) / (small ? 3 : 6), r: rand(20, 40), p: rand(0, 6), hue: i % 2 ? '255,154,117' : '143,245,228' }));
  const drawJellies = (t, dt, dy, a) => {
    for (const j of jellies) {
      const beat = Math.sin(t * 1.7 + j.p), r = j.r;
      j.y = ((j.y - dt * (.012 + Math.max(0, beat) * .018) - dy / H * .4 + .2) % 1.4 + 1.4) % 1.4 - .2;
      const x = j.x * W + Math.sin(t * .3 + j.p) * 34, y = j.y * H;
      g.save(); g.translate(x, y); g.globalAlpha = a * .8;
      const halo = g.createRadialGradient(0, 0, 0, 0, 0, r * 3);
      halo.addColorStop(0, `rgba(${j.hue},.26)`); halo.addColorStop(1, `rgba(${j.hue},0)`);
      g.fillStyle = halo; g.beginPath(); g.arc(0, 0, r * 3, 0, 7); g.fill();
      const wide = r * (1 - beat * .13), tall = r * (.95 + beat * .12);
      g.strokeStyle = `rgba(${j.hue},.5)`; g.lineWidth = 1.5;
      for (let k = -2; k <= 2; k++) {
        g.beginPath(); g.moveTo(k * wide * .34, 0);
        for (let s = 1; s <= 6; s++) g.lineTo(k * wide * .34 + Math.sin(t * 2 + j.p + s * .8 + k) * s * 1.7, s * r * .4);
        g.stroke();
      }
      g.fillStyle = `rgba(${j.hue},.42)`;
      g.beginPath(); g.moveTo(-wide, 0); g.bezierCurveTo(-wide, -tall * 1.35, wide, -tall * 1.35, wide, 0); g.quadraticCurveTo(wide * .5, r * .28, 0, r * .06); g.quadraticCurveTo(-wide * .5, r * .28, -wide, 0); g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
  };
  const grass = Array.from({ length: small ? 34 : 90 }, () => ({ x: Math.random(), h: rand(34, 120), p: rand(0, 6), c: ['#17564f', '#1f6b5d', '#124742'][Math.random() * 3 | 0] }));
  const crab = { x: .3, v: .02 };
  const ground = x => Math.sin(x * .006) * 14 + Math.sin(x * .017 + 2) * 6;
  const drawBed = (t, dt) => {
    const bed = pageH - scrollY - 74;
    if (bed > H + 140) return;
    g.lineCap = 'round';
    for (const b of grass) {
      const x = b.x * W, y = bed + ground(x) + 8, lean = Math.sin(t * .9 + b.p + x * .004) * b.h * .24;
      g.strokeStyle = b.c; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - b.h * .6, x + lean, y - b.h); g.stroke();
    }
    g.fillStyle = '#22494c'; g.beginPath(); g.moveTo(0, H + 200);
    for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, bed + ground(x));
    g.lineTo(W + 20, H + 200); g.fill();
    g.fillStyle = '#17383d'; g.beginPath(); g.moveTo(0, H + 200);
    for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, bed + 30 + ground(x + 260));
    g.lineTo(W + 20, H + 200); g.fill();
    // A crab that scuttles away from the cursor
    let x = crab.x * W, y = bed + ground(x) + 8;
    const scare = mouse.on && Math.hypot(mouse.x - x, mouse.y - y) < 150;
    if (scare) crab.v = Math.sign(x - mouse.x || 1) * .16; else crab.v += (Math.sign(crab.v) * .02 - crab.v) * Math.min(1, dt * 2);
    crab.x += crab.v * dt; if (crab.x < .04) { crab.x = .04; crab.v = .03; } if (crab.x > .96) { crab.x = .96; crab.v = -.03; }
    g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = '#e0643a'; g.lineWidth = 3;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) { const step = Math.sin(t * (scare ? 34 : 12) + k * 2) * 3; g.beginPath(); g.moveTo(s * 10, -7); g.lineTo(s * (19 + k * 4), -11 + k * 3); g.lineTo(s * (22 + k * 4) + step, 3); g.stroke(); }
      g.beginPath(); g.moveTo(s * 11, -12); g.lineTo(s * 21, -22); g.stroke();
      g.beginPath(); g.arc(s * 23, -26, 6.5, s < 0 ? -.4 : .9, s < 0 ? 4.9 : 6.2); g.fill();
      g.beginPath(); g.moveTo(s * 4, -14); g.lineTo(s * 5, -21); g.stroke();
    }
    g.beginPath(); g.ellipse(0, -9, 16, 9.5, 0, 0, 7); g.fill();
    g.fillStyle = '#06212b'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 5, -22, 2.6, 0, 7); g.fill(); }
    g.restore();
  };

  /* ---------- Underwater ---------- */
  const drawWater = (t, dt, dy) => {
    g.clearRect(0, 0, W, H);
    const surfaceY = heroH - scrollY;
    if (surfaceY > H) return;
    // Sunbeams near the surface
    const light = clamp(1 - (scrollY - heroH) / 2200, 0, 1);
    if (light > 0) {
      const y0 = Math.max(0, surfaceY - 4), b = g.createLinearGradient(0, y0, 0, y0 + H * .95);
      b.addColorStop(0, 'rgba(200,245,240,0)'); b.addColorStop(.16, `rgba(200,245,240,${.11 * light})`); b.addColorStop(1, 'rgba(200,245,240,0)');
      g.fillStyle = b;
      for (let i = 0; i < 6; i++) {
        const x = W * (i + .3) / 5.4 + Math.sin(t * .22 + i * 1.7) * 60, w = 40 + 34 * Math.sin(t * .35 + i * 2.3);
        g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w + 30, y0); g.lineTo(x + w - 130, y0 + H); g.lineTo(x - 260, y0 + H); g.fill();
      }
    }
    const deep = clamp((scrollY - skillsY + H * 1.5) / 700, 0, 1);
    for (const s of snow) {
      s.y = (s.y + dt * .012 * s.z - dy / H * s.z * .5 + 2) % 1; s.x = (s.x + dt * .004 * s.z) % 1;
      if (s.y * H < surfaceY) continue;
      // In the dark, plankton light up around the cursor.
      const near = deep > 0 && mouse.on ? clamp(1 - Math.hypot(s.x * W - mouse.x, s.y * H - mouse.y) / 190, 0, 1) * deep : 0;
      g.fillStyle = near > .05 ? '#8ff5e4' : '#cfeeee';
      g.globalAlpha = Math.min(1, .12 + s.z * .3 + near); g.beginPath(); g.arc(s.x * W, s.y * H, s.r * (1 + near * 1.6), 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (deep > 0) drawJellies(t, dt, dy, deep);
    drawBed(t, dt);
    drawSub(t, dt);

    const school = fish.filter(f => f.school && !f.caught);
    const lead = { x: W * (.5 + .42 * Math.sin(t * .17)), y: H * (.5 + .34 * Math.sin(t * .29 + 1)) }, f60 = dt * 60;
    for (const f of fish) {
      const mx = f.x - mouse.x, my = f.y - mouse.y, md = Math.hypot(mx, my) || 1;
      if (f.caught) {
        f.vy -= .35 * f60; f.y += f.vy * f60; f.x += Math.sin(t * 20) * 2;
        if (Math.random() < .4) puff(f.x, f.y, 1);
        if (f.y < Math.min(-150, surfaceY - 100) || f.y < -150) Object.assign(f, { caught: 0, vy: 0, glow: 0, y: rand(H * .3, H), x: Math.random() < .5 ? -150 : W + 150 });
      } else {
        let ax = 0, ay = 0;
        if (f.school) {
          for (const o of school) {
            const ox = o.x - f.x, oy = o.y - f.y, d2 = ox * ox + oy * oy;
            if (!d2 || d2 > 6400) continue;
            ax += (o.vx - f.vx) * .012; ay += (o.vy - f.vy) * .012;
            if (d2 < 900) { ax -= ox * .0022; ay -= oy * .0022; }
          }
          ax += (lead.x - f.x) * .00009; ay += (lead.y - f.y) * .00012;
          if (md < 130) { ax += mx / md * .32; ay += my / md * .32; }
        } else {
          ax += Math.sign(f.vx || 1) * .006; ay += Math.sin(t * .5 + f.p) * .004 - f.vy * .02;
        }
        f.vx += ax * f60; f.vy += ay * f60;
        const v = Math.hypot(f.vx, f.vy) || 1, max = f.school ? (md < 170 ? 4.2 : 1.9) : f.speed;
        if (v > max) { const k = 1 - (1 - max / v) * Math.min(1, .12 * f60); f.vx *= k; f.vy *= k; }
        f.x += f.vx * f60; f.y += f.vy * f60 - dy * f.z * .55;
        if (f.y < surfaceY + 90 + f.size * .3 && surfaceY > -60) f.vy += .03 * f60;
        const m = f.size;
        if (f.x < -m) f.x = W + m; else if (f.x > W + m) f.x = -m;
        if (f.y < -m) f.y = H + m * .9; else if (f.y > H + m) f.y = -m * .9;
        const see = !f.school && mouse.on && md < f.size * .85;
        f.glow += ((see ? 1 : 0) - f.glow) * Math.min(1, dt * 7);
      }
      if (f.y > surfaceY - 60) drawFish(f, t);
    }
    for (const f of fish) if (f.glow > .03 && !f.school && f.y > surfaceY) drawBox(f);

    g.strokeStyle = '#d9f3f3'; g.lineWidth = 1.2;
    for (let i = bubbles.length; i--;) {
      const b = bubbles[i]; b.y -= b.v * f60 + dy; b.x += Math.sin(t * 4 + b.p) * .5;
      if (b.y < Math.max(-10, surfaceY)) { bubbles.splice(i, 1); continue; }
      g.globalAlpha = .6; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
  };

  /* ---------- Loop ---------- */
  const feet = gauge.querySelector('b'), bar = gauge.querySelector('s');
  let last = 0, clockT = 0, id = 0;
  const draw = dt => {
    const dy = scrollY - lastY; lastY = scrollY;
    sway += (clamp(Math.abs(dy) * .5, 0, 13) - sway) * Math.min(1, dt * 5);
    if (scrollY < heroH) {
      drawLine(clockT, dt, drawSurface(clockT, dt));
      if (mouse.on) photo.style.transform = `perspective(700px) rotateY(${((mouse.x / W - .5) * 10).toFixed(1)}deg) rotateX(${((.5 - mouse.y / H) * 8).toFixed(1)}deg)`;
    } else if (scrollY < lineTop + lineH + 200) drawLine(clockT, dt, 0);
    drawWater(clockT, dt, clamp(dy, -200, 200));
    const depth = Math.max(0, scrollY + H * .5 - heroH);
    gauge.classList.toggle('on', scrollY > heroH * .55);
    feet.textContent = Math.round(depth / 32) + ' ft';
    bar.style.transform = `scaleY(${clamp(depth / (pageH - heroH - H * .5), 0, 1)})`;
  };
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clockT += dt;
    if (born === null) born = clockT;
    draw(dt);
    id = requestAnimationFrame(tick);
  };
  const button = $('#motion');
  // With motion off, show the finished picture: boat in place, line fully down.
  const rest = () => { born = clockT - 9; lureY = lineH - 6; $('.boat').style.transform = ''; drawLine(clockT, 0, 0); drawWater(clockT, 0, 0); };
  const apply = () => {
    button.textContent = still() ? 'Play motion' : 'Pause motion';
    cancelAnimationFrame(id);
    if (still()) rest(); else { last = performance.now(); lastY = scrollY; id = requestAnimationFrame(tick); }
  };
  button.onclick = () => { root.classList.toggle('still'); apply(); };
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(id); if (!document.hidden && !still()) { last = performance.now(); id = requestAnimationFrame(tick); } });
  measure(); apply();
  addEventListener('scroll', () => { if (still()) drawWater(clockT, 0, 0); }, { passive: true });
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
