/* AADI Owner command centre + animated holographic interface.
   This is a client-side dashboard for the public GitHub Pages portal. */
const aadiOwnerDashboardStyle = document.createElement('style');
aadiOwnerDashboardStyle.textContent = `
.aadi-owner-home{display:grid;gap:22px}
.aadi-owner-hero{position:relative;overflow:hidden;min-height:245px;border:1px solid rgba(62,151,255,.42);border-radius:22px;padding:26px;background:radial-gradient(ellipse at 76% 48%,rgba(38,93,255,.23),transparent 38%),linear-gradient(120deg,#050b1c,#07152c 58%,#100a2a);display:flex;align-items:center;justify-content:space-between;gap:20px;isolation:isolate}
.aadi-owner-hero:before{content:"";position:absolute;inset:0;background-image:radial-gradient(#7cc8ff 1px,transparent 1.5px);background-size:38px 38px;opacity:.23;animation:aadiStars 35s linear infinite;z-index:-1}
.aadi-owner-copy{max-width:540px;z-index:2}.aadi-owner-kicker{font:600 10px Orbitron,sans-serif;letter-spacing:.2em;color:#65d8ff}.aadi-owner-copy h2{font:700 clamp(24px,4vw,38px) Orbitron,sans-serif;color:#f3f8ff;margin:12px 0}.aadi-owner-copy p{color:#b9c9e4;max-width:500px;line-height:1.65}.aadi-owner-orbscene{position:relative;flex:0 0 230px;height:200px;display:grid;place-items:center;perspective:700px}
.aadi-owner-orb{width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#e5ffff 0,#71eaff 8%,#247dff 26%,#1723a5 53%,#070c37 72%);box-shadow:0 0 20px #24aaff,0 0 55px #2459ff,0 0 100px rgba(103,35,255,.6),inset -12px -12px 25px #030722;animation:aadiOrbTurn 12s linear infinite,aadiOrbBreathe 4s ease-in-out infinite}
.aadi-owner-ring{position:absolute;width:205px;height:72px;border:2px solid rgba(71,207,255,.88);border-radius:50%;transform:rotate(-24deg);box-shadow:0 0 13px #148fff,inset 0 0 12px rgba(48,129,255,.3);animation:aadiRingOne 15s linear infinite}
.aadi-owner-ring.ring-two{width:220px;height:86px;border-color:rgba(190,76,255,.85);transform:rotate(34deg);animation:aadiRingTwo 18s linear infinite}
.aadi-owner-ring.ring-three{width:165px;height:56px;border-color:rgba(93,246,255,.7);transform:rotate(75deg);animation:aadiRingThree 21s linear infinite}
.aadi-owner-beam{position:absolute;bottom:4px;width:3px;height:70px;background:linear-gradient(transparent,#42cfff,transparent);filter:drop-shadow(0 0 8px #27bfff);animation:aadiBeam 3.4s ease-in-out infinite}
.aadi-owner-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.aadi-owner-stat,.aadi-owner-tile{border:1px solid var(--border,rgba(100,150,220,.22));border-radius:16px;padding:18px;background:rgba(10,22,43,.72)}
.aadi-owner-stat small{display:block;color:var(--muted,#8da3c3);font-size:11px;letter-spacing:.08em;text-transform:uppercase}.aadi-owner-stat strong{display:block;font:700 23px Orbitron,sans-serif;margin-top:9px;color:#eaf5ff}.aadi-owner-stat em{display:block;color:#64e9bc;font-size:12px;font-style:normal;margin-top:5px}
.aadi-owner-section-title{font:600 14px Orbitron,sans-serif;color:#eaf4ff;letter-spacing:.08em;margin:3px 0 0}.aadi-owner-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.aadi-owner-tile h3{margin:0 0 7px;color:#edf5ff;font-size:15px}.aadi-owner-tile p{margin:0 0 14px;color:var(--muted,#9aacc8);font-size:13px;line-height:1.55}.aadi-owner-tile button{cursor:pointer}.aadi-owner-action{border:1px solid rgba(61,167,255,.5);background:rgba(20,82,155,.2);color:#bceaff;border-radius:10px;padding:9px 13px;font-weight:700}
@keyframes aadiOrbTurn{to{filter:hue-rotate(22deg)}}@keyframes aadiOrbBreathe{50%{box-shadow:0 0 28px #24aaff,0 0 75px #2459ff,0 0 115px rgba(103,35,255,.7),inset -12px -12px 25px #030722}}
@keyframes aadiRingOne{to{transform:rotate(336deg)}}@keyframes aadiRingTwo{to{transform:rotate(-326deg)}}@keyframes aadiRingThree{to{transform:rotate(435deg)}}@keyframes aadiBeam{50%{height:92px;opacity:.55}}@keyframes aadiStars{to{background-position:76px 76px}}
@media(max-width:760px){.aadi-owner-hero{min-height:0;padding:22px}.aadi-owner-orbscene{flex-basis:130px;transform:scale(.72);margin:-20px}.aadi-owner-stats{grid-template-columns:1fr}.aadi-owner-tiles{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.aadi-owner-hero:before,.aadi-owner-orb,.aadi-owner-ring,.aadi-owner-beam{animation:none!important}}
`;
document.head.appendChild(aadiOwnerDashboardStyle);

ownerPages.overview = function () {
  return '<div class="aadi-owner-home">'
    + '<section class="aadi-owner-hero"><div class="aadi-owner-copy"><div class="aadi-owner-kicker">AADI / OWNER COMMAND CENTRE</div><h2>Welcome back, Owner.</h2><p>Your command dashboard is ready. Monitor the AADI hub, manage public releases, and control the owner workspace from one place.</p><span class="tag green">OWNER ACCESS ACTIVE</span></div>'
    + '<div class="aadi-owner-orbscene" aria-label="Animated AADI holographic orb"><div class="aadi-owner-ring"></div><div class="aadi-owner-ring ring-two"></div><div class="aadi-owner-ring ring-three"></div><div class="aadi-owner-orb"></div><div class="aadi-owner-beam"></div></div></section>'
    + '<div class="aadi-owner-stats"><div class="aadi-owner-stat"><small>Portal access</small><strong>OWNER</strong><em>Authenticated this session</em></div><div class="aadi-owner-stat"><small>Hosting</small><strong>GITHUB</strong><em>Pages deployment</em></div><div class="aadi-owner-stat"><small>Release workflow</small><strong>READY</strong><em>Owner-managed release link</em></div></div>'
    + '<h3 class="aadi-owner-section-title">OWNER OPERATIONS</h3><div class="aadi-owner-tiles">'
    + '<article class="aadi-owner-tile"><h3>Download Link Manager</h3><p>Change the AADI release link shown in the User Portal. Updates are prepared for GitHub and do not require Firebase billing.</p><button class="aadi-owner-action" type="button" data-aadi-owner-page="releaseLink">Open release manager →</button></article>'
    + '<article class="aadi-owner-tile"><h3>File Library</h3><p>Open the owner file library to manage available files and downloads.</p><button class="aadi-owner-action" type="button" data-aadi-owner-page="fileLibrary">Open file library →</button></article>'
    + '<article class="aadi-owner-tile"><h3>Owner workspace</h3><p>Use the navigation on the left to access the existing owner tools and workspace sections.</p><span class="tag">OWNER ONLY</span></article>'
    + '<article class="aadi-owner-tile"><h3>Portal security</h3><p>Owner access is gated by the configured password check. Sign out when you finish using this device.</p><button class="aadi-owner-action" type="button" id="aadi-owner-signout">Sign out</button></article>'
    + '</div></div>';
};

document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-aadi-owner-page]');
  if (button) {
    const page = button.getAttribute('data-aadi-owner-page');
    if (page === 'releaseLink' && ownerPages.releaseLink) {
      state.page = page; renderPage();
    } else if (page === 'fileLibrary') {
      const nav = Array.from(document.querySelectorAll('#side-nav button,#side-nav a')).find(el => /file library/i.test(el.textContent));
      if (nav) nav.click(); else toast('Use the File Library item in the Owner navigation.');
    }
  }
  if (event.target.closest('#aadi-owner-signout')) document.querySelector('#signOut')?.click();
});

/* Add the matching animated AADI scene to the User Portal home page. */
if (typeof userPages !== 'undefined' && userPages.home) {
  const aadiOriginalUserHome = userPages.home;
  userPages.home = function () {
    const original = aadiOriginalUserHome();
    const scene = '<section class="aadi-owner-hero" style="margin-bottom:20px;min-height:220px">'
      + '<div class="aadi-owner-copy"><div class="aadi-owner-kicker">AADI / PERSONAL ASSISTANT</div><h2>Your AADI universe.</h2><p>One assistant. Six languages. Your personal intelligence space.</p><span class="tag green">AADI HUB ONLINE</span></div>'
      + '<div class="aadi-owner-orbscene" aria-label="Animated AADI holographic orb"><div class="aadi-owner-ring"></div><div class="aadi-owner-ring ring-two"></div><div class="aadi-owner-ring ring-three"></div><div class="aadi-owner-orb"></div><div class="aadi-owner-beam"></div></div></section>';
    return scene + original;
  };
}
