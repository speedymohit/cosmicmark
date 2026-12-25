import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const files = new Map(['app.js','style.css','layout.js','stamp.js','sample.js'].map(f => ['/'+f,f]));
files.set('/', 'index.html');
files.set('/pdf-lib.js', 'node_modules/pdf-lib/dist/pdf-lib.min.js');
for (const f of ['pdf','pdf.worker']) files.set('/'+f+'.mjs','node_modules/pdfjs-dist/build/'+f+'.min.mjs');
files.set('/hindi.woff2','node_modules/@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff2');
const types = {'.css':'text/css','.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.woff2':'font/woff2','.pfb':'application/octet-stream','.ttf':'font/ttf','.bcmap':'application/octet-stream'};
const port = 4873;
createServer(async (req,res) => {
  if (req.headers.host !== '127.0.0.1:'+port || req.method !== 'GET') return res.writeHead(403).end();
  let file = files.get(req.url);
  if (/^\/(standard_fonts|cmaps)\/[\w-]+\.(ttf|pfb|bcmap)$/.test(req.url)) file = 'node_modules/pdfjs-dist'+req.url;
  if (!file) return res.writeHead(404).end();
  try {
    const data = await readFile(new URL(file,import.meta.url));
    res.writeHead(200,{
      'Content-Type':types[extname(file)],
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; img-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      'Cache-Control':'no-cache'
    }).end(data);
  } catch { res.writeHead(404).end(); }
}).listen(port,'127.0.0.1',()=>console.log('PDF Watermark is ready at http://127.0.0.1:'+port+'/'));
