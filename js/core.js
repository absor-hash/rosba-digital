/* Rosba Digital — INTI LOGIKA (dipakai browser untuk mode demo DAN server Cloudflare).
   Semua aturan bisnis & izin akses ada di sini, jadi perilakunya identik di kedua mode.
   Antarmuka penyimpanan (kv): get(k) | put(k,v,{meta,ttl}) | del(k) | list(prefix)->[{k,meta}] */
(function(root){
'use strict';
const enc=new TextEncoder();
const nowISO=()=>new Date().toISOString();
const rid=(n=16)=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(16).padStart(2,'0')).join('')};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
async function pbkdf2(pw,salt){
  const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},k,256));
}
async function hashPw(pw){const s=rid(16);return s+':'+await pbkdf2(pw,s)}
async function checkPw(pw,stored){const [s,h]=String(stored||'').split(':');if(!s||!h)return false;const x=await pbkdf2(pw,s);let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^h.charCodeAt(i);return d===0&&x.length===h.length}

class RDError extends Error{constructor(code,msg){super(msg||code);this.rd=code}}
const S=(v,n=300)=>String(v==null?'':v).slice(0,n);
const U=(v)=>{v=S(v,1500).trim();return(v===''||/^(https?:\/\/|#|\/)/i.test(v))?v:''};
const IMG=(v)=>{v=S(v,1500).trim();return/^https:\/\//i.test(v)?v:''};
const NUM=(v,d=0,min=0,max=1e9)=>{v=Number(v);return Number.isFinite(v)?Math.min(max,Math.max(min,v)):d};
const arr=(v,max)=>Array.isArray(v)?v.slice(0,max):[];
const COLOR=(v,d='#4f8cff')=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
const ICON=(v)=>S(v,60).replace(/[^\p{L}\p{N}\p{Extended_Pictographic}\u200d\ufe0f\- ]/gu,'').trim();

/* ================= DEFAULT DATA ================= */
const PAL=['#8b5cf6','#a3e635','#ec4899','#f59e0b','#ef4444','#22d3ee','#f97316','#eab308','#3b82f6','#10b981'];
function defaultCatalog(){
  const G=[['g-islami','🕌','Khusus Islami',[['Arah Kiblat','🧭'],['Dzikir Pagi Petang','🌤️'],['Waktu Sholat','🕋'],['Tasbih Digital','📿'],['Adab Islam','🌿'],['Amalan Rezeki','🪶'],['Doa Harian','🤲'],['Kisah Nabi','📜'],['Tulis Al-Quran','✒️'],['Ebook Tajwid','📘'],['Hafalan Quran','🧠'],['Tebak Ayat','❓']],'Lihat Produk'],
   ['g-anak','🧸','Produk Anak-anak',[['Tangkap Hewan','🦖'],['Puzzle Hewan','🐮'],['Buku Mewarnai Cinta','💜']],'Lihat Produk'],
   ['g-game','🎮','Game & Kuis Edukasi',[['Cerdas Cermat','⚡'],['Quiz PAI','📝'],['Ular Tangga','🎲'],['Game Bola Pantul','🏀'],['Tetris Mobile','🧱'],['Balap Mobil','🚗'],['Game Petualangan Pixel','🎮']],'Main Game'],
   ['g-bonus','🎁','Bonus Guru & Kreator',[['Script & VO','🎙️'],['Create Soal','✅'],['Create Materi','💻'],['Studio AI','🪄'],['Pembuat Worksheet & Game','🕹️'],['Tools Asisten Guru','🧑‍🏫']],'Lihat Bonus'],
   ['g-premium','💎','Template Premium',[['150+ Rumus Excel','📗'],['Kalkulator Diet','🧮'],['Aplikasi Pesangon Excel','📊'],['180 Template Web Canva','🌐'],['Panduan Trafik Facebook Gratis','📣'],['50 Copywriting FB Ads','✍️'],['100 File Desain Kaos','👕'],['Kelas Facebook Pro','🎓'],['Nano Kartun Karakter','🎨'],['Ebook Product Launch','🚀'],['170+ Desain PPT','🖥️'],['25+ Template Keuangan','💰'],['10.000+ Template Canva','🧩'],['100+ Template CV','📄'],['Ultimate Notion Bundle','🗂️'],['Template Konten Planner','🗓️'],['1000+ Ide Konten Jualan','🛍️'],['1.200+ Viral Masakan','🍳'],['Business IG Templates','📸'],['Printable Shopify Planner','🛒'],['Family Financial Planner','👨‍👩‍👧'],['Weight Loss Journal','🏃'],['Sosmed Post Planner','🔗'],['Digital Product Planner','📦'],['Printable Tracker Bundle','📈'],['Daily Life Planner','☀️']],'Lihat Produk']];
  const groups=[],items=[];let n=0;
  G.forEach(([id,emoji,title,list,action],gi)=>{groups.push({id,icon:emoji,title});
    list.forEach(([t,e],i)=>items.push({id:'i'+(++n),group:id,title:t,icon:e,img:'',url:'',action,color:PAL[(n)%PAL.length]}))});
  return {groups,items};
}
function defaultContent(){
  const c=defaultCatalog();
  return {
  v:1,theme:'dark',
  hero:{name:'Rosba Digital',logo:'',tags:['Belajar','Berkembang','Menghasilkan'],ctaLabel:'',ctaUrl:'',
    stats:[{icon:'📁',label:'Produk Digital',value:''},{icon:'🎓',label:'Materi Belajar',value:''}]},
  banners:[
   {id:'b1',title:'Setiap karya yang kamu bagikan bisa jadi manfaat',sub:'Pelajari, praktikkan, lalu bagikan hasilnya.',img:'',url:''},
   {id:'b2',title:'Mulai dari katalog, berkembang lewat praktik',sub:'Semua produk dan materi ada di satu tempat.',img:'',url:''},
   {id:'b3',title:'Butuh bantuan? Admin siap membantu',sub:'Gunakan menu Bantuan di bawah.',img:'',url:''}],
  groups:c.groups,items:c.items,
  menu:[
   {id:'m1',icon:'📖',img:'',title:'Baca Dulu',sub:'Penjelasan bisnis',type:'popup',target:'',html:'<p><b>Selamat datang!</b></p><p>Admin bisa mengubah teks ini di Admin &gt; Navigasi Utama &gt; Baca Dulu.</p>'},
   {id:'m2',icon:'📘',img:'',title:'Materi Belajar',sub:'Buka modul video',type:'section',target:'materi',html:''},
   {id:'m3',icon:'📦',img:'',title:'Produk',sub:'Akses katalog file',type:'section',target:'produk',html:''},
   {id:'m4',icon:'💬',img:'',title:'Komunitas',sub:'Grup diskusi mitra',type:'link',target:'',html:''},
   {id:'m5',icon:'🎧',img:'',title:'Konsultasi',sub:'Tanya mentor praktisi',type:'wa',target:'Halo admin, saya ingin konsultasi.',html:''},
   {id:'m6',icon:'📢',img:'',title:'Cover & Banner',sub:'Aset promosi siap pakai',type:'link',target:'',html:''},
   {id:'m7',icon:'👍',img:'',title:'Testimoni',sub:'Ulasan sesama mitra',type:'link',target:'',html:''},
   {id:'m8',icon:'❓',img:'',title:'Bantuan',sub:'Pusat FAQ & layanan',type:'wa',target:'Halo admin, saya butuh bantuan.',html:''}],
  materi:[
   {id:'t1',label:'Step 1',title:'Tutorial membuat toko',yt:'',drive:''},
   {id:'t2',label:'Step 2',title:'Mengatur tampilan toko',yt:'',drive:''},
   {id:'t3',label:'Step 3',title:'Membuat banner dan cover produk',yt:'',drive:''}],
  site:{
   home:{title:'Satu pintu untuk produk digital dan bimbingan usaha online',lead:'Pilih layanan yang sesuai, daftar, bayar lewat transfer, dan akun aktif setelah admin memverifikasi. Semua akses seumur hidup.',cta1:'Daftar & beli akses',cta2:'Lihat isi paket'},
   services:[
    {id:'s1',cat:'produk',icon:'📦',title:'Paket Produk Digital',text:'Katalog template, ebook, game edukasi, dan bonus kreator, plus bimbingan memulai usaha.',badge:'Tersedia',url:'produk.html'},
    {id:'s2',cat:'video',icon:'🎬',title:'Rosba Konten',text:'Alat bantu pembuatan video berbasis AI untuk kebutuhan konten.',badge:'Segera hadir',url:''},
    {id:'s3',cat:'app',icon:'🧩',title:'Rosba Aplikasi',text:'Kelas membuat aplikasi web sederhana untuk usahamu.',badge:'Segera hadir',url:''}],
   steps:['Daftar akun: buat username dan password.','Checkout: cek ringkasan pesanan, pakai kupon jika ada.','Transfer sesuai nominal yang tampil (QRIS, bank, atau e-wallet).','Tekan tombol konfirmasi, bukti dikirim ke admin lewat WhatsApp.','Setelah diaktifkan admin, login dan buka katalog.'],
   faq:[{id:'f1',q:'Berapa lama akun aktif setelah transfer?',a:'Admin memeriksa bukti transfer secara manual. Begitu terverifikasi, akunmu diaktifkan dan kamu bisa login.'},
        {id:'f2',q:'Apakah akses berlaku seumur hidup?',a:'Ya, sekali bayar untuk akses seterusnya selama layanan berjalan.'},
        {id:'f3',q:'Metode pembayaran apa saja?',a:'QRIS, transfer bank, dan e-wallet. Detailnya muncul di langkah pembayaran.'},
        {id:'f4',q:'Bagaimana jika saya salah nominal transfer?',a:'Hubungi admin lewat WhatsApp dengan bukti transfer, kami bantu cek manual.'}],
   guarantee:{enabled:true,text:'Jika dalam 7 hari kamu merasa paket ini tidak sesuai, hubungi admin untuk proses pengembalian dana.'},
   sales:{eyebrow:'Paket Produk Digital',title:'Katalog siap pakai untuk mulai berjualan dan belajar',lead:'Ratusan file template, ebook, game edukasi, dan bonus kreator dalam satu akses, ditambah materi belajar bertahap.',
    pains:[{id:'p1',icon:'🧭',title:'Bingung mulai dari mana',text:'Terlalu banyak informasi, tidak ada urutan yang jelas.'},{id:'p2',icon:'⏳',title:'Tidak sempat membuat produk',text:'Membuat template dari nol memakan waktu berminggu-minggu.'},{id:'p3',icon:'🤝',title:'Tidak ada pendamping',text:'Saat buntu, tidak ada tempat bertanya.'}],
    fit:['Ingin punya katalog produk digital tanpa membuat dari awal','Mau belajar bertahap dengan modul yang jelas','Bersedia mempraktikkan, bukan hanya menyimpan file'],
    notfit:['Mengharapkan hasil instan tanpa usaha','Tidak mau membaca panduan penggunaan','Mencari jaminan penghasilan tertentu'],
    benefits:[{id:'bn1',icon:'🗂️',title:'Katalog produk digital',text:'Template, ebook, planner, dan game edukasi dalam satu halaman akses.'},{id:'bn2',icon:'🎓',title:'Materi belajar',text:'Modul bertahap dari dasar sampai praktik.'},{id:'bn3',icon:'🎁',title:'Bonus kreator & guru',text:'Alat bantu pembuatan soal, materi, dan worksheet.'},{id:'bn4',icon:'💬',title:'Bantuan admin',text:'Tanya langsung lewat WhatsApp saat butuh bantuan.'}]},
   testimonials:[],
   terms:'DRAF — tinjau dan sesuaikan sebelum dipakai.\n\n1. Layanan\nSetelah pembayaran diverifikasi admin, pengguna mendapat akses ke katalog dan materi selama layanan berjalan.\n\n2. Pembayaran\nPembayaran lewat transfer manual. Akun aktif setelah admin memverifikasi bukti transfer.\n\n3. Pengembalian dana\nMengikuti teks garansi di halaman produk. Ajukan lewat admin dengan menyertakan ID pesanan.\n\n4. Konten pihak ketiga\nBeberapa isi katalog dapat bersumber dari pihak lain. Pengguna wajib mematuhi lisensi masing-masing berkas.\n\n5. Data pribadi\nKami menyimpan username, hash password, dan riwayat pesanan untuk menjalankan layanan. Data tidak dijual. Hubungi admin untuk meminta penghapusan akun.\n\n6. Hasil usaha\nKami tidak menjamin penghasilan tertentu.'}
};}
const DEFAULT_SETTINGS={waNumber:'',price:249000,originalPrice:499000,uniqueCode:true,payWindowMin:60,stockEnabled:false,stockLeft:50,
  payments:[{id:'p-qris',type:'qris',label:'QRIS',name:'',number:'',holder:'',qr:''},{id:'p-bank',type:'bank',label:'Bank',name:'Bank BSI',number:'',holder:'',qr:''},{id:'p-ewallet',type:'ewallet',label:'E-Wallet',name:'DANA',number:'',holder:'',qr:''}]};

/* ================= VALIDASI KONTEN ================= */
const ID=(v,p)=>S(v,40).replace(/[^\w-]/g,'')||p+rid(4);
function cleanContent(c){
  c=c&&typeof c==='object'?c:{};const h=c.hero||{},s=c.site||{},hm=s.home||{},sl=s.sales||{},gu=s.guarantee||{};
  const out={v:1,theme:c.theme==='light'?'light':'dark',
   hero:{name:S(h.name,60)||'Rosba Digital',logo:IMG(h.logo),tags:arr(h.tags,3).map(x=>S(x,30)).filter(Boolean),ctaLabel:S(h.ctaLabel,30),ctaUrl:U(h.ctaUrl),
     stats:arr(h.stats,3).map(x=>({icon:ICON(x&&x.icon),label:S(x&&x.label,40),value:S(x&&x.value,20)}))},
   banners:arr(c.banners,12).map(b=>({id:ID(b.id,'b'),title:S(b.title,120),sub:S(b.sub,200),img:IMG(b.img),url:U(b.url)})),
   groups:arr(c.groups,60).map(g=>({id:ID(g.id,'g'),icon:ICON(g.icon)||'📦',title:S(g.title,80)})),
   items:arr(c.items,3000).map(i=>({id:ID(i.id,'i'),group:ID(i.group,'g'),title:S(i.title,120),icon:ICON(i.icon)||'📄',img:IMG(i.img),url:U(i.url),action:S(i.action,24)||'Buka',color:COLOR(i.color)})),
   menu:arr(c.menu,16).map(m=>({id:ID(m.id,'m'),icon:ICON(m.icon),img:IMG(m.img),title:S(m.title,40),sub:S(m.sub,80),type:['popup','section','link','wa'].includes(m.type)?m.type:'link',target:S(m.target,1500),html:S(m.html,20000)})),
   materi:arr(c.materi,200).map(m=>({id:ID(m.id,'t'),label:S(m.label,30),title:S(m.title,120),yt:U(m.yt),drive:U(m.drive)})),
   site:{home:{title:S(hm.title,160),lead:S(hm.lead,400),cta1:S(hm.cta1,40),cta2:S(hm.cta2,40)},
     services:arr(s.services,12).map(x=>({id:ID(x.id,'s'),cat:['produk','video','app'].includes(x.cat)?x.cat:'produk',icon:ICON(x.icon),title:S(x.title,60),text:S(x.text,240),badge:S(x.badge,24),url:U(x.url)})),
     steps:arr(s.steps,10).map(x=>S(x,200)).filter(Boolean),
     faq:arr(s.faq,30).map(f=>({id:ID(f.id,'f'),q:S(f.q,200),a:S(f.a,800)})),
     guarantee:{enabled:!!gu.enabled,text:S(gu.text,400)},
     sales:{eyebrow:S(sl.eyebrow,40),title:S(sl.title,160),lead:S(sl.lead,400),
       pains:arr(sl.pains,8).map(x=>({id:ID(x.id,'p'),icon:ICON(x.icon),title:S(x.title,80),text:S(x.text,240)})),
       fit:arr(sl.fit,10).map(x=>S(x,200)).filter(Boolean),notfit:arr(sl.notfit,10).map(x=>S(x,200)).filter(Boolean),
       benefits:arr(sl.benefits,8).map(x=>({id:ID(x.id,'bn'),icon:ICON(x.icon),title:S(x.title,80),text:S(x.text,240)}))},
     testimonials:arr(s.testimonials,30).map(x=>({id:ID(x.id,'tt'),name:S(x.name,60),text:S(x.text,400)})),
     terms:S(s.terms,12000)}};
  return out;
}
const lockContent=c=>{const d=JSON.parse(JSON.stringify(c));d.items.forEach(i=>i.url='');d.materi.forEach(m=>{m.yt='';m.drive=''});d.menu.forEach(m=>{if(m.type==='popup')m.html='';if(m.type!=='section')m.target=''});return d};

/* ================= FACTORY ================= */
function create(kv,env){
  env=env||{};
  const M={};const def=(n,acc,fn)=>{M[n]=[acc,fn]};
  const pub=u=>u&&({id:u.id,username:u.username,role:u.role,status:u.status,created:u.created});
  const need=(ctx,lvl)=>{const u=ctx&&ctx.user;
    if(lvl==='public')return;
    if(!u)throw new RDError('forbidden','Belum masuk');
    if(u.status==='suspended')throw new RDError('forbidden','Akun dinonaktifkan');
    if(lvl==='user')return;
    if(lvl==='member'&&(u.status==='active'||u.role==='admin'))return;
    if(lvl==='admin'&&u.role==='admin')return;
    throw new RDError('forbidden','Tidak punya izin');};

  async function settingsGet(){return {...DEFAULT_SETTINGS,...(await kv.get('cfg:settings')||{})}}
  async function pubContent(){let c=await kv.get('cfg:pub');if(!c){c=defaultContent();await kv.put('cfg:pub',c)}return c}
  async function userByName(n){return kv.get('u:'+String(n||'').toLowerCase())}
  async function userById(id){const n=await kv.get('ui:'+id);return n?userByName(n):null}
  async function putUser(u){await kv.put('u:'+u.username,u,{meta:pub(u)});await kv.put('ui:'+u.id,u.username)}
  async function newSession(uid,remember){const t=rid(24);const ttl=remember?30*86400:86400;await kv.put('s:'+t,{uid,exp:Date.now()+ttl*1000},{ttl});return {token:t,ttl}}
  async function ctxFor(token){
    if(!token)return {user:null,token:null};
    const s=await kv.get('s:'+token);if(!s||s.exp<Date.now())return {user:null,token:null};
    const u=await userById(s.uid);return {user:u?pub(u):null,token};
  }
  const normOrder=o=>{if(o&&o.status==='pending'&&new Date(o.expires)<new Date())return {...o,status:'expired'};return o};
  const putOrder=o=>kv.put('o:'+o.id,o,{meta:o});
  async function allOrders(){return (await kv.list('o:')).map(x=>normOrder(x.meta)).sort((a,b)=>b.created.localeCompare(a.created))}
  const validUser=n=>/^[a-z0-9_]{4,20}$/.test(n);

  /* --- setup & auth --- */
  def('setup.status','public',async()=>({needsSetup:!(await kv.get('cfg:admin')),needsKey:!!env.SETUP_KEY}));
  def('setup.create','public',async(ctx,username,password,key)=>{
    if(await kv.get('cfg:admin'))return {ok:false,error:'Admin sudah dibuat.'};
    if(env.SETUP_KEY&&key!==env.SETUP_KEY)return {ok:false,error:'Kunci setup salah.'};
    username=S(username,30).trim().toLowerCase();
    if(!validUser(username))return {ok:false,error:'Username admin 4–20 karakter: huruf kecil, angka, garis bawah.'};
    if(S(password,200).length<8)return {ok:false,error:'Password admin minimal 8 karakter.'};
    const u={id:rid(8),username,role:'admin',status:'active',pass:await hashPw(password),created:nowISO()};
    if(await userByName(username))return {ok:false,error:'Username dipakai.'};
    await putUser(u);await kv.put('cfg:admin',1);await pubContent();
    const s=await newSession(u.id,false);return {ok:true,user:pub(u),token:s.token,ttl:s.ttl};});
  def('auth.register','public',async(ctx,username,password)=>{
    username=S(username,30).trim().toLowerCase();
    if(!validUser(username))return {ok:false,error:'Username 4–20 karakter: huruf kecil, angka, atau garis bawah.'};
    if(S(password,200).length<6)return {ok:false,error:'Password minimal 6 karakter.'};
    if(await userByName(username))return {ok:false,error:'Username sudah dipakai. Coba yang lain.'};
    const u={id:rid(8),username,role:'member',status:'pending',pass:await hashPw(password),created:nowISO()};
    await putUser(u);const s=await newSession(u.id,false);return {ok:true,user:pub(u),token:s.token,ttl:s.ttl};});
  def('auth.login','public',async(ctx,username,password,remember)=>{
    username=S(username,30).trim().toLowerCase();
    const rl=await kv.get('rl:'+username);
    if(rl&&rl.until>Date.now())return {ok:false,error:'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.'};
    const u=await userByName(username);
    if(!u||!(await checkPw(S(password,200),u.pass))){
      const n=((rl&&rl.at>Date.now()-600000?rl.n:0)||0)+1;
      await kv.put('rl:'+username,{n,at:Date.now(),until:n>=8?Date.now()+300000:0},{ttl:900});
      return {ok:false,error:'Username atau password salah.'};}
    await kv.del('rl:'+username);
    if(u.status==='suspended')return {ok:false,error:'Akun ini dinonaktifkan. Hubungi admin.'};
    const s=await newSession(u.id,!!remember);return {ok:true,user:pub(u),token:s.token,ttl:s.ttl,remember:!!remember};});
  def('auth.me','public',async ctx=>ctx.user);
  def('auth.logout','public',async ctx=>{if(ctx.token)await kv.del('s:'+ctx.token);return {ok:true}});
  def('auth.changePassword','user',async(ctx,oldPass,newPass)=>{
    if(S(newPass,200).length<(ctx.user.role==='admin'?8:6))return {ok:false,error:'Password baru terlalu pendek ('+(ctx.user.role==='admin'?8:6)+' karakter minimum).'};
    const u=await userById(ctx.user.id);if(!(await checkPw(S(oldPass,200),u.pass)))return {ok:false,error:'Password lama salah.'};
    u.pass=await hashPw(newPass);await putUser(u);return {ok:true};});

  /* --- pengaturan (harga, pembayaran) --- */
  def('settings.get','public',async()=>settingsGet());
  def('settings.set','admin',async(ctx,p)=>{
    p=p||{};const cur=await settingsGet();const n={...cur};
    if('waNumber' in p){const w=S(p.waNumber,20).replace(/\D/g,'');if(w&&!/^62\d{8,13}$/.test(w))return {ok:false,error:'Nomor WhatsApp harus diawali 62, mis. 6281234567890.'};n.waNumber=w}
    if('price' in p){n.price=NUM(p.price,cur.price,0,1e9);if(n.price<=0)return {ok:false,error:'Harga jual harus lebih dari 0.'}}
    if('originalPrice' in p)n.originalPrice=NUM(p.originalPrice,cur.originalPrice);
    if('payWindowMin' in p)n.payWindowMin=NUM(p.payWindowMin,60,5,1440);
    if('uniqueCode' in p)n.uniqueCode=!!p.uniqueCode;
    if('stockEnabled' in p)n.stockEnabled=!!p.stockEnabled;
    if('stockLeft' in p)n.stockLeft=NUM(p.stockLeft,0,0,1e6);
    if('payments' in p){n.payments=arr(p.payments,6).map((x,i)=>({id:ID(x.id,'p'),type:['qris','bank','ewallet'].includes(x.type)?x.type:'bank',label:S(x.label,24)||'Metode',name:S(x.name,60),number:S(x.number,60),holder:S(x.holder,80),qr:/^data:image\/(png|jpeg|webp|gif);base64,/.test(x.qr||'')&&String(x.qr).length<450000?x.qr:(/^https:\/\//.test(x.qr||'')?S(x.qr,1500):'')}))}
    await kv.put('cfg:settings',n);return {ok:true,settings:n};});

  /* --- konten (draft & terbit) --- */
  def('content.get','public',async(ctx,opts)=>{
    const u=ctx.user,isAdmin=u&&u.role==='admin',member=u&&(u.status==='active'||isAdmin);
    if(opts&&opts.draft&&isAdmin){const d=await kv.get('cfg:draft');const p=await pubContent();const m=(await kv.get('cfg:meta'))||{};return {content:d||p,locked:false,meta:{hasDraft:!!d,publishedAt:m.publishedAt||null}}}
    const p=await pubContent();
    if(isAdmin){const d=await kv.get('cfg:draft');const m=(await kv.get('cfg:meta'))||{};return {content:p,locked:false,meta:{hasDraft:!!d,publishedAt:m.publishedAt||null}}}
    return {content:member?p:lockContent(p),locked:!member};});
  def('content.saveDraft','admin',async(ctx,c)=>{const cc=cleanContent(c);const j=JSON.stringify(cc);if(j.length>1500000)return {ok:false,error:'Konten terlalu besar.'};await kv.put('cfg:draft',cc);return {ok:true,content:cc}});
  def('content.publish','admin',async()=>{const d=await kv.get('cfg:draft');if(d)await kv.put('cfg:pub',d);await kv.del('cfg:draft');await kv.put('cfg:meta',{publishedAt:nowISO()});return {ok:true}});
  def('content.discard','admin',async()=>{await kv.del('cfg:draft');return {ok:true}});
  def('content.reset','admin',async(ctx,what)=>{const d=(await kv.get('cfg:draft'))||await pubContent();const f=defaultContent();
    if(what==='produk'){d.groups=f.groups;d.items=f.items}else return {ok:false,error:'Pilihan tidak dikenal.'};
    await kv.put('cfg:draft',cleanContent(d));return {ok:true}});

  /* --- member --- */
  def('users.list','admin',async()=>(await kv.list('u:')).map(x=>x.meta));
  def('users.setStatus','admin',async(ctx,id,status)=>{if(!['active','pending','suspended'].includes(status))return false;const u=await userById(id);if(!u||u.role==='admin')return false;u.status=status;await putUser(u);return true});
  def('users.resetPassword','admin',async(ctx,id,pw)=>{if(S(pw,200).length<6)return {ok:false,error:'Password minimal 6 karakter.'};const u=await userById(id);if(!u)return {ok:false,error:'Akun tidak ditemukan.'};u.pass=await hashPw(pw);await putUser(u);return {ok:true}});
  def('users.remove','admin',async(ctx,id)=>{const u=await userById(id);if(!u||u.role==='admin')return false;
    for(const o of await allOrders())if(o.userId===id)await kv.del('o:'+o.id);
    await kv.del('u:'+u.username);await kv.del('ui:'+id);return true});

  /* --- kupon --- */
  def('coupons.list','admin',async()=>(await kv.list('c:')).map(x=>x.meta));
  def('coupons.save','admin',async(ctx,c)=>{const code=S(c&&c.code,20).trim().toUpperCase();if(!/^[A-Z0-9]{3,20}$/.test(code))return {ok:false,error:'Kode 3–20 huruf/angka.'};
    const cur=await kv.get('c:'+code);const n={type:'nominal',value:0,used:0,max:0,active:true,...(cur||{}),code};
    if('type' in c)n.type=c.type==='persen'?'persen':'nominal';if('value' in c)n.value=NUM(c.value,0,0,n.type==='persen'?100:1e9);if('max' in c)n.max=NUM(c.max,0,0,1e6);if('active' in c)n.active=!!c.active;
    if(!(n.value>0))return {ok:false,error:'Nilai potongan harus lebih dari 0.'};
    await kv.put('c:'+code,n,{meta:n});return {ok:true}});
  def('coupons.remove','admin',async(ctx,code)=>{await kv.del('c:'+S(code,20).toUpperCase());return true});
  async function couponCheck(code,price){code=S(code,20).trim().toUpperCase();const c=code&&await kv.get('c:'+code);
    if(!c||!c.active)return {ok:false,error:'Kode kupon tidak berlaku.'};if(c.max&&c.used>=c.max)return {ok:false,error:'Kupon sudah habis dipakai.'};
    return {ok:true,code,discount:c.type==='persen'?Math.round(price*c.value/100):Math.min(price,c.value)}}
  def('coupons.check','user',async(ctx,code)=>couponCheck(code,(await settingsGet()).price));

  /* --- pesanan --- */
  def('orders.create','user',async(ctx,opts)=>{
    const s=await settingsGet();if(ctx.user.status==='active')return {ok:false,error:'Akunmu sudah aktif.'};
    if(s.stockEnabled&&s.stockLeft<=0)return {ok:false,error:'Kuota habis.'};
    const list=await allOrders();
    for(const o of list)if(o.userId===ctx.user.id&&o.status==='pending'){await putOrder({...o,status:'expired'})}
    let discount=0,code='';if(opts&&opts.couponCode){const r=await couponCheck(opts.couponCode,s.price);if(r.ok){discount=r.discount;code=r.code}}
    const used=new Set(list.filter(o=>o.status==='pending'&&o.userId!==ctx.user.id).map(o=>o.uniqueCode));
    let u=0;if(s.uniqueCode){let t=0;do{u=1+Math.floor(Math.random()*999);t++}while(used.has(u)&&t<2000)}
    const o={id:'RD-'+Date.now().toString(36).toUpperCase()+rid(1).toUpperCase(),userId:ctx.user.id,username:ctx.user.username,product:'Paket Produk Digital',price:s.price,discount,coupon:code,uniqueCode:u,amount:s.price-discount+u,
      status:'pending',created:nowISO(),expires:new Date(Date.now()+s.payWindowMin*60000).toISOString(),reported:false};
    await putOrder(o);return {ok:true,order:o};});
  def('orders.mine','user',async ctx=>(await allOrders()).filter(o=>o.userId===ctx.user.id));
  def('orders.get','user',async(ctx,id)=>{const r=await kv.get('o:'+S(id,40));if(!r)return null;if(r.userId!==ctx.user.id&&ctx.user.role!=='admin')throw new RDError('forbidden');return normOrder(r)});
  def('orders.markReported','user',async(ctx,id)=>{const o=await kv.get('o:'+S(id,40));if(!o||o.userId!==ctx.user.id)throw new RDError('forbidden');o.reported=true;o.reportedAt=nowISO();await putOrder(o);return normOrder(o)});
  def('orders.list','admin',async()=>allOrders());
  def('orders.approve','admin',async(ctx,id)=>{const o=await kv.get('o:'+S(id,40));if(!o)return {ok:false,error:'Pesanan tidak ditemukan.'};
    if(o.status==='paid')return {ok:true};if(!['pending','expired'].includes(normOrder(o).status))return {ok:false,error:'Status pesanan tidak bisa disetujui.'};
    const u=await userById(o.userId);if(!u)return {ok:false,error:'Akun pembeli sudah dihapus.'};
    o.status='paid';o.paidAt=nowISO();await putOrder(o);u.status='active';await putUser(u);
    if(o.coupon){const c=await kv.get('c:'+o.coupon);if(c){c.used=(c.used||0)+1;await kv.put('c:'+c.code,c,{meta:c})}}
    const s=await settingsGet();if(s.stockEnabled&&s.stockLeft>0){s.stockLeft--;await kv.put('cfg:settings',s)}
    return {ok:true}});
  def('orders.reject','admin',async(ctx,id)=>{const o=await kv.get('o:'+S(id,40));if(!o||o.status==='paid')return false;o.status='rejected';await putOrder(o);return true});
  def('orders.refund','admin',async(ctx,id)=>{const o=await kv.get('o:'+S(id,40));if(!o||o.status!=='paid')return false;o.status='refunded';await putOrder(o);const u=await userById(o.userId);if(u){u.status='suspended';await putUser(u)}return true});

  /* --- backup --- */
  const BK=['cfg:settings','cfg:pub','cfg:draft','cfg:meta','cfg:admin'];
  def('backup.export','admin',async()=>{const out={};
    for(const k of BK){const v=await kv.get(k);if(v!=null)out[k]={v}}
    for(const p of ['u:','o:','c:'])for(const x of await kv.list(p)){const v=await kv.get(x.k);if(v!=null)out[x.k]={v,m:x.meta}}
    return JSON.stringify({format:'rosba-backup',v:2,at:nowISO(),kv:out})});
  def('backup.import','admin',async(ctx,text)=>{let o;try{o=JSON.parse(text)}catch(e){return {ok:false,error:'File bukan JSON yang valid.'}}
    if(!o||o.format!=='rosba-backup'||!o.kv)return {ok:false,error:'Berkas ini bukan backup Rosba Digital.'};
    let n=0;for(const k of Object.keys(o.kv)){if(!/^(cfg:(settings|pub|draft|meta|admin)|u:[a-z0-9_]+|o:[\w-]+|c:[A-Z0-9]+)$/.test(k))continue;
      const e=o.kv[k];if(k==='cfg:pub'||k==='cfg:draft')e.v=cleanContent(e.v);
      if(k.startsWith('u:')&&e.v)await kv.put('ui:'+e.v.id,e.v.username);
      await kv.put(k,e.v,{meta:e.m});n++}
    return {ok:true,count:n}});

  async function call(ctx,m,a){const e=M[m];if(!e)return {error:'not_found'};
    try{need(ctx,e[0]);return {r:await e[1](ctx,...(Array.isArray(a)?a:[]))}}
    catch(x){if(x&&x.rd)return {error:x.rd,msg:x.message};console.error(x);return {error:'server',msg:'Terjadi kesalahan server.'}}}
  return {call,ctxFor,methods:Object.keys(M)};
}
const api={create,defaultContent,cleanContent,RDError};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RDCore=api;
})(typeof self!=='undefined'?self:globalThis);
