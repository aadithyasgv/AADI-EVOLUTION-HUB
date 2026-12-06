/* AADI ORB LAB — six glass-energy orbs with spring physics and pointer interaction. */
(function(){
 const css=[
 ".aadi-orb-sim{position:relative;overflow:hidden;border:1px solid #303744;border-radius:20px;background:#080b12;color:#eef2fa;box-shadow:0 20px 65px #0008}",
 ".aadi-orb-sim-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 18px;border-bottom:1px solid #ffffff12;background:#10141d}",
 ".aadi-orb-sim-title{font:700 12px system-ui,sans-serif;letter-spacing:.14em;color:#e5eaf4}.aadi-orb-sim-sub{font-size:10px;color:#8993a4;margin-top:5px}",
 ".aadi-orb-stage{position:relative;width:100%;height:min(74vh,760px);min-height:600px;touch-action:none;background:radial-gradient(ellipse at 50% 42%,#111a2b 0%,#0b101a 48%,#07090e 100%)}",
 ".aadi-orb-canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:none}.aadi-orb-canvas.dragging{cursor:grabbing}",
 ".aadi-orb-controls{display:flex;align-items:center;justify-content:flex-end;gap:7px;flex-wrap:wrap;position:absolute;right:14px;bottom:14px;z-index:4}",
 ".aadi-orb-control{border:1px solid #ffffff20;border-radius:22px;padding:9px 13px;background:#111722d9;color:#dbe3f1;font:600 10px system-ui;backdrop-filter:blur(14px);cursor:pointer;box-shadow:0 5px 18px #0005}",
 ".aadi-orb-control:hover,.aadi-orb-control.active{border-color:#b3c8eb88;background:#263246;color:white}",
 ".aadi-orb-hud{position:absolute;left:14px;bottom:17px;z-index:2;color:#9ca8ba;font-size:10px;line-height:1.5;pointer-events:none;max-width:44%}",
 ".aadi-orb-inspect{position:absolute;top:14px;left:14px;max-width:min(290px,calc(100% - 28px));padding:10px 12px;border:1px solid #ffffff18;border-radius:12px;background:#111722ba;backdrop-filter:blur(12px);pointer-events:none}",
 ".aadi-orb-inspect b{display:block;font:700 10px system-ui;color:#e9eef8;letter-spacing:.09em}.aadi-orb-inspect span{display:block;margin-top:4px;color:#a5afbf;font-size:10px;line-height:1.45}",
 ".aadi-orb-return{position:absolute;right:14px;top:14px;border:1px solid #ffffff24;border-radius:22px;padding:8px 12px;background:#141b27d9;color:#dfe7f4;font-size:10px;font-weight:700;cursor:pointer}",
 ".aadi-orb-labs-legend{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px;padding:12px;background:#0c1018;border-top:1px solid #ffffff12}",
 ".aadi-orb-lab-key{display:flex;align-items:center;gap:7px;min-width:0;padding:9px 7px;border:1px solid #ffffff12;border-radius:9px;background:#131923;color:#b8c1cf;font-size:9px;text-align:left;cursor:pointer}",
 ".aadi-orb-lab-key i{display:block;width:8px;height:8px;border-radius:50%;box-shadow:0 0 9px currentColor;flex:0 0 8px}.aadi-orb-lab-key.active{border-color:#ffffff50;background:#222c3d;color:#fff}",
 ".aadi-orb-note{padding:0 14px 13px;background:#0c1018;color:#788597;font-size:9px;line-height:1.5}",
 "@media(max-width:700px){.aadi-orb-stage{height:690px;min-height:690px}.aadi-orb-labs-legend{grid-template-columns:repeat(2,minmax(0,1fr))}.aadi-orb-inspect{top:10px;left:10px}.aadi-orb-hud{left:10px;bottom:14px;max-width:42%}.aadi-orb-controls{right:9px;bottom:9px;max-width:57%;gap:5px}.aadi-orb-control{padding:8px 9px;font-size:9px}.aadi-orb-return{top:10px;right:10px}}",
 "@media(prefers-reduced-motion:reduce){.aadi-orb-canvas{cursor:default}}"
 ].join("\n");
 const style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
 const labs=[
 {name:"FLUID GLASS",short:"Fluid / Plasma",desc:"Soft liquid filaments drift inside a translucent glass volume.",color:"#58e9dc"},
 {name:"GRAVITY WELL",short:"Gravity Well",desc:"Particles orbit a quiet centre while the orb responds to nearby touch.",color:"#b69cff"},
 {name:"AUDIO RESONANCE",short:"Audio Waves",desc:"Layered harmonic rings breathe outward in a calm rhythm.",color:"#72cfff"},
 {name:"NEURAL FIELD",short:"Neural Network",desc:"Small luminous nodes connect and pass pulses through a living network.",color:"#81e7b5"},
 {name:"QUANTUM FORM",short:"Quantum Form",desc:"A rotating geometric lattice refracts light through the glass shell.",color:"#d99bff"},
 {name:"SOLAR EMBER",short:"Solar Ember",desc:"Warm filaments and fine embers move through a contained solar glow.",color:"#ffb56e"}
 ];
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 function pageMarkup(){
 const legend=labs.map((lab,i)=>'<button type="button" class="aadi-orb-lab-key" data-lab-index="'+i+'"><i style="background:'+lab.color+';color:'+lab.color+'"></i>'+esc(lab.short)+'</button>').join("");
 return pageHeader("AADI EXPERIENCE / ORB LAB","AADI Orb Lab","Six floating glass-energy simulations. Every orb carries its own Aadi signature; drag, release, tap and explore.")
 + '<section class="aadi-orb-sim" id="aadi-orb-sim"><header class="aadi-orb-sim-top"><div><div class="aadi-orb-sim-title">AADI · SIX ENERGY FORMS</div><div class="aadi-orb-sim-sub">INTERACTIVE CANVAS SIMULATION · TOUCH / MOUSE</div></div><span style="font-size:9px;color:#9da9ba;letter-spacing:.08em">6 ACTIVE ORBS</span></header>'
 + '<div class="aadi-orb-stage" id="aadi-orb-stage"><canvas class="aadi-orb-canvas" id="aadi-orb-canvas" aria-label="Six interactive glass energy orbs, each labelled Aadi"></canvas>'
 + '<div class="aadi-orb-inspect"><b id="aadi-orb-inspect-title">AADI ENERGY FIELD</b><span id="aadi-orb-inspect-desc">Touch or drag any orb. Release to send it floating with momentum.</span></div>'
 + '<button class="aadi-orb-return" id="aadi-orb-return" type="button" hidden>Clear focus · Esc</button>'
 + '<div class="aadi-orb-hud" id="aadi-orb-hud">DRAG TO MOVE · RELEASE TO FLOAT · TAP TO PULSE</div>'
 + '<div class="aadi-orb-controls"><button class="aadi-orb-control active" id="aadi-orb-mode">Float mode: On</button><button class="aadi-orb-control" id="aadi-orb-pulse">Pulse all</button><button class="aadi-orb-control" id="aadi-orb-reset">Reset</button></div></div>'
 + '<div class="aadi-orb-labs-legend">'+legend+'</div><div class="aadi-orb-note">Six individual canvas-rendered orbs · responsive high-DPI drawing · soft spring motion and gentle collision response. Motion is capped by the display refresh loop and device performance.</div></section>';
 }
 userPages["orb-lab"]=pageMarkup;
 function startSimulation(){
 const root=document.getElementById("aadi-orb-sim"),canvas=document.getElementById("aadi-orb-canvas");
 if(!root||!canvas||root.dataset.running==="1")return;root.dataset.running="1";
 const ctx=canvas.getContext("2d",{alpha:false,desynchronized:true});if(!ctx)return;
 const stage=document.getElementById("aadi-orb-stage"),hud=document.getElementById("aadi-orb-hud"),infoTitle=document.getElementById("aadi-orb-inspect-title"),infoDesc=document.getElementById("aadi-orb-inspect-desc"),returnBtn=document.getElementById("aadi-orb-return");
 const legendBtns=Array.from(root.querySelectorAll("[data-lab-index]"));
 let w=0,h=0,dpr=1,last=0,raf=0,time=0,hover=-1,selected=-1,drag=-1,floatMode=true,pointer={x:-999,y:-999,px:-999,py:-999,down:false,active:false},stars=[],pulseAll=0;
 const rand=(a,b)=>a+Math.random()*(b-a);
 const orbs=labs.map((lab,i)=>({x:0,y:0,vx:rand(-.17,.17),vy:rand(-.14,.14),ax:0,ay:0,r:40,phase:i*2.4,phase2:rand(0,6.28),pulse:0,dragOffsetX:0,dragOffsetY:0}));
 const target=(i)=>{const cols=w<650?2:3,rows=w<650?3:2,rr=orbs[i].r;let col=i%cols,row=Math.floor(i/cols);const x=(col+.5)*w/cols;const y=(row+.5)*h/rows;return{x:Math.max(rr+9,Math.min(w-rr-9,x)),y:Math.max(rr+9,Math.min(h-rr-9,y))};};
 function resize(){
 const rect=stage.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 const cols=w<650?2:3;const base=Math.min(w/(cols*2.9),h/(3*2.55));orbs.forEach((o,i)=>{o.r=Math.max(37,Math.min(w<650?61:91,base));const p=target(i);if(!o.x||!o.y){o.x=p.x;o.y=p.y;}});stars=Array.from({length:Math.round(Math.min(180,w*h/5000))},()=>({x:rand(0,w),y:rand(0,h),r:rand(.3,1.3),a:rand(.15,.55),phase:rand(0,6.28)}));
 }
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();
 function line(x1,y1,x2,y2,color,width,alpha){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=1;}
 function backdrop(){
 const bg=ctx.createRadialGradient(w*.5,h*.42,4,w*.5,h*.48,Math.max(w,h)*.8);bg.addColorStop(0,"#111a2b");bg.addColorStop(.5,"#0b101a");bg.addColorStop(1,"#07090e");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 stars.forEach(s=>{ctx.globalAlpha=s.a*(.6+.4*Math.sin(time*.7+s.phase));ctx.fillStyle="#d6e6ff";ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
 }
 function orbPhysics(dt){
 orbs.forEach((o,i)=>{
 const p=target(i);o.ax=(p.x-o.x)*.00085;o.ay=(p.y-o.y)*.00085;
 o.ax+=Math.sin(time*.62+o.phase)*.13;o.ay+=Math.cos(time*.7+o.phase2)*.12;
 if(!floatMode)o.ay+=.045;
 if(pointer.down&&drag!==i){const dx=o.x-pointer.x,dy=o.y-pointer.y,d=Math.hypot(dx,dy)||1,force=Math.max(0,1-d/150)*.11;o.ax+=dx/d*force;o.ay+=dy/d*force;}
 if(drag===i){o.vx=0;o.vy=0;o.x=pointer.x+o.dragOffsetX;o.y=pointer.y+o.dragOffsetY;}
 else{o.vx=(o.vx+o.ax*dt*60)*Math.pow(.94,dt*60);o.vy=(o.vy+o.ay*dt*60)*Math.pow(.94,dt*60);o.x+=o.vx*dt*60;o.y+=o.vy*dt*60;}
 const pad=o.r+5;if(o.x<pad){o.x=pad;o.vx=Math.abs(o.vx)*.72;}if(o.x>w-pad){o.x=w-pad;o.vx=-Math.abs(o.vx)*.72;}if(o.y<pad){o.y=pad;o.vy=Math.abs(o.vy)*.72;}if(o.y>h-pad){o.y=h-pad;o.vy=-Math.abs(o.vy)*.72;}
 });
 for(let i=0;i<orbs.length;i++)for(let j=i+1;j<orbs.length;j++){
 const a=orbs[i],b=orbs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,min=a.r+b.r+9;if(d<min){const nx=dx/d,ny=dy/d,over=(min-d)*.5;if(drag!==i){a.x-=nx*over;a.y-=ny*over;}if(drag!==j){b.x+=nx*over;b.y+=ny*over;}const rel=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rel<0){const impulse=rel*.78;if(drag!==i){a.vx+=nx*impulse;a.vy+=ny*impulse;}if(drag!==j){b.vx-=nx*impulse;b.vy-=ny*impulse;}}}
 }
 }
 function glassOrb(i,o){
 const color=labs[i].color,active=hover===i||selected===i||drag===i;const r=o.r*(1+.022*Math.sin(time*1.7+o.phase)+o.pulse*.035),x=o.x,y=o.y,proximity=pointer.active?Math.max(0,1-Math.hypot(pointer.x-x,pointer.y-y)/(r*2.4)):0;
 ctx.save();
 ctx.shadowColor=color;ctx.shadowBlur=(active?34:22)+pulseAll*10+proximity*18;ctx.globalAlpha=.22;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r*1.13,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
 const fill=ctx.createRadialGradient(x-r*.34,y-r*.38,r*.02,x,y,r*1.12);fill.addColorStop(0,"#ffffff4a");fill.addColorStop(.18,color+"66");fill.addColorStop(.48,"#17243a");fill.addColorStop(.78,"#101725");fill.addColorStop(1,"#080d17");
 ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r*.91,0,Math.PI*2);ctx.clip();
 for(let k=0;k<4;k++){
 ctx.beginPath();for(let q=0;q<=60;q++){const a=q/60*Math.PI*2,rad=r*(.36+k*.115)+Math.sin(a*(3+k%2)+time*(.8+k*.12)+o.phase)*r*(.035+proximity*.035);const px=x+Math.cos(a+time*.09*k)*rad,py=y+Math.sin(a+time*.09*k)*rad; if(q===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.strokeStyle=color;ctx.globalAlpha=.15+k*.06;ctx.lineWidth=1.1;ctx.stroke();
 }
 for(let p=0;p<14;p++){const a=time*.26+p*2.399+o.phase,rr=r*(.12+(p%5)*.13);ctx.globalAlpha=.35+.3*Math.sin(time+p);ctx.fillStyle=p%2?"#f3f7ff":color;ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a*1.13)*rr,1.1+(p%3)*.35,0,Math.PI*2);ctx.fill();}
 ctx.restore();ctx.globalAlpha=1;
 const rim=ctx.createRadialGradient(x,y,r*.72,x,y,r*1.03);rim.addColorStop(0,"#ffffff00");rim.addColorStop(.78,"#ffffff00");rim.addColorStop(.92,color+"99");rim.addColorStop(1,"#ffffffbb");ctx.fillStyle=rim;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 if(proximity>.02){ctx.beginPath();ctx.arc(x,y,r+5+Math.sin(time*5)*3,0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=proximity*.2;ctx.lineWidth=1.3;ctx.stroke();ctx.globalAlpha=1;}
 ctx.beginPath();ctx.arc(x,y,r,Math.PI*1.08,Math.PI*1.55);ctx.strokeStyle="#ffffffb0";ctx.lineWidth=Math.max(1,r*.035);ctx.globalAlpha=.55;ctx.stroke();ctx.globalAlpha=1;
 const font=Math.max(15,r*.31);ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="700 "+font+"px system-ui, sans-serif";ctx.fillStyle="#f8fbff";ctx.shadowColor=color;ctx.shadowBlur=9;ctx.fillText("Aadi",x,y+1);ctx.shadowBlur=0;
 if(active){ctx.font="600 8px system-ui,sans-serif";ctx.fillStyle="#d7dfeb";ctx.globalAlpha=.8;ctx.fillText(labs[i].name,x,y+r+13);ctx.globalAlpha=1;}
 if(o.pulse>0){ctx.beginPath();ctx.arc(x,y,r+o.pulse*22,0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=Math.max(0,1-o.pulse);ctx.lineWidth=2;ctx.stroke();o.pulse=Math.max(0,o.pulse-.025);}
 ctx.restore();
 }
 function draw(now){
 if(!root.isConnected){cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener("keydown",keys);return;}
 const dt=Math.min(.035,(now-last)/1000||.016);last=now;time+=dt;backdrop();orbPhysics(dt);
 orbs.forEach((o,i)=>glassOrb(i,o));pulseAll=Math.max(0,pulseAll-.025);
 raf=requestAnimationFrame(draw);
 }
 function hit(x,y){let best=-1,dist=Infinity;orbs.forEach((o,i)=>{const d=Math.hypot(x-o.x,y-o.y);if(d<o.r+8&&d<dist){best=i;dist=d;}});return best;}
 function coords(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
 function pointerDown(e){const p=coords(e);pointer.x=p.x;pointer.y=p.y;pointer.px=p.x;pointer.py=p.y;pointer.down=true;pointer.active=true;drag=hit(p.x,p.y);if(drag>=0){const o=orbs[drag];o.dragOffsetX=o.x-p.x;o.dragOffsetY=o.y-p.y;canvas.classList.add("dragging");canvas.setPointerCapture(e.pointerId);selected=drag;hover=drag;infoTitle.textContent=labs[drag].name;infoDesc.textContent=labs[drag].desc;returnBtn.hidden=false;legendBtns.forEach((b,n)=>b.classList.toggle("active",n===drag));hud.textContent="DRAG TO REPOSITION · RELEASE TO FLOAT";}else{selected=-1;hover=-1;returnBtn.hidden=true;legendBtns.forEach(b=>b.classList.remove("active"));}}
 function pointerMove(e){const p=coords(e);pointer.active=true;pointer.px=pointer.x;pointer.py=pointer.y;pointer.x=p.x;pointer.y=p.y;if(drag>=0){const o=orbs[drag];o.x=p.x+o.dragOffsetX;o.y=p.y+o.dragOffsetY;o.vx=(p.x-pointer.px)*.7;o.vy=(p.y-pointer.py)*.7;return;}hover=hit(p.x,p.y);canvas.style.cursor=hover>=0?"pointer":"grab";if(hover>=0){infoTitle.textContent=labs[hover].name;infoDesc.textContent=labs[hover].desc;}}
 function pointerUp(e){if(drag>=0){const i=drag;orbs[i].vx=Math.max(-16,Math.min(16,orbs[i].vx));orbs[i].vy=Math.max(-16,Math.min(16,orbs[i].vy));orbs[i].pulse=1;hud.textContent="RELEASED · ORB FLOATING WITH MOMENTUM";}else{const i=hit(pointer.x,pointer.y);if(i>=0){orbs[i].pulse=1;selected=i;infoTitle.textContent=labs[i].name;infoDesc.textContent=labs[i].desc;returnBtn.hidden=false;legendBtns.forEach((b,n)=>b.classList.toggle("active",n===i));}}
 drag=-1;pointer.down=false;canvas.classList.remove("dragging");}
 canvas.addEventListener("pointerdown",pointerDown);canvas.addEventListener("pointermove",pointerMove);canvas.addEventListener("pointerup",pointerUp);canvas.addEventListener("pointercancel",pointerUp);
 canvas.addEventListener("pointerleave",()=>{if(drag<0)hover=-1;pointer.active=false;});
 function choose(i){if(i<0||i>=orbs.length)return;selected=i;hover=i;orbs[i].pulse=1;infoTitle.textContent=labs[i].name;infoDesc.textContent=labs[i].desc;returnBtn.hidden=false;legendBtns.forEach((b,n)=>b.classList.toggle("active",n===i));}
 function clearFocus(){selected=-1;hover=-1;returnBtn.hidden=true;legendBtns.forEach(b=>b.classList.remove("active"));infoTitle.textContent="AADI ENERGY FIELD";infoDesc.textContent="Touch or drag any orb. Release to send it floating with momentum.";hud.textContent="DRAG TO MOVE · RELEASE TO FLOAT · TAP TO PULSE";}
 legendBtns.forEach((b,i)=>b.addEventListener("click",()=>choose(i)));returnBtn.addEventListener("click",clearFocus);
 const modeBtn=document.getElementById("aadi-orb-mode"),pulseBtn=document.getElementById("aadi-orb-pulse"),resetBtn=document.getElementById("aadi-orb-reset");
 modeBtn.addEventListener("click",()=>{floatMode=!floatMode;modeBtn.textContent="Float mode: "+(floatMode?"On":"Off");modeBtn.classList.toggle("active",floatMode);hud.textContent=floatMode?"FLOAT MODE ENABLED":"GENTLE GRAVITY MODE ENABLED";});
 pulseBtn.addEventListener("click",()=>{orbs.forEach(o=>o.pulse=1);pulseAll=1;hud.textContent="SIX-ORB PULSE RELEASED";});
 resetBtn.addEventListener("click",()=>{orbs.forEach((o,i)=>{const p=target(i);o.x=p.x;o.y=p.y;o.vx=rand(-.2,.2);o.vy=rand(-.2,.2);o.pulse=0;});clearFocus();hud.textContent="POSITIONS RESET";});
 const keys=e=>{if(e.key==="Escape")clearFocus();};window.addEventListener("keydown",keys);
 raf=requestAnimationFrame(draw);
 root.addEventListener("DOMNodeRemoved",()=>{window.removeEventListener("keydown",keys);ro.disconnect();cancelAnimationFrame(raf);},{once:true});
 }
 const previousRender=renderPage;
 renderPage=function(page){previousRender(page);if(page==="orb-lab"&&!isOwner())startSimulation();};
})();