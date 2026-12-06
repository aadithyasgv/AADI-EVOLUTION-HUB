/* AADI autonomous creation hub — replaces the manual Creator Studio route inside the existing site. */
(function () {
  "use strict";
  if (typeof userPages === "undefined" || typeof renderPage !== "function") return;
  if (typeof titles !== "undefined") {
    titles.creator = ["AADI Creation Engine", "Describe what you need. AADI creates it and refines it with you."];
    titles["video-studio"] = titles.creator;
  }
  if (Array.isArray(userNav)) {
    userNav.forEach(group => {
      if (Array.isArray(group) && Array.isArray(group[1])) {
        group[1] = group[1].filter(item => !Array.isArray(item) || item[0] !== "video-studio");
      }
    });
  }

  const css = document.createElement("style");
  css.textContent = `
  .aadi-engine{--ae-bg:#111215;--ae-card:#191b20;--ae-line:#30343b;--ae-muted:#9097a3;--ae-text:#eef0f3;background:var(--ae-bg);color:var(--ae-text);border:1px solid #292c33;border-radius:17px;min-height:calc(100vh - 150px);overflow:hidden;font:13px/1.5 "DM Sans",system-ui,sans-serif}
  .aadi-engine *{box-sizing:border-box}.aadi-engine button,.aadi-engine textarea{font:inherit}
  .ae-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 19px;border-bottom:1px solid var(--ae-line);background:#15171b}
  .ae-brand{display:flex;align-items:center;gap:11px}.ae-mark{width:35px;height:35px;display:grid;place-items:center;border-radius:10px;background:#262a32;color:#eaf0ff;font-weight:900;font-size:16px}
  .ae-brand b{display:block;font-size:13px;letter-spacing:.12em}.ae-brand small{display:block;color:#9299a5;font-size:9px;letter-spacing:.13em;margin-top:2px}
  .ae-memory{display:flex;align-items:center;gap:7px;color:#aeb6c2;font-size:10px;border:1px solid #343943;border-radius:18px;padding:7px 10px;background:#1d2026}
  .ae-memory i{width:7px;height:7px;border-radius:50%;background:#8fa9cc;box-shadow:0 0 9px #8fa9cc66}
  .ae-main{max-width:1080px;margin:0 auto;padding:clamp(20px,4vw,44px) clamp(13px,3vw,28px) 30px}
  .ae-intro{text-align:center;margin:13px auto 26px;max-width:700px}.ae-kicker{color:#aeb6c2;font-size:9px;font-weight:800;letter-spacing:.2em;text-transform:uppercase}
  .ae-intro h1{font-size:clamp(26px,4.6vw,42px);line-height:1.12;letter-spacing:-.04em;margin:12px 0 9px;font-weight:600;color:#f3f4f6}
  .ae-intro p{margin:0;color:#a2a9b4;font-size:12px;line-height:1.7}
  .ae-composer{position:relative;border:1px solid #3a3e47;background:#191b20;border-radius:17px;box-shadow:0 18px 50px #0003;transition:border-color .18s,box-shadow .18s}
  .ae-composer.dragging{border-color:#b9c9e5;box-shadow:0 0 0 3px #b9c9e51c,0 20px 55px #0005}
  .ae-prompt{display:block;width:100%;min-height:108px;resize:vertical;border:0;outline:0;background:transparent;color:#f1f3f6;padding:18px 19px 12px;font-size:14px;line-height:1.6}
  .ae-prompt::placeholder{color:#737b88}
  .ae-composer-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-top:1px solid #2c3037}
  .ae-compose-tools{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
  .ae-tool{border:1px solid #383d47;border-radius:9px;background:#22252b;color:#d6dbe3;padding:8px 11px;cursor:pointer;font-size:10px}
  .ae-tool:hover{background:#2c313a;border-color:#596273}.ae-tool:disabled{opacity:.45;cursor:not-allowed}
  .ae-create{background:#e0e8f6;color:#151921;border:1px solid #e0e8f6;border-radius:9px;padding:9px 16px;font-weight:800;font-size:11px;cursor:pointer;min-width:104px}
  .ae-create:hover{background:#fff}.ae-create:disabled{opacity:.45;cursor:wait}
  .ae-hidden-input{display:none}
  .ae-file-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px}
  .ae-file-chip{display:flex;align-items:center;gap:7px;border:1px solid #3b414b;background:#22262d;border-radius:8px;padding:5px 8px;color:#d7dde6;font-size:9px;max-width:100%}
  .ae-file-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:230px}
  .ae-file-chip button{border:0;background:transparent;color:#9ca5b2;cursor:pointer;font-size:13px;padding:0}
  .ae-disclosure{text-align:center;color:#747c88;font-size:9px;margin:9px auto 0}
  .ae-workspace{margin-top:29px;display:none}.ae-workspace.visible{display:block}
  .ae-work-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap}
  .ae-work-top h2{margin:0;font-size:14px;font-weight:700}.ae-work-top small{display:block;color:var(--ae-muted);font-size:10px;margin-top:3px}
  .ae-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-bottom:13px}
  .ae-step{display:flex;align-items:center;gap:8px;padding:10px;border:1px solid #2e3239;border-radius:9px;background:#17191e;color:#8d95a1;font-size:9px;min-width:0}
  .ae-step i{width:19px;height:19px;flex:0 0 19px;display:grid;place-items:center;border-radius:50%;background:#2a2e36;color:#aab2be;font-style:normal;font-size:9px}
  .ae-step.active{border-color:#71839f;color:#e7edf7;background:#202630}.ae-step.active i{background:#dce7f8;color:#151a22}
  .ae-step.done{color:#c0c9d6;border-color:#424d5e}.ae-step.done i{background:#3b4a5f;color:#eaf2ff}
  .ae-columns{display:grid;grid-template-columns:minmax(190px,.75fr) minmax(0,1.6fr);gap:12px;align-items:start}
  .ae-panel{background:#17191e;border:1px solid #30343b;border-radius:12px;overflow:hidden;min-width:0}
  .ae-panel-head{display:flex;justify-content:space-between;align-items:center;gap:9px;padding:11px 13px;border-bottom:1px solid #2e3239}
  .ae-panel-head b{font-size:10px}.ae-panel-head small{font-size:9px;color:#8e96a2}
  .ae-thread{padding:11px;display:grid;gap:8px;max-height:370px;overflow:auto}
  .ae-message{border-radius:10px;padding:9px 10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px;line-height:1.6}
  .ae-message.user{background:#242932;color:#e4e9f1;border:1px solid #343b47;margin-left:12px}
  .ae-message.assistant{background:#1b2028;color:#bac5d5;border:1px solid #303a49;margin-right:12px}
  .ae-output{padding:0}.ae-output-meta{padding:10px 13px;border-bottom:1px solid #2e3239;display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
  .ae-output-meta b{font-size:12px}.ae-output-meta small{display:block;color:#939ba7;font-size:9px;margin-top:2px}
  .ae-output-actions{display:flex;gap:6px;flex-wrap:wrap}.ae-output-actions button{border:1px solid #3b414a;border-radius:7px;background:#242830;color:#e3e7ed;padding:7px 9px;font-size:9px;cursor:pointer}
  .ae-preview{padding:18px;min-height:190px;max-height:650px;overflow:auto;color:#e4e7ed;font-size:12px;line-height:1.75}
  .ae-preview pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:11px/1.7 ui-monospace,Consolas,monospace}
  .ae-preview iframe{display:block;width:100%;height:560px;border:0;background:#fff;border-radius:8px}
  .ae-summary{padding:10px 18px;border-top:1px solid #2e3239;color:#a3abb7;font-size:10px;line-height:1.6}
  .ae-status{display:none;margin:13px 0 0;border:1px solid #343943;border-radius:9px;background:#191c22;padding:10px 12px;color:#c6cfdd;font-size:10px;line-height:1.6}
  .ae-status.visible{display:block}.ae-status.error{border-color:#745253;color:#f0caca}
  .ae-empty-result{padding:22px;text-align:center;color:#89919d;font-size:10px}
  .ae-more{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-top:13px;color:#858e9b;font-size:9px}
  .ae-voice-active{border-color:#d1a5a5!important;color:#ffd9d9!important;background:#39282b!important}
  @media(max-width:760px){.aadi-engine{border-radius:12px}.ae-head{padding:11px 12px}.ae-main{padding:18px 10px 22px}.ae-intro{margin:9px auto 18px}.ae-intro h1{font-size:27px}.ae-prompt{min-height:95px;padding:14px;font-size:13px}.ae-composer-foot{padding:9px}.ae-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.ae-columns{grid-template-columns:1fr}.ae-thread{max-height:220px}.ae-preview{padding:13px}.ae-preview iframe{height:460px}.ae-memory{font-size:9px;padding:6px 8px}}
  @media(prefers-reduced-motion:no-preference){.ae-step.active i{animation:aePulse 1.4s ease-in-out infinite}.ae-create{transition:background .15s,transform .15s}.ae-create:active{transform:scale(.98)}}
  @keyframes aePulse{50%{box-shadow:0 0 0 4px #dce7f81c}}
  `;
  document.head.appendChild(css);

  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const state = { conversation: [], attachments: [], busy: false, uid: "", styleMemory: "", memoryMode: "browser", latest: null, recognizer: null, voiceOn: false, objectUrls: [] };
  const allowedText = /\.(txt|md|markdown|csv|json|js|jsx|ts|tsx|py|html|css|xml|yaml|yml|toml|sql|java|kt|c|cpp|h|sh|ps1|bat|ini|log|svg)$/i;

  userPages["video-studio"] = function () { return userPages.creator(); };

  userPages.creator = function () {
    return '<section class="aadi-engine" id="aadi-engine">'
      + '<header class="ae-head"><div class="ae-brand"><span class="ae-mark">A</span><span><b>AADI</b><small>AUTONOMOUS CREATION ENGINE</small></span></div><span class="ae-memory" id="ae-memory"><i></i><span>Style memory · ready</span></span></header>'
      + '<main class="ae-main"><div class="ae-intro"><div class="ae-kicker">YOUR IDEAS IN · FINISHED WORK OUT</div><h1>What should I create for you?</h1><p>Describe the outcome. Add references when useful. AADI will choose the structure and style, create the deliverable, and refine it with you.</p></div>'
      + '<section class="ae-composer" id="ae-composer"><textarea class="ae-prompt" id="ae-prompt" rows="3" placeholder="Tell AADI what you have in mind…"></textarea><div class="ae-file-chips" id="ae-files" hidden></div><div class="ae-composer-foot"><div class="ae-compose-tools"><button type="button" class="ae-tool" id="ae-attach">＋ Add references</button><button type="button" class="ae-tool" id="ae-voice">♩ Speak</button><span class="ae-small" style="color:#818a98;font-size:9px">Drop files anywhere in this prompt area</span></div><button type="button" class="ae-create" id="ae-create">Create with AADI ↗</button></div><input class="ae-hidden-input" type="file" id="ae-file-input" multiple accept="image/png,image/jpeg,image/webp,image/gif,.txt,.md,.markdown,.csv,.json,.js,.jsx,.ts,.tsx,.py,.html,.css,.xml,.yaml,.yml,.toml,.sql,.java,.kt,.c,.cpp,.h,.sh,.ps1,.bat,.ini,.log,.svg"></section>'
      + '<p class="ae-disclosure">Your prompt and selected references are sent to the AI provider configured for AADI. Reference files are not published.</p>'
      + '<div class="ae-workspace" id="ae-workspace"><div class="ae-work-top"><div><h2 id="ae-work-title">AADI workspace</h2><small id="ae-work-subtitle">AADI is preparing your deliverable.</small></div><span class="ae-small" id="ae-memory-result" style="font-size:9px;color:#9ca8ba">Personal style adapts as you work</span></div>'
      + '<div class="ae-steps" id="ae-steps"><div class="ae-step" data-step="0"><i>1</i><span>Understanding your request</span></div><div class="ae-step" data-step="1"><i>2</i><span>Reading references</span></div><div class="ae-step" data-step="2"><i>3</i><span>Creating the deliverable</span></div><div class="ae-step" data-step="3"><i>4</i><span>Preparing the preview</span></div></div>'
      + '<div class="ae-columns"><section class="ae-panel"><div class="ae-panel-head"><b>Conversation</b><small>Refine by asking AADI</small></div><div class="ae-thread" id="ae-thread"><div class="ae-empty-result">Your request and AADI’s responses will appear here.</div></div></section>'
      + '<section class="ae-panel ae-output" id="ae-output"><div class="ae-panel-head"><b>Creation preview</b><small id="ae-format-label">Waiting for your request</small></div><div class="ae-empty-result" id="ae-output-empty">Your finished work will appear here.</div><div id="ae-output-content" hidden><div class="ae-output-meta"><div><b id="ae-output-title">AADI creation</b><small id="ae-output-file">Ready to export</small></div><div class="ae-output-actions"><button type="button" id="ae-copy">Copy</button><button type="button" id="ae-export">↓ Export</button><button type="button" id="ae-print">Print / PDF</button></div></div><div class="ae-preview" id="ae-preview"></div><div class="ae-summary" id="ae-summary" hidden></div></div></section></div>'
      + '<div class="ae-status" id="ae-status" role="status" aria-live="polite"></div><div class="ae-more"><span>Continue naturally: “Make it shorter”, “Use the style in my reference”, or “Turn this into a presentation”.</span><button type="button" class="ae-tool" id="ae-new">＋ New creation</button></div></div>'
      + '</main></section>';
  };

  function status(message, error) {
    const el = document.getElementById("ae-status");
    if (!el) return;
    el.textContent = message; el.classList.add("visible"); el.classList.toggle("error", !!error);
  }
  function paintSteps(active, done) {
    const root = document.getElementById("ae-steps"); if (!root) return;
    root.querySelectorAll(".ae-step").forEach((node, i) => {
      node.classList.toggle("active", i === active);
      node.classList.toggle("done", done || i < active);
      node.querySelector("i").textContent = done || i < active ? "✓" : String(i + 1);
    });
  }
  function renderFiles() {
    const root = document.getElementById("ae-files"); if (!root) return;
    root.hidden = !state.attachments.length;
    root.innerHTML = state.attachments.map((item, index) => '<span class="ae-file-chip"><span>' + esc(item.name) + '</span><button type="button" data-remove-file="' + index + '" aria-label="Remove ' + esc(item.name) + '">×</button></span>').join("");
    root.querySelectorAll("[data-remove-file]").forEach(button => button.onclick = () => { state.attachments.splice(Number(button.dataset.removeFile), 1); renderFiles(); });
  }
  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    for (const file of files) {
      if (state.attachments.length >= 6) { status("AADI accepts up to six reference files per request.", true); break; }
      if (file.size > 2_400_000) { status(file.name + " is over the 2.4 MB per-file limit.", true); continue; }
      if (file.type.startsWith("image/") && /image\/(png|jpeg|webp|gif)/i.test(file.type)) {
        const dataUrl = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file); });
        state.attachments.push({ name: file.name, kind: "image", dataUrl, mime: file.type });
      } else if (file.type.startsWith("text/") || allowedText.test(file.name)) {
        const content = await file.text();
        state.attachments.push({ name: file.name, kind: "text", content: content.slice(0, 18000) });
      } else {
        status("AADI cannot extract text from " + file.name + " in this version. Add a text/Markdown/code file or an image reference.", true);
      }
    }
    renderFiles();
  }
  function appendThread(role, text) {
    const root = document.getElementById("ae-thread"); if (!root) return;
    const empty = root.querySelector(".ae-empty-result"); if (empty) empty.remove();
    const node = document.createElement("div"); node.className = "ae-message " + role; node.textContent = text;
    root.append(node); root.scrollTop = root.scrollHeight;
  }
  function safeFilename(name, format) {
    let base = String(name || "aadi-creation").replace(/[^a-z0-9._-]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "aadi-creation";
    const ext = ({markdown:"md",text:"txt",code:"txt",json:"json",html:"html",svg:"svg"})[format] || "txt";
    if (!/\.[a-z0-9]{1,8}$/i.test(base)) base += "." + ext;
    return base;
  }
  function renderOutput(data) {
    state.latest = data;
    const empty = document.getElementById("ae-output-empty"), output = document.getElementById("ae-output-content");
    if (!output) return;
    empty.hidden = true; output.hidden = false;
    document.getElementById("ae-output-title").textContent = data.title || "AADI creation";
    document.getElementById("ae-format-label").textContent = String(data.format || "markdown").toUpperCase() + " · READY";
    document.getElementById("ae-output-file").textContent = safeFilename(data.filename, data.format);
    document.getElementById("ae-summary").hidden = !data.summary;
    document.getElementById("ae-summary").textContent = data.summary || "";
    const preview = document.getElementById("ae-preview"); preview.replaceChildren();
    if (data.format === "html" || data.format === "svg") {
      const frame = document.createElement("iframe"); frame.setAttribute("sandbox", ""); frame.title = "AADI generated " + data.format + " preview"; frame.srcdoc = data.format === "svg" ? '<!doctype html><html><body style="margin:0;display:grid;place-items:center;min-height:100vh">' + data.content + '</body></html>' : data.content;
      preview.append(frame);
    } else {
      const pre = document.createElement("pre"); pre.textContent = data.content || ""; preview.append(pre);
    }
    output.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function exportOutput() {
    if (!state.latest) return;
    const data = state.latest, filename = safeFilename(data.filename, data.format);
    const mime = ({json:"application/json",html:"text/html",svg:"image/svg+xml",code:"text/plain",markdown:"text/markdown",text:"text/plain"})[data.format] || "text/plain";
    const url = URL.createObjectURL(new Blob([data.content], { type: mime + ";charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function printOutput() {
    if (!state.latest) return;
    const data = state.latest;
    const w = window.open("", "_blank");
    if (!w) return status("Allow pop-ups for this website to open the print view.", true);
    w.document.open();
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(data.title) + '</title><style>body{margin:32px;font:14px/1.6 system-ui;color:#17191d}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.65 ui-monospace,monospace}</style></head><body></body></html>');
    w.document.close();
    const pre = w.document.createElement("pre");
    pre.textContent = data.content || "";
    w.document.body.append(pre);
    w.focus();
    w.print();
  }
  function localMemoryKey(uid) { return "aadi.style-memory." + (uid || "browser"); }
  async function getAadiCallable() {
    const [configModule, appSdk, authSdk, functionsSdk] = await Promise.all([
      import("./config.js"),
      import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.4.0/firebase-functions.js")
    ]);
    const config = configModule.AADI_CONFIG.firebase;
    const appName = "AADI_Autonomous_Creation";
    const app = appSdk.getApps().find(item => item.name === appName) || appSdk.initializeApp(config, appName);
    const auth = authSdk.getAuth(app);
    if (!auth.currentUser) await authSdk.signInAnonymously(auth);
    state.uid = auth.currentUser.uid;
    try { state.styleMemory = localStorage.getItem(localMemoryKey(state.uid)) || state.styleMemory || ""; } catch (_) {}
    const functions = functionsSdk.getFunctions(app, "asia-south1");
    return functionsSdk.httpsCallable(functions, "aadiCreate", { timeout: 120000 });
  }
  function explainError(error) {
    const code = String(error && error.code || "");
    const message = String(error && error.message || "");
    if (code.includes("operation-not-allowed") || code.includes("auth/admin-restricted-operation")) return "Enable Anonymous sign-in in Firebase Authentication → Sign-in method, then retry.";
    if (code.endsWith("/not-found") || code === "functions/not-found") return "AADI's AI backend is not deployed yet. Deploy the aadiCreate Firebase function first.";
    if (code.endsWith("/unauthenticated") || code === "functions/unauthenticated") return "AADI could not establish your browser profile. Enable Anonymous sign-in in Firebase Authentication.";
    if (code.endsWith("/failed-precondition") || code === "functions/failed-precondition") return message.replace(/^FirebaseError:\s*/i, "");
    if (code.endsWith("/resource-exhausted") || code === "functions/resource-exhausted") return message || "The AI provider limit has been reached. Try again later.";
    if (code.endsWith("/unavailable") || code === "functions/unavailable") return message || "AADI cannot reach its AI service right now.";
    return message || "AADI could not complete this request. Check the Firebase function deployment and try again.";
  }
  async function create() {
    const promptEl = document.getElementById("ae-prompt");
    const prompt = (promptEl.value || "").trim();
    if (!prompt || state.busy) { if (!prompt) status("Tell AADI what you want created."); return; }
    state.busy = true;
    const button = document.getElementById("ae-create"), workspace = document.getElementById("ae-workspace");
    button.disabled = true; button.textContent = "AADI is creating…";
    workspace.classList.add("visible");
    document.getElementById("ae-work-title").textContent = "AADI is creating";
    document.getElementById("ae-work-subtitle").textContent = "Reading your request and preparing the deliverable.";
    document.getElementById("ae-output-empty").hidden = false;
    document.getElementById("ae-output-content").hidden = true;
    status("Starting AADI's creation pipeline…"); paintSteps(0, false);
    appendThread("user", prompt);
    const referenceText = state.attachments.filter(x => x.kind === "text").map(x => "FILE: " + x.name + "\n" + x.content).join("\n\n").slice(0, 42000);
    const images = state.attachments.filter(x => x.kind === "image").slice(0, 3).map(x => ({ name: x.name, dataUrl: x.dataUrl }));
    const currentHistory = state.conversation.slice(-8);
    const sendBtn = button;
    try {
      document.getElementById("ae-work-subtitle").textContent = "Understanding your request and reference material.";
      await new Promise(resolve => requestAnimationFrame(resolve));
      paintSteps(1, false);
      document.getElementById("ae-work-subtitle").textContent = "Structuring the output around your request.";
      await new Promise(resolve => requestAnimationFrame(resolve));
      paintSteps(2, false);
      document.getElementById("ae-work-subtitle").textContent = "Generating the deliverable with the configured AI model.";
      const callable = await getAadiCallable();
      const result = await callable({
        prompt,
        history: currentHistory,
        referenceText,
        images,
        styleMemory: state.styleMemory
      });
      const data = result.data || {};
      if (!data.content) throw new Error("AADI's AI service returned no finished deliverable.");
      const answerSummary = data.summary ? data.summary + "\n\n" : "";
      state.conversation.push({ role: "user", content: prompt }, { role: "assistant", content: answerSummary + data.content });
      state.conversation = state.conversation.slice(-16);
      state.styleMemory = data.styleMemory || state.styleMemory;
      state.memoryMode = data.memoryMode || "browser";
      try { if (state.uid && state.styleMemory) localStorage.setItem(localMemoryKey(state.uid), state.styleMemory); } catch (_) {}
      const memoryText = data.memorySaved ? "Profile style memory saved" : "Browser style memory active";
      const memory = document.getElementById("ae-memory"); memory.querySelector("span").textContent = "Style memory · " + (data.memorySaved ? "profile" : "browser");
      document.getElementById("ae-memory-result").textContent = memoryText;
      paintSteps(3, true);
      document.getElementById("ae-work-title").textContent = "Your creation is ready";
      document.getElementById("ae-work-subtitle").textContent = "Refine it in the same conversation or export the deliverable.";
      renderOutput(data);
      appendThread("assistant", (data.summary ? data.summary + "\n\n" : "") + data.title + " · " + data.format.toUpperCase());
      status("AADI created the deliverable. You can refine it with another natural-language instruction.");
      promptEl.value = ""; state.attachments = []; renderFiles();
    } catch (error) {
      paintSteps(2, false);
      const message = explainError(error);
      document.getElementById("ae-work-title").textContent = "AADI needs a connection";
      document.getElementById("ae-work-subtitle").textContent = "Your request remains here. Check the service setup and retry.";
      status(message, true);
      appendThread("assistant", message);
    } finally {
      state.busy = false; sendBtn.disabled = false; sendBtn.textContent = "Create with AADI ↗";
    }
  }
  function init() {
    const root = document.getElementById("aadi-engine"); if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    const $ = id => root.querySelector("#" + id);
    const prompt = $("ae-prompt"), fileInput = $("ae-file-input"), composer = $("ae-composer");
    try {
      state.styleMemory = localStorage.getItem(localMemoryKey(state.uid)) || "";
      if (state.styleMemory) $("ae-memory").querySelector("span").textContent = "Style memory · browser";
    } catch (_) {}
    $("ae-attach").onclick = () => fileInput.click();
    fileInput.onchange = async () => { await addFiles(fileInput.files); fileInput.value = ""; };
    $("ae-create").onclick = create;
    prompt.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); create(); } };
    composer.ondragover = e => { e.preventDefault(); composer.classList.add("dragging"); };
    composer.ondragleave = e => { if (!composer.contains(e.relatedTarget)) composer.classList.remove("dragging"); };
    composer.ondrop = async e => { e.preventDefault(); composer.classList.remove("dragging"); await addFiles(e.dataTransfer.files); };
    $("ae-copy").onclick = async () => { if (!state.latest) return; try { await navigator.clipboard.writeText(state.latest.content); status("Deliverable copied to clipboard."); } catch (_) { status("Clipboard access was blocked by the browser.", true); } };
    $("ae-export").onclick = exportOutput;
    $("ae-print").onclick = printOutput;
    $("ae-new").onclick = () => { if (state.busy) return; state.conversation = []; state.latest = null; state.attachments = []; prompt.value = ""; renderFiles(); $("ae-thread").innerHTML = '<div class="ae-empty-result">Your request and AADI’s responses will appear here.</div>'; $("ae-output-content").hidden = true; $("ae-output-empty").hidden = false; $("ae-format-label").textContent = "Waiting for your request"; $("ae-workspace").classList.remove("visible"); $("ae-status").classList.remove("visible","error"); };
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) $("ae-voice").disabled = true;
    else {
      $("ae-voice").onclick = () => {
        if (state.recognizer && state.voiceOn) { state.recognizer.stop(); return; }
        const recognition = new Speech(); state.recognizer = recognition; recognition.lang = navigator.language || "en-IN"; recognition.interimResults = true; recognition.continuous = false;
        recognition.onstart = () => { state.voiceOn = true; $("ae-voice").classList.add("ae-voice-active"); $("ae-voice").textContent = "Listening…"; };
        recognition.onresult = event => { let text = ""; for (let i = event.resultIndex; i < event.results.length; i++) text += event.results[i][0].transcript; prompt.value = text; };
        recognition.onerror = () => status("Voice input was unavailable. Check microphone permission or type your request.", true);
        recognition.onend = () => { state.voiceOn = false; $("ae-voice").classList.remove("ae-voice-active"); $("ae-voice").textContent = "♩ Speak"; };
        recognition.start();
      };
    }
  }
  const previousRender = renderPage;
  renderPage = function (page) {
    previousRender(page);
    if (page === "creator" && !isOwner()) init();
  };
})();