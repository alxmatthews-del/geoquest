# GeoQuest

A game that teaches AQA GCSE Geography (8035). It is being built in phases. So far it has exam practice for Paper 1, Paper 2, fieldwork and skills: learning cards, case studies, Topic Practice, Past Papers, Facts check, Which place?, Draw it and a daily list for the mocks. It also has My island: a small 3D town by a river that floods because of what you build, with eight rounds about rivers.

- `content/` has the topics and questions. `js/` has the game. `css/` has how it looks. `lib/` has pdf.js, which reads exam papers you add on your own device.
- My island: `js/isle-land.js` is the land and the river sums, `js/isle-town.js` the rules, `js/isle-gl.js`, `isle-art.js` and `isle-view.js` draw it, `js/isle.js` is the shop and placing, and `js/isle-rounds.js`, `isle-scenes.js` and `content/rounds.js` are the rounds. `PLAN.md` has all the rules and prices. It uses WebGL2 and no library.
- `COVERAGE.md` lists the whole course and where each part is. `SOURCES.md` lists where the facts come from.
- `js/figs.js` draws every graph and practice map from numbers. No Ordnance Survey maps or exam pictures are used.
- `sw.js` keeps the game on your device for offline use.

## Next door to BizQuest

BizQuest is at the same web address. Everything GeoQuest saves starts with `geoquest`. **Never change those names**, and never open anything that starts with `rainy-day`: that is BizQuest's.

## Never put in this project

It is public. No exam papers, real questions, inserts, mark schemes, school files or personal notes.

## Before every release

    node tests/app-files.js              writes the list of files for offline use, or devices won't see the update
    sh tests/all.sh BIZQUEST_FOLDER      every test, side by side
    node tests/skills.js                 works out every skills question a second way
    node tests/sums.js                   checks every other question, its sums and its answers
    PART=flow node tests/play.js         one part: iphone, small, ipad, laptop, flow, games, papers or next
    PART=build node tests/isle.js        one part of My island: rules, build, week, rounds1, rounds2, keep or sizes
