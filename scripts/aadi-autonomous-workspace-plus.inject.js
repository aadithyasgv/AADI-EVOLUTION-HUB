/* AADI autonomous workspace enhancements — additive layer for the existing Creator route. */
(function(){
 "use strict";
 if(typeof userPages==="undefined"||typeof renderPage!=="function")return;
 const css=document.createElement("style");
 css.textContent=`
 .ae-head{position:sticky;top:0;z-index:8}
 .ae-head-tools{display:flex;align-items:center;gap:7px}
 .ae-head-tools button,.ae-chip{border:1px solid #353a43;background:#202329;color:#dce1e9;border-radius:20px;padding:7px 11px;font-size:10px;cursor:pointer}
 .ae-head-tools button:hover,.ae-chip:hover{border-color:#8995a8;background:#292e37}
 .ae-intent-row{display:flex;justify-content:center;flex-wrap:wrap;gap:7px;margin:12px auto 0;max-width:800px}
 .ae-intent-label{width:100%;font-size:9px;color:#808895;text-align:center;letter-spacing:.08em}
 .ae-steer{display:none;position:sticky;bottom:10px;z-index:7;margin:14px auto 0;max-width:900px;padding:8px;border:1px solid #4a515d;border-radius:14px;background:#171a20ed;box-shadow:0 12px 40px #0008;backdrop-filter:blur(16px)}
 .ae-steer.visible{display:flex;gap:8px;align-items:center}
 .ae-steer input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#f1f3f6;padding:10px;font:12px inherit}
 .ae-steer button{border:0;border-radius:9px;padding:9px 13px;background:#e1e8f5;color:#151921;font-size:10px;font-weight:800;cursor:pointer}
 .ae-drawer-backdrop{position:fixed;inset:0;z-index:1000;background:#0009;display:none}
 .ae-drawer-backdrop.open{display:block}
 .ae-drawer{position:absolute;right:0;top:0;height:100%;width:min(420px,92vw);padding:22px;background:#15181e;border-left:1px solid #343a45;color:#e9edf4;overflow:auto;box-shadow:-20px 0 60px #0008}
 .ae-drawer-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
 .ae-drawer-head h3{margin:0;font-size:15px}.ae-drawer-head button{border:1px solid #39404b;background:#222731;color:#eef2f8;border-radius:8px;padding:7px 10px}
 .ae-memory-copy,.ae-history-item{padding:12px;border:1px solid #303640;background:#1b1f26;border-radius:10px;margin:8px 0;color:#bfc7d3;font-size:11px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
 .ae-history-item{cursor:pointer;width:100%;text-align:left}.ae-history-item b{display:block;color:#edf1f7;margin-bottom:4px}
 .ae-drawer-note{font-size:10px;color:#8d96a4;line-height:1.6}
 .ae-prompt{resize:none;min-height:84px}
 @media(max-width:600px){.ae-head-tools button{padding:7px 8px;font-size:9px}.ae-steer{bottom:6px}.ae-steer input{font-size:11px}}
 `;
 document.head.appendChild(css);
 const key="aadi.creation-history.v1";
 const readHistory=()=>{try{return JSON.parse(localStorage.getItem(key)||"[]")}catch(_){return[]}};
 const saveHistory=item=>{const list=readHistory();list.unshift(item);localStorage.setItem(key,JSON.stringify(list.slice(0,30)))};
 function addDrawers(){
  if(document.getElementById("ae-drawer-backdrop"))return;
  const back=document.createElement("div");back.id="ae-drawer-backdrop";back.className="ae-drawer-backdrop";
  back.innerHTML='<aside class="ae-drawer" role="dialog" aria-modal="true"><div class="ae-drawer-head"><h3 id="ae-drawer-title">AADI context</h3><button type="button" id="ae-drawer-close">Close</button></div><div id="ae-drawer-body"></div></aside>';
  document.body.append(back);
  const close=()=>back.classList.remove("open");
  back.addEventListener("click",e=>{if(e.target===back)close()});
  back.querySelector("#ae-drawer-close").onclick=close;
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
 }
 function openDrawer(mode){
  addDrawers();const back=document.getElementById("ae-drawer-backdrop"),title=back.querySelector("#ae-drawer-title"),body=back.querySelector("#ae-drawer-body");
  back.classList.add("open");
  if(mode==="memory"){
   title.textContent="Memory & context";
   const memories=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("aadi.style-memory.")){const v=localStorage.getItem(k);if(v)memories.push(v)}}}catch(_){}
   body.innerHTML='<p class="ae-drawer-note">AADI stores stable creation preferences against your browser profile or signed-in anonymous profile. You can reset the local copy here. Server-saved profile memory may remain in Firestore.</p><div class="ae-memory-copy">'+(memories.length?esc(memories.join("\n\n")):"No style preferences have been saved yet.")+'</div><button type="button" id="ae-reset-memory" class="ae-tool">Reset browser memory</button>';
   body.querySelector("#ae-reset-memory").onclick=()=>{try{const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("aadi.style-memory."))keys.push(k)}keys.forEach(k=>localStorage.removeItem(k));}catch(_){}body.querySelector(".ae-memory-copy").textContent="Browser style memory reset. Server-side profile memory is unchanged.";};
  }else{
   title.textContent="Past creations";
   const items=readHistory();
   body.innerHTML=items.length?items.map((x,i)=>'<button type="button" class="ae-history-item" data-history="'+i+'"><b>'+esc(x.title||"AADI creation")+'</b><span>'+esc(x.format||"file")+' · '+esc(x.date||"")+'</span><br>'+esc(x.preview||"")+'</button>').join(""):'<p class="ae-drawer-note">Your finished creations will appear here so you can reopen them.</p>';
   body.querySelectorAll("[data-history]").forEach(b=>b.onclick=()=>{const item=items[Number(b.dataset.history)];if(!item)return;const engine=document.getElementById("aadi-engine");if(!engine)return;const out=engine.querySelector("#ae-output-content"),empty=engine.querySelector("#ae-output-empty");empty.hidden=true;out.hidden=false;engine.querySelector("#ae-output-title").textContent=item.title;engine.querySelector("#ae-format-label").textContent=(item.format||"text").toUpperCase()+" · HISTORY";engine.querySelector("#ae-output-file").textContent=item.filename||"Saved creation";const preview=engine.querySelector("#ae-preview");preview.replaceChildren();if(item.format==="html"||item.format==="svg"){const frame=document.createElement("iframe");frame.sandbox="";frame.srcdoc=item.content;frame.title="Saved creation";preview.append(frame)}else{const pre=document.createElement("pre");pre.textContent=item.content;preview.append(pre)}back.classList.remove("open");engine.querySelector("#ae-workspace").classList.add("visible");});
  }
 }
 function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
 function enhance(){
  const root=document.getElementById("aadi-engine");if(!root||root.dataset.enhanced==="1")return;root.dataset.enhanced="1";
  const head=root.querySelector(".ae-head"),tools=document.createElement("div");tools.className="ae-head-tools";
  tools.innerHTML='<button type="button" id="ae-open-history">Past creations</button><button type="button" id="ae-open-memory">Memory & context</button>';
  head.append(tools);tools.querySelector("#ae-open-memory").onclick=()=>openDrawer("memory");tools.querySelector("#ae-open-history").onclick=()=>openDrawer("history");
  const intro=root.querySelector(".ae-intro"),chips=document.createElement("div");chips.className="ae-intent-row";
  chips.innerHTML='<span class="ae-intent-label">START WITH AN INTENT · AADI WILL CHOOSE THE FORMAT</span>'+["Build a working web tool","Create a presentation from my notes","Draft a structured report","Turn this idea into a complete project"].map((x,i)=>'<button type="button" class="ae-chip" data-intent="'+i+'">'+esc(x)+'</button>').join("");
  intro.after(chips);
  const prompt=root.querySelector("#ae-prompt");
  chips.querySelectorAll("[data-intent]").forEach(b=>b.onclick=()=>{prompt.value=b.textContent;prompt.focus()});
  prompt.addEventListener("input",()=>{const label=chips.querySelector(".ae-intent-label");label.textContent=prompt.value.trim()?"SUGGESTED STARTING POINTS · EDIT THE REQUEST NATURALLY":"START WITH AN INTENT · AADI WILL CHOOSE THE FORMAT"});
  const steer=document.createElement("form");steer.className="ae-steer";steer.id="ae-steer";steer.innerHTML='<input id="ae-steer-input" aria-label="Steer AADI" placeholder="Steer AADI… describe the refinement you want"><button type="submit">Send ↗</button>';
  root.querySelector("#ae-workspace").append(steer);
  steer.addEventListener("submit",e=>{e.preventDefault();const input=steer.querySelector("input"),value=input.value.trim();if(!value)return;prompt.value=value;input.value="";root.querySelector("#ae-create").click();});
  const out=root.querySelector("#ae-output-content");
  const observer=new MutationObserver(()=>{if(out.hidden)return;const preview=root.querySelector("#ae-preview"),pre=preview.querySelector("pre"),frame=preview.querySelector("iframe");let content=pre?pre.textContent:frame?frame.srcdoc:"";if(!content)return;const title=root.querySelector("#ae-output-title").textContent;const format=(root.querySelector("#ae-format-label").textContent.split("·")[0]||"text").trim().toLowerCase();const item={title,format,content,filename:root.querySelector("#ae-output-file").textContent,preview:content.slice(0,180),date:new Date().toLocaleString()};const last=readHistory()[0];if(!last||last.content!==content)saveHistory(item);steer.classList.add("visible");});
  observer.observe(out,{attributes:true,attributeFilter:["hidden"]});
  root.querySelector("#ae-new").addEventListener("click",()=>steer.classList.remove("visible"));
  const oldCreate=root.querySelector("#ae-create");oldCreate.addEventListener("click",()=>{steer.classList.remove("visible");});
  addDrawers();
 }
 const oldRender=renderPage;
 renderPage=function(page){oldRender(page);if(page==="creator"&&!isOwner())requestAnimationFrame(enhance);};
})();
