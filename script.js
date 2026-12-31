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
  const out = document.getElementById('used'), box = document.getElementById('skillset');
  for (const [group, items] of Object.entries(skills)) {
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = group;
    for (const [skill, places] of Object.entries(items)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = skill;
      b.setAttribute('aria-pressed', 'false');
      b.onclick = () => {
        box.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', 'true');
        out.replaceChildren(`${skill}: `, ...places.flatMap(([name, id], i) => {
          const link = document.createElement('a');
          link.href = '#' + id;
          link.textContent = name;
          return i ? [', ', link] : [link];
        }));
      };
      dd.append(b);
    }
    row.append(dt, dd);
    box.append(row);
  }
}
