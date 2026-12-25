const labels={
  'Processed on this device':'प्रोसेसिंग आपके डिवाइस पर',
  'PDF Watermark':'PDF वॉटरमार्क',
  'Add text, a logo or individual names to one or more PDFs.':'एक या कई PDF पर टेक्स्ट, लोगो या हर विद्यार्थी का नाम लगाएँ।',
  'Open PDFs':'PDF खोलें','Sample document':'नमूना PDF','Close all':'सब बंद करें',
  'Previous page':'पिछला पेज','Next page':'अगला पेज',
  'Watermark':'वॉटरमार्क','Reset':'रीसेट','Text':'टेक्स्ट','Logo':'लोगो','CSV names':'CSV नाम',
  'PNG or JPG logo':'PNG या JPG लोगो','Student list (UTF-8 CSV)':'विद्यार्थी सूची (UTF-8 CSV)',
  'Download sample CSV':'सैंपल CSV डाउनलोड करें','Use {name} for each student. ZIP copies follow PDF order, then CSV row order.':'नाम के लिए {name} लिखें। ZIP में कॉपियाँ पहले PDF के क्रम में और फिर सूची के क्रम में रहेंगी।',
  'Colour':'रंग','Placement':'स्थान','Centre':'बीच में','Top':'ऊपर','Bottom':'नीचे',
  'Repeat across page':'पूरे पेज पर दोहराएँ','Custom · drag on page':'अपनी जगह चुनें · पेज पर खिसकाएँ',
  'Size':'आकार','Opacity':'अपारदर्शिता','Rotation':'झुकाव','Pages':'पेज',
  'All pages':'सभी पेज','Leave blank for all pages, or enter 1, 3–5.':'सभी पेज के लिए खाली छोड़ें या 1, 3–5 लिखें।',
  'Saved templates':'सेव किए हुए टेम्पलेट','Stored on this device, without logos or CSV files.':'सेटिंग और टेक्स्ट यहीं सेव होंगे। लोगो और CSV सेव नहीं होंगे।',
  'Template name':'टेम्पलेट का नाम','Save template':'टेम्पलेट सेव करें','Apply':'लगाएँ','Delete':'हटाएँ',
  'Download PDF':'PDF डाउनलोड करें','Download ZIP':'ZIP डाउनलोड करें',
  'Saves a copy. Your original stays unchanged.':'अलग कॉपी बनेगी। मूल PDF सुरक्षित रहेगी।',
  'Open-source licenses':'ओपन-सोर्स लाइसेंस','Live preview':'लाइव प्रीव्यू',
  'Page excluded from watermark':'इस पेज पर वॉटरमार्क नहीं लगेगा','Preview paused':'प्रीव्यू रुका हुआ है',
  'Opening PDF…':'PDF खुल रही है…','Previous PDF still open':'पिछली PDF अभी खुली है',
  'Preparing':'कॉपी तैयार हो रही है','Copy ready':'कॉपी तैयार है','Export failed':'कॉपी नहीं बनी',
  'Custom colour':'अपना रंग','Preview PDF':'PDF चुनें','Preview student':'विद्यार्थी चुनें','Template':'टेम्पलेट',
  'Drag to move the watermark':'वॉटरमार्क खिसकाएँ','Ink':'स्याही','Violet':'बैंगनी','Red':'लाल','Teal':'हरा नीला',
  'Your name or हिन्दी टेक्स्ट':'अपना नाम या टेक्स्ट लिखें'
};
const errors={
  csv:['Choose a UTF-8 CSV under 1 MB with a name column and names of 1–100 characters.','1 MB से छोटी UTF-8 CSV चुनें। name कॉलम में 1 से 100 अक्षर तक के नाम रखें।'],
  image:['Choose a PNG or JPEG up to 10 MB.','10 MB तक का PNG या JPEG चुनें।'],
  token:['Include {name} in the watermark.','वॉटरमार्क में {name} लिखें।'],
  empty:['Enter watermark text.','वॉटरमार्क लिखें।'],
  range:['Enter page numbers from 1 to ','पेज की सीमा 1 से '],
  limit:['Use smaller batches of up to 200 copies and 150 MB.','एक बार में 200 कॉपी और 150 MB तक रखें।'],
  storage:['Templates could not be saved in this browser.','यह ब्राउज़र टेम्पलेट सेव नहीं कर पाया।'],
  badPDF:['Choose a valid, unlocked PDF.','सही और बिना पासवर्ड वाली PDF चुनें।'],
  failed:['Check the PDF and page range for','इस PDF और चुने हुए पेज की जाँच करें']
};
let hi=false;
export function t(key){
  return errors[key]?.[Number(hi)] ?? (hi?labels[key]||key:key);
}
export function initLanguage(refresh){
  const changes=[];
  const nodes=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(nodes.nextNode()){
    const node=nodes.currentNode,original=node.data;
    if(Object.hasOwn(labels,original.trim())) changes.push(()=>node.data=hi?original.replace(original.trim(),t(original.trim())):original);
  }
  for(const attr of ['placeholder','aria-label']){
    for(const node of document.querySelectorAll('['+attr+']')){
      const key=node.getAttribute(attr);
      changes.push(()=>node.setAttribute(attr,t(key)));
    }
  }
  function apply(){
    document.documentElement.lang=hi?'hi':'en';
    el.textContent=hi?'English':'हिन्दी';
    changes.forEach(update=>update());
  }
  const el=document.getElementById('lang');
  try{hi=localStorage.getItem('cosmicmark.lang')==='hi'}catch{}
  apply();
  el.onclick=()=>{
    hi=!hi;
    apply();
    try{localStorage.setItem('cosmicmark.lang',hi?'hi':'en')}catch{}
    refresh();
  };
}
