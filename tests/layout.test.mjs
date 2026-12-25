import test from 'node:test';
import assert from 'node:assert/strict';
import {pagesFor,placements,pdfPlacement} from '../layout.js';

test('ranges include both endpoints and skip duplicates',()=>{
  assert.deepEqual([...pagesFor('',3)],[1,2,3]);
  assert.deepEqual([...pagesFor('1, 3 - 5,4',5)],[1,3,4,5]);
});
test('reject invalid pages',()=>{
  for(const value of ['0','4-2','2,','a','5','1.5','-2']) assert.throws(()=>pagesFor(value,4));
});
test('fit rotated marks inside the visible page',()=>{
  for(const position of ['tile','center','top','bottom'])
    for(const angle of [-90,-35,0,60,90]){
      const marks=placements(800,300,1.2,{position,size:100,angle});
      assert.equal(marks.length,position==='tile'?12:1);
      for(const {x,y,width,height} of marks){
        const c=Math.abs(Math.cos(angle*Math.PI/180)),s=Math.abs(Math.sin(angle*Math.PI/180));
        assert.ok(Math.min(x,800-x)>=(width*c+height*s)/2);
        assert.ok(Math.min(y,300-y)>=(width*s+height*c)/2);
      }
    }
});
test('translate centres to rotated crop boxes',()=>{
  for(const [i,[x,y]] of [[40,530],[80,50],[380,90],[340,570]].entries()){
    const m=pdfPlacement({x:30,y:70,width:100,height:20,angle:-25},[10,20,410,600],90*i);
    const r=m.deg*Math.PI/180;
    assert.ok(Math.abs(m.x+50*Math.cos(r)-10*Math.sin(r)-x)<1e-6);
    assert.ok(Math.abs(m.y+50*Math.sin(r)+10*Math.cos(r)-y)<1e-6);
  }
});
