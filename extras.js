// Demos and extras: fridge scanner, Guy the chatbot, search menu, catch log and sound.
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

  /* ---------- Catch log ---------- */
  const facts = {
    Snook: 'I founded UF’s AWS Club and gave cloud computing lectures for two semesters.',
    Tarpon: 'I was on a winning team at the IBM Hackathon during UF x AI Days 2024.',
    Redfish: 'I’ve made the Dean’s List three times.',
    Sheepshead: 'I’m an AWS Certified Cloud Practitioner.',
    Mullet: 'Three parents of my iCode students have asked me for private tutoring.',
    Grouper: 'At Knead, caching with Redis made data retrieval 60% faster than querying the database directly.'
  };
  const got = new Set(), log = $('#log'), body = $('#logbody'), logbtn = $('#logbtn');
  const drawLog = () => {
    logbtn.querySelector('b').textContent = `${got.size}/6`;
    body.querySelector('ul').replaceChildren(...Object.entries(facts).map(([n, f]) => {
      const li = make('li', '', got.has(n) ? '' : 'miss'); li.append(make('b', n), got.has(n) ? f : 'Not caught yet'); return li;
    }));
  };
  logbtn.onclick = () => { body.hidden = !body.hidden; logbtn.setAttribute('aria-expanded', !body.hidden); };
  addEventListener('catch', e => {
    const n = e.detail, fresh = !got.has(n);
    got.add(n); log.hidden = false; drawLog(); plop();
    if (fresh && got.size === 6) toast('You caught all six!', facts[n] + ' Now you know me pretty well. Let’s talk.');
    else toast(fresh ? `${n} caught` : `Another ${n.toLowerCase()}`, fresh ? facts[n] : 'You already have this one in your log.');
  });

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
  const plop = () => {
    if (!on) return;
    const o = ctx.createOscillator(), v = ctx.createGain(), t = ctx.currentTime;
    o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(820, t + .13);
    v.gain.setValueAtTime(.16, t); v.gain.exponentialRampToValueAtTime(.001, t + .18);
    o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + .2);
  };
  $('#sound').onclick = sound;

  /* ---------- Search menu ---------- */
  const go = id => () => { document.getElementById(id).scrollIntoView(); };
  const open = url => () => { location.href = url; };
  const sky = s => () => { scrollTo(0, 0); dispatchEvent(new CustomEvent('sky', { detail: s })); };
  const actions = [
    ['Experience', 'Section', go('experience')], ['Projects', 'Section', go('projects')], ['Skills', 'Section', go('skills')],
    ['Education', 'Section', go('education')], ['Contact', 'Section', go('contact')],
    ['Open my resume', 'PDF', open('Phillip-Boll-Resume.pdf')],
    ['Copy my email address', 'Action', async () => { try { await navigator.clipboard.writeText('phillipboll107@gmail.com'); toast('Email address copied', 'phillipboll107@gmail.com'); } catch { toast('My email address', 'phillipboll107@gmail.com'); } }],
    ['GitHub', 'Link', open('https://github.com/StrBoll')], ['LinkedIn', 'Link', open('https://www.linkedin.com/in/phillipboll/')],
    ['GE Appliances', 'Experience', go('ge')], ['iCode School', 'Experience', go('icode')], ['Knead Investing', 'Experience', go('knead')],
    ['Tampa Bay Mental Health', 'Experience', go('tbmh')], ['UF Machine Intelligence Laboratory', 'Experience', go('mil')],
    ['AI investment research automation', 'Project', go('research')], ['Claims lifecycle tracker', 'Project', go('claims')],
    ['Blockchain voting', 'Project', go('chain')], ['Guy, the El Indio chatbot', 'Project', go('guy')],
    ['Atlas', 'Project', go('atlas')], ['OpenDermatology', 'Project', go('derm')],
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
