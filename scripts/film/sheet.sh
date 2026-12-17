#!/bin/sh
# sheet2.sh <dir> <cols> <cropW> <cropH>: the top-left crop of each frame
d=$1; c=$2; w=$3; h=$4
{ echo "<html><body style='margin:0;display:grid;grid-template-columns:repeat($c,${w}px);gap:4px;background:#888'>"; for f in $d/[0-9]*.png; do echo "<div style='position:relative;width:${w}px;height:${h}px;overflow:hidden'><img src='file://$PWD/$f' style='display:block'><b style='position:absolute;top:2px;right:4px;background:#ff0;font:16px sans-serif'>$(basename $f .png)</b></div>"; done; echo "</body></html>"; } > $d/sheet.html
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --allow-file-access-from-files --screenshot=$PWD/$d/sheet.png --window-size=$((c*(w+4))),2400 file://$PWD/$d/sheet.html 2>/dev/null
