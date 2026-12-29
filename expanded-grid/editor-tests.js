// Run with: node editor-tests.js
const assert=require('node:assert/strict');
const {enumerateTiles,decode,isFlatFoldable,rotateTile,reflectTile,encode}=require('./tiles.js');
const {checkConnections}=require('./editor-model.js');
const {all,groups}=enumerateTiles();
assert.equal(all.length,36);assert.equal(groups.length,13);
assert.ok(isFlatFoldable([1,0,1,1,0,1,0,0]));
assert.ok(!isFlatFoldable([1,1,0,1,0,1,0,0]));
for(const v of all){assert.ok(all.includes(encode(rotateTile(decode(v)))));assert.ok(all.includes(encode(reflectTile(decode(v)))))}
assert.deepEqual(checkConnections([0,0,0,0],2),[]);
assert.ok(checkConnections([0,2,null,null],2).some(i=>i.kind==='edge'&&i.side==='right'));
assert.ok(checkConnections([16,0,0,0],2).some(i=>i.kind==='corner'));
assert.ok(!checkConnections([16,0,0,1],2).some(i=>i.kind==='corner'));
assert.deepEqual(checkConnections([16,null,0,0],2),[]);
console.log('Tile and connection checks passed.');
