/* Every topic, by name. mock: is it in the January 2027 mock? That only sets the switch the first time.
   first: the smaller topics to practise first. A topic only shows in the game once it has questions. */
(function () {
  const G = window.G;
  G.TOPICS = [
    { id: 'hazards', paper: 1, mock: 1, name: 'Natural hazards', subs: { what: 'What hazards are' } },
    { id: 'tectonics', paper: 1, mock: 1, first: ['plates', 'reduce'], name: 'Tectonic hazards', subs: { plates: 'Plates and margins', effects: 'Effects and responses', reduce: 'Living with the risk' } },
    { id: 'weather', paper: 1, mock: 0, name: 'Weather hazards', subs: { air: 'Global circulation', storms: 'Tropical storms', uk: 'Extreme weather in the UK' } },
    { id: 'climate', paper: 1, mock: 0, name: 'Climate change', subs: { why: 'Evidence and causes', manage: 'Effects and managing it' } },
    { id: 'ecosystems', paper: 1, mock: 1, first: ['parts'], name: 'Ecosystems', subs: { parts: 'How ecosystems work', world: 'Global ecosystems' } },
    { id: 'rainforests', paper: 1, mock: 1, name: 'Tropical rainforests', subs: { life: 'Climate, soils and life', cut: 'Deforestation', manage: 'Sustainable management' } },
    { id: 'deserts', paper: 1, mock: 1, name: 'Hot deserts', subs: { life: 'Climate, soils and life', use: 'Opportunities and challenges', spread: 'Desertification' } },
    { id: 'uk', paper: 1, mock: 1, name: 'UK landscapes', subs: { relief: 'Uplands, lowlands and rivers' } },
    { id: 'coasts', paper: 1, mock: 1, first: ['process', 'land', 'manage'], name: 'Coasts', subs: { process: 'Waves and processes', land: 'Coastal landforms', manage: 'Managing coasts' } },
    { id: 'rivers', paper: 1, mock: 1, first: ['process', 'basin', 'land', 'flood'], name: 'Rivers', subs: { process: 'Profiles and processes', basin: 'Drainage basins', land: 'River landforms', flood: 'Flooding and managing it' } },
    { id: 'urban', paper: 2, mock: 1, name: 'Urban issues', subs: {} },
    { id: 'economic', paper: 2, mock: 1, name: 'The changing economic world', subs: { dtm: 'Demographic Transition Model' } },
    { id: 'resources', paper: 2, mock: 1, name: 'Resources and water', subs: {} },
    { id: 'fieldwork', paper: 3, mock: 1, name: 'Fieldwork', subs: { unseen: 'Unseen fieldwork', mine: 'My fieldwork' } },
    { id: 'issue', paper: 3, mock: 0, name: 'Issue evaluation', subs: {} },
    { id: 'skills', paper: 0, mock: 1, name: 'Skills', subs: { maps: 'Maps', graphs: 'Graphs', datamaps: 'Maps that show data', numbers: 'Numbers', photos: 'Photos, sketch maps and satellite images' } }
  ];
  G.topicOf = t => G.TOPICS.find(x => x.id === t);
  G.subName = (t, u) => { const x = G.topicOf(t); return x ? x.name + (u && x.subs[u] ? ': ' + x.subs[u].charAt(0).toLowerCase() + x.subs[u].slice(1) : '') : ''; };
  /* the mock papers. Each date can be changed in Settings. t: which papers' topics to practise for it (0 is skills) */
  G.MOCKS = [{ id: 'p1', d: '2027-01-05', name: 'Paper 1', t: [1, 0] }, { id: 'p3', d: '2027-01-05', name: 'Fieldwork', t: [3, 0] }, { id: 'p2', d: '2027-01-12', name: 'Paper 2', t: [2, 0] }];
})();
