const {chromium} = require('playwright');
const {PDFDocument,degrees} = require('pdf-lib');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

(async()=>{
  const browser = await chromium.launch({channel:process.env.CI?'chromium':'msedge'});
  try {
    const p = await browser.newPage({viewport:{width:1280,height:930}});
    p.setDefaultTimeout(6000);
    p.on('pageerror',console.error);
    p.on('console',msg=>{ if(msg.type()==='error') console.error(msg.text()); });
    await p.goto('http://127.0.0.1:4874/');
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
    await p.fill('#text','आर्या शर्मा • CosmicLekh');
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
    const download=async()=>{
      const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
      return fs.readFile(await d.path());
    };
    await p.click('#lang');
    assert.equal(await p.textContent('h1'),'PDF वॉटरमार्क');
    await p.selectOption('#position','custom');
    await p.locator('#layer').click({position:{x:90,y:60}});
    await p.locator('summary').click();
    await p.fill('#presetName','Class');
    await p.click('#remember');
    await p.reload();
    await p.waitForSelector('#save:enabled');
    await p.locator('summary').click();
    await p.click('#apply');
    assert.equal(await p.inputValue('#text'),'आर्या शर्मा • CosmicLekh');
    assert.equal(await p.inputValue('#position'),'custom');
    await p.click('#forget');
    await p.click('[data-mode=logo]');
    await p.setInputFiles('#logo','preview.png');
    await p.waitForSelector('#save:enabled');
    assert.equal((await PDFDocument.load(await download())).getPageCount(),2);
    await p.click('[data-mode=names]');
    await p.setInputFiles('#csv',{name:'names.csv',mimeType:'text/csv',buffer:Buffer.from('name\nआर्या\nRavi')});
    await p.waitForSelector('#save:enabled');
    await p.setInputFiles('#file',['one','two'].map(name=>({name:name+'.pdf',mimeType:'application/pdf',buffer:saved})));
    await p.waitForSelector('#queue:visible');
    await p.selectOption('#queue','1');
    await p.waitForFunction(()=>document.querySelector('#filename').textContent==='two.pdf');
    await p.selectOption('#student','1');
    const results=require('fflate').unzipSync(await download());
    assert.equal(Object.keys(results).length,4);
    assert.notDeepEqual(results['001-one-watermarked.pdf'],results['002-one-watermarked.pdf']);
    for (const data of Object.values(results)) assert.equal((await PDFDocument.load(data)).getPageCount(),4);
    console.log('Browser checks passed including mixed script, templates, logo and 4 personalised PDFs');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
