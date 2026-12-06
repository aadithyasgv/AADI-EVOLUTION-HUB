
/* AADI website UI: immersive User Home, Orb Lab and Owner Dashboard. */
const aadiWebsiteUiStyle = document.createElement("style");
aadiWebsiteUiStyle.textContent = `
.aadi-user-home{position:relative;min-height:calc(100vh - 90px);margin:-14px -14px 0;padding:12px 18px 112px;overflow:hidden;background:#020716;color:#effaff;isolation:isolate}
.aadi-user-home:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 37%,rgba(0,76,180,.23),transparent 52%),linear-gradient(180deg,rgba(1,6,18,.35),#020716 87%);z-index:-1}
.aadi-home-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 36%;opacity:.52;z-index:-2;filter:saturate(1.25)}
.aadi-home-top{position:relative;display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:1250px;margin:0 auto;padding:10px 7px 16px}
.aadi-home-brand{display:flex;align-items:center;gap:13px}.aadi-home-mark{width:54px;height:54px;display:grid;place-items:center;border:2px solid #1dbdff;border-radius:17px;color:#b9f7ff;font:800 30px Orbitron,sans-serif;text-shadow:0 0 17px #32cfff;box-shadow:0 0 22px #168dff66,inset 0 0 18px #168dff44;transform:skew(-7deg)}
.aadi-home-brand b{font:700 30px Orbitron,sans-serif;letter-spacing:.15em}.aadi-home-brand small{display:block;color:#9ac6e8;font-size:10px;letter-spacing:.16em;margin-top:4px}
.aadi-wake-pill{display:flex;align-items:center;gap:12px;border:1px solid #3b9ae4a8;border-radius:28px;padding:12px 17px;background:#041225cc;box-shadow:0 0 23px #147dff21;color:#dff7ff}
.aadi-wake-dot{width:12px;height:12px;flex:0 0 12px;border-radius:50%;background:#57f6ad;box-shadow:0 0 14px #57f6ad}
.aadi-wake-pill b{display:block;font:600 10px Orbitron,sans-serif;letter-spacing:.1em;color:#74ffb8}.aadi-wake-pill small{display:block;font-size:10px;color:#d0e3f4;margin-top:4px}
.aadi-home-stage{position:relative;max-width:1240px;height:min(61vh,610px);min-height:365px;margin:0 auto;display:grid;place-items:center;overflow:hidden}
.aadi-stage-grid{position:absolute;inset:0;background:linear-gradient(transparent 96%,rgba(39,151,255,.12) 97%),linear-gradient(90deg,transparent 96%,rgba(39,151,255,.1) 97%);background-size:42px 42px;mask-image:linear-gradient(transparent,#000 20%,#000 88%,transparent);opacity:.55}
.aadi-orb-platform{position:relative;width:min(42vw,410px);height:min(42vw,410px);min-width:270px;min-height:270px;display:grid;place-items:center;filter:drop-shadow(0 20px 60px #167aff55)}
.aadi-orb-glow{position:absolute;width:60%;height:60%;border-radius:50%;background:radial-gradient(circle,#ddffff 0,#77eaff 7%,#267dff 24%,#3320a9 52%,rgba(6,11,44,.15) 73%,transparent 78%);box-shadow:0 0 45px #20aaff,0 0 100px #205cff,0 0 150px rgba(125,35,255,.45);animation:aadiOrbLight 4.8s ease-in-out infinite}
.aadi-orb-inner{position:absolute;width:49%;height:49%;border-radius:50%;border:1px solid #a5f7ff8c;background:radial-gradient(circle at 35% 25%,#d5ffff77,transparent 36%),radial-gradient(circle,#1c8aff55,#080b33 70%);box-shadow:inset 0 0 35px #2daeff77,0 0 28px #36bbff77;animation:aadiCoreSpin 22s linear infinite}
.aadi-orb-ring{position:absolute;width:100%;height:35%;border:2px solid #49d5ff;border-left-color:#b64bff;border-right-color:#b64bff;border-radius:50%;transform:rotate(-23deg);box-shadow:0 0 14px #168dff,inset 0 0 15px #168dff66;animation:aadiRingCW 17s linear infinite}
.aadi-orb-ring.r2{width:112%;height:42%;border-color:#b55bff;border-top-color:#7ef7ff;border-bottom-color:#7ef7ff;transform:rotate(29deg);animation:aadiRingCCW 22s linear infinite}
.aadi-orb-ring.r3{width:77%;height:110%;border-color:#56baff88;transform:rotate(64deg);animation:aadiRingCW 26s linear infinite}
.aadi-orb-axis{position:absolute;width:2px;height:120%;background:linear-gradient(transparent,#52dfff99,transparent);box-shadow:0 0 18px #23baff}
.aadi-orb-caption{position:absolute;bottom:0;left:50%;transform:translateX(-50%);white-space:nowrap;color:#70dfff;font:600 9px Orbitron,sans-serif;letter-spacing:.3em;text-shadow:0 0 14px #168dff}
.aadi-home-mic-row{position:relative;max-width:760px;margin:-10px auto 12px;display:flex;align-items:center;justify-content:center;gap:18px}
.aadi-wave-bars{display:flex;align-items:center;justify-content:center;gap:4px;height:54px;flex:1;max-width:260px}
.aadi-wave-bars i{display:block;width:3px;border-radius:4px;background:linear-gradient(#b74bff,#36d9ff);box-shadow:0 0 9px #369fff;opacity:.9;animation:aadiWave 1.05s ease-in-out infinite alternate}
.aadi-wave-bars i:nth-child(3n){animation-delay:-.4s}.aadi-wave-bars i:nth-child(2n){animation-delay:-.7s}
.aadi-home-mic{width:92px;height:92px;border-radius:50%;border:2px solid #48d9ff;background:radial-gradient(circle,#1b3987 0,#070d32 67%);box-shadow:0 0 0 8px #1f91ff24,0 0 22px #24bfff,0 0 50px #5222c9;display:grid;place-items:center;color:#5deaff;transition:.2s}
.aadi-home-mic:hover{transform:scale(1.06);box-shadow:0 0 0 12px #1f91ff24,0 0 35px #24bfff,0 0 70px #8e22e9}.aadi-home-mic svg{width:39px;height:39px;filter:drop-shadow(0 0 9px #27cfff)}
.aadi-home-hint{text-align:center;color:#a8c5df;font-size:10px;margin:9px 0 24px}.aadi-home-status{max-width:1060px;margin:0 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.aadi-status-card{display:flex;align-items:center;gap:13px;padding:13px 16px;border:1px solid #2e9cd966;border-radius:18px;background:linear-gradient(110deg,#05152bdc,#08142de8);box-shadow:inset 0 0 20px #147bff11,0 8px 35px #0005;min-width:0}
.aadi-status-icon{width:43px;height:43px;display:grid;place-items:center;border:1px solid #278bd1;border-radius:13px;color:#53dfff;font-size:23px;flex-shrink:0}
.aadi-status-card b{display:block;font-size:11px;color:#e5f4ff}.aadi-status-card small{display:block;font-size:9px;color:#8baecb;margin-top:4px}
.aadi-bottom-nav{position:fixed;z-index:42;left:50%;bottom:14px;transform:translateX(-50%);width:min(1040px,calc(100% - 30px));display:grid;grid-template-columns:repeat(6,minmax(0,1fr));padding:9px;border:1px solid #459dffb0;border-radius:30px;background:linear-gradient(100deg,#04142df2,#080c25f5);box-shadow:0 0 23px #0c87ff66,0 16px 65px #000b,inset 0 0 22px #4025a833;backdrop-filter:blur(18px)}
.aadi-bottom-nav button{border:0;background:transparent;color:#c7d9ec;border-radius:19px;padding:9px 5px 7px;font-size:10px;display:flex;flex-direction:column;align-items:center;gap:5px;transition:.18s;min-width:0}
.aadi-bottom-nav button span{font-size:22px;line-height:1}.aadi-bottom-nav button.active,.aadi-bottom-nav button:hover{color:#5deaff;background:#0b3a63a8;text-shadow:0 0 12px #35cfff;box-shadow:0 0 20px #168dff32}
.aadi-orb-lab{position:relative;overflow:hidden;border:1px solid #268edb66;border-radius:23px;padding:24px;background:radial-gradient(ellipse at 50% 43%,#123a72 0%,#07162c 42%,#040a19 100%);min-height:530px}
.aadi-orb-lab .aadi-orb-platform{margin:10px auto 32px}.aadi-lab-controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.aadi-lab-control{background:#07182bcc;border:1px solid #2c6894;border-radius:14px;padding:15px}.aadi-lab-control b{display:block;font-size:11px;color:#dff5ff}.aadi-lab-control small{display:block;color:#83a8c9;font-size:9px;margin-top:5px;line-height:1.5}
.aadi-google-photos-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-top:16px}.aadi-google-photos-grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;border:1px solid #2e8dca}
.aadi-owner-dashboard{display:grid;gap:19px}.aadi-owner-hero{position:relative;overflow:hidden;min-height:245px;border:1px solid rgba(62,151,255,.42);border-radius:22px;padding:26px;background:radial-gradient(ellipse at 76% 48%,rgba(38,93,255,.23),transparent 38%),linear-gradient(120deg,#050b1c,#07152c 58%,#100a2a);display:flex;align-items:center;justify-content:space-between;gap:20px;isolation:isolate}
.aadi-owner-hero:before{content:"";position:absolute;inset:0;background-image:radial-gradient(#7cc8ff 1px,transparent 1.5px);background-size:38px 38px;opacity:.23;animation:aadiOwnerStars 35s linear infinite;z-index:-1}
.aadi-owner-copy{max-width:540px;z-index:2}.aadi-owner-kicker{font:600 10px Orbitron,sans-serif;letter-spacing:.2em;color:#65d8ff}.aadi-owner-copy h2{font:700 clamp(24px,4vw,38px) Orbitron,sans-serif;color:#f3f8ff;margin:12px 0}.aadi-owner-copy p{color:#b9c9e4;max-width:500px;line-height:1.65}
.aadi-owner-orbscene{position:relative;flex:0 0 230px;height:200px;display:grid;place-items:center}.aadi-owner-orb{width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#e5ffff 0,#71eaff 8%,#247dff 26%,#1723a5 53%,#070c37 72%);box-shadow:0 0 20px #24aaff,0 0 55px #2459ff,0 0 100px rgba(103,35,255,.6),inset -12px -12px 25px #030722;animation:aadiOrbBreathe 4s ease-in-out infinite}
.aadi-owner-ring{position:absolute;width:205px;height:72px;border:2px solid rgba(71,207,255,.88);border-radius:50%;transform:rotate(-24deg);box-shadow:0 0 13px #148fff;animation:aadiOwnerRingOne 15s linear infinite}
.aadi-owner-ring.ring-two{width:220px;height:86px;border-color:rgba(190,76,255,.85);transform:rotate(34deg);animation:aadiOwnerRingTwo 18s linear infinite}
.aadi-owner-ring.ring-three{width:165px;height:56px;border-color:rgba(93,246,255,.7);transform:rotate(75deg);animation:aadiOwnerRingThree 21s linear infinite}
.aadi-owner-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.aadi-owner-stat,.aadi-owner-tile{border:1px solid rgba(75,146,205,.26);border-radius:16px;padding:17px;background:linear-gradient(145deg,#0b1d34,#081426)}
.aadi-owner-stat small{display:block;color:#89a6c3;font-size:10px;letter-spacing:.08em;text-transform:uppercase}.aadi-owner-stat strong{display:block;font:700 22px Orbitron,sans-serif;margin-top:9px;color:#eaf5ff}.aadi-owner-stat em{display:block;color:#64e9bc;font-size:11px;font-style:normal;margin-top:5px}
.aadi-owner-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.aadi-owner-tile h3{margin:0 0 7px;color:#edf5ff;font-size:14px}.aadi-owner-tile p{margin:0 0 13px;color:#93abc4;font-size:11px;line-height:1.55}.aadi-owner-action{border:1px solid rgba(61,167,255,.5);background:rgba(20,82,155,.2);color:#bceaff;border-radius:10px;padding:9px 13px;font-weight:700;font-size:10px;cursor:pointer}
.aadi-page-dark{border:1px solid #286da366;border-radius:18px;padding:22px;background:linear-gradient(140deg,#071a30,#060d1c);color:#eaf7ff}
.aadi-settings-row{display:flex;justify-content:space-between;align-items:center;gap:15px;padding:14px 0;border-bottom:1px solid #ffffff13;font-size:12px;color:#b9d4e9}.aadi-settings-row:last-child{border-bottom:0}.aadi-settings-row input{accent-color:#36c8ff;width:18px;height:18px}
@keyframes aadiOrbLight{50%{transform:scale(1.06);filter:hue-rotate(14deg);box-shadow:0 0 60px #20aaff,0 0 125px #205cff,0 0 180px rgba(125,35,255,.55)}}
@keyframes aadiCoreSpin{to{transform:rotateY(360deg) rotateX(28deg)}}@keyframes aadiRingCW{to{transform:rotate(337deg)}}@keyframes aadiRingCCW{to{transform:rotate(-331deg)}}
@keyframes aadiWave{from{height:6px;opacity:.55}to{height:35px;opacity:1}}
@keyframes aadiOwnerStars{to{background-position:76px 76px}}@keyframes aadiOrbBreathe{50%{box-shadow:0 0 28px #24aaff,0 0 75px #2459ff,0 0 115px rgba(103,35,255,.7),inset -12px -12px 25px #030722}}
@keyframes aadiOwnerRingOne{to{transform:rotate(336deg)}}@keyframes aadiOwnerRingTwo{to{transform:rotate(-326deg)}}@keyframes aadiOwnerRingThree{to{transform:rotate(435deg)}}
body.aadi-user-home-mode .workspace{display:block;min-height:100vh;background:#020716}body.aadi-user-home-mode .sidebar,body.aadi-user-home-mode .topbar{display:none!important}body.aadi-user-home-mode .main-area{min-height:100vh}body.aadi-user-home-mode .page-root{max-width:none;margin:0;padding:0 0 95px}
@media(max-width:760px){.aadi-home-top{padding:6px 0 8px}.aadi-home-mark{width:42px;height:42px;font-size:23px}.aadi-home-brand b{font-size:23px}.aadi-home-brand small{font-size:8px}.aadi-wake-pill{padding:9px 11px;gap:8px}.aadi-wake-pill b{font-size:8px}.aadi-wake-pill small{font-size:8px}.aadi-user-home{margin:0;padding:9px 10px 108px;min-height:100svh}.aadi-home-stage{height:43vh;min-height:290px}.aadi-orb-platform{width:80vw;height:80vw;min-width:250px;min-height:250px}.aadi-home-mic-row{margin:0 auto 8px;gap:7px}.aadi-wave-bars{max-width:90px;gap:3px}.aadi-wave-bars i{width:2px}.aadi-home-mic{width:78px;height:78px}.aadi-home-mic svg{width:32px;height:32px}.aadi-home-hint{font-size:9px;margin:7px 0 15px}.aadi-home-status{grid-template-columns:1fr;gap:8px}.aadi-status-card{padding:9px 12px;border-radius:14px}.aadi-status-icon{width:35px;height:35px;font-size:18px}.aadi-status-card b{font-size:10px}.aadi-status-card small{font-size:8px}.aadi-bottom-nav{bottom:6px;width:calc(100% - 12px);padding:5px;border-radius:22px}.aadi-bottom-nav button{font-size:8px;padding:8px 2px 6px;gap:4px}.aadi-bottom-nav button span{font-size:18px}.aadi-orb-lab{padding:16px;min-height:0}.aadi-lab-controls{grid-template-columns:1fr}.aadi-owner-hero{padding:18px;min-height:0}.aadi-owner-orbscene{flex-basis:125px;transform:scale(.7);margin:-24px}.aadi-owner-stats{grid-template-columns:1fr}.aadi-owner-grid{grid-template-columns:1fr}}
@media(min-width:761px) and (max-width:1050px){.aadi-owner-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.aadi-orb-glow,.aadi-orb-inner,.aadi-orb-ring,.aadi-wave-bars i,.aadi-owner-hero:before,.aadi-owner-orb,.aadi-owner-ring{animation:none!important}}
`;
document.head.appendChild(aadiWebsiteUiStyle);

userNav.push(["AADI EXPERIENCE", [["orb-lab","◎","Orb Lab"],["google-photos","▧","Google Photos"],["settings","⚙","Settings"]]]);
titles["orb-lab"]=["Orb Lab","Explore the AADI holographic interface"];
titles["google-photos"]=["Google Photos","Open Google Photos or preview selected local images"];
titles.settings=["Settings","AADI appearance, preferences and local controls"];

function aadiOrbMarkup() {
  return '<div class="aadi-orb-platform"><div class="aadi-orb-glow"></div><div class="aadi-orb-inner"></div><div class="aadi-orb-ring"></div><div class="aadi-orb-ring r2"></div><div class="aadi-orb-ring r3"></div><div class="aadi-orb-axis"></div></div>';
}

userPages.home = function () {
  const art = new URL("../assets/aadi-landscape-reference.svg", import.meta.url).href;
  const tabs = [["home","⌂","Home"],["orb-lab","◎","Orb Lab"],["creator","▣","Creator Studio"],["google-photos","▧","Google Photos"],["profile","♙","Profile"],["settings","⚙","Settings"]];
  const waves = '<i></i>'.repeat(24);
  const buttons = tabs.map(function (t) {
    return '<button type="button" data-go="' + t[0] + '" class="' + (t[0] === "home" ? "active" : "") + '"><span>' + t[1] + '</span>' + t[2] + '</button>';
  }).join("");
  return '<section class="aadi-user-home"><img class="aadi-home-art" src="' + esc(art) + '" alt="">'
    + '<header class="aadi-home-top"><div class="aadi-home-brand"><span class="aadi-home-mark">A</span><span><b>AADI</b><small>YOUR LOCAL PERSONAL ASSISTANT</small></span></div>'
    + '<div class="aadi-wake-pill"><i class="aadi-wake-dot"></i><span><b>WEB INTERFACE READY</b><small>Open AADI Assistant for voice interaction</small></span></div></header>'
    + '<div class="aadi-home-stage"><div class="aadi-stage-grid"></div><div class="aadi-orb-platform"><div class="aadi-orb-glow"></div><div class="aadi-orb-inner"></div><div class="aadi-orb-ring"></div><div class="aadi-orb-ring r2"></div><div class="aadi-orb-ring r3"></div><div class="aadi-orb-axis"></div><div class="aadi-orb-caption">AADI CORE · HOLOGRAPHIC INTERFACE</div></div></div>'
    + '<div class="aadi-home-mic-row"><div class="aadi-wave-bars">' + waves + '</div><button type="button" class="aadi-home-mic" id="aadi-home-mic" aria-label="Open AADI Assistant"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><rect x="17" y="5" width="14" height="25" rx="7"/><path d="M10 23a14 14 0 0 0 28 0M24 37v6M17 43h14"/></svg></button><div class="aadi-wave-bars">' + waves + '</div></div>'
    + '<p class="aadi-home-hint">TAP THE MICROPHONE TO OPEN AADI ASSISTANT</p>'
    + '<div class="aadi-home-status"><div class="aadi-status-card"><span class="aadi-status-icon">◈</span><span><b>AADI Intelligence</b><small><span style="color:#62f5b0">●</span> Website interface ready</small></span></div>'
    + '<div class="aadi-status-card"><span class="aadi-status-icon">◎</span><span><b>Multilingual Support</b><small>EN · KN · TA · TE · HI · ML</small></span></div>'
    + '<div class="aadi-status-card"><span class="aadi-status-icon">ϟ</span><span><b>Offline-first design</b><small>Website features work locally where supported</small></span></div></div>'
    + '<nav class="aadi-bottom-nav" aria-label="AADI main navigation">' + buttons + '</nav></section>';
};

userPages["orb-lab"] = function () {
  return pageHeader("AADI EXPERIENCE / ORB LAB","Orb Lab","Explore the animated AADI holographic core. The scene is a visual interface; it does not control the Android assistant runtime.")
    + '<section class="aadi-orb-lab">' + aadiOrbMarkup()
    + '<div class="aadi-lab-controls"><div class="aadi-lab-control"><b>CORE ROTATION</b><small>Slow orbital movement with continuous rotation and depth.</small></div><div class="aadi-lab-control"><b>ENERGY FIELD</b><small>Blue and violet light with a gentle luminous pulse.</small></div><div class="aadi-lab-control"><b>ORBITAL SYSTEM</b><small>Three tilted rings moving in alternating directions.</small></div></div></section>';
};

userPages["google-photos"] = function () {
  return pageHeader("AADI MEDIA / GOOGLE PHOTOS","Google Photos","Open Google Photos, or preview image files selected from this device. This website does not access your Google account without a Google sign-in integration.",'<a class="btn btn-primary" href="https://photos.google.com/" target="_blank" rel="noopener noreferrer">Open Google Photos ↗</a>')
    + '<section class="aadi-page-dark"><h3 class="card-title">Local photo preview</h3><p class="status-line">Choose photos from this device to preview them here. Files stay in this browser session and are not uploaded.</p><input id="aadi-local-photos" type="file" accept="image/*" multiple><div class="aadi-google-photos-grid" id="aadi-local-photo-grid"></div></section>';
};

userPages.settings = function () {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("aadiWebSettings") || "{}"); } catch (_) {}
  return pageHeader("AADI PERSONALISATION / SETTINGS","Settings","These website preview preferences are stored only in this browser. They do not change Android app permissions or device settings.")
    + '<section class="aadi-page-dark"><h3 class="card-title">Interface preferences</h3>'
    + '<label class="aadi-settings-row">Reduce interface motion <input type="checkbox" id="aadi-setting-motion" ' + (saved.reduceMotion ? "checked" : "") + '></label>'
    + '<label class="aadi-settings-row">Show multilingual status <input type="checkbox" id="aadi-setting-languages" ' + (saved.showLanguages !== false ? "checked" : "") + '></label>'
    + '<label class="aadi-settings-row">Enable visual glow effects <input type="checkbox" id="aadi-setting-glow" ' + (saved.glow !== false ? "checked" : "") + '></label>'
    + '<div style="margin-top:17px"><button class="btn btn-primary" id="aadi-save-settings" type="button">Save Preferences</button> <button class="btn btn-secondary" type="button" data-go="profile">Open Profile</button></div>'
    + '<p class="status-line" id="aadi-settings-status" style="margin-top:12px">Settings are local to this browser.</p></section>';
};

ownerNav[0][1][0][2] = "Owner Dashboard";
titles.overview = ["Owner Dashboard","AADI command centre and owner operations"];
ownerPages.overview = function () {
  const items = [
    ["users","User Directory","Review user account records and consent status."],
    ["insights","User Intelligence","View aggregate opt-in trends and feedback."],
    ["ideas","Feature Requests","Review requests and improvement priorities."],
    ["evolution","Evolution Lab","Prepare bounded development proposals."],
    ["code","Code Laboratory","Review repository and engineering workflow."],
    ["releases","Release Centre","Review release publication guidance."],
    ["apk-manager","APK Manager","Publish or remove the current Android APK."],
    ["notices","Notification Manager","Prepare release announcements."],
    ["assets","Assets & Voice Library","Manage licensed assets and voice metadata."],
    ["audit","Audit & Security","Review access policy and security controls."],
    ["owner-settings","Owner Settings","Review connected services and configuration."],
    ["releaseLink","Download Link Manager","Change the public GitHub Release link."]
  ];
  const tiles = items.map(function (item) {
    return '<article class="aadi-owner-tile"><h3>' + item[1] + '</h3><p>' + item[2] + '</p><button class="aadi-owner-action" type="button" data-go="' + item[0] + '">Open ' + item[1] + ' →</button></article>';
  }).join("");
  return '<div class="aadi-owner-dashboard"><section class="aadi-owner-hero"><div class="aadi-owner-copy"><div class="aadi-owner-kicker">AADI / OWNER COMMAND CENTRE</div><h2>Owner Dashboard</h2><p>Welcome to your AADI control room. Every owner operation is available below and in the navigation on the left.</p><span class="tag green">OWNER PORTAL UNLOCKED</span></div><div class="aadi-owner-orbscene"><div class="aadi-owner-ring"></div><div class="aadi-owner-ring ring-two"></div><div class="aadi-owner-ring ring-three"></div><div class="aadi-owner-orb"></div></div></section>'
    + '<div class="aadi-owner-stats"><div class="aadi-owner-stat"><small>Portal status</small><strong>OWNER</strong><em>Authenticated in this browser session</em></div><div class="aadi-owner-stat"><small>Website</small><strong>ONE HUB</strong><em>User and Owner portals together</em></div><div class="aadi-owner-stat"><small>Release link</small><strong>GITHUB</strong><em>Free Pages-based publishing</em></div></div>'
    + '<h3 class="aadi-owner-kicker">OWNER OPERATIONS · OPEN A MODULE</h3><div class="aadi-owner-grid">' + tiles + '</div></div>';
};

const aadiOriginalRenderPage = renderPage;
renderPage = function (page) {
  document.body.classList.toggle("aadi-user-home-mode", !isOwner() && page === "home");
  aadiOriginalRenderPage(page);
  if (!isOwner() && page === "google-photos") {
    const input = $("#aadi-local-photos");
    const grid = $("#aadi-local-photo-grid");
    if (input && grid) input.onchange = function () {
      grid.replaceChildren();
      for (const file of Array.from(input.files || [])) {
        if (!file.type.startsWith("image/")) continue;
        const img = document.createElement("img");
        img.alt = file.name;
        img.src = URL.createObjectURL(file);
        grid.append(img);
      }
    };
  }
  if (!isOwner() && page === "settings") {
    const save = $("#aadi-save-settings");
    if (save) save.onclick = function () {
      const prefs = {reduceMotion:$("#aadi-setting-motion").checked,showLanguages:$("#aadi-setting-languages").checked,glow:$("#aadi-setting-glow").checked};
      localStorage.setItem("aadiWebSettings", JSON.stringify(prefs));
      $("#aadi-settings-status").textContent = "Preferences saved in this browser.";
      toast("AADI website preferences saved.");
    };
  }
  if (!isOwner() && page === "home") {
    const mic = $("#aadi-home-mic");
    if (mic) mic.onclick = function () { go("assistant"); };
  }
  if (!isOwner() && page !== "home") {
    const tabs = [["home","⌂","Home"],["orb-lab","◎","Orb Lab"],["creator","▣","Creator Studio"],["google-photos","▧","Google Photos"],["profile","♙","Profile"],["settings","⚙","Settings"]];
    const nav = document.createElement("nav");
    nav.className = "aadi-bottom-nav";
    nav.setAttribute("aria-label","AADI main navigation");
    nav.innerHTML = tabs.map(function(t){return '<button type="button" data-aadi-tab="'+t[0]+'"><span>'+t[1]+'</span>'+t[2]+'</button>';}).join("");
    $("#page-root").append(nav);
    nav.querySelectorAll("[data-aadi-tab]").forEach(function(b){b.onclick=function(){go(b.getAttribute("data-aadi-tab"));};});
  }
};


/* Explicit Owner landing renderer: called immediately after a successful password check. */
function aadiRenderOwnerDashboardNow() {
  if (!isOwner()) return;
  state.page = "overview";
  document.body.classList.remove("aadi-user-home-mode");
  $("#workspace").classList.remove("hidden");
  document.title = "AADI Owner Command Centre";
  $("#portal-label").textContent = "OWNER COMMAND CENTRE";
  $("#workspace-chip").textContent = "OWNER CONSOLE";
  $("#breadcrumbs").innerHTML = "Owner Dashboard <span>/</span> Owner command centre";
  $("#top-subtitle").textContent = "AADI command centre and owner operations";
  $("#connection-label").textContent = "OWNER SESSION · COMMAND CENTRE";
  renderNav();

  const modules = [
    ["users","User Directory","Manage user records and consent status"],
    ["insights","User Intelligence","Review aggregate product insights"],
    ["ideas","Feature Requests","Review feedback and feature requests"],
    ["evolution","Evolution Lab","Prepare and review evolution proposals"],
    ["code","Code Laboratory","Open repository and engineering tools"],
    ["releases","Release Centre","Review the release workflow"],
    ["apk-manager","APK Manager","Manage the published Android APK"],
    ["notices","Notification Manager","Prepare user release announcements"],
    ["assets","Assets & Voice Library","Manage asset and voice metadata"],
    ["audit","Audit & Security","Review security and audit controls"],
    ["owner-settings","Owner Settings","Review Owner configuration"],
    ["releaseLink","Download Link Manager","Manage the public GitHub release link"]
  ];
  const cards = modules.map(([id,name,description]) =>
    '<article class="aadi-owner-tile"><h3>' + name + '</h3><p>' + description + '</p><button class="aadi-owner-action" type="button" data-owner-dash-go="' + id + '">Open ' + name + ' →</button></article>'
  ).join("");

  $("#page-root").innerHTML =
    '<div class="aadi-owner-dashboard">'
    + '<section class="aadi-owner-hero"><div class="aadi-owner-copy"><div class="aadi-owner-kicker">AADI / OWNER COMMAND CENTRE</div><h2>Owner Dashboard</h2><p>Welcome to your AADI control room. Use the dashboard cards or the Owner navigation to manage every part of the hub.</p><span class="tag green">OWNER PORTAL UNLOCKED</span></div><div class="aadi-owner-orbscene"><div class="aadi-owner-ring"></div><div class="aadi-owner-ring ring-two"></div><div class="aadi-owner-ring ring-three"></div><div class="aadi-owner-orb"></div></div></section>'
    + '<div class="aadi-owner-stats"><div class="aadi-owner-stat"><small>Portal access</small><strong>OWNER</strong><em>Password accepted for this session</em></div><div class="aadi-owner-stat"><small>Website layout</small><strong>ONE HUB</strong><em>User and Owner share this website</em></div><div class="aadi-owner-stat"><small>Publishing</small><strong>GITHUB</strong><em>Release manager available below</em></div></div>'
    + '<h3 class="aadi-owner-kicker">OWNER OPERATIONS · SELECT A MODULE</h3>'
    + '<div class="aadi-owner-grid">' + cards + '</div></div>';

  $("#page-root").querySelectorAll("[data-owner-dash-go]").forEach(button => {
    button.addEventListener("click", () => go(button.getAttribute("data-owner-dash-go")));
  });
}
