// Run with: node random-tests.js
const assert=require('node:assert/strict');
const {enumerateTiles}=require('./tiles.js');
const {checkConnections}=require('./editor-model.js');
const {randomPatterns}=require('./random-pattern.js');
const {foldPattern}=require('./folding.js');
const {all}=enumerateTiles();let seed=123456;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function generate(k){const search=randomPatterns(k,all,random);let result;do{result=search.next()}while(!result.done);return result.value}
const patterns=new Set();
for(const k of [1,3,5,10,40])for(let trial=0;trial<8;trial++){
  const cells=generate(k);assert.ok(cells,`generation failed for k=${k}`);assert.equal(cells.length,k*k);
  assert.ok(cells.every(v=>all.includes(v)));assert.deepEqual(checkConnections(cells,k),[]);
  if(k===3){patterns.add(cells.join(','));const folded=foldPattern(cells,k);assert.equal(folded.counts.reduce((a,b)=>a+b,0),4*(k+1)**2)}
}
assert.ok(patterns.size>1);
console.log('Random pattern checks passed.');
