#!/bin/sh
# One at a time on the test Chrome: sh gpu.sh "commands". Waits its turn, runs in the scratchpad, gives the turn back.
# The lock is touched while the work goes on, so only a dead one grows old; and nobody gives back a turn that is not his.
cd "$(dirname "$0")"; n=0; me="$$-$(date +%s)"
while ! mkdir gpu.lock 2>/dev/null; do n=$((n+1)); [ -n "$(find gpu.lock -maxdepth 0 -mmin +4 2>/dev/null)" ] && rm -rf gpu.lock 2>/dev/null; [ $n -gt 110 ] && { echo "the test Chrome is still busy, try again"; exit 1; }; sleep 2; done
echo "$me" > gpu.lock/owner
( while [ "$(cat gpu.lock/owner 2>/dev/null)" = "$me" ] && kill -0 $$ 2>/dev/null; do sleep 45; [ "$(cat gpu.lock/owner 2>/dev/null)" = "$me" ] && touch gpu.lock; done ) >/dev/null 2>&1 &
trap '[ "$(cat gpu.lock/owner 2>/dev/null)" = "$me" ] && rm -rf gpu.lock 2>/dev/null' EXIT INT TERM
sh -c "$1"
