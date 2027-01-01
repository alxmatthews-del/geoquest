#!/bin/sh
# Every test, side by side. Each part has its own browser and its own web address, so none can upset another.
# Usage: sh tests/all.sh [BizQuest folder]     JOBS=2 runs fewer at once on a busy computer
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -d); export BIZ="$1"
CHECK=1 node tests/app-files.js || exit 1
printf '%s\n' skills sums iphone small ipad laptop flow games papers next isle-rules isle-build isle-week isle-rounds1 isle-rounds2 isle-keep isle-sizes | xargs -P "${JOBS:-4}" -I{} sh -c 'if [ {} = skills ] || [ {} = sums ]; then node tests/{}.js; else case {} in isle-*) P={}; PART=${P#isle-} node tests/isle.js;; *) PART={} node tests/play.js;; esac; fi > '"$T"'/{} 2>&1; echo $? > '"$T"'/{}.code'
bad=0; for p in skills sums iphone small ipad laptop flow games papers next isle-rules isle-build isle-week isle-rounds1 isle-rounds2 isle-keep isle-sizes; do if [ "$(cat "$T/$p.code")" = 0 ]; then echo "ok   $p: $(tail -1 "$T/$p")"; else bad=1; echo "BAD  $p"; grep -A3 BAD "$T/$p"; fi; done; rm -r "$T"; exit $bad
