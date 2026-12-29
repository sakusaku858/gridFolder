"use strict";
function checkConnections(cells,n){
  const issues=[];
  const bit=(i,d)=>(cells[i]>>(7-d))&1;
  const filled=i=>cells[i]!==null;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x;if(!filled(i))continue;
    if(x+1<n&&filled(i+1)&&bit(i,2)!==bit(i+1,6))issues.push({kind:'edge',side:'right',cells:[i,i+1],anchor:i});
    if(y+1<n&&filled(i+n)&&bit(i,4)!==bit(i+n,0))issues.push({kind:'edge',side:'bottom',cells:[i,i+n],anchor:i});
    if(x+1<n&&y+1<n&&[i+1,i+n,i+n+1].every(filled)){
      const a=bit(i,3),b=bit(i+1,5),c=bit(i+n,1),d=bit(i+n+1,7);
      if(!['0000','1001','0110','1111'].includes(`${a}${b}${c}${d}`))issues.push({kind:'corner',cells:[i,i+1,i+n,i+n+1],anchor:i+n+1});
    }
  }
  return issues;
}
if(typeof module!=='undefined'&&module.exports)module.exports={checkConnections};
