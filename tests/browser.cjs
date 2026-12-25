const {chromium} = require('playwright');
const {PDFDocument,degrees} = require('pdf-lib');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

(async()=>{
  const browser = await chromium.launch({channel:'msedge'});
  try {
    const p = await browser.newPage({viewport:{width:1280,height:930}});
    p.setDefaultTimeout(6000);
    p.on('pageerror',console.error);
    p.on('console',msg=>{ if(msg.type()==='error') console.error(msg.text()); });
    await p.goto('http://127.0.0.1:4873/');
    await p.waitForSelector('#save:enabled');
    await p.screenshot({path:'preview.png'});
    const doc = await PDFDocument.create();
    for (const r of [0,90,180,270]) {
      const page = doc.addPage([450,650]);
      page.setCropBox(10,20,400,550);
      page.setRotation(degrees(r));
    }
    await p.setInputFiles('#file',{name:'example.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
    await p.waitForFunction(()=>document.querySelector('#filename').textContent==='example.pdf');
    await p.fill('#text','मोहित कुमार • CosmicLekh');
    await p.fill('#pages','5');
    assert(await p.isDisabled('#save'));
    await p.fill('#pages','1,3–4');
    await p.selectOption('#position','tile');
    await p.click('#next');
    await p.waitForSelector('#save:enabled');
    assert.match(await p.textContent('#status'),/excluded/);
    await p.setViewportSize({width:390,height:844});
    await p.waitForFunction(()=>document.querySelector('#pdf').getBoundingClientRect().width<=innerWidth-50);
    await p.click('#next');
    await p.waitForSelector('#save:enabled');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.screenshot({path:'mobile.png',fullPage:true});
    const [dl] = await Promise.all([p.waitForEvent('download'),p.click('#save')]);
    assert.equal(dl.suggestedFilename(),'example-watermarked.pdf');
    const saved = await fs.readFile(await dl.path());
    const copy = await PDFDocument.load(saved);
    assert.deepEqual(copy.getPages().map(x=>!!x.node.Contents()),[true,false,true,true]);
    await p.setInputFiles('#file',{name:'copy.pdf',mimeType:'application/pdf',buffer:saved});
    await p.waitForFunction(()=>document.querySelector('#filename').textContent==='copy.pdf');
    for (const expected of [true,false,true,true]) {
      await p.waitForSelector('#save:enabled');
      const ink = await p.evaluate(()=>{
        const c = document.querySelector('#pdf');
        return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v<245);
      });
      assert.equal(ink,expected);
      if(await p.isEnabled('#next')) await p.click('#next');
    }
    console.log('Browser export and re-render passed');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
