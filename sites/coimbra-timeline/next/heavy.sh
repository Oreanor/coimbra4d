#!/bin/sh
# One heavy program at a time for the whole team: sh heavy.sh "command". Runs it in C:/work/coimbra, gives the turn back.
D="$(cd "$(dirname "$0")" && pwd)"; n=0
while ! mkdir "$D/heavy.lock" 2>/dev/null; do n=$((n+1)); [ -n "$(find "$D/heavy.lock" -maxdepth 0 -mmin +4 2>/dev/null)" ] && rmdir "$D/heavy.lock" 2>/dev/null; [ $n -gt 100 ] && { echo "still busy, try again"; exit 75; }; sleep 1; done
trap 'rmdir "$D/heavy.lock" 2>/dev/null' EXIT INT TERM
cd /c/work/coimbra && RELIEF="${RELIEF-C:/Users/orean/AppData/Local/Temp/claude/s/661726666710/scratchpad/draft3/aeminium/dem/14}" NODE_NO_WARNINGS=1 sh -c "$1"
