import test from 'node:test';
import assert from 'node:assert/strict';
import Papa from 'papaparse';
import {readNames,outputName} from '../batch.js';
import {placements} from '../layout.js';

test('BOM, Hindi headers and quoted commas retain row order',()=>{
  assert.deepEqual(readNames('\uFEFFid,नाम\r\n1,आर्या\r\n2,"Kumar, Raj"\r\n',Papa),['आर्या','Kumar, Raj']);
});
test('reject missing headers, malformed data and missing names',()=>{
  for(const text of ['user\nRaj','id,name\n1,','name\n"unfinished','name\n']) assert.throws(()=>readNames(text,Papa));
});
test('duplicate titles get separate flat archive entries',()=>{
  assert.notEqual(outputName('book.pdf',1),outputName('book.pdf',2));
  assert.doesNotMatch(outputName('../a/b.pdf',1),/[\\/]/);
  assert.equal(outputName('सार.pdf',1),'001-सार-watermarked.pdf');
});
test('drag clamps a rotated logo to the page',()=>{
  for(const px of [0,1]) for(const py of [0,1]){
    const [m]=placements(400,600,1,{position:'custom',size:50,angle:45,px,py});
    const inset=m.width/Math.sqrt(2);
    assert.ok(Math.min(m.x,400-m.x,m.y,600-m.y)>=inset-1e-6);
  }
});
