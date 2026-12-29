// Run with: node paper-tests.js
const assert=require('node:assert/strict');
const {outerCreaseSegments}=require('./paper.js');
assert.deepEqual(outerCreaseSegments([128],1),[{x1:1,y1:.5,x2:1,y2:0}]);
assert.deepEqual(outerCreaseSegments([64,null,null,null],2),[{x1:1.5,y1:.5,x2:2,y2:0}]);
assert.equal(outerCreaseSegments([255],1).length,8);
assert.deepEqual(outerCreaseSegments([null,null,null,null,255,null,null,null,null],3),[]);
assert.deepEqual(outerCreaseSegments([0,null,null,0],2),[]);
for(const s of outerCreaseSegments(Array(9).fill(255),3)){
  assert.ok(s.x2===0||s.y2===0||s.x2===4||s.y2===4);
  assert.ok(s.x1>=0&&s.x1<=4&&s.y1>=0&&s.y1<=4);
}
console.log('Outer crease checks passed.');
