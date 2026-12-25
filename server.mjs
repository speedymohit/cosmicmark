import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';

const types={'.css':'text/css','.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.woff2':'font/woff2','.ttf':'font/ttf','.csv':'text/csv','.txt':'text/plain; charset=utf-8'};
const port=4874;
createServer(async(req,res)=>{
  if(req.headers.host!=='127.0.0.1:'+port || req.method!=='GET') return res.writeHead(403).end();
  const path=req.url==='/'?'/index.html':req.url;
  if(!/^\/(?:(?:standard_fonts|cmaps)\/)?[\w-]+(?:\.[\w-]+)+$/.test(path)) return res.writeHead(404).end();
  try{
    const data=await readFile(new URL('./dist'+path,import.meta.url));
    res.writeHead(200,{
      'Content-Type':types[extname(path)]||'application/octet-stream',
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; img-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      'Cache-Control':'no-cache'
    }).end(data);
  }catch{res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('CosmicMark http://127.0.0.1:'+port+'/'));
