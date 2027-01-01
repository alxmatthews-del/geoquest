/* Learning cards: about 25 words each, with a picture. [[word]] can be tapped for its meaning.
   G.CARDS[topic] = [[heading, words, picture, smaller topic]] */
(function () {
  const G = window.G, p = (id, how) => () => G.pic(id, how || 'all'), F = G.fig, place = id => () => G.scenePic(id);
  G.CARDS = {
    hazards: [
      ['What is a natural hazard?', 'A natural event that can hurt people or damage property. With no people there, it isn’t a [[hazard]].', () => G.scenePic('japan'), 'what'],
      ['Two main types', '**Tectonic**: earthquakes, volcanoes, [[tsunami]]s.\n**Weather**: storms, floods, droughts.', p('destructive', 'none'), 'what'],
      ['What makes risk higher?', 'More people. Weak buildings. Little money to prepare. Events that happen often or are very strong.', () => G.scenePic('nepal'), 'what']],
    tectonics: [
      ['Plates', 'The Earth’s [[crust]] is split into [[plate]]s. They move a few centimetres a year. Most earthquakes and volcanoes are where plates meet.', () => G.geo.world({ marks: G.geo.VOLC, tri: 1, key: 'Active volcano', alt: 'World map of volcanoes' }), 'plates'],
      ['Destructive margin', 'Plates move **together**. The heavier oceanic plate sinks. You get strong earthquakes and volcanoes.', p('destructive'), 'plates'],
      ['Constructive margin', 'Plates move **apart**. [[Magma]] fills the gap and makes new rock. You get volcanoes and small earthquakes.', p('constructive'), 'plates'],
      ['Conservative margin', 'Plates slide **past** each other. They stick, then slip. You get strong earthquakes, but no volcanoes.', p('conservative'), 'plates'],
      ['Effects', '**Primary**: caused straight away by shaking, such as falling buildings.\n**Secondary**: happens later, such as a [[tsunami]] or disease.', () => G.scenePic('nepal'), 'effects'],
      ['Responses', '**Immediate**: rescue, tents, food.\n**Long-term**: rebuild stronger homes, make better plans.', () => G.scenePic('japan'), 'effects'],
      ['Why live there?', 'Fertile soil, heat for electricity, visitors, family, work. Some people can’t afford to leave.', p('destructive', ['Volcano']), 'reduce'],
      ['Four ways to lower the risk', '**[[Monitoring]]**: watch for signs.\n**[[Prediction]]**: say when.\n**[[Protection]]**: strong buildings.\n**[[Planning]]**: drills and safe places to build.', () => G.scenePic('japan'), 'reduce']],
    ecosystems: [
      ['What is an ecosystem?', 'Living things and their surroundings, all linked. It can be as small as a pond or as big as a rainforest.', () => G.scenePic('epping'), 'parts'],
      ['Who eats what', '**[[Producer]]s** make food from sunlight.\n**[[Consumer]]s** eat plants or animals.\n**[[Decomposer]]s** break down dead things.', p('foodweb'), 'parts'],
      ['Nutrient cycle', 'Leaves fall. [[Decomposer]]s put the nutrients into the soil. Roots take them up. Then it starts again.', p('nutrients'), 'parts'],
      ['One change affects the rest', 'If mice die, owls have less food. More seeds are left, so more plants can grow. Follow the arrows.', p('foodweb'), 'parts'],
      ['Biodiversity', 'The variety of living things in an area. Rainforests have a lot. Deserts have less, and it is mostly near water.', p('layers', 'none'), 'parts'],
      ['Where they are in the world', 'Rainforest: near the Equator. Hot desert: about 15° to 30° north and south (shaded). Tundra: near the Arctic.', () => G.geo.world({ bands: [[30, 15], [-15, -30]], alt: 'World map with desert bands shaded' }), 'world']],
    rainforests: [
      ['Climate', 'About 27°C all year, with over 2,000 mm of rain. There is no cold season, so plants always grow.', () => F.climate({ rain: [260, 240, 280, 260, 220, 180, 160, 160, 200, 240, 280, 280], temp: [26, 26, 27, 27, 27, 27, 26, 27, 27, 27, 26, 26], rmax: 320, rstep: 40, tmin: 0, tmax: 40, tstep: 10 }), 'life'],
      ['Four layers', '[[Canopy]] leaves block the sun, so it is dark below. Each layer has different plants and animals.', p('layers'), 'life'],
      ['Poor soil', 'Most nutrients are in the plants, not the soil. Leaves rot fast and roots take the nutrients. Heavy rain washes the rest away.', p('nutrients'), 'life'],
      ['Adaptations', '**Drip tips**: rain runs off the leaf.\n**Buttress roots**: hold up tall trees.\n**Monkeys**: strong tails to hold branches.', p('layers', ['Emergents', 'Canopy']), 'life'],
      ['Why forest is cut', 'Farming, [[selective logging|logging]], mining, dams, roads and new homes. Most of it is to earn money.', place('malaysia'), 'cut'],
      ['What happens next', 'Jobs and money go up. But soil washes away, animals lose homes, and less carbon dioxide is taken in.', place('malaysia'), 'cut'],
      ['Managing it', '[[Selective logging]], replanting, [[ecotourism]], national parks, and agreements between countries. People use it, and it can still grow.', place('malaysia'), 'manage']],
    deserts: [
      ['Climate', 'Less than 250 mm of rain a year. Very hot days and cold nights, because there are few clouds to hold heat.', () => F.climate({ rain: [2, 4, 4, 2, 8, 20, 36, 38, 18, 2, 2, 2], temp: [15, 18, 24, 30, 34, 35, 33, 31, 31, 28, 22, 17], rmax: 320, rstep: 40, tmin: 0, tmax: 40, tstep: 10 }), 'life'],
      ['Adaptations', '**Cactus**: stores water, and has spines so it loses less.\n**Camel**: stores fat, and has wide feet.\n**Small animals**: come out at night.', place('thar'), 'life'],
      ['Opportunities', 'Minerals, energy from sun and wind, farming with canal water, and tourism.', place('thar'), 'use'],
      ['Challenges', 'Extreme heat, very little water, and long distances with few roads.', place('thar'), 'use'],
      ['Desertification', 'More people → more animals and more wood cut → bare soil → wind blows it away → desert.', place('thar'), 'spread'],
      ['How to stop it', 'Plant rows of trees. Put stone lines across slopes. Save water. Keep fewer animals. Use cheap local tools.', place('thar'), 'spread']],
    uk: [
      ['Uplands and lowlands', 'Most high land is in the north and west. Most low land is in the south and east.', () => G.geo.uk({ hills: [['Scottish Highlands', 'Highlands', ''], ['Lake District', 'Lake District', 'l'], ['Pennines', 'Pennines', ''], ['Snowdonia', 'Snowdonia', 'l'], ['Dartmoor', 'Dartmoor', 'l']] }), 'relief'],
      ['Main rivers', 'Rivers start in hills and flow to the sea. The Severn is the longest in Great Britain.', () => G.geo.uk({ rivers: [['Severn', 'Severn', 'l'], ['Thames', 'Thames', ''], ['Trent', 'Trent', ''], ['Tees', 'Tees', '']] }), 'relief']],
    coasts: [
      ['Two types of wave', '**Constructive**: strong [[swash]]. It adds sand.\n**Destructive**: strong [[backwash]]. It takes sand away.', place('studland'), 'process'],
      ['Three ways waves erode', '**[[Hydraulic action]]**: air forced into cracks.\n**[[Abrasion]]**: stones grind the cliff.\n**[[Attrition]]**: stones hit each other.', p('platform', ['Cliff', 'Wave-cut notch']), 'process'],
      ['Weathering and mass movement', '[[Weathering]] breaks rock where it is. [[Mass movement]] is rock or soil falling or sliding down. Both help cliffs move back.', p('platform', ['Cliff', 'Fallen rock']), 'process'],
      ['Three types of mass movement', '**Sliding**: rock moves down in a straight line.\n**Slumping**: wet clay slips down in a curve.\n**Rock fall**: pieces drop off a steep cliff.', p('moves'), 'process'],
      ['Why waves drop sand', 'Waves slow down in calm, shallow places, such as a bay. Slow water can’t carry sand, so it drops it.', p('headlands', ['Bay']), 'process'],
      ['Longshore drift', 'Wind pushes [[swash]] up at an angle. [[Backwash]] comes straight back. Sand moves along the beach.', p('spit', ['Prevailing wind', 'Longshore drift']), 'process'],
      ['Headlands and bays', 'Soft rock erodes fast and makes a bay. Hard rock is left as a headland.', p('headlands'), 'land'],
      ['Crack to stump', 'Crack → cave → arch → stack → stump. Each one comes from the one before.', p('stack'), 'land'],
      ['Wave-cut platform', 'Waves cut a notch. The cliff above falls. The cliff moves back and leaves flat rock.', p('platform'), 'land'],
      ['Spit', '[[Longshore drift]] carries sand past the end of the land. In calm water it drops and builds up.', p('spit'), 'land'],
      ['Bar', 'A spit keeps growing until it joins both sides of a bay. The water trapped behind it is called a lagoon.', p('bar'), 'land'],
      ['Beaches and sand dunes', 'Waves drop sand to make a beach. Wind blows dry sand inland. Plants trap it, and it builds up into dunes.', place('studland'), 'land'],
      ['Hard engineering', '**Sea wall**: blocks waves.\n**[[Groyne]]s**: trap sand.\n**Rock armour** and **gabions**: soak up wave energy.', place('swanage'), 'manage'],
      ['Soft engineering', 'Add sand to a beach, change its shape, or plant dunes. It looks natural, but must be done again.', place('studland'), 'manage'],
      ['Managed retreat', 'Let the sea take land that isn’t worth much. It is cheaper, and makes new salt marsh.', place('studland'), 'manage']],
    rivers: [
      ['Drainage basin', 'All the land drained by one river. The edge is the [[watershed]]. Smaller rivers join at a [[confluence]].', p('basin'), 'basin'],
      ['Source to sea', 'Upper: steep, V-shaped valley. Middle: bends. Lower: wide and flat.', place('severn'), 'process'],
      ['The Bradshaw Model', 'Downstream there is more water, and the river is wider, deeper and faster. Stones get smaller and the slope gets gentler.', p('bradshaw'), 'process'],
      ['Four ways to erode', '[[Hydraulic action]], [[abrasion]], [[attrition]] and [[solution]]. Near the source the river cuts down. Later it cuts sideways.', p('waterfall', ['Undercut', 'Plunge pool']), 'process'],
      ['Four ways to carry', '**[[Traction]]**: big stones roll.\n**[[Saltation]]**: small stones bounce.\n**[[Suspension]]**: mud floats.\n**Solution**: dissolved.', p('meander', ['Fastest flow']), 'process'],
      ['Why rivers drop their load', 'A river slows when it gets wide, shallow or reaches the sea. Slow water drops the biggest stones first.', p('meander', ['Inside bend', 'Slip-off slope']), 'process'],
      ['Interlocking spurs', 'Near the source, a river is small and cuts down. It bends around hard hills, called spurs, like a closed zip.', p('spurs'), 'land'],
      ['Waterfall and gorge', 'Hard rock on soft rock. Soft rock wears away, the hard rock falls, and the waterfall moves back.', p('waterfall'), 'land'],
      ['Meander', 'Outside bend: fast water, erosion. Inside bend: slow water, [[deposition]].', p('meander'), 'land'],
      ['Ox-bow lake', 'The neck gets narrow. A flood cuts through. The old bend is blocked off.', p('oxbow'), 'land'],
      ['Flood plain and levées', 'When a river floods, it slows and drops its [[load]]. Heavy stones drop first and make [[levée]]s. Mud spreads over the [[flood plain]].', place('tewkesbury'), 'land'],
      ['Estuary', 'The wide river mouth where it meets the sea. The tide slows the river, so mud drops and makes mudflats.', place('severn'), 'land'],
      ['Hydrograph', 'Short [[lag time]] means water reaches the river fast, so flooding is more likely.', p('hydrograph'), 'flood'],
      ['What makes flooding likely', 'Heavy rain, steep hills, hard rock, no trees, and lots of roads and buildings.', place('tewkesbury'), 'flood'],
      ['Managing floods', '**Hard**: dams, straightening, embankments, relief channels.\n**Soft**: warnings, trees, no building on the flood plain.', place('bewdley'), 'flood'],
      ['River restoration', 'Put bends back into a straightened river and let it flood fields. Water moves slowly, so towns downstream are safer.', p('restore'), 'flood']],
    fieldwork: [
      ['Six steps', 'Question → collect data → present it → describe it → conclude → say how good it was.', () => F.scatter({ min: 0, max: 80, step: 20, x0: 0, x1: 1000, xstep: 200, xl: 'Distance (m)', yl: 'Noise (decibels)', data: [[50, 74], [200, 70], [350, 61], [500, 58], [750, 46], [900, 40]] }), 'unseen'],
      ['Two types of data', '**[[Primary data]]**: you collected it.\n**[[Secondary data]]**: someone else did, such as a map or census.', place('severn'), 'unseen'],
      ['Three ways to sample', '**Random**: by chance.\n**Systematic**: regular gaps, such as every 10 m.\n**Stratified**: a fair share from each group.', p('meander', 'none'), 'unseen'],
      ['Choose the right graph', 'Scatter: is there a link? Line: change over time. Bar: compare groups. Pie: parts of a whole.', () => F.bar({ min: 0, max: 40, step: 10, xl: 'Site', yl: 'Width (m)', data: [['1', 6], ['2', 14], ['3', 22], ['4', 35]] }), 'unseen'],
      ['Environmental quality survey', 'You score things such as litter and noise. People have different opinions, so use more people and take the mean.', place('tewkesbury'), 'unseen'],
      ['Reliable results', 'Measure again, at more places, on more days. Then one strange result matters less.', p('hydrograph', 'none'), 'unseen']]
  };
})();
