/* helper UI bersama */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FA='https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
function ensure(){
  if(!document.getElementById('toast')){const t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}
  if(!document.getElementById('loading')){const o=document.createElement('div');o.id='loading';o.className='overlay';o.innerHTML='<div class="center"><div class="spin"></div><div>Memproses...</div></div>';document.body.appendChild(o)}
}
let tt;
/* "https://drive.google.com/file/d/ID/view" → URL gambar langsung */
function imgUrl(u){u=String(u||'').trim();if(!/^https:\/\//i.test(u))return '';
  const m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)||u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
  return m?'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w800':u}
/* ikon: gambar > fa-nama > emoji/teks */
function icon(name,img){
  if(img){const u=imgUrl(img);if(u)return `<img src="${E(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">`}
  name=String(name||'').trim();
  if(/^fa-[a-z0-9-]+(\s+fa-[a-z0-9-]+)*$/.test(name)){const cls=/(^|\s)fa-(brands|regular|solid)(\s|$)/.test(name)?name:'fa-solid '+name;return `<i class="${E(cls)}" aria-hidden="true"></i>`}
  if(/^(fa-)?[a-z][a-z0-9-]*$/.test(name)&&name.length>1)return `<i class="fa-solid fa-${E(name.replace(/^fa-/,''))}" aria-hidden="true"></i>`;
  return E(name||'📄')}
function ytEmbed(u){u=String(u||'');let m=u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);return m?'https://www.youtube-nocookie.com/embed/'+m[1]:''}
function driveEmbed(u){const m=String(u||'').match(/drive\.google\.com\/file\/d\/([\w-]+)/);return m?'https://drive.google.com/file/d/'+m[1]+'/preview':''}
function sanitize(html){
  const doc=new DOMParser().parseFromString('<body>'+String(html||''),'text/html');
  const OK={B:1,I:1,U:1,STRONG:1,EM:1,BR:1,P:1,DIV:1,SPAN:1,UL:1,OL:1,LI:1,FONT:1,H3:1,H4:1,A:1};
  const COL=/^(#[0-9a-f]{3,8}|rgb\([\d,\s.]+\)|[a-z]+)$/i;
  (function walk(n){Array.from(n.childNodes).forEach(c=>{
    if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return}
    if(!OK[c.tagName]){if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META|FORM|INPUT|BUTTON|SVG|IMG|VIDEO|AUDIO)$/.test(c.tagName)){c.remove();return}walk(c);c.replaceWith(...c.childNodes);return}
    Array.from(c.attributes).forEach(a=>{const n=a.name;
      if(n==='style'){const keep=[];a.value.split(';').forEach(p=>{const i=p.indexOf(':');if(i<0)return;const k=p.slice(0,i).trim().toLowerCase(),v=p.slice(i+1).trim();
        if(k==='color'&&COL.test(v))keep.push('color:'+v);else if(k==='font-size'&&/^[\d.]+(px|em|rem|%)$/.test(v))keep.push('font-size:'+v);else if(k==='font-weight'&&/^(bold|[1-9]00)$/.test(v))keep.push('font-weight:'+v);else if(k==='font-style'&&v==='italic')keep.push('font-style:italic');else if(k==='text-decoration'&&/^underline$/.test(v))keep.push('text-decoration:underline')});
        keep.length?c.setAttribute('style',keep.join(';')):c.removeAttribute('style')}
      else if(n==='href'&&c.tagName==='A'&&/^https?:\/\//i.test(a.value)){c.setAttribute('target','_blank');c.setAttribute('rel','noopener noreferrer')}
      else if(n==='color'&&c.tagName==='FONT'&&COL.test(a.value)){}
      else if(n==='size'&&c.tagName==='FONT'&&/^[1-7]$/.test(a.value)){}
      else c.removeAttribute(n)});
    walk(c)})})(doc.body);
  return doc.body.innerHTML}
function applyTheme(t){document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark')}
function loadFA(){if(!document.getElementById('fa-css')){const l=document.createElement('link');l.id='fa-css';l.rel='stylesheet';l.href=FA;document.head.appendChild(l)}}
const LOGO=`<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dd9b"/><stop offset="1" stop-color="#e8c872"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="13" fill="#0a1d3d" stroke="url(#lg)" stroke-width="2"/><path d="M16 35V13h9.5c4.4 0 7 2.3 7 6 0 3-1.8 5.1-4.7 5.7L33.5 35h-5.2l-4.4-9H21v9zM21 22h4.2c1.7 0 2.6-.8 2.6-2.2s-.9-2.2-2.6-2.2H21z" fill="url(#lg)"/></svg>`;
const SVG={up:'M12 19V5M5 12l7-7 7 7',down:'M12 5v14M19 12l-7 7-7-7',pen:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',trash:'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6',plus:'M12 5v14M5 12h14',left:'M15 18l-6-6 6-6',right:'M9 18l6-6-6-6'};
const svgI=n=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SVG[n]}"/></svg>`;
window.UI={
  i:svgI,E,icon,imgUrl,ytEmbed,driveEmbed,sanitize,applyTheme,loadFA,logo:LOGO,
  brandHTML(name,logo){name=name||'Rosba Digital';const i=name.indexOf(' ');const f=i<0?name:name.slice(0,i),r=i<0?'':name.slice(i+1);
    const l=logo&&imgUrl(logo)?`<img class="logo-img" src="${E(imgUrl(logo))}" alt="" referrerpolicy="no-referrer">`:LOGO;
    return `<a class="brand" href="index.html">${l}<span>${E(f)} <b>${E(r)}</b></span></a>`},
  toast(msg){ensure();const t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2000)},
  loading(on){ensure();document.getElementById('loading').classList.toggle('on',!!on)},
  async copy(text){try{await navigator.clipboard.writeText(String(text));UI.toast('Tersalin ke papan klip!')}catch(e){const a=document.createElement('textarea');a.value=text;document.body.appendChild(a);a.select();try{document.execCommand('copy');UI.toast('Tersalin ke papan klip!')}catch(_){UI.toast('Gagal menyalin, salin manual.')}a.remove()}},
  modal(html,cls){ensure();let o=document.getElementById('modal');if(!o){o=document.createElement('div');o.id='modal';o.className='overlay';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);o.addEventListener('click',e=>{if(e.target===o)UI.closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')UI.closeModal()})}
    o.innerHTML='<div class="modal '+(cls||'')+'">'+html+'</div>';o.classList.add('on');const b=o.querySelector('input,textarea,select,button,a');if(b)b.focus();return o},
  closeModal(){const o=document.getElementById('modal');if(o){o.classList.remove('on');o.innerHTML=''}},
  confirm(msg,okLabel='Ya'){return new Promise(res=>{const o=UI.modal(`<p style="margin-bottom:16px">${E(msg)}</p><div class="row" style="justify-content:center"><button class="btn btn-secondary btn-sm" id="cn">Batal</button><button class="btn btn-primary btn-sm" id="cy">${E(okLabel)}</button></div>`);
    o.querySelector('#cn').onclick=()=>{UI.closeModal();res(false)};o.querySelector('#cy').onclick=()=>{UI.closeModal();res(true)}})},
  async withLoading(fn){UI.loading(true);try{return await fn()}finally{UI.loading(false)}},
  footer(name){return `<footer><div class="wrap"><span>© ${new Date().getFullYear()} ${E(name)}. Hak cipta dilindungi.</span><span><a href="syarat.html">Syarat & Privasi</a></span></div></footer>`},
  fail(e){UI.toast(e&&e.message?e.message:'Terjadi kesalahan')}
};
loadFA();
})();
