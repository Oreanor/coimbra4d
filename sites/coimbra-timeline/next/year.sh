# the near land of one year, and its shaded picture: sh year.sh <id>
S=C:/Users/orean/AppData/Local/Temp/claude/s/661726666710/scratchpad
cd /c/work/coimbra && RELIEF= node --no-warnings --experimental-strip-types scripts/land.mjs $S/land --snapshot=$1 --near --to=$S/land9 2>&1 | tail -6 | cut -c1-170
cd $S && python -I mine/shade.py land9/$1/dem/14 img/y-$1.png -1500,-1300,1300,1300 2.4
