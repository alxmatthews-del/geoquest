/* The school's own list of places for Paper 1. Every fact has at least two sources: see SOURCES.md.
   who: what kind of example it is. use: what it is good for. f: key facts [label, fact]. c, e, r: causes, effects, responses (or the headings in `heads`). */
(function () {
  const G = window.G, P = G.PLACES = {};
  const add = (id, o) => { P[id] = Object.assign({ heads: ['Causes', 'Effects', 'Responses'] }, o, { id }); };
  add('japan', { name: 'Japan, 2011', t: 'tectonics', who: 'Earthquake and tsunami in a richer country', where: 'Off the north-east coast of Honshu, Japan', when: '11 March 2011', pic: 'japan',
    f: [['Strength', 'Magnitude about 9.0'], ['Plate margin', 'Destructive: the Pacific Plate sinks under Japan'], ['Tsunami height', 'Up to about 40 metres'], ['Deaths', 'About 15,900 deaths confirmed, and about 2,500 people missing'], ['Buildings', 'About 122,000 buildings destroyed'], ['Cost', 'Up to about US$235 billion'], ['Power station', 'The Fukushima nuclear power station was badly damaged']],
    c: ['The Pacific Plate is pushed under Japan at a destructive margin.', 'Pressure built up, then the plates slipped and the sea bed moved.'],
    e: ['Primary: strong shaking damaged buildings, roads and railways.', 'Secondary: a tsunami went up to about 10 km inland.', 'Secondary: the sea damaged the nuclear power station, so everyone within 20 km had to leave.'],
    r: ['Immediate: a tsunami warning went out about 3 minutes after the earthquake.', 'Immediate: soldiers searched for people. Other countries sent rescue teams.', 'Long-term: Japan set up a Reconstruction Agency and built hundreds of sea walls.'],
    use: ['Effects and responses in a richer country', 'How monitoring, protection and planning reduce risk', 'Comparing with Nepal'] });
  add('nepal', { name: 'Nepal, 2015', t: 'tectonics', who: 'Earthquake in a poorer country', where: 'Gorkha, about 80 km north-west of Kathmandu, Nepal', when: '25 April 2015', pic: 'nepal',
    f: [['Strength', 'Magnitude about 7.8'], ['Plate margin', 'The Indian Plate pushes under the Eurasian Plate'], ['Deaths', 'About 9,000 people died'], ['Injured', 'About 22,000 people were hurt'], ['Houses', 'About 500,000 houses destroyed'], ['People affected', 'About 8 million people'], ['Cost', 'About US$7 billion of damage and losses']],
    c: ['The Indian Plate pushes into and under the Eurasian Plate.', 'Many homes were not built to stand up to shaking.'],
    e: ['Primary: homes, schools and old temples in Kathmandu fell down.', 'Secondary: an avalanche on Mount Everest killed about 20 people.', 'Secondary: landslides blocked roads, so help could not reach some villages.'],
    r: ['Immediate: India sent rescue teams within hours. Other countries sent tents, food and doctors.', 'Immediate: the United Nations asked the world for US$415 million.', 'Long-term: families got a grant of 300,000 rupees to rebuild a safer home.', 'Long-term: two years later, only about 5% of destroyed homes were rebuilt.'],
    use: ['Effects and responses in a poorer country', 'Why wealth changes the effects', 'Comparing with Japan'] });
  add('epping', { name: 'Epping Forest', t: 'ecosystems', who: 'Small UK ecosystem', where: 'North-east London and Essex', when: 'Protected by law since 1878', pic: 'epping', heads: ['How it works', 'If one part changes', 'How it is managed'],
    f: [['Size', 'About 2,400 hectares'], ['Main trees', 'Oak, beech and hornbeam'], ['Old trees', 'More than 50,000 very old trees'], ['Protected wildlife area', 'About two thirds of the forest'], ['Visits', 'About 4.5 million a year'], ['Who looks after it', 'The City of London Corporation']],
    c: ['Producers: oak, beech, holly and grass make food from sunlight.', 'Consumers: caterpillars and mice eat plants. Owls and foxes eat them.', 'Decomposers: fungi and bacteria rot dead leaves and put nutrients back in the soil.'],
    e: ['If trees are cut down, birds and insects lose food and homes.', 'If visitors stamp the soil hard, rain can’t soak in and plants can’t grow.'],
    r: ['Pollarding: cutting branches above head height keeps old trees alive for longer.', 'Cattle graze in some parts, which keeps open grass for wild flowers.'],
    use: ['How producers, consumers and decomposers depend on each other', 'What happens when one part changes'] });
  add('malaysia', { name: 'Malaysia', t: 'rainforests', who: 'Tropical rainforest', where: 'South-east Asia: the Malay Peninsula and part of Borneo', when: 'Large-scale clearing since the 1900s', pic: 'malaysia', heads: ['Why forest is cut', 'Impacts', 'Managing it sustainably'],
    f: [['Forest left', 'More than half of the land'], ['Forest lost', 'About 8.6% between 1990 and 2010'], ['Palm oil', 'The second largest producer in the world'], ['Palm oil land', 'About 5.6 million hectares'], ['Bakun Dam flooded', 'About 700 km² of land in Sarawak'], ['Bakun Dam power', 'About 2,400 megawatts'], ['People moved for the dam', 'About 10,000']],
    c: ['Commercial farming: forest is cleared for oil palm.', 'Logging: hardwood trees are cut and sold.', 'Energy: the Bakun Dam flooded about 700 km² to make electricity.', 'Roads for logging open up new areas of forest.'],
    e: ['Economic: jobs and money from palm oil, wood and electricity.', 'Soil erosion: with no roots to hold it, rain washes soil away.', 'Climate change: fewer trees take in carbon dioxide.', 'Wildlife such as the orangutan loses its home.'],
    r: ['Selective logging: since 1978 only some trees are cut, so the forest can grow back.', 'National parks such as Taman Negara protect the forest and bring money from visitors.'],
    use: ['Causes and impacts of deforestation', 'Managing rainforest sustainably'] });
  add('thar', { name: 'Thar Desert', t: 'deserts', who: 'Hot desert', where: 'Rajasthan, north-west India, and part of Pakistan', when: 'Main canal started in 1958', pic: 'thar', heads: ['Opportunities', 'Challenges', 'Stopping desertification'],
    f: [['Size', 'More than 200,000 km²'], ['Rain', 'About 100 to 300 mm a year'], ['Hottest days', 'About 50°C'], ['People', 'The most crowded desert in the world: about 83 people per km²'], ['Canal', 'Indira Gandhi Canal, about 650 km long'], ['Farmland watered', 'About 3,500 km²'], ['Solar power', 'Bhadla Solar Park makes over 2,000 megawatts']],
    c: ['Farming: canal water lets people grow wheat and cotton.', 'Energy: sun and wind make electricity at Bhadla and Jaisalmer.', 'Mining: gypsum and limestone are dug up for cement and plaster.', 'Tourism: visitors pay for camel trips from Jaisalmer.'],
    e: ['Extreme heat: work outside is dangerous on 50°C days.', 'Water supply: most rain falls between June and September, and some years are very dry.', 'Too much canal water can leave salt in the soil, so crops fail.', 'Inaccessibility: it is huge and villages are far apart, so it is hard to move goods.'],
    r: ['Planting trees and grass holds sand dunes in place.', 'Rows of trees slow the wind, so less soil blows away.', 'The khejri tree gives shade, wood and animal food, and helps the soil.'],
    use: ['Opportunities and challenges in a hot desert', 'Causes of desertification and ways to reduce it'] });
  add('dorset', { name: 'Dorset coast', t: 'coasts', who: 'Coastal landforms', where: 'South coast of England', when: 'Landforms made over thousands of years', pic: 'dorset', heads: ['Erosion landforms', 'Deposition landforms', 'Why it looks like this'],
    f: [['Arch', 'Durdle Door, made of limestone'], ['Stacks and stumps', 'Old Harry Rocks, made of chalk'], ['Cove', 'Lulworth Cove'], ['Long beach', 'Chesil Beach, about 29 km long'], ['Headland', 'Ballard Point, made of chalk'], ['Bay', 'Swanage Bay, worn into soft clay']],
    c: ['Old Harry Rocks: waves made caves, then arches, then stacks in chalk.', 'Durdle Door: waves broke right through hard limestone.', 'Lulworth Cove: waves cut through limestone, then wore away the soft clay and sand behind.'],
    e: ['Chesil Beach: a long bank of pebbles that joins the Isle of Portland.', 'The Fleet is the shallow lagoon behind Chesil Beach.'],
    r: ['Near Swanage, bands of hard and soft rock meet the sea, so there are headlands and bays.', 'At Lulworth, the bands run along the coast, so a cove forms where the hard rock breaks.'],
    use: ['Naming a real place for any coastal landform', 'How rock type shapes the coast'] });
  add('swanage', { name: 'Swanage Bay', t: 'coasts', who: 'Coast that is defended', where: 'Swanage, Dorset', when: '2005 to 2006', pic: 'swanage', heads: ['Why it was needed', 'Good points', 'Problems'],
    f: [['New groynes', '18 wooden groynes'], ['New sand', 'About 90,000 m³'], ['Where the sand came from', 'Poole Harbour'], ['Cost', 'About £2.2 million'], ['More sand needed', 'About 40,000 m³ every 20 years'], ['Type of management', 'Hard and soft engineering']],
    c: ['The beach was getting smaller and the sea wall could be damaged.', 'The town, its main road and hotels needed protecting.'],
    e: ['Social: people get a wider beach and safer homes.', 'Economic: more visitors spend money in the town.', 'Environmental: a sandy beach looks more natural than a big wall.'],
    r: ['The groynes trap sand, so less reaches the north end of the bay.', 'Sand washes away, so more must be paid for later.'],
    use: ['A coastal management scheme in the UK', 'Comparing with Studland Bay'] });
  add('studland', { name: 'Studland Bay', t: 'coasts', who: 'Coast left to change naturally', where: 'Studland, Dorset, just north of Swanage', when: 'Old defences taken away in 2025', pic: 'studland', heads: ['Why this plan', 'Good points', 'Problems'],
    f: [['Who looks after it', 'The National Trust'], ['Plan', 'Let the coast change naturally'], ['Beach length', 'About 4 km, with sand dunes behind'], ['Visitors', 'Up to about 25,000 on a busy summer day'], ['Storm Ciarán, 2023', 'Up to 4 metres of cliff lost in one night'], ['Defences', 'Removed at Middle Beach in 2025']],
    c: ['Few buildings are at risk, so big defences cost more than they save.', 'Groynes would not stop the worst storms from the east.'],
    e: ['Environmental: dunes and heath stay natural for wildlife.', 'Economic: no new sea walls to build or repair.'],
    r: ['Land is lost, so paths and beach buildings have to move back.', 'Beach huts were in danger, so they could not stay where they were.'],
    use: ['Managed retreat', 'Comparing with Swanage Bay'] });
  add('severn', { name: 'River Severn', t: 'rivers', who: 'River landforms', where: 'From mid Wales to the Bristol Channel', when: 'The longest river in Great Britain', pic: 'severn', heads: ['Upper course', 'Middle course', 'Lower course'],
    f: [['Length', 'About 354 km'], ['Source', 'Plynlimon, Wales, about 610 m above sea level'], ['Waterfall', 'Severn-Break-its-Neck, in Hafren Forest'], ['Gorge', 'Ironbridge Gorge, Shropshire'], ['Meanders', 'Around Shrewsbury'], ['Flood plain', 'Around Tewkesbury'], ['Mouth', 'A wide estuary. The tide can rise about 15 m']],
    c: ['Steep land and vertical erosion make a V-shaped valley.', 'Waterfalls form where hard rock sits on soft rock.'],
    e: ['Lateral erosion makes meanders. One almost circles Shrewsbury.', 'The river cuts through Ironbridge Gorge.'],
    r: ['The river is wide and floods onto a flat flood plain.', 'The tide drops mud in the estuary, which makes mudflats.'],
    use: ['Naming a real place for any river landform', 'How a river changes downstream'] });
  add('tewkesbury', { name: 'Tewkesbury', t: 'rivers', who: 'River flooding', where: 'Gloucestershire, where the River Severn meets the River Avon', when: 'July 2007', pic: 'tewkesbury',
    f: [['Rain', 'About 140 mm in one day close by'], ['Where rivers meet', 'The Severn and the Avon'], ['Deaths', '3 people died in the town'], ['Homes with no tap water', 'About 140,000'], ['How long with no water', 'About 16 days'], ['Roads', 'The town was completely cut off']],
    c: ['Physical: weeks of rain had filled the soil, so new rain ran off the land.', 'Physical: two big rivers meet here.', 'Human: homes and roads have been built close to the flood plain.'],
    e: ['Social: about 140,000 homes had no clean tap water.', 'Economic: shops and homes needed repairs.', 'The Mythe water works flooded.'],
    r: ['Helicopters and boats rescued people.', 'Tankers and bottles of water were brought in.'],
    use: ['Causes and effects of river flooding'] });
  add('bewdley', { name: 'Bewdley', t: 'rivers', who: 'Flood management scheme', where: 'Worcestershire, on the River Severn', when: 'First barriers finished in 2006', pic: 'bewdley', heads: ['Why it was needed', 'What was done', 'Good points and problems'],
    f: [['Flood in 2000', 'About 140 homes and shops flooded'], ['Type of defence', 'Metal barriers that can be taken down'], ['Where', 'Severnside, on the west bank'], ['Homes and shops protected', 'About 175'], ['Cost', 'About £7 to £11 million. Sources differ'], ['Other bank', 'Beales Corner, which got its own scheme in 2025']],
    c: ['The River Severn flooded the town in 2000.', 'Homes, shops and old buildings line the river.'],
    e: ['Workers put up metal barriers when a flood is forecast.', 'Beales Corner now has walls with glass panels and barriers.'],
    r: ['Social: people still have a river view when the barriers are down.', 'Economic: shops stay open and visitors still come.', 'Problem: workers must put the barriers up in time.', 'Problem: until 2025 the other bank only had temporary barriers.'],
    use: ['A flood management scheme in the UK'] });
  /* groups for "Which place?" and the weaker-first order */
  G.placesOf = t => Object.values(P).filter(p => p.t === t);
  /* the facts to learn, in one list. key: where it is kept in the save */
  G.factsOf = p => [['Where', p.where], ['When', p.when]].concat(p.f, p.c.map(x => [p.heads[0], x]), p.e.map(x => [p.heads[1], x]), p.r.map(x => [p.heads[2], x]));
})();
