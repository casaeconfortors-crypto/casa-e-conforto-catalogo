const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const cookie = (v, maxAge=86400) => `cc_session=${v}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign','verify']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
}
async function sessionValid(req, env) {
  const raw = req.headers.get('Cookie') || '';
  const token = raw.split(';').map(x=>x.trim()).find(x=>x.startsWith('cc_session='))?.slice(11);
  if (!token || !env.SESSION_SECRET) return false;
  const [exp, sig] = token.split('.');
  if (!exp || Number(exp)<Date.now()) return false;
  return (await sign(exp, env.SESSION_SECRET)) === sig;
}
const safeProduct = p => ({id:String(p.id||crypto.randomUUID()), name:String(p.name||''), category:String(p.category||''), subcategory:String(p.subcategory||''), price:String(p.price||''), description:String(p.description||''), photos:Array.isArray(p.photos)?p.photos:[], fabric:String(p.fabric||''), threadCount:String(p.threadCount||''), finishes:Array.isArray(p.finishes)?p.finishes:[], featured:!!p.featured, active:p.active!==false, createdAt:p.createdAt||new Date().toISOString()});
async function all(env, table) { const r=await env.DB.prepare(`SELECT data FROM ${table}`).all(); return (r.results||[]).map(x=>JSON.parse(x.data)); }
async function putSetting(env,key,value){await env.DB.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key,JSON.stringify(value)).run();}
async function getSetting(env,key,fallback){const r=await env.DB.prepare('SELECT value FROM settings WHERE key=?').bind(key).first();return r?JSON.parse(r.value):fallback;}
async function savePhoto(env, data, key) {
  if (typeof data!=='string' || !data.startsWith('data:image/')) return data;
  const m=data.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([\s\S]+)$/); if(!m) throw new Error('Formato de imagem não suportado.');
  const bytes=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)); const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[m[1]];
  const path=`products/${key}-${crypto.randomUUID()}.${ext}`;
  await env.PHOTOS.put(path,bytes,{httpMetadata:{contentType:m[1],cacheControl:'public, max-age=31536000, immutable'}});
  return `/media/${path}`;
}
export default {
 async fetch(req,env) {
  const url=new URL(req.url), path=url.pathname;
  if(path==='/api/login' && req.method==='POST'){
    if(!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json({error:'O acesso administrativo ainda não foi configurado. Configure ADMIN_PASSWORD e SESSION_SECRET nas variáveis secretas do Worker.'},503);
    const {password}=await req.json(); if(password!==env.ADMIN_PASSWORD) return json({error:'Senha incorreta.'},401);
    const exp=String(Date.now()+8*60*60*1000), sig=await sign(exp,env.SESSION_SECRET);
    return new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json','set-cookie':cookie(`${exp}.${sig}`,28800),'cache-control':'no-store'}});
  }
  if(path==='/api/logout') return new Response('',{headers:{'set-cookie':cookie('',0)}});
  if(path.startsWith('/media/')) {
    const key=decodeURIComponent(path.slice(7)); const obj=await env.PHOTOS.get(key);
    if(!obj) return new Response('Não encontrado',{status:404});
    return new Response(obj.body,{headers:{'content-type':obj.httpMetadata?.contentType||'application/octet-stream','cache-control':'public, max-age=31536000, immutable'}});
  }
  if(path==='/api/public') {
    const [products,categories,slides,contact]=await Promise.all([all(env,'products'),getSetting(env,'categories',[]),getSetting(env,'slides',[]),getSetting(env,'contact',{})]);
    return json({products:products.filter(p=>p.active),categories,slides,contact});
  }
  if(path.startsWith('/api/admin/')) {
    if(!(await sessionValid(req,env))) return json({error:'Acesso não autorizado.'},401);
    if(path==='/api/admin/products' && req.method==='GET') return json(await all(env,'products'));
    if(path==='/api/admin/products' && req.method==='POST'){
      const p=safeProduct(await req.json()); p.photos=await Promise.all(p.photos.map((x,i)=>savePhoto(env,x,p.id+'-'+i)));
      await env.DB.prepare('INSERT INTO products(id,data) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(p.id,JSON.stringify(p)).run(); return json(p);
    }
    if(path.startsWith('/api/admin/products/') && req.method==='DELETE'){
      const id=decodeURIComponent(path.split('/').pop()); await env.DB.prepare('DELETE FROM products WHERE id=?').bind(id).run(); return json({ok:true});
    }
    if(path==='/api/admin/config' && req.method==='GET') return json({categories:await getSetting(env,'categories',[]),slides:await getSetting(env,'slides',[]),contact:await getSetting(env,'contact',{})});
    if(path==='/api/admin/config' && req.method==='POST'){const c=await req.json();for(const k of ['categories','slides','contact'])if(k in c)await putSetting(env,k,c[k]);return json({ok:true});}
    if(path==='/api/admin/import' && req.method==='POST'){
      const buf=await req.arrayBuffer(); if(buf.byteLength>80*1024*1024)return json({error:'Backup excede 80 MB.'},413);
      let backup; try {let bytes=new Uint8Array(buf); if(bytes[0]===31&&bytes[1]===139){const ds=new DecompressionStream('gzip');backup=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(ds)).text());}else backup=JSON.parse(new TextDecoder().decode(bytes));}catch(e){return json({error:'Não foi possível ler o backup: '+e.message},400);}
      if(backup.format!=='casa-conforto-full-backup'||!backup.storage)return json({error:'Formato de backup não reconhecido.'},400);
      const st=backup.storage, products=JSON.parse(st.cc_products||'[]'), categories=JSON.parse(st.cc_categories||'[]'), slides=JSON.parse(st.cc_home_slides||'[]');
      let count=0; for(const old of products){const p=safeProduct(old);p.photos=await Promise.all(p.photos.map((x,i)=>savePhoto(env,x,p.id+'-'+i)));await env.DB.prepare('INSERT INTO products(id,data) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').bind(p.id,JSON.stringify(p)).run();count++;}
      await putSetting(env,'categories',categories);
      const migratedSlides=await Promise.all(slides.map(async(s,i)=>({...s,image:await savePhoto(env,s.image,`slide-${i}`)})));
      await putSetting(env,'slides',migratedSlides);
      for(const [k,target] of [['cc_contact_settings_v1','contact']])if(st[k])await putSetting(env,target,JSON.parse(st[k]));
      return json({ok:true,products:count,categories:categories.length,slides:slides.length});
    }
  }
  return env.ASSETS.fetch(req);
 }
};
