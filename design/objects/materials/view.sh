#!/bin/sh
# view.sh kind dir: render a swatch, whole and close up, on white
cd "$(dirname "$0")"; node swatch.mjs $1 $2/$1.webp 1440 && node -e "
const s=require('../../../node_modules/sharp');(async()=>{const a=await s('$2/$1.webp').flatten({background:'#fff'}).png().toBuffer();
const z=await s(a).extract({left:110,top:480,width:480,height:300}).resize(1100).toBuffer();
s(await s(a).extract({left:40,top:150,width:1360,height:790}).resize(1100).toBuffer()).extend({bottom:688,background:'#fff'}).composite([{input:z,top:639,left:0}]).png().toFile('$2/$1-v.png')})()"; ls -la $2/$1.webp
