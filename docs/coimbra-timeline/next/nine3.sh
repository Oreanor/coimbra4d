timeout 100 node boot.mjs "?year=$1&view=farBank&level=medium" | tail -2 | cut -c1-300
timeout 75 node nine.mjs $2 $2
