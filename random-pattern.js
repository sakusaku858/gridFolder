"use strict";
// Yield periodically so large searches leave the editor responsive.
function* randomPatterns(k,validTiles,random=Math.random,maxSteps=250000){
  if(!Number.isInteger(k)||k<1||!validTiles.length)throw Error('配置数が無効です。');
  const cells=Array(k*k).fill(null),choices=Array(k*k);let depth=0,steps=0;
  const bit=(v,d)=>(v>>(7-d))&1;
  function fits(v,i){
    const x=i%k,y=Math.floor(i/k);
    if(x>0&&bit(cells[i-1],2)!==bit(v,6))return false;
    if(y>0&&bit(cells[i-k],4)!==bit(v,0))return false;
    if(x>0&&y>0){
      const a=bit(cells[i-k-1],3),b=bit(cells[i-k],5),c=bit(cells[i-1],1),d=bit(v,7);
      if(a!==d||b!==c)return false;
    }
    return true;
  }
  function shuffled(values){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  while(depth>=0&&steps<maxSteps){
    if(depth===cells.length)return cells;
    if(steps++%1000===0)yield steps;
    if(!choices[depth])choices[depth]=shuffled(validTiles.filter(v=>fits(v,depth)));
    if(choices[depth].length){cells[depth]=choices[depth].pop();depth++;if(depth<cells.length)choices[depth]=null}
    else{choices[depth]=null;cells[depth]=null;depth--;}
  }
  return null;
}
if(typeof module!=='undefined'&&module.exports)module.exports={randomPatterns};
