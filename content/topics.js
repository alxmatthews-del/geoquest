/* Every topic, by name. mock: is it in the January 2027 mock? That only sets the switch the first time.
   A topic only shows in the game once it has questions. */
(function () {
  const G = window.G;
  G.TOPICS = [
    { id: 'hazards', paper: 1, mock: 1, name: 'Natural hazards', subs: { what: 'What hazards are' } },
    { id: 'tectonics', paper: 1, mock: 1, name: 'Tectonic hazards', subs: { plates: 'Plates and margins', effects: 'Effects and responses', reduce: 'Living with the risk' } },
    { id: 'weather', paper: 1, mock: 0, name: 'Weather hazards', subs: { air: 'Global circulation', storms: 'Tropical storms', uk: 'Extreme weather in the UK' } },
    { id: 'climate', paper: 1, mock: 0, name: 'Climate change', subs: { why: 'Evidence and causes', manage: 'Effects and managing it' } },
    { id: 'ecosystems', paper: 1, mock: 1, name: 'Ecosystems', subs: { parts: 'How ecosystems work', world: 'Global ecosystems' } },
    { id: 'rainforests', paper: 1, mock: 1, name: 'Tropical rainforests', subs: { life: 'Climate, soils and life', cut: 'Deforestation', manage: 'Sustainable management' } },
    { id: 'deserts', paper: 1, mock: 1, name: 'Hot deserts', subs: { life: 'Climate, soils and life', use: 'Opportunities and challenges', spread: 'Desertification' } },
    { id: 'uk', paper: 1, mock: 1, name: 'UK landscapes', subs: { relief: 'Uplands, lowlands and rivers' } },
    { id: 'coasts', paper: 1, mock: 1, name: 'Coasts', subs: { process: 'Waves and processes', land: 'Coastal landforms', manage: 'Managing coasts' } },
    { id: 'rivers', paper: 1, mock: 1, name: 'Rivers', subs: { process: 'Profiles and processes', land: 'River landforms', flood: 'Flooding and managing it' } },
    { id: 'urban', paper: 2, mock: 1, name: 'Urban issues', subs: {} },
    { id: 'economic', paper: 2, mock: 1, name: 'The changing economic world', subs: {} },
    { id: 'resources', paper: 2, mock: 1, name: 'Resources and water', subs: {} },
    { id: 'fieldwork', paper: 3, mock: 1, name: 'Fieldwork', subs: { unseen: 'Unseen fieldwork', mine: 'My fieldwork' } },
    { id: 'issue', paper: 3, mock: 0, name: 'Issue evaluation', subs: {} },
    { id: 'skills', paper: 0, mock: 1, name: 'Skills', subs: { maps: 'Maps', graphs: 'Graphs', datamaps: 'Maps that show data', numbers: 'Numbers' } }
  ];
  G.topicOf = t => G.TOPICS.find(x => x.id === t);
  G.subName = (t, u) => { const x = G.topicOf(t); return x ? x.name + (u && x.subs[u] ? ': ' + x.subs[u].charAt(0).toLowerCase() + x.subs[u].slice(1) : '') : ''; };
  /* the mock papers, in date order */
  G.MOCKS = [{ d: [2027, 0, 5], name: 'Paper 1 and fieldwork' }, { d: [2027, 0, 12], name: 'Paper 2' }];
})();
