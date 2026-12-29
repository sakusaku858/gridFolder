"use strict";
// All geometric coordinates below are doubled, so grid vertices are integers.
const pointKey=p=>p.join(',');
function segmentKey(a,b){return [pointKey(a),pointKey(b)].sort().join('|')}
function triangleVertices(x,y,d){
  const l=2*x,t=2*y,r=l+2,b=t+2,c=[l+1,t+1];
  return [[[l,t],[r,t],c],[[r,t],[r,b],c],[[r,b],[l,b],c],[[l,b],[l,t],c]][d];
}
function makeMesh(size){
  const count=4*size*size,mesh=Array(count),edges=new Map();
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)for(let d=0;d<4;d++){
    const id=4*(y*size+x)+d,vertices=triangleVertices(x,y,d);
    const cell={vertices,neighbors:[]};mesh[id]=cell;
    for(let j=0;j<3;j++){
      const a=vertices[j],b=vertices[(j+1)%3],key=segmentKey(a,b),other=edges.get(key);
      if(other){cell.neighbors.push({id:other.id,a,b,key});mesh[other.id].neighbors.push({id,a,b,key});edges.delete(key)}
      else edges.set(key,{id});
    }
  }
  return mesh;
}
function tileCreases(cells,k){
  const dirs=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]],creases=new Set();
  for(let y=0;y<k;y++)for(let x=0;x<k;x++){
    const value=cells[y*k+x];if(value===null||value===undefined)continue;
    const a=[2*(x+1),2*(y+1)];
    dirs.forEach(([dx,dy],i)=>{
      if(!((value>>(7-i))&1))return;
      const b=[a[0]+2*dx,a[1]+2*dy];
      if(dx&&dy){const mid=[a[0]+dx,a[1]+dy];creases.add(segmentKey(a,mid));creases.add(segmentKey(mid,b))}
      else creases.add(segmentKey(a,b));
    });
  }
  return creases;
}
// Affine transforms use [a,b,c,d,tx,ty]: (ax+by+tx,cx+dy+ty).
function reflection(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],q=dx*dx+dy*dy;
  const m=2*dx*dx/q-1,n=2*dx*dy/q,p=2*dy*dy/q-1;
  return [m,n,n,p,a[0]-m*a[0]-n*a[1],a[1]-n*a[0]-p*a[1]];
}
function compose(t,r){
  return [t[0]*r[0]+t[1]*r[2],t[0]*r[1]+t[1]*r[3],t[2]*r[0]+t[3]*r[2],t[2]*r[1]+t[3]*r[3],t[0]*r[4]+t[1]*r[5]+t[4],t[2]*r[4]+t[3]*r[5]+t[5]];
}
function transformPoint(t,p){return [t[0]*p[0]+t[1]*p[1]+t[4],t[2]*p[0]+t[3]*p[1]+t[5]]}
function destinationId(vertices,size){
  const sx=vertices.reduce((s,p)=>s+p[0],0),sy=vertices.reduce((s,p)=>s+p[1],0);
  const x=Math.floor(sx/6),y=Math.floor(sy/6);
  if(x<0||y<0||x>=size||y>=size)throw Error('折りたたみ位置が計算空間の外にあります。');
  const dx=sx-6*x-3,dy=sy-6*y-3;
  const d=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
  return 4*(y*size+x)+d;
}
function foldPattern(cells,k){
  if(!Number.isInteger(k)||k<1||cells.length!==k*k||cells.some(v=>v===null||v===undefined))throw Error('すべてのマスにタイルを配置してください。');
  const paperSize=k+1,spaceSize=3*paperSize,mesh=makeMesh(paperSize),creases=tileCreases(cells,k);
  const counts=new Uint32Array(4*spaceSize*spaceSize),transforms=Array(mesh.length),queue=[0];
  transforms[0]=[1,0,0,1,2*paperSize,2*paperSize];
  for(let head=0;head<queue.length;head++){
    const id=queue[head],cell=mesh[id],t=transforms[id];
    const destination=destinationId(cell.vertices.map(p=>transformPoint(t,p)),spaceSize);counts[destination]++;
    for(const next of cell.neighbors){
      if(transforms[next.id])continue;
      transforms[next.id]=creases.has(next.key)?compose(t,reflection(next.a,next.b)):t;
      queue.push(next.id);
    }
  }
  return {counts,paperSize,spaceSize,visited:queue.length};
}
if(typeof module!=='undefined'&&module.exports)module.exports={triangleVertices,makeMesh,tileCreases,reflection,compose,transformPoint,destinationId,foldPattern};
