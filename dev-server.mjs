// Server lokal untuk uji: file statis + /api memakai fungsi Cloudflare yang sama persis (KV dalam memori).
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
let src=fs.readFileSync(path.join(root,'functions/api/[[path]].js'),'utf8').replace("'../../js/core.js'",JSON.stringify(pathToFileURL(path.join(root,'js/core.js')).href));
const tmp=path.join(root,'.fn-test.mjs');fs.writeFileSync(tmp,src);
const {onRequest}=await import(pathToFileURL(tmp).href);
const mem=new Map();
const ns={async get(k,t){const e=mem.get(k);if(!e)return null;if(e.exp&&e.exp<Date.now()){mem.delete(k);return null}return JSON.parse(e.v)},async put(k,v,o){mem.set(k,{v,m:o&&o.metadata,exp:o&&o.expirationTtl?Date.now()+o.expirationTtl*1000:0})},async delete(k){mem.delete(k)},async list({prefix}){const keys=[...mem].filter(([k,e])=>k.startsWith(prefix)&&!(e.exp&&e.exp<Date.now())).map(([k,e])=>({name:k,metadata:e.m}));return {keys,list_complete:true}}};
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost:'+PORT);
  if(u.pathname.startsWith('/api/')){
    const chunks=[];for await(const c of req)chunks.push(c);
    const r=new Request(u,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)});
    const out=await onRequest({request:r,env:{RD_KV:ns}});
    const h={};out.headers.forEach((v,k)=>h[k]=v);res.writeHead(out.status,h);res.end(await out.text());return}
  let p=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404);res.end('nf');return}
  res.writeHead(200,{'content-type':MIME[path.extname(p)]||'application/octet-stream'});res.end(fs.readFileSync(p));
}).listen(PORT=+process.env.PORT||8787,()=>console.log('dev server on',PORT));
var PORT;
