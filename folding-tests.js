// Run with: node folding-tests.js
const assert=require('node:assert/strict');
const {enumerateTiles}=require('./tiles.js');
const {checkConnections}=require('./editor-model.js');
const {makeMesh,reflection,compose,transformPoint,foldPattern}=require('./folding.js');
const mesh=makeMesh(2);
assert.equal(mesh.length,16);
assert.equal(mesh.reduce((n,c)=>n+c.neighbors.length,0),40);
for(let i=0;i<mesh.length;i++)for(const e of mesh[i].neighbors)assert.ok(mesh[e.id].neighbors.some(v=>v.id===i&&v.key===e.key));
const r=reflection([0,0],[2,2]);
assert.deepEqual(transformPoint(r,[4,2]),[2,4]);
assert.deepEqual(transformPoint(compose(r,r),[4,2]),[4,2]);
const histogram=values=>{const h={};for(const v of values)h[v]=(h[v]||0)+1;return h};
const flat=foldPattern([0],1);assert.equal(flat.visited,16);
assert.deepEqual(histogram(flat.counts),{0:128,1:16});
const vertical=foldPattern([136],1);assert.equal(histogram(vertical.counts)[2],8);
const allFold=foldPattern([255],1);assert.equal(histogram(allFold.counts)[8],2);
for(const tile of enumerateTiles().all){const r=foldPattern([tile],1);assert.equal(r.counts.reduce((a,b)=>a+b,0),16)}
const k=5,example=Array.from({length:k*k},(_,i)=>i%k===Math.floor(k/2)?136:0);
assert.deepEqual(checkConnections(example,k),[]);
const folded=foldPattern(example,k);assert.equal(folded.visited,4*(k+1)**2);
assert.equal(folded.counts.reduce((a,b)=>a+b,0),4*(k+1)**2);
assert.throws(()=>foldPattern([null],1));
console.log('Folding checks passed.');
