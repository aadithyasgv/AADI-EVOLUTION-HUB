const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8",...headers}});
const cors=(origin)=>({"access-control-allow-origin":origin||"*","access-control-allow-credentials":"true","access-control-allow-methods":"GET,POST,DELETE,OPTIONS","access-control-allow-headers":"content-type"});
const b64url=(bytes)=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function sign(value,secret){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64url(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value)));}
async function tokenValid(token,secret){if(!token)return false;const i=token.lastIndexOf(".");if(i<1)return false;const body=token.slice(0,i),sig=token.slice(i+1);return (await sign(body,secret))===sig;}
async function makeToken(secret){const body=b64url(new TextEncoder().encode(JSON.stringify({sub:"owner",exp:Date.now()+8*60*60*1000,nonce:crypto.randomUUID()})));return body+"."+await sign(body,secret);}
function cookie(name,value,maxAge){return name+"="+value+"; HttpOnly; Secure; SameSite=None; Path=/; Max-Age="+maxAge;}
export default {async fetch(request,env){
 const origin=request.headers.get("Origin")||"";
 const allowed=(env.ALLOWED_ORIGIN||"").split(",").map(x=>x.trim()).filter(Boolean);
 const headers=cors(allowed.includes(origin)?origin:(allowed[0]||""));
 if(request.method==="OPTIONS")return new Response(null,{headers});
 const url=new URL(request.url),path=url.pathname;
 try{
  if(path==="/api/health"&&request.method==="GET")return json({ok:true,service:"AADI Owner API",storage:!!env.RELEASES},{headers});
  if(path==="/api/owner/login"&&request.method==="POST"){
   const {password}=await request.json();
   if(!env.OWNER_PASSWORD||!env.SESSION_SECRET)return json({error:"Owner API secrets are not configured."},503,headers);
   if(typeof password!=="string"||password!==env.OWNER_PASSWORD)return json({error:"Invalid owner password."},401,headers);
   const t=await makeToken(env.SESSION_SECRET);
   return json({ok:true,owner:{id:"owner",role:"owner"}},200,{...headers,"set-cookie":cookie("aadi_owner",t,28800)});
  }
  if(path==="/api/owner/logout"&&request.method==="POST")return json({ok:true},200,{...headers,"set-cookie":cookie("aadi_owner","",0)});
  if(path.startsWith("/api/owner/")){
   const token=(request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("aadi_owner="))?.slice(11);
   if(!await tokenValid(token,env.SESSION_SECRET||""))return json({error:"Owner authentication required."},401,headers);
  }
  if(path==="/api/owner/me"&&request.method==="GET")return json({ok:true,owner:{id:"owner",role:"owner"}},200,headers);
  if(path==="/api/owner/releases/latest"&&request.method==="GET"){
   const row=await env.DB.prepare("SELECT * FROM releases ORDER BY created_at DESC LIMIT 1").first();
   if(!row)return json({release:null},200,headers);
   return json({release:{...row,downloadUrl:row.object_key?"/api/releases/"+encodeURIComponent(row.id):null}},200,headers);
  }
  if(path==="/api/owner/releases"&&request.method==="POST"){
   const form=await request.formData(),file=form.get("file");
   if(!file||typeof file==="string")return json({error:"APK file is required."},400,headers);
   if(!file.name.toLowerCase().endsWith(".apk")||file.size>200*1024*1024)return json({error:"Upload an APK up to 200 MB."},400,headers);
   const id=crypto.randomUUID(),key=id+".apk";
   await env.RELEASES.put(key,file.stream(),{httpMetadata:{contentType:"application/vnd.android.package-archive"}});
   const version=String(form.get("version")||"Latest");
   await env.DB.prepare("INSERT INTO releases(id,version,file_name,size,object_key,created_at) VALUES(?,?,?,?,?,?)").bind(id,version,file.name,file.size,key,new Date().toISOString()).run();
   return json({ok:true,id,version,fileName:file.name,size:file.size},201,headers);
  }
  if(path==="/api/owner/releases/latest"&&request.method==="DELETE"){
   const row=await env.DB.prepare("SELECT * FROM releases ORDER BY created_at DESC LIMIT 1").first();
   if(row){if(row.object_key)await env.RELEASES.delete(row.object_key);await env.DB.prepare("DELETE FROM releases WHERE id=?").bind(row.id).run();}
   return json({ok:true},200,headers);
  }
  if(path.startsWith("/api/releases/")&&request.method==="GET"){
   const id=decodeURIComponent(path.slice("/api/releases/".length));
   const row=await env.DB.prepare("SELECT * FROM releases WHERE id=?").bind(id).first();
   if(!row)return json({error:"Release not found."},404,headers);
   const object=await env.RELEASES.get(row.object_key);
   if(!object)return json({error:"APK file not found."},404,headers);
   return new Response(object.body,{headers:{...headers,"content-type":"application/vnd.android.package-archive","content-disposition":'attachment; filename="'+row.file_name.replace(/"/g,"")+'"',"cache-control":"private, no-store"}});
  }
  return json({error:"Not found."},404,headers);
 }catch(e){return json({error:"Internal API error.",detail:env.ENVIRONMENT==="development"?String(e):undefined},500,headers);}
}};