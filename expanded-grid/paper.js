"use strict";
// Coordinates are measured in tile widths, with the expanded paper at (0, 0).
// The original tile area starts at (0.5, 0.5).
function outerCreaseSegments(cells,n){
  const directions8=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
  const segments=[],limit=n+1;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const value=cells[y*n+x];if(value===null||value===undefined)continue;
    const cx=x+1,cy=y+1;
    directions8.forEach(([dx,dy],i)=>{
      if(!((value>>(7-i))&1))return;
      const exits=(x===0&&dx<0)||(x===n-1&&dx>0)||(y===0&&dy<0)||(y===n-1&&dy>0);
      if(!exits)return;
      const tx=dx>0?(limit-cx)/dx:dx<0?-cx/dx:Infinity;
      const ty=dy>0?(limit-cy)/dy:dy<0?-cy/dy:Infinity;
      const t=Math.min(tx,ty);
      segments.push({x1:cx+.5*dx,y1:cy+.5*dy,x2:cx+t*dx,y2:cy+t*dy});
    });
  }
  return segments;
}
if(typeof module!=='undefined'&&module.exports)module.exports={outerCreaseSegments};
