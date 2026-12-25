// Page numbers in the UI are one-based, including both ends of a range.
export function pagesFor(value, count) {
  const pages = new Set();
  if (!value.trim()) value = '1-' + count;
  for (const part of value.split(',')) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part.trim());
    const first = Number(match?.[1]), last = Number(match?.[2] ?? first);
    if (!(1 <= first && first <= last && last <= count)) throw Error('Use page numbers from 1 to '+count+', for example 1 or 1-'+count+'.');
    for (let n=first; n<=last; n++) pages.add(n);
  }
  return pages;
}

// Positions are measured from the upper left of the visible, rotated crop.
export function placements(w,h,ratio,{position,size,angle,px=.5,py=.5}) {
  const rad = angle*Math.PI/180;
  const c = Math.abs(Math.cos(rad)), s = Math.abs(Math.sin(rad));
  const tile = position === 'tile';
  const cols = tile ? 3 : 1, rows = tile ? 4 : 1;
  const cw = w/cols, ch = h/rows;
  const width = Math.min(cw*size/100, cw*.92/(c+s*ratio), ch*.92/(s+c*ratio));
  const height = width*ratio;
  const inset = (width*s+height*c)/2 + h*.04;
  if (position==='custom') {
    const dx=(width*c+height*s)/2,dy=(width*s+height*c)/2;
    return [{x:Math.max(dx,Math.min(w-dx,w*px)),y:Math.max(dy,Math.min(h-dy,h*py)),width,height,angle}];
  }
  return Array.from({length:cols*rows},(_,i)=>({
    x:(i%cols+.5)*cw,
    y:position==='top'?inset:position==='bottom'?h-inset:(Math.floor(i/cols)+.5)*ch,
    angle, width,height
  }));
}

export function pdfPlacement(mark, [left,bottom,right,top], rotation) {
  const {x,y,width,height,angle} = mark;
  const centers = {0:[left+x,top-y],90:[left+y,bottom+x],180:[right-x,bottom+y],270:[right-y,top-x]};
  const [cx,cy] = centers[rotation];
  const deg = rotation-angle, r = deg*Math.PI/180;
  return {x:cx-width/2*Math.cos(r)+height/2*Math.sin(r),
    y:cy-width/2*Math.sin(r)-height/2*Math.cos(r),width,height,deg};
}
