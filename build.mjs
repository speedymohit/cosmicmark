import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';

const out = 'dist/';
await mkdir(out,{recursive:true});
const assets = {
  'pdf-lib.js':'pdf-lib/dist/pdf-lib.min.js',
  'pdf.mjs':'pdfjs-dist/build/pdf.min.mjs',
  'pdf.worker.mjs':'pdfjs-dist/build/pdf.worker.min.mjs',
  'papa.js':'papaparse/papaparse.min.js',
  'fflate.js':'fflate/umd/index.js',
  'hindi.woff2':'@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff2',
  standard_fonts:'pdfjs-dist/standard_fonts', cmaps:'pdfjs-dist/cmaps'
};
for (const [file,path] of Object.entries(assets)) await cp('node_modules/'+path,out+file,{recursive:true});
for(const file of ['index.html','style.css','app.js','layout.js','stamp.js','sample.js','example.csv','batch.js','language.js'])
  await cp(file,out+file);
let licenses = await readFile('LICENSE','utf8');
for(const path of ['pdf-lib/LICENSE.md','papaparse/LICENSE','fflate/LICENSE','@fontsource/noto-sans-devanagari/LICENSE','pdfjs-dist/LICENSE','pdfjs-dist/standard_fonts/LICENSE_FOXIT','pdfjs-dist/standard_fonts/LICENSE_LIBERATION','pdfjs-dist/cmaps/LICENSE']){
  licenses+='\n\n'+path+'\n'+await readFile('node_modules/'+path,'utf8');
}
await writeFile(out+'notices.txt',licenses);
