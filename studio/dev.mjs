import './build.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
const root = resolve('dist');
const port = Number(process.env.PORT || 4376);
const types={'.webp':'image/webp','.pdf':'application/pdf','.vtt':'text/vtt','.jpg':'image/jpeg','.png':'image/png','.html':'text/html','.xml':'application/xml','.txt':'text/plain','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
createServer(async (req,res)=>{
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file = resolve(root, '.'+path+(path.endsWith('/')?'index.html':extname(path)?'':'/index.html'));
    if (!file.startsWith(root+sep) || !types[extname(file)] || req.method!=='GET') throw Error();
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]+(/^(image\/|application\/pdf)/.test(types[extname(file)])?'':'; charset=utf-8'),'Cache-Control':'no-store','X-Robots-Tag':'noindex'}).end(data);
  } catch {
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(await readFile(resolve(root,'404.html')));
  }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
