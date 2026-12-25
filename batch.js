export function readNames(input,parser) {
  const {data,errors}=parser.parse(input.replace(/^\uFEFF/,''),{delimiter:',',skipEmptyLines:'greedy'});
  const column=data.shift()?.findIndex(cell=>['name','नाम'].includes(cell.trim().toLowerCase()));
  if(errors.length || !(column>=0) || !data.length) throw Error('csv');
  const names=data.map(row=>row[column]?.trim());
  if(names.some(n=>!n || n.length>100 || /[\r\n\0]/.test(n))) throw Error('csv');
  return names;
}

export function outputName(name,index){
  const stem=name.replace(/\.pdf$/i,'').replace(/[^\p{L}\p{M}\p{N}_. -]/gu,'_').slice(0,100);
  return (index?String(index).padStart(3,'0')+'-':'')+(stem||'document')+'-watermarked.pdf';
}

export async function imageMark(file){
  if(!['image/png','image/jpeg'].includes(file?.type) || file.size>10*1024*1024) throw Error('image');
  const image=await createImageBitmap(file);
  try {
    const scale=Math.min(1,2048/Math.max(image.width,image.height));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(image.width*scale));
    c.height=Math.max(1,Math.round(image.height*scale));
    c.getContext('2d').drawImage(image,0,0,c.width,c.height);
    return c;
  } finally { image.close(); }
}
