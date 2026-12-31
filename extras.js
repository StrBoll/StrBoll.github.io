// Demos and extras: fridge scanner, practice trades, risk lines, skin model, Guy the chatbot, sound and search.
{
  const $ = s => document.querySelector(s), root = document.documentElement;
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  /* ---------- Toast ---------- */
  let hide;
  const toast = (title, text = '') => {
    const t = $('#toast');
    t.replaceChildren(make('b', title), text);
    t.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => t.classList.remove('on'), 5200);
  };

  /* ---------- Scan-to-List ---------- */
  const code = '<path d="M14 38v7M17 38v7M19 38v7M23 38v7M25 38v7M29 38v7" stroke="#0c2b36" stroke-width="1.4"/>';
  const food = {
    Milk: '<path d="M10 16 16 5h12l6 11v31H10Z" fill="#fff"/><path d="M10 16h24L28 5H16Z" fill="#5fa8b8"/><path d="M10 24h24v8H10Z" fill="#5fa8b8"/>',
    Eggs: '<path d="M5 30h34l-3 17H8Z" fill="#b7a58c"/><circle cx="12" cy="27" r="6" fill="#f5e4d0"/><circle cx="22" cy="27" r="6" fill="#fff8ee"/><circle cx="32" cy="27" r="6" fill="#f5e4d0"/><path d="M5 30h34v4H5Z" fill="#9d8b72"/>',
    Juice: '<path d="M17 4h10v6l6 9v28H11V19l6-9Z" fill="#f7a23c"/><path d="M17 4h10v6H17Z" fill="#2f7d4f"/><path d="M11 23h22v10H11Z" fill="#fff3dc"/>',
    Cheese: '<path d="M4 30 36 12l4 18v17H4Z" fill="#f6c445"/><path d="M4 30h36v17H4Z" fill="#e9b02f"/><circle cx="33" cy="24" r="3" fill="#d99a1c"/>',
    Salsa: '<path d="M10 14h24v33H10Z" fill="#c9402b"/><path d="M9 7h26v8H9Z" fill="#0c2b36"/><path d="M10 21h24v13H10Z" fill="#fff3dc"/>',
    Limes: '<circle cx="15" cy="34" r="12" fill="#79a83b"/><circle cx="30" cy="35" r="11" fill="#93c04d"/><rect x="11" y="36" width="21" height="11" rx="2" fill="#fff"/>'
  };
  const list = $('#list'), shelf = $('.shelf');
  for (const [name, art] of Object.entries(food)) {
    const b = make('button'); b.type = 'button';
    b.innerHTML = `<svg viewBox="0 0 44 50" aria-hidden="true">${art}${code}</svg>`;
    b.append(name);
    b.onclick = () => {
      if (b.classList.contains('scanning')) return;
      b.classList.add('scanning');
      setTimeout(() => {
        b.classList.remove('scanning');
        list.querySelector('.none')?.remove();
        let li = [...list.children].find(l => l.dataset.n === name);
        if (!li) { li = make('li'); li.dataset.n = name; li.dataset.c = 0; list.append(li); }
        li.dataset.c++; li.textContent = name + (li.dataset.c > 1 ? ` × ${li.dataset.c}` : '');
      }, root.classList.contains('still') ? 0 : 700);
    };
    shelf.append(b);
  }

  /* ---------- GE videos: only the still loads until someone presses play ---------- */
  const player = $('#player');
  $('#pclose').onclick = () => player.close();
  player.onclick = e => { if (e.target === player) player.close(); };
  player.addEventListener('close', () => $('#pbox').replaceChildren()); // removing the frame stops the video
  document.querySelectorAll('.vid').forEach(b => {
    const { v, t } = b.dataset;
    b.setAttribute('aria-label', `Play GE Profile’s ${t} video`);
    b.innerHTML = `<img src="https://i.ytimg.com/vi/${v}/hqdefault.jpg" alt="" loading="lazy"><i></i>`;
    b.onclick = () => {
      const f = make('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0`;
      f.title = `${t}, GE Profile`; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      $('#ptitle').textContent = `${t}, GE Profile`;
      $('#pbox').replaceChildren(f);
      // Grow out of the thumbnail that was pressed.
      const r = b.getBoundingClientRect();
      player.style.setProperty('--x', `${r.left + r.width / 2 - innerWidth / 2}px`);
      player.style.setProperty('--y', `${r.top + r.height / 2 - innerHeight / 2}px`);
      player.showModal();
    };
  });

  /* ---------- Knead: practice trades on made-up prices ---------- */
  {
    const money = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const px = $('#px'), buy = $('#buy'), sell = $('#sell'), steps = [...document.querySelectorAll('.route li')], [area, trend] = $('#tape').children;
    const still = () => root.classList.contains('still');
    let price = 100, drift = 0, cash = 10000, held = 0, busy = false, seen = false;
    const past = [];
    const move = () => { drift = drift * .9 + (Math.random() - .5) * .5; price = Math.max(20, price + drift + (Math.random() - .5) * .9 + (100 - price) * .01); past.push(price); if (past.length > 60) past.shift(); };
    for (let i = 0; i < 60; i++) move();
    const show = () => {
      const lo = Math.min(...past), hi = Math.max(...past), d = past.map((p, i) => `${i ? 'L' : 'M'}${(i / 59 * 400).toFixed(1)} ${(118 - (p - lo) / (hi - lo || 1) * 104).toFixed(1)}`).join('');
      trend.setAttribute('d', d); area.setAttribute('d', d + 'V130H0Z');
      const gain = cash + held * price - 10000;
      px.textContent = money(price); $('#cash').textContent = money(cash); $('#held').textContent = held;
      $('#gain').textContent = (gain > .004 ? '+' : '') + money(Math.abs(gain) < .005 ? 0 : gain);
      buy.disabled = busy || cash < price * 10; sell.disabled = busy || held < 10;
    };
    const trade = async side => {
      busy = true; show(); steps.forEach(s => s.className = '');
      for (const s of steps) { if (!still()) await new Promise(r => setTimeout(r, 380)); s.className = 'done'; }
      if (still()) for (let i = 0; i < 5; i++) move();
      const at = Math.round(price * 100) / 100;
      // The price can rise while an order is on its way, so check again.
      if (side > 0 && cash < at * 10) { steps[2].textContent = 'Not enough cash'; }
      else { cash -= side * 10 * at; held += side * 10; steps[2].textContent = `Filled at ${money(at)}`; }
      $('#fill').textContent = `${side > 0 ? 'Buy' : 'Sell'} order: ${steps[2].textContent}`;
      busy = false; show(); (side > 0 ? buy : sell).focus({ preventScroll: true });
    };
    buy.onclick = () => trade(1); sell.onclick = () => trade(-1);
    new IntersectionObserver(([v]) => { seen = v.isIntersecting; }).observe($('.desk'));
    setInterval(() => { if (seen && !document.hidden && !still()) { move(); show(); } }, 700);
    show();
  }

  /* ---------- Why investors spread their money ---------- */
  {
    const fan = $('#fan'), num = $('#num'), f = fan.getContext('2d'), N = 60, T = 52, vol = .35, together = .3;
    // Fixed random draws, so moving the slider bends the same sixty years instead of rolling new ones.
    let seed = 7; const rnd = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    const bell = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
    const walk = () => { let v = 0; return Array.from({ length: T + 1 }, (_, i) => i ? v += bell() / Math.sqrt(T) : 0); };
    const years = Array.from({ length: N }, () => [walk(), walk()]);
    let shown = 1, id = 0;
    const paint = n => {
      const w = fan.clientWidth, h = fan.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
      if (fan.width !== Math.round(w * d)) { fan.width = Math.round(w * d); fan.height = Math.round(h * d); }
      f.setTransform(d, 0, 0, d, 0, 0); f.clearRect(0, 0, w, h);
      const y = v => h / 2 - v * h * .5, a = vol * Math.sqrt(together), b = vol * Math.sqrt((1 - together) / n);
      f.strokeStyle = '#0c2b3640'; f.lineWidth = 1; f.setLineDash([4, 5]); f.beginPath(); f.moveTo(0, h / 2); f.lineTo(w, h / 2); f.stroke(); f.setLineDash([]);
      f.lineWidth = 1.4;
      for (const [m, o] of years) {
        const end = m[T] * a + o[T] * b;
        f.strokeStyle = end < 0 ? '#d3512699' : '#0f5a6699';
        f.beginPath(); for (let i = 0; i <= T; i++) f.lineTo(i / T * w, y(m[i] * a + o[i] * b)); f.stroke();
      }
      f.fillStyle = '#0c2b36'; f.font = '500 13px "Schibsted Grotesk",sans-serif'; f.fillText('Gain', 8, 18); f.fillText('Loss', 8, h - 10);
    };
    const slide = () => { const goal = +num.value; shown += (goal - shown) * (root.classList.contains('still') ? 1 : .18); if (Math.abs(goal - shown) < .02) shown = goal; paint(shown); id = shown === goal ? 0 : requestAnimationFrame(slide); };
    const update = () => {
      const n = +num.value, s = vol * Math.sqrt(together + (1 - together) / n);
      $('#numout').textContent = n; $('#swing').textContent = `Typical yearly swing: about ${Math.round(s * 100)}% up or down.`;
      if (!id) id = requestAnimationFrame(slide);
    };
    num.oninput = update; update(); new ResizeObserver(() => paint(shown)).observe(fan);
  }

  /* ---------- Research race: 6 seconds stands for 3 hours, 2 seconds for 1 hour ---------- */
  {
    const go = $('#race'), lanes = [...document.querySelectorAll('.race .cells')], ends = [6000, 2000];
    lanes.forEach(l => { l.innerHTML = '<i></i>'.repeat(50); });
    let id = 0;
    const paint = t => lanes.forEach((l, k) => { const n = Math.min(50, t / ends[k] * 50 | 0); [...l.children].forEach((c, i) => { c.className = i < n ? 'ok' : i < n + (k ? 6 : 1) && n < 50 ? 'now' : ''; }); l.parentNode.classList.toggle('done', n === 50); });
    const run = () => {
      cancelAnimationFrame(id);
      if (root.classList.contains('still')) return paint(1e4);
      const t0 = performance.now(); go.textContent = 'Start again';
      const step = t => { paint(Math.max(0, t - t0)); if (t - t0 < 6100) id = requestAnimationFrame(step); };
      id = requestAnimationFrame(step);
    };
    go.onclick = run; if (root.classList.contains('still')) paint(1e4);
    const first = new IntersectionObserver(([v]) => { if (v.isIntersecting) { first.disconnect(); run(); } }, { threshold: .6 });
    first.observe($('.race'));
  }

  /* ---------- Claims tracker: which moves each status allows ---------- */
  {
    const flow = [
      ['The claim is ready to send.', ['Send it', 1]],
      ['The insurer has the claim.', ['Start the review', 2]],
      ['The insurer is deciding.', ['Approve', 5], ['Deny', 3]],
      ['Denied. A background job is queuing the follow-up…'],
      ['The follow-up went out on its own, and the claim is appealed.', ['Approve', 5], ['Deny again', 3]],
      ['Paid. The claim is closed.', ['Start a new claim', 0]]
    ];
    const stages = [...$('#stages').children], box = $('#claimgo');
    let past = [];
    const enter = (n, focus) => {
      if (!n) past = [];
      past.push(n);
      stages.forEach((s, i) => { s.className = i === n ? 'here' : past.includes(i) ? 'past' : ''; });
      $('#claimnote').textContent = flow[n][0];
      box.replaceChildren(...flow[n].slice(1).map(([text, to]) => { const b = make('button', text); b.type = 'button'; b.onclick = () => enter(to, true); return b; }));
      if (focus) box.querySelector('button')?.focus({ preventScroll: true });
      if (n === 3) setTimeout(() => enter(4, focus), 1900);
    };
    enter(0);
  }

  /* ---------- Client website preview ---------- */
  const lap = $('#lap');
  document.querySelectorAll('.pages button').forEach(b => {
    b.onclick = async () => {
      document.querySelectorAll('.pages button').forEach(o => o.setAttribute('aria-pressed', o === b));
      const next = new Image(); next.src = `tbmh/${b.dataset.p}.jpg?v=2`;
      lap.style.opacity = 0;
      await Promise.allSettled([next.decode(), new Promise(r => setTimeout(r, 250))]);
      if (b.getAttribute('aria-pressed') !== 'true') return;
      lap.src = next.src; lap.alt = `${b.textContent} page of the Tampa Bay Mental Health website`;
      lap.style.animation = 'none'; lap.offsetHeight; lap.style.animation = ''; lap.style.opacity = ''; // start again from the top
    };
  });

  /* ---------- OpenDermatology: the project's own MobileNet, run with ONNX Runtime ---------- */
  // Outputs are in alphabetical order of the dataset's class codes.
  const kinds = ['Actinic keratosis', 'Basal cell carcinoma', 'Benign keratosis', 'Dermatofibroma', 'Melanoma', 'Mole (nevus)', 'Vascular lesion'];
  const samples = [['nevus', 5], ['basal', 1], ['keratosis', 2], ['vascular', 6], ['melanoma-1', 4], ['melanoma-2', 4]];
  const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/', dout = $('#dout'), dimg = $('#dimg'), heat = $('#heat'), why = $('#why');
  const eye = document.createElement('canvas'); eye.width = eye.height = 224;
  const see = eye.getContext('2d', { willReadFrequently: true });
  let model, job = 0, current;
  const script = () => window.ort ? Promise.resolve() : new Promise((ok, no) => {
    const s = make('script'); s.src = ORT + 'ort.wasm.min.js'; s.crossOrigin = 'anonymous';
    s.integrity = 'sha384-6hgW9I+eQKl5CrHLstudPd4L3E2eTYHm+qNKvf4pI+RZnfBJILOHAiaalHV+trgG';
    s.onload = ok; s.onerror = () => { s.remove(); no(Error('runtime')); }; document.head.append(s);
  });
  const loadModel = () => model ??= (async () => {
    await script();
    ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = 1;
    const r = await fetch('derm/model.onnx'); if (!r.ok) throw Error(r.status);
    const size = 13878018, reader = r.body.getReader(), all = new Uint8Array(size);
    let n = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      all.set(value, n); n += value.length;
      const bar = dout.querySelector('.load i'); if (bar) bar.style.transform = `scaleX(${n / size})`;
    }
    return ort.InferenceSession.create(all);
  })().catch(e => { model = null; throw e; });
  const mean = [.485, .456, .406], dev = [.229, .224, .225];
  const predict = async (s, px, gx = -9, gy = -9) => {
    const f = new Float32Array(224 * 224 * 3);
    for (let i = 0; i < 224 * 224; i++) {
      const hid = Math.abs((i % 224) - gx) < 28 && Math.abs((i / 224 | 0) - gy) < 28;
      for (let c = 0; c < 3; c++) f[i * 3 + c] = hid ? 0 : (px[i * 4 + c] / 255 - mean[c]) / dev[c];
    }
    const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 224, 224, 3]) });
    return [...out[s.outputNames[0]].data];
  };
  const clearHeat = () => heat.getContext('2d').clearRect(0, 0, 7, 7);
  const examine = async (name, truth, btn) => {
    const mine = ++job;
    document.querySelectorAll('.samples button').forEach(b => b.setAttribute('aria-pressed', b === btn));
    dimg.src = `derm/${name}.jpg`; dimg.alt = 'Close-up photo of the chosen skin lesion'; dimg.hidden = false; clearHeat(); why.disabled = true;
    const wait = make('p', 'Loading the model…'), bar = make('div', '', 'load'); bar.append(make('i')); dout.replaceChildren(wait, bar);
    try {
      const s = await loadModel(); await dimg.decode();
      if (mine !== job) return;
      see.imageSmoothingQuality = 'high'; see.drawImage(dimg, 0, 0, 224, 224);
      const px = see.getImageData(0, 0, 224, 224).data, p = await predict(s, px);
      if (mine !== job) return;
      const top = p.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 3), right = top[0][1] === truth;
      dout.replaceChildren(...top.map(([v, i]) => {
        const row = make('div', '', 'guess' + (i === truth ? ' yes' : '')), b = make('i'); b.style.width = v * 100 + '%';
        row.append(make('span', kinds[i]), make('span', Math.round(v * 100) + '%'), b); return row;
      }), make('p', right ? `Correct. The diagnosis was ${kinds[truth].toLowerCase()}.` : `Wrong. The diagnosis was ${kinds[truth].toLowerCase()}.`, right ? '' : 'miss'));
      current = { s, px, cls: top[0][1], base: top[0][0] }; why.disabled = false;
    } catch { if (mine === job) dout.replaceChildren(make('p', 'The model couldn’t load. Check your connection and pick a sample again.')); }
  };
  samples.forEach(([name, truth], i) => {
    const b = make('button'); b.type = 'button'; b.setAttribute('aria-label', `Sample ${i + 1}`); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<img src="derm/${name}.jpg" alt="" loading="lazy">`; b.onclick = () => examine(name, truth, b); $('.samples').append(b);
  });
  // Cover one patch at a time. The more the guess drops, the more that patch mattered.
  why.onclick = async () => {
    const mine = job, { s, px, cls, base } = current, drop = [], h = heat.getContext('2d');
    why.disabled = true; clearHeat();
    for (let n = 0; n < 49; n++) {
      const p = await predict(s, px, (n % 7) * 32 + 16, (n / 7 | 0) * 32 + 16);
      if (mine !== job) return;
      drop.push(Math.max(0, base - p[cls]));
      const max = Math.max(...drop, .02);
      h.clearRect(0, 0, 7, 7);
      drop.forEach((d, k) => { h.fillStyle = `rgba(255,96,40,${.85 * d / max})`; h.fillRect(k % 7, k / 7 | 0, 1, 1); });
      why.textContent = `Checking patch ${n + 1} of 49`;
      await new Promise(r => setTimeout(r));
    }
    why.textContent = 'Show what it looked at'; why.disabled = false;
    if (!dout.querySelector('.heatnote')) dout.append(make('p', 'Orange marks the areas that mattered most to its first choice.', 'meta heatnote'));
  };

  /* ---------- Guy: the trained network from the El_Indio_NLP repo ---------- */
  const talk = $('#talk'), net = $('.net');
  net.innerHTML = '<i></i>'.repeat(64);
  let brain;
  const load = () => brain ??= fetch('guy.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(m => {
    m.layers.forEach(l => { const s = atob(l.w); l.m = Float32Array.from(s, c => (c.charCodeAt(0) << 24 >> 24) * l.k); });
    m.index = new Map(m.words.map((w, i) => [w, i]));
    return m;
  }).catch(e => { brain = null; throw e; });
  // Bag of words, then two ReLU layers and a softmax, as in the original.
  const think = (m, text) => {
    let x = new Float32Array(m.words.length), known = 0;
    for (const raw of text.toLowerCase().replace(/['’]/g, '').match(/[a-z0-9]+(?:-[a-z]+)?/g) || []) {
      const i = m.index.get(m.lemmas[raw] || raw);
      if (i !== undefined) { x[i] = 1; known++; }
    }
    m.layers.forEach((l, n) => {
      const size = l.b.length, y = Float32Array.from(l.b);
      x.forEach((v, r) => { if (v) for (let c = 0; c < size; c++) y[c] += v * l.m[r * size + c]; });
      x = n < 2 ? y.map(v => Math.max(0, v)) : y;
    });
    const top = Math.max(...x), e = x.map(v => Math.exp(v - top)), sum = e.reduce((a, b) => a + b, 0);
    return { known, p: Array.from(e, v => v / sum) };
  };
  const say = (text, who) => { talk.append(make('p', text, who)); talk.scrollTop = talk.scrollHeight; };
  const ask = async text => {
    say(text, 'me');
    try {
      const m = await load(), { known, p } = think(m, text);
      await new Promise(r => setTimeout(r, 350));
      const best = p.indexOf(Math.max(...p));
      if (!known) { [...net.children].forEach(b => { b.style.transform = ''; b.classList.remove('top'); }); $('#sure').textContent = 'No topic chosen.'; say('I don’t know any of those words. Try asking about tacos, burritos or the hours on 13th street.', 'bot'); return; }
      [...net.children].forEach((b, i) => { b.style.transform = `scaleY(${.05 + p[i] * .95})`; b.classList.toggle('top', i === best); });
      const a = m.answers[m.classes[best]];
      say(a[Math.random() * a.length | 0], 'bot');
      $('#sure').textContent = `Topic chosen: ${m.classes[best]}, ${Math.round(p[best] * 100)}% sure.`;
    } catch { say('I couldn’t load. Check your connection and ask again.', 'bot'); }
  };
  $('#ask').onsubmit = e => { e.preventDefault(); const v = $('#q').value.trim(); if (v) { $('#q').value = ''; ask(v); } };
  ['Who made you?', 'What are the street tacos?', 'How much is the fish burrito?'].forEach(q => { const b = make('button', q); b.type = 'button'; b.onclick = () => ask(q); $('.asks').append(b); });

  /* ---------- Sound: surf made from filtered noise, muffled as you go down ---------- */
  let ctx, filter, master, on = false;
  const muffle = () => { if (ctx) filter.frequency.setTargetAtTime(Math.max(140, 1100 - scrollY * .7), ctx.currentTime, .3); };
  const sound = () => {
    if (!ctx) {
      ctx = new AudioContext();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate), d = buf.getChannelData(0);
      let v = 0;
      for (let i = 0; i < d.length; i++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3; }
      // Blend the ends so the loop has no click.
      const fade = ctx.sampleRate / 2 | 0;
      for (let i = 0; i < fade; i++) { const k = i / fade, j = d.length - fade + i; d[j] = d[j] * (1 - k) + d[i] * k; }
      const src = ctx.createBufferSource(), swell = ctx.createGain(), lfo = ctx.createOscillator(), amount = ctx.createGain();
      src.buffer = buf; src.loop = true; src.loopStart = .5;
      filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; master = ctx.createGain(); master.gain.value = 0;
      swell.gain.value = .6; lfo.frequency.value = .11; amount.gain.value = .32;
      lfo.connect(amount).connect(swell.gain); src.connect(filter).connect(swell).connect(master).connect(ctx.destination);
      src.start(); lfo.start(); muffle();
      addEventListener('scroll', muffle, { passive: true });
    }
    on = !on; ctx.resume();
    master.gain.setTargetAtTime(on ? .45 : 0, ctx.currentTime, .4);
    $('#sound').setAttribute('aria-pressed', on);
  };
  $('#sound').onclick = sound;

  /* ---------- Search menu ---------- */
  const go = id => () => { document.getElementById(id).scrollIntoView(); };
  const open = url => () => { location.href = url; };
  const sky = s => () => { scrollTo(0, 0); dispatchEvent(new CustomEvent('sky', { detail: s })); };
  const actions = [
    ['Experience', 'Section', go('experience')], ['Projects', 'Section', go('projects')], ['Finance and business', 'Section', go('business')], ['Skills', 'Section', go('skills')],
    ['Education', 'Section', go('education')], ['Contact', 'Section', go('contact')],
    ['Open my resume', 'PDF', open('Phillip-Boll-Resume.pdf')],
    ['Copy my email address', 'Action', async () => { try { await navigator.clipboard.writeText('phillipboll107@gmail.com'); toast('Email address copied', 'phillipboll107@gmail.com'); } catch { toast('My email address', 'phillipboll107@gmail.com'); } }],
    ['GitHub', 'Link', open('https://github.com/StrBoll')], ['LinkedIn', 'Link', open('https://www.linkedin.com/in/phillipboll/')],
    ['GE Appliances', 'Experience', go('ge')], ['iCode School', 'Experience', go('icode')], ['Knead Investing', 'Experience', go('knead')], ['Alpaca Markets partnership', 'Experience', go('knead')],
    ['Tampa Bay Mental Health', 'Experience', go('tbmh')], ['UF Machine Intelligence Laboratory', 'Experience', go('mil')],
    ['AI investment research automation', 'Project', go('research')], ['Claims lifecycle tracker', 'Project', go('claims')],
    ['Blockchain voting', 'Project', go('chain')], ['Guy, the El Indio chatbot', 'Project', go('guy')],
    ['Atlas', 'Project', go('atlas')], ['OpenDermatology', 'Project', go('derm')], ['Tampa Bay Mental Health website', 'Project', go('tbmhsite')],
    ['Sunrise', 'Sky', sky('dawn')], ['Midday', 'Sky', sky('day')], ['Sunset', 'Sky', sky('dusk')], ['Night', 'Sky', sky('night')], ['Storm', 'Sky', sky('storm')],
    ['Turn sound on or off', 'Action', sound], ['Pause or play motion', 'Action', () => $('#motion').click()]
  ];
  const menu = $('#menu'), mq = $('#mq'), ml = $('#mlist');
  let hits = [], at = 0;
  const mark = () => {
    [...ml.children].forEach((l, i) => l.setAttribute('aria-selected', i === at));
    if (hits.length) mq.setAttribute('aria-activedescendant', 'm' + at); else mq.removeAttribute('aria-activedescendant');
    ml.children[at]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };
  const pick = i => { if (!hits[i]) return; menu.close(); hits[i][2](); };
  const filterMenu = () => {
    const words = mq.value.toLowerCase().split(/\s+/);
    hits = actions.filter(([n, k]) => words.every(w => `${n} ${k}`.toLowerCase().includes(w))); at = 0;
    ml.replaceChildren(...hits.map(([n, k], i) => { const li = make('li', n); li.id = 'm' + i; li.setAttribute('role', 'option'); li.append(make('span', k)); li.onclick = () => pick(i); return li; }));
    if (!hits.length) ml.append(make('li', 'Nothing matches. Try “resume” or “night”.'));
    mark();
  };
  const show = () => { if (menu.open) return; mq.value = ''; menu.showModal(); filterMenu(); mq.focus(); };
  mq.oninput = filterMenu;
  mq.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); mark(); }
    if (e.key === 'Enter') { e.preventDefault(); pick(at); }
  };
  menu.onclick = e => { if (e.target === menu) menu.close(); };
  $('#find').onclick = show; $('#find').title = 'Search (Ctrl K or ⌘K)';
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); show(); }
  });

  /* ---------- Cards lean toward the cursor ---------- */
  document.querySelectorAll('.lead article').forEach(c => {
    c.addEventListener('pointermove', e => {
      if (root.classList.contains('still') || e.pointerType !== 'mouse') return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}
