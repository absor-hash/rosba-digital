/* Rosba Digital — klien data.
   Mode LIVE  : bila /api/ping ada (Cloudflare Pages + KV) → semua data di server, dipakai semua pengunjung.
   Mode DEMO  : bila dibuka dari file:// atau tanpa server → data di localStorage browser ini saja.
   Kedua mode memakai js/core.js yang sama. */
(function(){
const PFX='rd2:';
const kvLocal={
  async get(k){const r=localStorage.getItem(PFX+k);if(!r)return null;try{const e=JSON.parse(r);if(e.e&&e.e<Date.now()){localStorage.removeItem(PFX+k);return null}return e.v}catch(x){return null}},
  async put(k,v,o){o=o||{};try{localStorage.setItem(PFX+k,JSON.stringify({v,m:o.meta,e:o.ttl?Date.now()+o.ttl*1000:0}))}catch(x){throw new Error('Penyimpanan browser penuh. Kurangi isi atau gambar.')}},
  async del(k){localStorage.removeItem(PFX+k)},
  async list(p){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PFX+p)){try{const e=JSON.parse(localStorage.getItem(k));if(!e.e||e.e>=Date.now())out.push({k:k.slice(PFX.length),meta:e.m})}catch(x){}}}return out}
};
let core=null,remote=false;
const tok=()=>sessionStorage.getItem('rd_tok')||localStorage.getItem('rd_tok');
function unwrap(j){if(j&&j.error){const e=new Error(j.msg||j.error);e.code=j.error;throw e}return j.r}
async function rpc(m,...a){
  if(remote){
    let res;try{res=await fetch('/api/rpc',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({m,a})})}catch(e){const x=new Error('Tidak bisa terhubung ke server. Periksa koneksi internet.');x.code='network';throw x}
    let j;try{j=await res.json()}catch(e){j={error:'server',msg:'Respons server tidak valid.'}}
    return unwrap(j);
  }
  const ctx=await core.ctxFor(tok());const j=await core.call(ctx,m,a);
  if(j.r&&j.r.token){const remember=!!j.r.remember;const st=remember?localStorage:sessionStorage;sessionStorage.removeItem('rd_tok');localStorage.removeItem('rd_tok');st.setItem('rd_tok',j.r.token);delete j.r.token;delete j.r.ttl}
  if(m==='auth.logout'){sessionStorage.removeItem('rd_tok');localStorage.removeItem('rd_tok')}
  return unwrap(j);
}
const NAMES={setup:['status','create'],settings:['get','set'],content:['get','saveDraft','publish','discard','reset'],auth:['register','login','me','logout','changePassword'],users:['list','setStatus','resetPassword','remove'],coupons:['list','save','remove','check'],orders:['create','mine','get','markReported','list','approve','reject','refund'],backup:['export','import']};
const RD={rpc,mode:'local'};
for(const ns in NAMES){RD[ns]={};NAMES[ns].forEach(fn=>RD[ns][fn]=(...a)=>rpc(ns+'.'+fn,...a))}
RD.init=async function(){
  if(RD._ready)return RD.mode;
  if(location.protocol.startsWith('http')){
    try{const c=new AbortController();const t=setTimeout(()=>c.abort(),2500);const r=await fetch('/api/ping',{signal:c.signal,credentials:'same-origin'});clearTimeout(t);
      if(r.ok){const j=await r.json();if(j&&j.rd===1){remote=true;RD.mode='live'}}}catch(e){}
  }
  if(!remote){core=RDCore.create(kvLocal,{});RD.mode='demo'}
  RD._ready=true;return RD.mode;
};
RD.util={
  rp:n=>'Rp'+Number(n||0).toLocaleString('id-ID'),
  esc:s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  dt:s=>s?new Date(s).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):'-',
  wa:(num,text)=>'https://wa.me/'+String(num||'').replace(/\D/g,'')+'?text='+encodeURIComponent(text)
};
window.RD=RD;
})();
