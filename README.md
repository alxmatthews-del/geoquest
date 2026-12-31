# GeoQuest

A game that teaches AQA GCSE Geography (8035). It is being built in phases. So far it has the Skills topic: maps, graphs, maps that show data, and numbers.

- `content/` has the topics and questions. `js/` has the game. `css/` has how it looks. `lib/` has pdf.js, which will read papers you add.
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
    PART=flow node tests/play.js         one part: iphone, small, ipad, laptop, flow or next
