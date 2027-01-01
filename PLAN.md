# GeoQuest: the plan

GeoQuest has two halves that never get in each other's way.

- **Revision**: today's list, Topic Practice, Past Papers, My fieldwork, Learning cards, Case studies, How to answer, Facts check, Which place?, Draw it. The home screen always opens here.
- **My island**: a small island where nature reacts to my choices. It has its own button on the home screen and its own part of the save (`S.isle`). It reads the revision save to work out money. It never writes to it.

## Phases

| Phase | What | State |
|---|---|---|
| 1 | Exam practice for Paper 1, fieldwork and skills | Live |
| 2 | My island, building, weather, floods, eight Rivers rounds | Live |
| 3 | Exam practice for Paper 2 (live), then Paper 2 rounds | Practice live, rounds to do |
| 4 | Rounds for Coasts, Living world, Tectonics, Fieldwork and Skills | To do |
| 5 | Weather hazards, climate change, issue evaluation | To do |
| 6 | Flights, side quests, secrets, time machine, the volcano ending | To do |

Anything not built yet is hidden. There are no "coming soon" signs.

## The look

A textbook block diagram that came alive. The island is a square block cut out of the sea. The cut sides show the rock layers. It is made of small flat shapes with real sunlight and shadows. It has tides, cloud shadows, day and night, rain, boats, birds, sheep, ducks and tiny people. All of it is drawn by the game's own code. Nothing is copied from another game.

The wind blows from the left (west). So the west side is wet and has the forest, and the east side, behind the hills, is dry. This is a real rain shadow.

## How a turn works

1. **Build.** Planning is free. I pay when I press "Build here".
2. **Next week.** The week plays in a few seconds. The forecast always shows what weather is coming, like a real flood warning. Nothing happens until I press it, so there is no waiting and no rush.
3. **See.** If something goes wrong, it happens on the island first. Then one short card says why.
4. **Fix.** Everything can be repaired, moved or undone. A building is never destroyed.

## Money and stars

- **Start:** £200, plus money for revision already done.
- **£10** for each right answer without a hint in Topic Practice (up to 6 times for each question). **£5** for each mark in Past Papers. **£5** for each learning card. **£20** for a full Facts check. **£10** for a diagram drawn well.
- Goals on the island pay £40 to £150. Rounds pay £30 for each question right first time. Jobs, farms and boats pay a little each week.
- **Knowledge stars** come only from the questions in rounds: 3 of 5 right first time is 1 star, 4 of 5 is 2, 5 of 5 is 3. They open land and buildings.
- Money and stars never buy hints or answers.

## Rules of the island

Each rule is worked out from what is really on the island. Nothing is scripted. The sums are in `js/isle-land.js` (water) and `js/isle-town.js` (people, money and scores). Both can run without a screen, so the tests check them.

| What I do | What the island does | The real Geography | What is simpler here |
|---|---|---|---|
| Build on low, flat land by the river | Land is £15 cheaper. It floods first | Flood plains are flat and cheap to build on, and rivers flood onto them | Real land prices change for many reasons |
| Plant trees uphill of the river | Less rain reaches the river, and it gets there later. The river peak is lower | Interception, and roots that let water soak in. Longer lag time | One group of trees counts as a whole wood |
| Build with concrete | Rain runs off fast. The river rises higher and sooner | Impermeable surfaces. Shorter lag time | One building counts as a whole street |
| Cut trees down (sawmill, or building on them) | Quick money. Then bare soil washes into the river, and fields close by grow less | Deforestation causes soil erosion | It shows after one rainy week. Really, it can take longer |
| Buy a flood wall | The land behind it stays dry, up to the top of the wall. Water it holds back goes downstream | Embankments and walls stop the flood plain storing water | Water can't go round the ends |
| Put up barriers | Like a wall, but only when a flood is forecast. People keep their river view | Demountable barriers, as at Bewdley | They always go up in time if there is a warning station. Without one, they never go up |
| Build a dam | It holds storm water back and lets it out slowly. A lake covers the valley behind it | Dams and reservoirs | One dam, in one narrow valley |
| Make a wetland | Flood water spreads out there and waits | Flood storage and river restoration | |
| Flood warning station | People move their things upstairs, so repairs cost half. I can see the flood map | Flood warnings and flood maps | |
| Farm on the flood plain | After a flood, the next harvest is better | Floods leave silt, which is fertile | |
| Bring in jobs without enough homes | People come for the work and build their own small homes on spare land | Fast growth and informal housing | Only up to 4 homes |
| Solar panels | They make less in a rainy week | Solar power depends on sunshine | |
| Wind turbine on high land | It makes more the higher it is | Wind is stronger on high, open land | |

The island's numbers are made up for the game. Real facts only appear in the rounds, beside the name of the real place.

Later phases add their own rules: sea walls and beaches (Coasts), strong buildings and the volcano (Tectonics), traffic and waste (Urban), storms and heat (Weather).

### How the river works

1. Every square of land has a surface: trees, grass, field, bare soil or concrete. The surface decides how much rain runs off and how fast.
2. Rain runs downhill from each square to the river. That takes longer over grass than over concrete.
3. The river is split into short pieces. Each piece takes in water from the piece above and from its own land, and passes water on. When it's full, the water spreads over the flood plain.
4. A building floods if the water is higher than its floor and nothing protects it.

After a flood the game runs the same storm again without my concrete, without my tree cutting, and so on. It compares the answers. That is how it knows what caused the flood, so the reason it gives is always true.

## The four scores

Happiness, Money, Nature and Safety. Each one is a list of reasons that add up. Tapping a score shows the list. Safety tests the island against a big storm.

## Buildings

Twenty-two to buy. Some need knowledge stars first.

| Group | Building | Price | Stars | What it does | Drawback | Links to |
|---|---|---|---|---|---|---|
| Homes | Cottage | £60 | none | 4 people | Floods easily on low land | Flood risk |
| Homes | House on stilts | £130 | 1 | 4 people, above the water | Costs twice as much | Living with floods |
| Homes | Flats | £260 | 3 | 16 people | Concrete | Urban growth |
| Jobs | Market | £110 | none | 5 jobs | Concrete | Services |
| Jobs | Factory | £240 | none | 12 jobs | Dirty air and water | Industry |
| Jobs | Sawmill | £90 | none | £30 a week from trees close by | Cuts the trees down | Deforestation |
| Food | Farm | £70 | none | Food for 12 | A flood ruins the crop | Flood plains |
| Food | Orchard | £90 | none | Food for 6, and trees | Makes less food | Land use |
| Food | Fishing jetty | £100 | none | Food for 8 and boats | Needs clean water | Coasts |
| Power and water | Water pump | £80 | none | Clean water for 16 | Stops if it floods | Water supply, Tewkesbury |
| Power and water | Wind turbine | £210 | 7 | Power for 24 | Some people dislike the view | Renewable energy |
| Power and water | Solar panels | £150 | 2 | Power for 12 | Makes less in rain | Renewable energy |
| Protection | Flood wall | £160 | none | Protects one side of the river | Blocks the view. Sends water downstream | Hard engineering |
| Protection | Flood barriers | £240 | 10 | Go up before a flood, then come down | Costs more | Bewdley |
| Protection | Dam | £480 | 13 | Holds storm water back | Covers a valley with water | Hard engineering |
| Protection | Warning station | £90 | 4 | Halves repair costs. Shows the flood map | Doesn't stop the water | Soft engineering |
| Nature | Trees | £20 | none | Slow the water | Take up space | Afforestation |
| Nature | Wetland | £100 | 5 | Stores flood water. Brings birds | Nobody can build there | River restoration |
| Nature | Wild meadow | £30 | none | Rain soaks in. Brings bees | Earns no money | Biodiversity |
| Fun | Park | £70 | none | Makes people happy | Takes up a lot of space | Green space |
| Fun | River café | £110 | none | 3 jobs, and happier people | Must be by the river | Land use |
| Fun | Viewpoint | £60 | none | Visitors pay to see it | Few visitors if nature is poor | Tourism |

## Land

Four areas. The valley and hills are open from the start. Clouds cover the rest until I have the stars: the beach (4), the west forest (8) and the desert (12).

## The eight Rivers rounds

Each one: a problem on my island, 7 or 8 moving steps, a hands-on game, 5 questions, then the island changes for good. All of them are open from the start, in any order. Each has 8 to 10 questions to choose from. Wrong ones come back, and come first next time.

| Round | Problem on my island | Hands-on game | Real place | What changes |
|---|---|---|---|---|
| 1 Where rivers begin | The forest stream has dried up | Find which raindrops reach the river | River Severn | The stream runs again |
| 2 From hills to sea | Where should the path go? | Say which part of the river each valley is from | River Severn | Signs appear along the river |
| 3 Stones on the move | The boat is stuck on sand | Set the river's speed to move each load | River Severn | Boats can reach the river |
| 4 The waterfall that moves | Rocks fell at the waterfall | Wear the soft rock away | River Severn | The waterfall moves back and leaves a gorge |
| 5 The bend that moves | The river is eating the bank | Find the fast water, then cut the neck | River Severn | The bend becomes an ox-bow lake |
| 6 Land made by floods | Mud covers the field | Drop the load in the right place | River Severn | Levées and mudflats appear |
| 7 Too much water | The river rises faster than before | Change the land and watch the hydrograph | Tewkesbury | The river gauge and warning station |
| 8 Who stays dry? | The town wants protection | Spend a budget and check downstream | Bewdley | One set of barriers, free |

Tewkesbury is only ever the flood example. Bewdley is only ever the management example.

## Story, for Phase 6

Everyone says the volcano is extinct. It isn't. Small clues are already there: a thin wisp of steam on some mornings, and a patch near the top where snow never settles. The game doesn't point at them.
