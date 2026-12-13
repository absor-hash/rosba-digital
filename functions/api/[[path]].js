// Cloudflare Pages Function — /api/ping dan /api/rpc
// Butuh KV namespace dengan binding bernama RD_KV. Opsional: secret SETUP_KEY.
import RDCore from '../../js/core.js';

const json=(o,status=200,headers={})=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});

function kvOf(ns){return {
  async get(k){return ns.get(k,'json')},
  async put(k,v,o){o=o||{};const opt={};if(o.meta!==undefined)opt.metadata=o.meta;if(o.ttl)opt.expirationTtl=Math.max(60,Math.floor(o.ttl));await ns.put(k,JSON.stringify(v),opt)},
  async del(k){await ns.delete(k)},
  async list(p){let cursor,out=[];do{const r=await ns.list({prefix:p,cursor});out.push(...r.keys.map(x=>({k:x.name,meta:x.metadata})));cursor=r.list_complete?null:r.cursor}while(cursor);return out}
}}
const cookieOf=(req,name)=>{const m=(req.headers.get('cookie')||'').match(new RegExp('(?:^|; )'+name+'=([^;]+)'));return m?m[1]:null};

export async function onRequest({request,env}){
  const url=new URL(request.url);
  const path=url.pathname.replace(/^\/api\/?/,'');
  if(path==='ping')return json({rd:1,kv:!!env.RD_KV});
  if(!env.RD_KV)return json({error:'server',msg:'KV namespace RD_KV belum terpasang di Cloudflare Pages.'},500);
  if(path!=='rpc'||request.method!=='POST')return json({error:'not_found'},404);
  const origin=request.headers.get('origin');
  if(origin&&new URL(origin).host!==url.host)return json({error:'forbidden',msg:'Origin tidak diizinkan.'},403);
  if(!(request.headers.get('content-type')||'').includes('application/json'))return json({error:'bad_request'},400);
  const text=await request.text();
  if(text.length>2500000)return json({error:'bad_request',msg:'Permintaan terlalu besar.'},413);
  let body;try{body=JSON.parse(text)}catch(e){return json({error:'bad_request'},400)}
  const m=String(body.m||''),a=Array.isArray(body.a)?body.a:[];
  const core=RDCore.create(kvOf(env.RD_KV),{SETUP_KEY:env.SETUP_KEY});
  const token=cookieOf(request,'rd_s');
  const ctx=await core.ctxFor(token);
  const res=await core.call(ctx,m,a);
  const secure=url.protocol==='https:'?'; Secure':'';
  const headers={};
  if(res.r&&res.r.token){
    const remember=!!res.r.remember;const age=remember?'; Max-Age='+res.r.ttl:'';
    headers['set-cookie']='rd_s='+res.r.token+'; Path=/; HttpOnly; SameSite=Lax'+age+secure;
    delete res.r.token;delete res.r.ttl;
  }
  if(m==='auth.logout')headers['set-cookie']='rd_s=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'+secure;
  return json(res,200,headers);
}
