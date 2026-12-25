export async function sample() {
  const {PDFDocument, StandardFonts, rgb} = window.PDFLib;
  const doc = await PDFDocument.create();
  const title = await doc.embedFont(StandardFonts.TimesRoman);
  const label = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(.14,.13,.28);
  for (const [index,name] of ['Field Notes','High Trails'].entries()) {
    const p = doc.addPage([480,640]);
    p.drawRectangle({width:480,height:640,color:rgb(.99,.97,.91)});
    p.drawText('C O S M I C L E K H',{x:37,y:590,size:10,font:label,color:ink});
    p.drawText('VOL.  0'+(index+1),{x:395,y:590,size:10,font:label,color:ink});
    p.drawLine({start:{x:37,y:572},end:{x:443,y:572},color:ink});
    p.drawText(name,{x:33,y:468,size:90,font:title,color:ink});
    p.drawText('A JOURNAL OF THE HIMALAYAS',{x:39,y:430,size:13,font:label,color:ink});
    p.drawCircle({x:index?147:340,y:297,size:67,color:rgb(.99,.55,.3)});
    const paths = [
      '0 244 L58 307 106 274 191 332 240 288 269 303 365 234 408 266 480 221',
      '0 188 L79 228 96 219 160 259 204 239 248 211 299 215 399 302 480 271',
      '0 247 L64 215 105 197 144 199 240 150 342 127 480 205',
      '0 82 L100 130 145 120 207 150 274 169 312 165 435 224 480 238'
    ];
    paths.forEach((path,i)=>p.drawSvgPath('M'+path+' L480 0 0 0 Z',{
      y:0,scale:1,color:[rgb(.8,.78,.89),rgb(.56,.54,.75),rgb(.34,.32,.59),ink][i],
      // Flip the vertical axis of the mountain coordinates.
      rotate:window.PDFLib.degrees(180),x:480
    }));
    p.drawText('MOUNTAIN SERIES     /     SAMPLE PDF',{x:37,y:37,size:10,font:label,color:rgb(1,1,1)});
  }
  return doc.save();
}
