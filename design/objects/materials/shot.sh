#!/bin/sh
# shot.sh name [w h]: render name.svg at 4x into name.png
cd "$(dirname "$0")"; n=$1; w=${2:-640}; h=${3:-480}
printf '<html><body style="margin:0"><img src="%s.svg" style="width:%spx;height:%spx;display:block"></body></html>' "$n" "$w" "$h" > _$n.html
rm -f $n.png; "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --virtual-time-budget=1000 --window-size=$w,$h --screenshot=$n.png file://$PWD/_$n.html >/dev/null 2>&1
