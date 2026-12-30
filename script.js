// Each skill lists the places it was used. Edit here to add or change a skill.
{
  const ge = 'GE Appliances', icode = 'iCode', knead = 'Knead Investing', tbmh = 'Tampa Bay Mental Health',
    mil = 'UF Machine Intelligence Laboratory', research = 'AI investment research automation',
    claims = 'claims lifecycle tracker', atlas = 'Atlas', derm = 'OpenDermatology',
    chain = 'Blockchain voting', guy = 'El Indio chatbot';
  const skills = {
    Languages: {
      Python: [research, atlas, derm, guy], SQL: [tbmh, claims, derm, chain], 'C#': [tbmh, claims],
      'C++': [mil, derm, chain], Java: [ge, icode], TypeScript: [claims], Lua: [icode]
    },
    Frameworks: {
      React: [knead, tbmh, claims, atlas, derm, chain], 'ASP.NET Core': [claims],
      'Spring Boot': [ge], 'Node.js': [knead], FastAPI: [atlas], xUnit: [claims]
    },
    'Cloud and data': {
      AWS: [ge, tbmh, claims], PostgreSQL: [claims, derm, chain], Redis: [knead], Docker: [claims],
      Jenkins: [ge], 'GitHub Actions': [claims], 'REST APIs': [ge, knead, research, claims]
    },
    'AI and vision': {
      'Claude API': [research], MCP: [research], n8n: [research], PyTorch: [atlas],
      TensorFlow: [guy], YOLO: [mil], OpenCV: [derm], ROS: [mil]
    }
  };
  const list = new Intl.ListFormat('en', { type: 'conjunction' });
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
        out.textContent = `${skill}: ${list.format(places)}.`;
      };
      dd.append(b);
    }
    row.append(dt, dd);
    box.append(row);
  }
}
