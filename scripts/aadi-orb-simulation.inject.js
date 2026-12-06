
/* AADI ORB LAB — six live Canvas simulations surrounding the AADI core.
   Canvas is resolution-capped and uses requestAnimationFrame; actual frame rate
   depends on the visitor's device and browser. */
(function () {
  const css = document.createElement("style");
  css.textContent = [
    ".aadi-orb-sim{position:relative;overflow:hidden;border:1px solid rgba(67,169,255,.38);border-radius:22px;background:radial-gradient(ellipse at 50% 45%,#0a1d3e,#030816 67%);box-shadow:0 20px 65px #0008,inset 0 0 42px #194ba322;color:#eaf6ff}",
    ".aadi-orb-sim-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 17px;border-bottom:1px solid #328ed533;background:#06152cbb}",
    ".aadi-orb-sim-title{font:700 12px Orbitron,sans-serif;letter-spacing:.14em;color:#b8eaff}.aadi-orb-sim-sub{font-size:10px;color:#87a9c8;margin-top:5px}",
    ".aadi-orb-stage{position:relative;width:100%;height:min(72vh,760px);min-height:570px;touch-action:pan-y}",
    ".aadi-orb-canvas{display:block;width:100%;height:100%;cursor:crosshair}",
    ".aadi-orb-hud{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);padding:9px 16px;border:1px solid #3a9bd977;border-radius:20px;background:#041329dc;color:#a9dfff;white-space:nowrap;font:600 9px Orbitron,sans-serif;letter-spacing:.12em;pointer-events:none;text-align:center;max-width:calc(100% - 22px)}",
    ".aadi-orb-inspect{position:absolute;top:14px;left:14px;max-width:min(360px,calc(100% - 28px));padding:13px 15px;border:1px solid #52cfff88;border-radius:14px;background:#041126eF;box-shadow:0 0 24px #087bd844;backdrop-filter:blur(12px)}",
    ".aadi-orb-inspect b{display:block;font:700 11px Orbitron,sans-serif;color:#a5eaff;letter-spacing:.1em}.aadi-orb-inspect span{display:block;margin-top:5px;color:#a4bed8;font-size:10px;line-height:1.5}",
    ".aadi-orb-return{position:absolute;right:14px;top:14px;border:1px solid #5ccfff;border-radius:22px;padding:9px 13px;background:#072344eF;color:#d8f7ff;font-size:10px;font-weight:700;cursor:pointer;box-shadow:0 0 18px #149dff44}",
    ".aadi-orb-controls{position:absolute;right:14px;bottom:14px;z-index:4}.aadi-orb-controls summary{list-style:none;cursor:pointer;padding:10px 13px;border:1px solid #4b9bd988;border-radius:20px;background:#05162deF;color:#c9edff;font:600 9px Orbitron,sans-serif;letter-spacing:.1em}.aadi-orb-controls summary::-webkit-details-marker{display:none}",
    ".aadi-orb-controls[open] .aadi-orb-control-body{position:absolute;right:0;bottom:44px;width:235px;padding:14px;border:1px solid #367dbb99;border-radius:15px;background:#041126f5;box-shadow:0 12px 40px #000b;backdrop-filter:blur(14px)}",
    ".aadi-orb-control-line{display:grid;grid-template-columns:1fr auto;gap:5px 10px;margin:9px 0;color:#a8c6df;font-size:10px}.aadi-orb-control-line input,.aadi-orb-control-line select{grid-column:1/-1;width:100%;accent-color:#48d7ff}.aadi-orb-control-line output{color:#6fe8ff;font-variant-numeric:tabular-nums}",
    ".aadi-orb-labs-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:13px;background:#041025}.aadi-orb-lab-key{display:flex;align-items:center;gap:8px;min-width:0;padding:9px;border:1px solid #32658b66;border-radius:10px;background:#07182b;color:#aac5dd;font-size:9px;text-align:left;cursor:pointer}.aadi-orb-lab-key i{display:block;width:8px;height:8px;border-radius:50%;box-shadow:0 0 10px currentColor;flex:0 0 8px}.aadi-orb-lab-key.active{border-color:#58dfff;color:#e4faff;background:#0a2b4a}",
    ".aadi-orb-note{padding:0 15px 14px;color:#6988a6;background:#041025;font-size:9px;line-height:1.5}",
    "@media(max-width:650px){.aadi-orb-stage{height:640px;min-height:640px}.aadi-orb-labs-legend{grid-template-columns:repeat(2,minmax(0,1fr))}.aadi-orb-sim-top{align-items:flex-start;flex-direction:column}.aadi-orb-inspect{top:10px;left:10px}.aadi-orb-return{top:auto;bottom:58px;right:12px}.aadi-orb-controls{right:10px;bottom:10px}.aadi-orb-hud{bottom:17px;left:10px;transform:none;white-space:normal;max-width:calc(100% - 165px);text-align:left}}",
    "@media(prefers-reduced-motion:reduce){.aadi-orb-canvas{cursor:default}}"
  ].join("\n");
  document.head.appendChild(css);

  const labs = [
    {name:"FLUID & PLASMA", short:"Fluid / Plasma", desc:"Swirling bioluminescent liquid and plasma filaments.", color:"#45f4d2", type:0},
    {name:"GRAVITY WELL", short:"Particle Physics", desc:"Micro-singularity with orbiting particles and pointer-repulsion physics.", color:"#b77bff", type:1},
    {name:"AUDIO RESONANCE", short:"Audio / Waves", desc:"Harmonic waves and frequency rings respond to hover and selection.", color:"#55cfff", type:2},
    {name:"NEURAL CONSTELLATION", short:"Neural Network", desc:"Synaptic nodes and travelling pulses trace a living network.", color:"#65ffb2", type:3},
    {name:"QUANTUM GEOMETRY", short:"Quantum / Geometry", desc:"Rotating wireframe polyhedra and refractive prism geometry.", color:"#f18cff", type:4},
    {name:"SOLAR FLARE", short:"Fire / Solar", desc:"Contained ember particles and turbulent solar-flare filaments.", color:"#ff9b4a", type:5}
  ];

  function pageMarkup() {
    const legend = labs.map(function (lab, i) {
      return '<button type="button" class="aadi-orb-lab-key" data-lab-index="' + i + '"><i style="color:' + lab.color + ';background:' + lab.color + '"></i>' + lab.short + '</button>';
    }).join("");
    return pageHeader("AADI EXPERIENCE / ORB LAB", "AADI Orb Lab", "Six interactive mini-simulations orbit the central AADI energy core. Hover to inspect; select any lab to zoom in.")
      + '<section class="aadi-orb-sim" id="aadi-orb-sim">'
      + '<header class="aadi-orb-sim-top"><div><div class="aadi-orb-sim-title">AADI · SIX LAB ENERGY SYSTEM</div><div class="aadi-orb-sim-sub">INTERACTIVE ORBITAL SIMULATION · CANVAS RENDERER</div></div><span class="tag green">LIVE SIMULATION</span></header>'
      + '<div class="aadi-orb-stage" id="aadi-orb-stage"><canvas class="aadi-orb-canvas" id="aadi-orb-canvas" aria-label="Interactive AADI core with six orbiting simulation labs"></canvas>'
      + '<div class="aadi-orb-inspect" id="aadi-orb-inspect"><b id="aadi-orb-inspect-title">AADI ENERGY CORE</b><span id="aadi-orb-inspect-desc">Six interactive laboratories connected to the central intelligence core.</span></div>'
      + '<button class="aadi-orb-return" id="aadi-orb-return" type="button" hidden>← FULL ORBIT VIEW · ESC</button>'
      + '<div class="aadi-orb-hud" id="aadi-orb-hud">HOVER AN ORB TO IDENTIFY · CLICK TO INSPECT</div>'
      + '<details class="aadi-orb-controls" id="aadi-orb-controls"><summary>SIMULATION CONTROLS ⚙</summary><div class="aadi-orb-control-body">'
      + '<label class="aadi-orb-control-line">Orbit speed <output id="aadi-speed-value">1.0×</output><input id="aadi-speed" type="range" min="0" max="2.5" step=".1" value="1"></label>'
      + '<label class="aadi-orb-control-line">Glow intensity <output id="aadi-glow-value">1.0×</output><input id="aadi-glow" type="range" min=".2" max="2" step=".1" value="1"></label>'
      + '<label class="aadi-orb-control-line">Particle count <output id="aadi-particle-value">120</output><input id="aadi-particle" type="range" min="30" max="240" step="10" value="120"></label>'
      + '<label class="aadi-orb-control-line">Color theme<select id="aadi-theme"><option value="aurora">Aurora blue / violet</option><option value="ice">Arctic ice</option><option value="solar">Solar ember</option><option value="neon">Neon spectrum</option></select></label>'
      + '</div></details></div><div class="aadi-orb-labs-legend">' + legend + '</div>'
      + '<div class="aadi-orb-note">Canvas animation is optimized for high-refresh displays, with device-pixel-ratio capped at 2. Actual frame rate depends on device and browser GPU performance.</div></section>';
  }

  userPages["orb-lab"] = pageMarkup;

  function startSimulation() {
    const root = document.getElementById("aadi-orb-sim");
    const canvas = document.getElementById("aadi-orb-canvas");
    if (!root || !canvas || root.dataset.running === "1") return;
    root.dataset.running = "1";
    const ctx = canvas.getContext("2d", {alpha:false, desynchronized:true});
    if (!ctx) return;
    const stage = document.getElementById("aadi-orb-stage");
    const hud = document.getElementById("aadi-orb-hud");
    const infoTitle = document.getElementById("aadi-orb-inspect-title");
    const infoDesc = document.getElementById("aadi-orb-inspect-desc");
    const returnBtn = document.getElementById("aadi-orb-return");
    const legendBtns = Array.from(root.querySelectorAll("[data-lab-index]"));
    const speedInput = document.getElementById("aadi-speed");
    const glowInput = document.getElementById("aadi-glow");
    const particleInput = document.getElementById("aadi-particle");
    const themeInput = document.getElementById("aadi-theme");
    let w=0,h=0,dpr=1,t=0,last=0,raf=0,hover=-1,selected=-1,pointer={x:-1000,y:-1000,active:false};
    let speed=1,glow=1,particleCount=120,theme="aurora";
    let stars=[];
    const palette = {
      aurora:["#45f4d2","#b77bff","#55cfff","#65ffb2","#f18cff","#ff9b4a"],
      ice:["#8ffaff","#8dbbff","#d4f7ff","#77edff","#a9c5ff","#fff0b3"],
      solar:["#ffcf68","#ff7f59","#ffe69a","#fda46d","#ff9bce","#ff682e"],
      neon:["#4affd8","#f15cff","#4bc4ff","#c0ff4a","#c57bff","#ffb84d"]
    };
    const phases = labs.map((_,i)=>i*Math.PI/3);
    const starsInit = () => {
      stars=[];
      for(let i=0;i<240;i++) stars.push({x:Math.random(),y:Math.random(),z:.15+Math.random()*.85,r:.3+Math.random()*1.15,p:Math.random()*6.28});
    };
    function resize(){
      const rect=stage.getBoundingClientRect();
      w=Math.max(1,rect.width); h=Math.max(1,rect.height); dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0); starsInit();
    }
    new ResizeObserver(resize).observe(stage); resize();
    function geom(i){
      const min=Math.min(w,h), orbit=min*(w<600?.315:.32);
      const angle=phases[i]+t*(.19+(i%2)*.025)*(hover===i?.13:1)*speed;
      return {x:w/2+Math.cos(angle)*orbit*(w<600?1.02:1.12),y:h/2+Math.sin(angle)*orbit*.78,r:Math.max(28,Math.min(53,min*(w<600?.073:.067)))};
    }
    function glowColor(i){return palette[theme][i];}
    function line(x1,y1,x2,y2,color,width,alpha){
      ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=1;
    }
    function drawBackdrop(){
      const bg=ctx.createRadialGradient(w/2,h/2,5,w/2,h/2,Math.max(w,h)*.72);
      bg.addColorStop(0,"#0a1b3b");bg.addColorStop(.55,"#040d21");bg.addColorStop(1,"#020611");
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      ctx.save();
      for(const s of stars){
        const x=(s.x*w+(t*4*s.z))%w,y=(s.y*h+(t*1.7*s.z))%h;
        ctx.globalAlpha=.22+.55*(.5+.5*Math.sin(t*1.3+s.p));
        ctx.fillStyle="#a6dfff";ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
      const dustN=Math.min(stars.length,particleCount);
      ctx.save();ctx.globalAlpha=.22;
      for(let i=0;i<dustN;i++){
        const s=stars[i],x=(s.x*w-t*2.5*s.z+w*2)%w,y=(s.y*h+t*.8*s.z)%h;
        ctx.fillStyle="#67cbff";ctx.fillRect(x,y,1.2,1.2);
      }
      ctx.restore();
    }
    function drawCore(cx,cy,baseR){
      const pulse=1+.035*Math.sin(t*2.2)+(pointer.active?Math.max(0,1-Math.hypot(pointer.x-cx,pointer.y-cy)/220)*.07:0);
      const r=baseR*pulse;
      for(let k=3;k>=0;k--){
        ctx.beginPath();ctx.arc(cx,cy,r*(1.32+k*.27),0,Math.PI*2);
        ctx.strokeStyle=k%2?"#875dff":"#44d9ff";ctx.globalAlpha=(.11+k*.025)*glow;ctx.lineWidth=1.4;ctx.shadowColor="#3e9fff";ctx.shadowBlur=18*glow;ctx.stroke();
      }
      ctx.globalAlpha=1;ctx.shadowBlur=35*glow;ctx.shadowColor="#258dff";
      const g=ctx.createRadialGradient(cx-r*.28,cy-r*.34,2,cx,cy,r);
      g.addColorStop(0,"#e7ffff");g.addColorStop(.13,"#70e9ff");g.addColorStop(.42,"#246bff");g.addColorStop(.75,"#24127f");g.addColorStop(1,"#03091e");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      ctx.strokeStyle="#9ff7ff";ctx.lineWidth=1.2;ctx.globalAlpha=.85;ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle="#efffff";ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.font="800 "+Math.max(17,r*.43)+"px Orbitron, sans-serif";ctx.shadowColor="#37dfff";ctx.shadowBlur=18*glow;ctx.fillText("AADI",cx,cy+1);ctx.shadowBlur=0;
      ctx.font="600 7px Orbitron, sans-serif";ctx.fillStyle="#a9eaff";ctx.globalAlpha=.8;ctx.fillText("ENERGY CORE",cx,cy+r*.58);ctx.globalAlpha=1;
      for(let i=0;i<22;i++){
        const a=t*.45+i*Math.PI*2/22,rr=r*(1.12+.12*Math.sin(t*1.8+i));
        ctx.fillStyle="#83f4ff";ctx.globalAlpha=.5+.45*Math.sin(t*2+i);
        ctx.beginPath();ctx.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,1.2+(i%3)*.4,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    function drawFluid(x,y,r,time,color){
      for(let n=0;n<5;n++){
        ctx.beginPath();
        for(let q=0;q<=46;q++){
          const a=q/46*Math.PI*2;
          const rad=r*(.25+n*.105)+Math.sin(a*3+time*1.3+n)*r*.045;
          const px=x+Math.cos(a+time*(.16+n*.025))*rad,py=y+Math.sin(a+time*(.16+n*.025))*rad;
          if(!q)ctx.moveTo(px,py);else ctx.lineTo(px,py);
        }
        ctx.closePath();ctx.strokeStyle=color;ctx.globalAlpha=.24+n*.09;ctx.lineWidth=1.1;ctx.shadowColor=color;ctx.shadowBlur=8*glow;ctx.stroke();
      }
      for(let j=0;j<14;j++){
        const a=time*.6+j*2.4,rr=r*(.12+(j%5)*.12);
        ctx.fillStyle=j%2?"#8afff0":"#5eafff";ctx.globalAlpha=.65;
        ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a*1.3)*rr,1.5,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;ctx.shadowBlur=0;
    }
    function drawGravity(x,y,r,time){
      const holeX=x+Math.sin(time*.5)*r*.08,holeY=y;
      for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(holeX,holeY,r*(.2+k*.13),r*(.07+k*.055),time*.15+k*.7,0,Math.PI*2);ctx.strokeStyle="#c5a4ff";ctx.globalAlpha=.35;ctx.lineWidth=1.1;ctx.stroke();}
      for(let p=0;p<26;p++){
        const a=time*(.55+(p%4)*.11)+p*2.399,rr=r*(.2+(p%9)*.075);
        let px=holeX+Math.cos(a)*rr,py=holeY+Math.sin(a)*rr*.63;
        if(pointer.active){const dx=px-pointer.x,dy=py-pointer.y,d=Math.hypot(dx,dy)||1,repel=Math.max(0,1-d/85)*r*.18;px+=dx/d*repel;py+=dy/d*repel;}
        ctx.fillStyle=p%3?"#bc8dff":"#fff1ff";ctx.globalAlpha=.55+.4*Math.sin(time*3+p);ctx.beginPath();ctx.arc(px,py,p%5===0?2:1.2,0,Math.PI*2);ctx.fill();
      }
      const g=ctx.createRadialGradient(holeX,holeY,1,holeX,holeY,r*.19);g.addColorStop(0,"#02030b");g.addColorStop(.7,"#08051d");g.addColorStop(1,"#b77bff");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(holeX,holeY,r*.17,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    }
    function drawAudio(x,y,r,time,color){
      for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(x,y,r*(.25+k*.16)*(1+.07*Math.sin(time*2+k)),0,Math.PI*2);ctx.strokeStyle=color;ctx.globalAlpha=.55-k*.08;ctx.lineWidth=1.4;ctx.stroke();}
      for(let n=0;n<3;n++){
        ctx.beginPath();
        for(let q=0;q<=60;q++){const a=q/60*Math.PI*2,rad=r*(.52+n*.09)+Math.sin(a*(5+n)+time*2.7+n)*r*.06;const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;if(!q)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
        ctx.closePath();ctx.strokeStyle=n%2?"#a57aff":color;ctx.globalAlpha=.8;ctx.lineWidth=1.2;ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    function drawNeural(x,y,r,time,color){
      const nodes=[];for(let i=0;i<9;i++){const a=i*2.399+time*.08,rr=r*(.13+(i%3)*.22);nodes.push({x:x+Math.cos(a)*rr,y:y+Math.sin(a)*rr});}
      for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j];if(Math.hypot(a.x-b.x,a.y-b.y)<r*.55)line(a.x,a.y,b.x,b.y,color,1,.28);}
      nodes.forEach((p,i)=>{ctx.fillStyle=i%3?"#a1ffd4":"#ffffff";ctx.shadowColor=color;ctx.shadowBlur=10*glow;ctx.globalAlpha=.55+.45*Math.sin(time*3+i);ctx.beginPath();ctx.arc(p.x,p.y,i%3===0?3:2,0,Math.PI*2);ctx.fill();});
      ctx.shadowBlur=0;ctx.globalAlpha=1;
    }
    function drawQuantum(x,y,r,time,color){
      const vertices=[];for(let i=0;i<8;i++){const xx=(i&1?1:-1),yy=(i&2?1:-1),zz=(i&4?1:-1);const a=time*.6,b=time*.42;const X=xx*Math.cos(a)-zz*Math.sin(a),Z=xx*Math.sin(a)+zz*Math.cos(a),Y=yy*Math.cos(b)-Z*Math.sin(b),ZZ=yy*Math.sin(b)+Z*Math.cos(b);vertices.push({x:x+X*r*.35,y:y+Y*r*.35,z:ZZ});}
      const edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
      edges.forEach(e=>line(vertices[e[0]].x,vertices[e[0]].y,vertices[e[1]].x,vertices[e[1]].y,color,1.15,.7));
      ctx.beginPath();ctx.arc(x,y,r*.15,0,Math.PI*2);ctx.strokeStyle="#f5d5ff";ctx.globalAlpha=.8;ctx.stroke();ctx.globalAlpha=1;
      for(let i=0;i<6;i++){const a=time*.4+i*Math.PI/3;line(x,y,x+Math.cos(a)*r*.43,y+Math.sin(a)*r*.43,"#b6a1ff",.8,.32);}
    }
    function drawSolar(x,y,r,time,color){
      const count=18;
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count+time*.12,len=r*(.34+.12*Math.sin(time*2.4+i*1.7));
        ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.12,y+Math.sin(a)*r*.12);ctx.quadraticCurveTo(x+Math.cos(a+.22)*len*.7,y+Math.sin(a-.13)*len*.7,x+Math.cos(a)*len,y+Math.sin(a)*len);
        ctx.strokeStyle=i%3?"#ffb34e":"#fff0ae";ctx.globalAlpha=.28+.5*Math.abs(Math.sin(time*2+i));ctx.lineWidth=i%4===0?2:1;ctx.shadowColor=color;ctx.shadowBlur=8*glow;ctx.stroke();
      }
      for(let p=0;p<20;p++){const a=time*.25+p*2.4,rr=r*(.1+((p*17+Math.floor(time*6))%80)/100*.72);ctx.fillStyle=p%2?"#ffdc86":"#fff2bc";ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y+Math.sin(a*1.3)*rr,1+(p%3)*.4,0,Math.PI*2);ctx.fill();}
      ctx.shadowBlur=0;ctx.globalAlpha=1;
    }
    function drawLab(i,pos){
      const color=glowColor(i),r=pos.r,x=pos.x,y=pos.y;
      ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
      const fill=ctx.createRadialGradient(x-r*.3,y-r*.35,1,x,y,r);
      fill.addColorStop(0,"#315780");fill.addColorStop(.55,"#0a1c39");fill.addColorStop(1,"#020817");
      ctx.fillStyle=fill;ctx.fillRect(x-r,y-r,r*2,r*2);
      if(i===0)drawFluid(x,y,r,t,color);else if(i===1)drawGravity(x,y,r,t);else if(i===2)drawAudio(x,y,r,t,color);else if(i===3)drawNeural(x,y,r,t,color);else if(i===4)drawQuantum(x,y,r,t,color);else drawSolar(x,y,r,t,color);
      ctx.restore();
      const active=hover===i||selected===i;
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=active?"#e3fcff":color;ctx.lineWidth=active?2.4:1.4;ctx.globalAlpha=active?1:.72;ctx.shadowColor=color;ctx.shadowBlur=(active?26:14)*glow;ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;
      const shine=ctx.createLinearGradient(x-r,y-r,x+r,y+r);shine.addColorStop(0,"#ffffff77");shine.addColorStop(.35,"#ffffff00");shine.addColorStop(1,"#6bdcff22");
      ctx.fillStyle=shine;ctx.beginPath();ctx.arc(x,y,r-1,Math.PI*1.05,Math.PI*1.55);ctx.strokeStyle="#d4f7ff77";ctx.lineWidth=2;ctx.stroke();
      if(active){ctx.font="700 8px Orbitron, sans-serif";ctx.textAlign="center";ctx.fillStyle="#edfbff";ctx.shadowColor=color;ctx.shadowBlur=10;ctx.fillText(labs[i].name,x,y+r+15);ctx.shadowBlur=0;}
    }
    function draw(now){
      if(!root.isConnected){cancelAnimationFrame(raf);return;}
      const dt=Math.min(.04,(now-last)/1000||.016);last=now;t+=dt;
      drawBackdrop();
      const cx=w/2,cy=h/2,coreR=Math.max(35,Math.min(61,Math.min(w,h)*.085));
      const positions=labs.map((_,i)=>geom(i));
      positions.forEach((p)=>{line(cx,cy,p.x,p.y,glowColor(positions.indexOf(p)),1,.19);});
      drawCore(cx,cy,coreR);
      const target=selected>=0?positions[selected]:null;
      if(target){const z=Math.min(2.65,Math.max(1.9,Math.min(w,h)/(target.r*2.6)));ctx.save();ctx.translate(w/2-target.x*z,h/2-target.y*z);ctx.scale(z,z);positions.forEach((p,i)=>drawLab(i,p));ctx.restore();}
      else positions.forEach((p,i)=>drawLab(i,p));
      if(selected<0&&hover<0){ctx.fillStyle="#82b7d8";ctx.globalAlpha=.65;ctx.textAlign="center";ctx.font="600 9px Orbitron, sans-serif";ctx.fillText("SIX LABS · ONE CORE",cx,cy+coreR+27);ctx.globalAlpha=1;}
      raf=requestAnimationFrame(draw);
    }
    function pointerMove(e){
      const rect=canvas.getBoundingClientRect();pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top;pointer.active=true;
      const positions=labs.map((_,i)=>geom(i));let found=-1,best=Infinity;
      if(selected<0)positions.forEach((p,i)=>{const d=Math.hypot(pointer.x-p.x,pointer.y-p.y);if(d<p.r+12&&d<best){best=d;found=i;}});
      hover=found;canvas.style.cursor=found>=0?"pointer":"crosshair";
      if(found>=0){infoTitle.textContent=labs[found].name;infoDesc.textContent=labs[found].desc;hud.textContent="CLICK TO INSPECT · "+labs[found].name;}
      else if(selected<0){infoTitle.textContent="AADI ENERGY CORE";infoDesc.textContent="Six interactive laboratories connected to the central intelligence core.";hud.textContent="HOVER AN ORB TO IDENTIFY · CLICK TO INSPECT";}
    }
    function pointerLeave(){pointer.active=false;if(selected<0){hover=-1;infoTitle.textContent="AADI ENERGY CORE";infoDesc.textContent="Six interactive laboratories connected to the central intelligence core.";hud.textContent="HOVER AN ORB TO IDENTIFY · CLICK TO INSPECT";}}
    function choose(i){
      if(i<0||i>=labs.length)return;
      selected=i;hover=i;returnBtn.hidden=false;
      infoTitle.textContent=labs[i].name;infoDesc.textContent=labs[i].desc;
      hud.textContent="INSPECTING · "+labs[i].name+" · PRESS ESC TO RETURN";
      legendBtns.forEach((b,n)=>b.classList.toggle("active",n===i));
    }
    function reset(){selected=-1;hover=-1;returnBtn.hidden=true;legendBtns.forEach(b=>b.classList.remove("active"));infoTitle.textContent="AADI ENERGY CORE";infoDesc.textContent="Six interactive laboratories connected to the central intelligence core.";hud.textContent="HOVER AN ORB TO IDENTIFY · CLICK TO INSPECT";}
    canvas.addEventListener("pointermove",pointerMove);
    canvas.addEventListener("pointerleave",pointerLeave);
    canvas.addEventListener("click",function(e){
      if(selected>=0){reset();return;}
      const rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;
      let best=-1,dist=Infinity;
      labs.forEach((_,i)=>{const p=geom(i),d=Math.hypot(px-p.x,py-p.y);if(d<p.r+14&&d<dist){best=i;dist=d;}});
      if(best>=0)choose(best);
    });
    returnBtn.addEventListener("click",reset);
    legendBtns.forEach((b,i)=>b.addEventListener("click",()=>choose(i)));
    const keyHandler=e=>{if(e.key==="Escape"&&selected>=0)reset();};
    window.addEventListener("keydown",keyHandler);
    speedInput.addEventListener("input",()=>{speed=Number(speedInput.value);document.getElementById("aadi-speed-value").textContent=speed.toFixed(1)+"×";});
    glowInput.addEventListener("input",()=>{glow=Number(glowInput.value);document.getElementById("aadi-glow-value").textContent=glow.toFixed(1)+"×";});
    particleInput.addEventListener("input",()=>{particleCount=Number(particleInput.value);document.getElementById("aadi-particle-value").textContent=String(particleCount);});
    themeInput.addEventListener("change",()=>{theme=themeInput.value;});
    raf=requestAnimationFrame(draw);
    root.addEventListener("DOMNodeRemoved",function(){window.removeEventListener("keydown",keyHandler);cancelAnimationFrame(raf);},{once:true});
  }

  const previousRender = renderPage;
  renderPage = function(page) {
    previousRender(page);
    if(page==="orb-lab"&&!isOwner()) startSimulation();
  };
})();
