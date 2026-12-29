"use strict";
// e1 is the most significant bit; directions run clockwise from up.
const directions=['上','右上','右','右下','下','左下','左','左上'];
const decode=n=>Array.from({length:8},(_,i)=>(n>>(7-i))&1);
const encode=a=>a.reduce((n,b)=>(n<<1)|b,0);
function isFlatFoldable(a){
  const rays=a.flatMap((b,i)=>b?[i]:[]);
  // The all-zero tile is the flat, crease-free case.
  if(!rays.length)return true;
  if(rays.length%2!==0)return false;
  const gaps=rays.map((r,i)=>(rays[(i+1)%rays.length]-r+8)%8);
  return gaps.filter((_,i)=>i%2===0).reduce((s,g)=>s+g,0)===4;
}
const rotateTile=a=>[...a.slice(2),...a.slice(0,2)];
const reflectTile=a=>[a[0],...a.slice(1).reverse()];
function orientations(a){const found=new Set();let r=a;for(let i=0;i<4;i++){found.add(encode(r));found.add(encode(reflectTile(r)));r=rotateTile(r)}return [...found].sort((a,b)=>a-b)}
function enumerateTiles(){const all=Array.from({length:256},(_,i)=>i).filter(n=>isFlatFoldable(decode(n)));const groups=new Map();for(const n of all){const variants=orientations(decode(n)),id=variants[0];if(!groups.has(id))groups.set(id,variants)}return {all,groups:[...groups].map(([id,variants])=>({id,variants}))}}
if(typeof module!=='undefined'&&module.exports)module.exports={decode,encode,isFlatFoldable,rotateTile,reflectTile,orientations,enumerateTiles};
