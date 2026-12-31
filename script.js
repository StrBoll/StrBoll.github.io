// Each skill lists the places it was used. Edit here to add or change a skill.
{
  const ge = ['GE Appliances', 'ge'], icode = ['iCode', 'icode'], knead = ['Knead Investing', 'knead'],
    tbmh = ['Tampa Bay Mental Health', 'tbmh'], mil = ['UF Machine Intelligence Laboratory', 'mil'],
    research = ['AI investment research automation', 'research'], claims = ['Claims lifecycle tracker', 'claims'], site = ['Tampa Bay Mental Health website', 'tbmhsite'],
    atlas = ['Atlas', 'atlas'], derm = ['OpenDermatology', 'derm'], chain = ['Blockchain voting', 'chain'],
    guy = ['El Indio chatbot', 'guy'];
  const skills = {
    Languages: {
      Python: [research, atlas, derm, guy], SQL: [tbmh, claims, derm, chain], 'C#': [tbmh, claims],
      'C++': [mil, derm, chain], Java: [ge, icode], TypeScript: [site, claims], Lua: [icode]
    },
    Frameworks: {
      React: [knead, tbmh, site, claims, atlas, derm, chain], 'ASP.NET Core': [claims],
      'Spring Boot': [ge], 'Node.js': [knead], FastAPI: [atlas], xUnit: [claims], Tailwind: [site]
    },
    'Cloud and data': {
      AWS: [ge, tbmh, claims], PostgreSQL: [claims, derm, chain], Redis: [knead], Docker: [claims],
      Jenkins: [ge], 'GitHub Actions': [claims], 'REST APIs': [ge, knead, research, claims], WebSocket: [knead]
    },
    'Business and finance': {
      'Team leadership': [knead], Partnerships: [knead, ge], 'Trading APIs': [knead], 'Investment research': [knead, research], Teaching: [icode]
    },
    'AI and vision': {
      'Claude API': [research], MCP: [research], n8n: [research], PyTorch: [atlas], ONNX: [derm],
      TensorFlow: [guy], YOLO: [mil], OpenCV: [derm], ROS: [mil]
    }
  };
  const $ = id => document.getElementById(id), out = $('used'), box = $('skillset'), list = $('places'), wires = $('wires');
  const make = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
  const chips = [], spots = new Map(), links = [];
  let chosen = null;

  // Light up the wires that touch one skill or one place.
  const light = on => {
    const live = links.filter(l => on && (l.chip === on || l.spot === on));
    links.forEach(l => l.path.classList.toggle('on', live.includes(l)));
    [...chips, ...spots.values()].forEach(e => { e.classList.toggle('lit', live.some(l => l.chip === e || l.spot === e)); e.classList.toggle('dim', live.length > 0 && !live.some(l => l.chip === e || l.spot === e)); });
    live.forEach(l => wires.append(l.path)); // bright wires go on top
  };
  const watch = e => {
    e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') light(e); });
    e.addEventListener('pointerleave', () => light(chosen));
  };

  for (const [group, items] of Object.entries(skills)) {
    const row = make('div'), dd = make('dd');
    for (const [skill, places] of Object.entries(items)) {
      const b = make('button', skill);
      b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.onclick = () => {
        chips.forEach(c => c.setAttribute('aria-pressed', c === b)); chosen = b; light(b);
        out.replaceChildren(`${skill}: `, ...places.flatMap(([name, id], i) => {
          const link = make('a', name); link.href = '#' + id;
          return i ? [', ', link] : [link];
        }));
      };
      watch(b); chips.push(b); dd.append(b);
      for (const [name, id] of places) {
        if (!spots.has(id)) { const a = make('a', name); a.href = '#' + id; a.addEventListener('focus', () => light(a)); a.addEventListener('blur', () => light(chosen)); watch(a); spots.set(id, a); }
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('pathLength', 1); wires.append(path); links.push({ chip: b, spot: spots.get(id), path });
      }
    }
    row.append(make('dt', group), dd); box.append(row);
  }
  // Same order as the page, top to bottom.
  [...spots].sort(([a], [b]) => $(a).compareDocumentPosition($(b)) & 4 ? -1 : 1).forEach(([, a]) => { const li = make('li'); li.append(a); list.append(li); });

  const wire = () => {
    const o = wires.getBoundingClientRect(); if (!list.offsetWidth) return;
    const at = new Map([...chips, ...spots.values()].map(e => [e, e.getBoundingClientRect()]));
    for (const { chip, spot, path } of links) {
      const a = at.get(chip), b = at.get(spot), x1 = a.right - o.left, y1 = a.top + a.height / 2 - o.top, x2 = b.left - o.left, y2 = b.top + b.height / 2 - o.top, m = Math.max(60, (x2 - x1) * .5);
      path.setAttribute('d', `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`);
    }
  };
  new ResizeObserver(wire).observe(box); document.fonts?.ready.then(wire);
}
