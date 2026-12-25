import {placements,pdfPlacement} from './layout.js';

export async function makeMark({text,color}) {
  await document.fonts.load('700 100px Hindi', 'हिन्दी');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = '700 144px Hindi, Arial, sans-serif';
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const width = Math.max(metrics.width,metrics.actualBoundingBoxRight) + Math.max(0,metrics.actualBoundingBoxLeft);
  const scale = Math.min(1,3600/(width+24));
  canvas.width = Math.ceil((width+24)*scale);
  canvas.height = Math.ceil((metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent+24)*scale);
  ctx.scale(scale,scale);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text,12+Math.max(0,metrics.actualBoundingBoxLeft),12+metrics.actualBoundingBoxAscent);
  return canvas;
}

export function overlay(canvas, mark, settings) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if (!mark) return;
  for (const p of placements(canvas.width,canvas.height,mark.height/mark.width,settings)) {
    ctx.save();
    ctx.globalAlpha = settings.opacity;
    ctx.translate(p.x,p.y);
    ctx.rotate(p.angle*Math.PI/180);
    ctx.drawImage(mark,-p.width/2,-p.height/2,p.width,p.height);
    ctx.restore();
  }
}

export async function stamp(bytes, preview, pages, mark, settings) {
  const {PDFDocument,degrees} = window.PDFLib;
  const doc = await PDFDocument.load(bytes,{updateMetadata:false});
  // Rasterise the lettering once, never the underlying document.
  const blob = await new Promise(resolve => mark.toBlob(resolve,'image/png'));
  const image = await doc.embedPng(await blob.arrayBuffer());
  for (const n of pages) {
    const page = doc.getPage(n-1);
    const {view,rotate} = await preview.getPage(n);
    const w = view[2]-view[0], h = view[3]-view[1];
    const sideways = rotate%180 !== 0;
    for (const m of placements(sideways?h:w,sideways?w:h,mark.height/mark.width,settings)) {
      const {deg,...box} = pdfPlacement(m,view,rotate);
      page.drawImage(image,{...box,opacity:settings.opacity,rotate:degrees(deg)});
    }
  }
  return doc.save();
}
