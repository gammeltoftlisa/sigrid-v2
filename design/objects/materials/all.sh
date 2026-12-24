#!/bin/sh
# all.sh dir [kinds]: render swatches, three at a time, and put them on one sheet
cd "$(dirname "$0")"; S=$1; shift; K=${*:-cotton lining leather wadding interfacing}
echo $K | tr ' ' '\n' | xargs -P 3 -I{} ./view.sh {} $S
node -e "const s=require('sharp'),K='$K'.split(' ');(async()=>{const o=await Promise.all(K.map(k=>s('$S/'+k+'-v.png').resize(660).toBuffer()));await s({create:{width:Math.min(3,K.length)*670,height:808*Math.ceil(K.length/3),channels:3,background:'#fff'}}).composite(o.map((input,i)=>({input,left:(i%3)*670,top:(i/3|0)*808}))).png().toFile('$S/all.png')})()"
