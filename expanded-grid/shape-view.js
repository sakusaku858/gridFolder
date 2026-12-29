"use strict";
let shapeTimer;
function showShape(counts,size){
  const svg=ui('silhouette'),message=ui('shapeMessage'),info=ui('shapeInfo');
  const paths=new Map();let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity,maxLayers=0;
  for(let id=0;id<counts.length;id++){
    const layers=counts[id];if(!layers)continue;
    const d=id%4,square=Math.floor(id/4),x=square%size,y=Math.floor(square/size);
    const points=triangleVertices(x,y,d).map(([a,b])=>[a/2,b/2]);
    for(const [a,b] of points){minX=Math.min(minX,a);minY=Math.min(minY,b);maxX=Math.max(maxX,a);maxY=Math.max(maxY,b)}
    const path='M'+points.map(p=>p.join(',')).join('L')+'Z';paths.set(layers,(paths.get(layers)||'')+path);maxLayers=Math.max(maxLayers,layers);
  }
  if(!paths.size){svg.setAttribute('hidden','');message.hidden=false;message.textContent='表示できるセルがありません。';info.textContent='';return}
  const pad=.35;svg.setAttribute('viewBox',`${minX-pad} ${minY-pad} ${maxX-minX+2*pad} ${maxY-minY+2*pad}`);
  svg.innerHTML=[...paths].map(([layers,path])=>`<path d="${path}" fill="#28535b" fill-opacity="${1-Math.pow(.78,layers)}"/>`).join('');
  svg.removeAttribute('hidden');message.hidden=true;info.textContent=`最大 ${maxLayers} 枚の重なり · 濃さで枚数を表示`;
}
function scheduleShape(current,k,issues){
  clearTimeout(shapeTimer);
  const svg=ui('silhouette'),message=ui('shapeMessage');svg.setAttribute('hidden','');message.hidden=false;ui('shapeInfo').textContent='';
  if(current.some(v=>v===null)){message.textContent='全マスを配置すると表示します。';return}
  if(issues.length){message.textContent='接続違反を修正すると表示します。';return}
  message.textContent='計算中…';const snapshot=[...current];
  shapeTimer=setTimeout(()=>{try{const result=foldPattern(snapshot,k);showShape(result.counts,result.spaceSize)}catch(error){message.textContent=error.message}},100);
}
ui('shapeExample').onclick=()=>{
  saveEdit();cells=Array.from({length:n*n},(_,i)=>i%n===Math.floor(n/2)?136:0);renderBoard();
};
scheduleShape(cells,n,checkConnections(cells,n));
