const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const cookie=(v,maxAge=28800)=>`cc_session=${v}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
async function sign(v,s){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(s),{name:'HMAC',hash:'SHA-256'},false,['sign']);const b=new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(v)));return btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
async function valid(req,env){const t=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('cc_session='))?.slice(11);if(!t||!env.SESSION_SECRET)return false;const [e,s]=t.split('.');return Number(e)>Date.now()&&(await sign(e,env.SESSION_SECRET))===s}
const safe=p=>({id:String(p.id||crypto.randomUUID()),name:String(p.name||''),category:String(p.category||''),subcategory:String(p.subcategory||''),price:String(p.price||''),description:String(p.description||''),photos:Array.isArray(p.photos)?p.photos:[],fabric:String(p.fabric||''),threadCount:String(p.threadCount||''),finishes:Array.isArray(p.finishes)?p.finishes:[],featured:!!p.featured,active:p.active!==false,createdAt:p.createdAt||new Date().toISOString()});
async function products(env){let r=await env.DB.prepare('SELECT data FROM products').all();return(r.results||[]).map(x=>JSON.parse(x.data))}
async function setting(env,k,d){let r=await env.DB.prepare('SELECT value FROM settings WHERE key=?').bind(k).first();return r?JSON.parse(r.value):d}
async function put(env,k,v){await env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k,JSON.stringify(v)).run()}
async function photo(env,data,key){if(typeof data!=='string'||!data.startsWith('data:image/'))return data;let m=data.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([\s\S]+)$/);if(!m)throw Error('Imagem inválida. Use JPG, PNG ou WebP.');let b=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));if(b.length>8*1024*1024)throw Error('Cada imagem deve ter até 8 MB.');let ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[m[1]],keypath=`${key}/${crypto.randomUUID()}.${ext}`;await env.PHOTOS.put(keypath,b,{httpMetadata:{contentType:m[1],cacheControl:'public,max-age=31536000,immutable'}});return `/media/${keypath}`}

const DEFAULT_CATEGORIES=[
 {name:'Cama',active:true,subs:['Jogos de lençol','Edredons','Cobre-leitos','Fronhas','Travesseiros'].map(name=>({name,active:true}))},
 {name:'Mesa',active:true,subs:['Toalhas de mesa','Caminhos de mesa','Guardanapos'].map(name=>({name,active:true}))},
 {name:'Banho',active:true,subs:['Toalhas','Tapetes','Saída de box','Roupões'].map(name=>({name,active:true}))},
 {name:'Pijamas',active:true,subs:['Feminino','Masculino','Infantil'].map(name=>({name,active:true}))},
 {name:'Decoração',active:true,subs:['Aromas','Mantas','Presentes'].map(name=>({name,active:true}))}
];
const DEFAULT_SLIDES=[
 {eyebrow:'CONFORTO PARA TODOS OS DIAS',title:'Sua cama, seu refúgio.',description:'Jogos de cama, cobre-leitos e edredons para transformar seus momentos de descanso.',image:'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=2000&q=85'},
 {eyebrow:'RECEBA COM CHARME',title:'A mesa que reúne.',description:'Toalhas, caminhos de mesa e detalhes especiais para deixar cada encontro mais bonito.',image:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=2000&q=85'},
 {eyebrow:'UM TOQUE DE BEM-ESTAR',title:'Seu banho, seu momento.',description:'Toalhas macias, tapetes e aconchego para renovar a rotina com cuidado.',image:'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=2000&q=85'}
];
const DEFAULT_FABRICS=['Algodão 140 fios','Algodão 200 fios','Algodão 300 fios','Malha','Percal','Poliéster','Plush'];
const DEFAULT_FINISHES=['Bordado','Rendado','Liso','Estampado'];
const DEFAULT_CONTACT={whatsapp:'',instagram:'https://instagram.com/casaeconfortonp/',facebook:'https://facebook.com/casaeconfortonp',waMessage:'Olá! Tenho interesse no produto {produto}.',about:'A Casa e Conforto é uma loja de Nova Prata/RS, fundada e conduzida pelos irmãos Rodrigo e Roberta. Reunimos produtos de cama, mesa, banho, pijamas, decoração, aromas e presentes, escolhidos para levar beleza, aconchego e praticidade ao dia a dia.'};
const DEMO_PRODUCTS=[
 {
  "id": "demo-cama-1",
  "name": "Jogo de lençol percal",
  "category": "Cama",
  "subcategory": "Jogos de lençol",
  "description": "Uma opção elegante para renovar a cama e deixar o quarto ainda mais acolhedor.",
  "photos": [
   "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-cama-2",
  "name": "Edredom matelassê",
  "category": "Cama",
  "subcategory": "Edredons",
  "description": "Aconchego e acabamento delicado para os momentos de descanso.",
  "photos": [
   "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-cama-3",
  "name": "Cobre-leito decorativo",
  "category": "Cama",
  "subcategory": "Cobre-leitos",
  "description": "Uma camada extra de charme para compor o ambiente do quarto.",
  "photos": [
   "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-cama-4",
  "name": "Kit de fronhas",
  "category": "Cama",
  "subcategory": "Fronhas",
  "description": "Detalhes que completam a composição da cama com harmonia.",
  "photos": [
   "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-cama-5",
  "name": "Travesseiro conforto",
  "category": "Cama",
  "subcategory": "Travesseiros",
  "description": "Conforto para uma rotina de descanso mais agradável.",
  "photos": [
   "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-mesa-1",
  "name": "Toalha de mesa",
  "category": "Mesa",
  "subcategory": "Toalhas de mesa",
  "description": "Uma peça especial para receber bem e valorizar a mesa posta.",
  "photos": [
   "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-mesa-2",
  "name": "Caminho de mesa",
  "category": "Mesa",
  "subcategory": "Caminhos de mesa",
  "description": "Um detalhe versátil para compor uma mesa elegante.",
  "photos": [
   "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-mesa-3",
  "name": "Guardanapos de tecido",
  "category": "Mesa",
  "subcategory": "Guardanapos",
  "description": "Acabamento delicado para deixar cada ocasião mais especial.",
  "photos": [
   "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-banho-1",
  "name": "Toalha de banho",
  "category": "Banho",
  "subcategory": "Toalhas",
  "description": "Maciez e cuidado para completar seus momentos de bem-estar.",
  "photos": [
   "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-banho-2",
  "name": "Tapete para banheiro",
  "category": "Banho",
  "subcategory": "Tapetes",
  "description": "Praticidade e conforto para compor o ambiente do banheiro.",
  "photos": [
   "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-banho-3",
  "name": "Saída de box",
  "category": "Banho",
  "subcategory": "Saída de box",
  "description": "Uma solução prática para trazer mais conforto à saída do banho.",
  "photos": [
   "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-banho-4",
  "name": "Roupão macio",
  "category": "Banho",
  "subcategory": "Roupões",
  "description": "Aconchego para prolongar a sensação de bem-estar depois do banho.",
  "photos": [
   "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-pijama-1",
  "name": "Pijama feminino",
  "category": "Pijamas",
  "subcategory": "Feminino",
  "description": "Conforto e leveza para aproveitar melhor os momentos de descanso.",
  "photos": [
   "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-pijama-2",
  "name": "Pijama masculino",
  "category": "Pijamas",
  "subcategory": "Masculino",
  "description": "Uma opção confortável para relaxar no fim do dia.",
  "photos": [
   "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-pijama-3",
  "name": "Pijama infantil",
  "category": "Pijamas",
  "subcategory": "Infantil",
  "description": "Conforto para acompanhar os momentos de descanso dos pequenos.",
  "photos": [
   "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-decor-1",
  "name": "Aroma para ambientes",
  "category": "Decoração",
  "subcategory": "Aromas",
  "description": "Fragrâncias para criar uma atmosfera agradável em casa.",
  "photos": [
   "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-decor-2",
  "name": "Manta decorativa",
  "category": "Decoração",
  "subcategory": "Mantas",
  "description": "Textura e aconchego para deixar a casa ainda mais acolhedora.",
  "photos": [
   "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 },
 {
  "id": "demo-decor-3",
  "name": "Presente especial",
  "category": "Decoração",
  "subcategory": "Presentes",
  "description": "Uma sugestão delicada para surpreender em ocasiões especiais.",
  "photos": [
   "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=82"
  ],
  "featured": true,
  "price": "",
  "fabric": "",
  "threadCount": "",
  "finishes": [],
  "active": true,
  "createdAt": "2026-12-30T00:00:00.000Z"
 }
];
async function ensureDefaults(env){
 // Inicializa o esquema automaticamente; o deploy do Worker não executa migrations D1.
 await env.DB.exec('CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);');
 const defaults={categories:DEFAULT_CATEGORIES,slides:DEFAULT_SLIDES,contact:DEFAULT_CONTACT,fabrics:DEFAULT_FABRICS,finishes:DEFAULT_FINISHES};
 for(const [k,v] of Object.entries(defaults)){
   const existing=await env.DB.prepare('SELECT value FROM settings WHERE key=?').bind(k).first();
   if(!existing) await put(env,k,v);
   else {
     let parsed; try { parsed=JSON.parse(existing.value); } catch { parsed=null; }
     const emptyArray=Array.isArray(v)&&Array.isArray(parsed)&&parsed.length===0;
     const emptyObject=v && !Array.isArray(v) && typeof v==='object' && parsed && typeof parsed==='object' && !Array.isArray(parsed) && Object.keys(parsed).length===0;
     if(emptyArray||emptyObject) await put(env,k,v);
   }
 }
 const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM products').first();
 if(!Number(count?.n||0)){
   for(const p of DEMO_PRODUCTS) await env.DB.prepare('INSERT OR IGNORE INTO products(id,data) VALUES(?,?)').bind(p.id,JSON.stringify(p)).run();
 }
}

export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname;
 try{
 if(p==='/api/login'&&req.method==='POST'){if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET)return json({error:'Configure ADMIN_PASSWORD e SESSION_SECRET nos segredos do Worker.'},503);let b=await req.json();if(b.password!==env.ADMIN_PASSWORD)return json({error:'Senha incorreta.'},401);let exp=String(Date.now()+8*3600000);return json({ok:true},200,{'set-cookie':cookie(`${exp}.${await sign(exp,env.SESSION_SECRET)}`)})}
 if(p==='/api/logout')return new Response('',{headers:{'set-cookie':cookie('',0)}});
 if(p.startsWith('/media/')){let o=await env.PHOTOS.get(decodeURIComponent(p.slice(7)));return o?new Response(o.body,{headers:{'content-type':o.httpMetadata?.contentType||'application/octet-stream','cache-control':'public,max-age=31536000,immutable'}}):new Response('Não encontrado',{status:404})}
 if(p==='/api/public'){await ensureDefaults(env);let [ps,categories,slides,contact,fabrics,finishes]=await Promise.all([products(env),setting(env,'categories',[]),setting(env,'slides',[]),setting(env,'contact',{}),setting(env,'fabrics',[]),setting(env,'finishes',[])]);return json({products:ps.filter(x=>x.active),categories,slides,contact,fabrics,finishes})}
 if(p.startsWith('/api/admin/')){
 if(!await valid(req,env))return json({error:'Sessão expirada. Entre novamente.'},401);
 if(p==='/api/admin/products'&&req.method==='GET'){await ensureDefaults(env);return json(await products(env))}
 if(p==='/api/admin/products'&&req.method==='POST'){let x=safe(await req.json());if(!x.name.trim()||!x.category.trim())return json({error:'Informe nome e categoria.'},400);x.photos=await Promise.all(x.photos.map((v,i)=>photo(env,v,`products/${x.id}`)));await env.DB.prepare('INSERT INTO products(id,data) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(x.id,JSON.stringify(x)).run();return json(x)}
 if(p.startsWith('/api/admin/products/')&&req.method==='DELETE'){let id=decodeURIComponent(p.split('/').pop());await env.DB.prepare('DELETE FROM products WHERE id=?').bind(id).run();return json({ok:true})}
 if(p==='/api/admin/config'&&req.method==='GET'){await ensureDefaults(env);let out={};for(let k of ['categories','slides','contact','fabrics','finishes'])out[k]=await setting(env,k,k==='contact'?{}:[]);return json(out)}
 if(p==='/api/admin/config'&&req.method==='POST'){let c=await req.json();for(let k of ['categories','slides','contact','fabrics','finishes'])if(k in c){let v=c[k];if(k==='slides')v=await Promise.all(v.map(async(s,i)=>({...s,image:await photo(env,s.image,`slides/${i}`)})));await put(env,k,v)}return json({ok:true})}
 if(p==='/api/admin/export'){let [ps,categories,slides,contact,fabrics,finishes]=await Promise.all([products(env),setting(env,'categories',[]),setting(env,'slides',[]),setting(env,'contact',{}),setting(env,'fabrics',[]),setting(env,'finishes',[])]);return json({format:'casa-conforto-cloudflare-backup',version:2,createdAt:new Date().toISOString(),products:ps,categories,slides,contact,fabrics,finishes})}
 if(p==='/api/admin/import'&&req.method==='POST'){let b=await req.json();if(b.format!=='casa-conforto-cloudflare-backup'||!Array.isArray(b.products))return json({error:'Arquivo de backup inválido.'},400);for(let old of b.products){let x=safe(old);x.photos=await Promise.all(x.photos.map(v=>photo(env,v,`products/${x.id}`)));await env.DB.prepare('INSERT INTO products(id,data) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(x.id,JSON.stringify(x)).run()}for(let k of ['categories','slides','contact','fabrics','finishes'])if(k in b)await put(env,k,b[k]);return json({ok:true,products:b.products.length})}
 }
 return env.ASSETS.fetch(req)
 }catch(e){return json({error:e.message||'Erro interno.'},500)}
}};
