import * as pdfjs from './pdf.mjs';
import {sample} from './sample.js';
import {pagesFor} from './layout.js';
import {makeMark, overlay, stamp} from './stamp.js';
import {readNames,outputName,imageMark} from './batch.js';
import {initLanguage,t} from './language.js';

pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.mjs',import.meta.url).href;
const el=id=>document.getElementById(id);
const swatches=document.querySelectorAll('[data-color]');
const modes=document.querySelectorAll('[data-mode]');
let current, busy=false, revision=0, valid=false;
let files=[], names=[], logo, mode='text', px=.5,py=.5;
let plainText='CONFIDENTIAL', nameText='{name}';
const message=key=>{el('status').textContent=t(key)};
function lock(value){
  busy=value;
  for(const id of ['controls','choose','clear','queue','lang']) el(id).disabled=value;
  el('prev').disabled=value || !current || current.n===1;
  el('next').disabled=value || !current || current.n>=current.doc.numPages;
  el('save').disabled=value || !valid;
}
function error(msg=''){
  el('error').hidden=!msg;
  el('error').textContent=msg;
}
function options(){
  return {text:el('text').value.trim(),color:el('color').value,
    position:el('position').value,size:+el('size').value,px,py,
    opacity:el('opacity').value/100,angle:+el('angle').value};
}
function setMode(next){
  if(mode==='text') plainText=el('text').value;
  if(mode==='names') nameText=el('text').value;
  mode=next;
  el('text').value=mode==='names'?nameText:plainText;
  el('images').hidden=mode!=='logo';
  el('lettering').hidden=mode==='logo';
  el('personal').hidden=mode!=='names';
  for(const b of modes) b.setAttribute('aria-pressed',b.dataset.mode===mode);
}
function selectPages(doc){
  try{return pagesFor(el('pages').value.replace(/–/g,'-'),doc.numPages)}
  catch{throw Error(t('range')+doc.numPages)}
}
function copies(){return Math.max(files.length,1)*(mode==='names'?names.length:1)}
function markFor(settings,name){
  if(mode==='logo') return logo;
  const text=mode==='names'?settings.text.replaceAll('{name}',()=>name):settings.text;
  return makeMark({...settings,text});
}
async function refresh(){
  const ticket=++revision;
  const settings=options();
  for(const key of ['size','opacity','angle']) el(key+'Out').textContent=el(key).value+(key==='angle'?'°':'%');
  for(const b of swatches) b.setAttribute('aria-pressed',b.dataset.color===settings.color);
  el('layer').classList.toggle('manual',settings.position==='custom');
  valid=false;
  el('save').disabled=true;
  el('save').lastChild.textContent=copies()>1?t('Download ZIP')+' ('+copies()+')':t('Download PDF');
  el('count').textContent='';
  error();
  if(!current) return;
  try{
    if(mode==='names' && !names.length) throw Error(t('csv'));
    if(mode==='names' && !settings.text.includes('{name}')) throw Error(t('token'));
    if(mode==='logo' && !logo) throw Error(t('image'));
    if(mode!=='logo' && !settings.text) throw Error(t('empty'));
    if(copies()>200) throw Error(t('limit'));
    const pages=selectPages(current.doc);
    el('count').textContent=pages.size+' / '+current.doc.numPages;
    const mark=await markFor(settings,names[+el('student').value]);
    if(ticket!==revision) return;
    const selected=pages.has(current.n);
    overlay(el('layer'),selected?mark:null,settings);
    message(selected?'Live preview':'Page excluded from watermark');
    current.edit={mark,settings};
    valid=true;
    el('save').disabled=busy;
  }catch(e){
    if(ticket!==revision) return;
    overlay(el('layer'),null);
    message('Preview paused');
    error(e.message);
  }
}
async function render(doc,n) {
  const page = await doc.getPage(n);
  const view = page.getViewport({scale:1});
  const viewport = page.getViewport({scale:1600/Math.max(view.width,view.height)});
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
  for (const id of ['pdf','layer']) {
    el(id).width = canvas.width;
    el(id).height = canvas.height;
  }
  el('pdf').getContext('2d').drawImage(canvas,0,0);
  el('page').textContent = n+' / '+doc.numPages;
  page.cleanup();
}


async function loadPDF(file){
  const bytes=file?new Uint8Array(await file.arrayBuffer()):await sample();
  const task=pdfjs.getDocument({data:bytes.slice(),isEvalSupported:false,
    standardFontDataUrl:new URL('./standard_fonts/',import.meta.url).href,
    cMapUrl:new URL('./cmaps/',import.meta.url).href,cMapPacked:true});
  task.onPassword=reply=>reply(new Error('locked'));
  try{
    const doc=await task.promise;
    return {doc,bytes,n:1,name:file?.name||'Sample document',file};
  } catch(e){
    await task.destroy().catch(()=>{});
    throw e;
  }
}
async function open(list=[],index=0){
  if(busy) return;
  lock(true);
  message('Opening PDF…');
  let next;
  try{
    next=await loadPDF(list[index]);
    await render(next.doc,1);
  }catch{
    await next?.doc.destroy();
    el('queue').value=String(files.indexOf(current?.file));
    message(current?'Previous PDF still open':'Open PDFs');
    error(t('badPDF'));
    lock(false);
    return;
  }
  current?.doc.destroy();
  current=next;
  if(list!==files) el('pages').value='';
  files=list;
  el('filename').textContent=current.file?current.name:t('Sample document');
  el('queue').replaceChildren(...files.map((f,i)=>new Option((i+1)+' / '+files.length+' · '+f.name,i)));
  el('queue').value=String(index);
  el('queue').hidden=files.length<2;
  el('clear').hidden=!files.length;
  await refresh();
  lock(false);
}
async function move(offset){
  if(busy || !current) return;
  lock(true);
  try{
    await render(current.doc,current.n+offset);
    current.n+=offset;
    await refresh();
  }catch{error(t('badPDF'))}
  finally{lock(false)}
}
el('choose').onclick=()=>el('file').click();
el('file').onchange=e=>{
  const list=Array.from(e.target.files);
  e.target.value='';
  if(list.length) open(list);
};
el('queue').onchange=()=>open(files,+el('queue').value);
document.ondragover=e=>e.preventDefault();
document.ondrop=e=>{
  e.preventDefault();
  if(e.dataTransfer.files.length) open(Array.from(e.dataTransfer.files));
};
el('clear').onclick=()=>{el('settings').reset();open()};
el('prev').onclick=()=>move(-1);
el('next').onclick=()=>move(1);
for(const b of swatches){
  b.style.backgroundColor=b.dataset.color;
  b.onclick=()=>{el('color').value=b.dataset.color;refresh()};
}
for(const b of modes) b.onclick=()=>{setMode(b.dataset.mode);refresh()};
el('settings').oninput=e=>{
  if(!['csv','logo','presetName','presets'].includes(e.target.id)) refresh();
};
el('settings').onreset=()=>{
  names=[];logo=null;px=py=.5;
  el('student').replaceChildren();
  el('student').hidden=true;
  setMode('text');
  nameText='{name}';
  setTimeout(refresh,0);
};
for(const id of ['logo','csv']) el(id).onchange=async e=>{
  const file=e.target.files[0];
  lock(true);
  try{
    if(id==='logo'){
      logo=null;
      logo=await imageMark(file);
    }else{
      names=[];
      if(file && file.size<1024*1024) names=readNames(await file.text(),window.Papa);
    }
  }catch{e.target.value=''}
  finally{
    el('student').replaceChildren(...names.slice(0,200).map((name,i)=>new Option(name,i)));
    el('student').hidden=!names.length;
    await refresh();
    lock(false);
  }
};

const layer=el('layer');
function drag(e){
  if(busy || !valid || el('position').value==='tile') return;
  const box=layer.getBoundingClientRect();
  px=Math.max(0,Math.min(1,(e.clientX-box.left)/box.width));
  py=Math.max(0,Math.min(1,(e.clientY-box.top)/box.height));
  el('position').value='custom';
  refresh();
}
layer.onpointerdown=e=>{
  if(e.pointerType==='touch' && el('position').value!=='custom') return;
  if(!e.isPrimary || e.button!==0) return;
  layer.setPointerCapture(e.pointerId);
  drag(e);
};
layer.onpointermove=e=>{if(layer.hasPointerCapture(e.pointerId)) drag(e)};

const key='cosmicmark.templates.v1';
let templates=new Map();
try{templates=new Map(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function listTemplates(){
  el('presets').replaceChildren(...Array.from(templates.keys(),k=>new Option(k,k)));
  for(const id of ['apply','forget','presets']) el(id).hidden=!templates.size;
}
function persist(){
  listTemplates();
  try{localStorage.setItem(key,JSON.stringify([...templates]));error()}
  catch{error(t('storage'))}
}
el('remember').onclick=()=>{
  const name=el('presetName').value.trim();
  if(!name) return el('presetName').focus();
  const settings=options();
  if(mode==='logo') settings.text='';
  templates.set(name,{...settings,mode});
  persist();
  el('presets').value=name;
  el('presetName').value='';
};
el('forget').onclick=()=>{templates.delete(el('presets').value);persist()};
el('apply').onclick=()=>{
  const s=templates.get(el('presets').value);
  if(!s) return;
  setMode(s.mode);
  for(const id of ['text','color','size','angle','position']) el(id).value=s[id];
  el('opacity').value=Math.round(s.opacity*100);
  px=s.px;py=s.py;
  refresh();
};

function download(blob,name){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
el('settings').onsubmit=async e=>{
  e.preventDefault();
  if(busy || !valid) return;
  lock(true);
  error();
  const {mark,settings}=current.edit;
  const total=copies(), entries=Object.create(null);
  let index=0, size=0, source;
  try{
    for(const file of files.length?files:[undefined]){
      source=file===current.file?current:await loadPDF(file);
      try{
        const pages=selectPages(source.doc);
        for(const name of mode==='names'?names:[null]){
          el('status').textContent=t('Preparing')+' '+(++index)+' / '+total;
          const image=name===null?mark:await markFor(settings,name);
          const result=await stamp(source.bytes,source.doc,pages,image,settings);
          size+=result.length;
          if(total>1 && size>150*1024*1024) throw Error('limit');
          entries[outputName(source.name,total>1?index:0)]=result;
        }
      }finally{if(source!==current) await source.doc.destroy()}
    }
    if(total===1) download(new Blob(Object.values(entries),{type:'application/pdf'}),Object.keys(entries)[0]);
    else download(new Blob([window.fflate.zipSync(entries,{level:0})],{type:'application/zip'}),'CosmicMark.zip');
    message('Copy ready');
  }catch(err){
    error(err.message==='limit'?t('limit'):t('failed')+' '+(files[Math.floor(index/(mode==='names'?names.length:1))]?.name||''));
    message('Export failed');
  }finally{lock(false)}
};
document.addEventListener('DOMContentLoaded',()=>{
  listTemplates();
  setMode('text');
  initLanguage(()=>{
    if(current && !current.file) el('filename').textContent=t('Sample document');
    refresh();
  });
  open();
});
