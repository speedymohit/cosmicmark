import * as pdfjs from '/pdf.mjs';
import {sample} from './sample.js';
import {pagesFor} from './layout.js';
import {makeMark, overlay, stamp} from './stamp.js';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.mjs';
const el = id => document.getElementById(id);
const swatches = document.querySelectorAll('[data-color]');
let current, busy = false, revision = 0, valid = false;

function lock(value) {
  busy = value;
  for (const id of ['controls','choose','clear']) el(id).disabled = value;
  el('prev').disabled = value || !current || current.n === 1;
  el('next').disabled = value || !current || current.n >= current.doc.numPages;
  el('save').disabled = value || !valid;
}

function error(message='') {
  el('error').hidden = !message;
  el('error').textContent = message;
}

function options() {
  return {
    text:el('text').value.trim(),color:el('color').value,
    position:el('position').value,size:+el('size').value,
    opacity:el('opacity').value/100,angle:+el('angle').value
  };
}

async function refresh() {
  const ticket = ++revision;
  const settings = options();
  for (const key of ['size','opacity','angle'])
    el(key+'Out').textContent = el(key).value + (key==='angle'?'°':'%');
  for (const b of swatches) b.setAttribute('aria-pressed',b.dataset.color===settings.color);
  valid = false;
  el('save').disabled = true;
  el('count').textContent = '';
  error();
  if (!current) return;
  try {
    if (!settings.text) throw Error('Enter watermark text.');
    const total = current.doc.numPages;
    const pages = pagesFor(el('pages').value.replace(/–/g,'-'),total);
    el('count').textContent = pages.size+' of '+total;
    const mark = await makeMark(settings);
    if (ticket !== revision) return;
    const selected = pages.has(current.n);
    overlay(el('layer'),selected ? mark : null,settings);
    el('status').textContent = selected ? 'Live preview' : 'Page excluded from watermark';
    current.edit = {pages,mark,settings};
    valid = true;
    el('save').disabled = busy;
  } catch (e) {
    if (ticket !== revision) return;
    overlay(el('layer'),null);
    el('status').textContent = 'Preview paused';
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

async function open(file) {
  if (busy) return;
  lock(true);
  let task, protectedFile = false;
  el('status').textContent = 'Opening PDF…';
  try {
    const bytes = file ? new Uint8Array(await file.arrayBuffer()) : await sample();
    task = pdfjs.getDocument({data:bytes.slice(),isEvalSupported:false,
      standardFontDataUrl:'/standard_fonts/',cMapUrl:'/cmaps/',cMapPacked:true});
    task.onPassword = reply => {
      protectedFile = true;
      reply(new Error('Password required'));
    };
    const doc = await task.promise;
    await render(doc,1);
    current?.doc.destroy();
    current = {doc,bytes,n:1,name:file?.name || 'Sample document'};
    el('filename').textContent = current.name;
    el('clear').hidden = !file;
    el('pages').value = '';
    await refresh();
  } catch {
    task?.destroy().catch(()=>{});
    el('status').textContent = current ? 'Previous PDF still open' : 'Open a PDF to begin';
    error(protectedFile?'Please open an unlocked PDF.':'Could not open this file. Choose a valid PDF.');
  } finally { lock(false); }
}

async function move(offset) {
  if (busy || !current) return;
  lock(true);
  try {
    await render(current.doc,current.n+offset);
    current.n += offset;
    await refresh();
  } catch { error('This page could not be displayed.'); }
  finally { lock(false); }
}

el('choose').onclick = () => el('file').click();
el('file').onchange = event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (file) open(file);
};
document.ondragover = event => event.preventDefault();
document.ondrop = event => {
  event.preventDefault();
  if (event.dataTransfer.files.length) open(event.dataTransfer.files[0]);
};
el('clear').onclick = () => open();
el('prev').onclick = () => move(-1);
el('next').onclick = () => move(1);
for (const b of swatches) {
  b.style.backgroundColor = b.dataset.color;
  b.onclick = () => { el('color').value = b.dataset.color; refresh(); };
}
el('settings').oninput = refresh;
el('settings').onreset = () => setTimeout(refresh,0);
el('settings').onsubmit = async event => {
  event.preventDefault();
  if (busy || !valid) return;
  lock(true);
  error();
  el('status').textContent = 'Preparing copy…';
  try {
    const {pages,mark,settings} = current.edit;
    const result = await stamp(current.bytes,current.doc,pages,mark,settings);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([result],{type:'application/pdf'}));
    link.download = current.name.replace(/\.pdf$/i,'')+'-watermarked.pdf';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    el('status').textContent = 'Copy ready';
  } catch {
    error('Could not save this PDF. Try an unlocked, unsigned copy.');
    el('status').textContent = 'Export failed';
  } finally { lock(false); }
};
document.addEventListener('DOMContentLoaded',()=>open());
