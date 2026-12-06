/* Appended to the existing AADI dashboard by deploy-pages.yml. */
const AADI_FILES_API = 'https://api.github.com/repos/aadithyasgv/AADI-EVOLUTION-HUB';
const AADI_FILE_TAG_PREFIX = 'aadi-file-';
let aadiPublishToken = '';

ownerNav[2][1].push(['files', '▤', 'File Library']);
titles.files = ['File Library', 'Publish files for the AADI User Portal'];
ownerPages.files = function () {
  return pageHeader('OWNER / RELEASE OPERATIONS / FILE LIBRARY', 'File Library',
    'Upload a file once. Published files appear in the existing User Portal Downloads section as read-only downloads.')
    + '<div class="card"><div class="card-head"><h3 class="card-title">Publish a file for users</h3><span class="tag green">Owner only</span></div>'
    + '<form id="aadi-owner-file-form"><div class="form-grid">'
    + '<div class="field full"><label for="aadi-file-token">GitHub publishing token</label><input class="text-input" id="aadi-file-token" type="password" autocomplete="off" placeholder="Fine-grained token · Contents read/write" required><p class="tiny muted">Create a fine-grained token limited to this repository with Contents: Read and write. It remains in tab memory only and is cleared when you sign out.</p></div>'
    + '<div class="field"><label for="aadi-file-title">File title</label><input class="text-input" id="aadi-file-title" maxlength="100" placeholder="AADI Android build 1.0" required></div>'
    + '<div class="field"><label for="aadi-file-input">Choose file</label><input class="text-input" id="aadi-file-input" type="file" required><p class="tiny muted" id="aadi-file-size">Any file type · maximum 2 GB.</p></div>'
    + '<div class="field full"><label for="aadi-file-notes">Description / notes (optional)</label><textarea class="text-input" id="aadi-file-notes" maxlength="5000" placeholder="Tell users what this file contains."></textarea></div></div>'
    + '<div class="pill-row" style="margin-top:15px"><button class="btn btn-primary" id="aadi-file-publish" type="submit">Upload and publish file</button><button class="btn btn-secondary" id="aadi-file-refresh" type="button">Refresh published files</button></div>'
    + '<div id="aadi-file-status" class="status-line" role="status" aria-live="polite" style="margin-top:12px"></div>'
    + '<p class="tiny muted">Published files are public so that User Portal visitors can download them. This section has no edit or delete actions.</p></form></div>'
    + '<div class="card" style="margin-top:15px"><div class="card-head"><h3 class="card-title">Published files</h3><span class="tag">Read-only</span></div><div id="aadi-owner-published-files" class="status-line">Loading published files…</div></div>';
};

const aadiUserDownloadsOriginal = userPages.downloads;
userPages.downloads = function () {
  return aadiUserDownloadsOriginal()
    + '<div class="card" style="margin-top:15px"><div class="card-head"><h3 class="card-title">Files shared by AADI</h3><span class="tag green">View & download only</span></div><p class="status-line">Files published by the AADI owner appear here. There are no upload, edit or remove controls.</p><div id="aadi-user-published-files" class="status-line">Loading published files…</div></div>';
};

function aadiFileSize(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return n + ' B';
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
  return (n / 1073741824).toFixed(2) + ' GB';
}
function aadiFileHeaders(token) {
  const h = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  if (token) h.Authorization = 'Bearer ' + token;
  return h;
}
async function aadiFileJson(response) {
  let data = {};
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(data.message || ('GitHub HTTP ' + response.status));
  return data;
}
async function aadiFileReleases() {
  const r = await fetch(AADI_FILES_API + '/releases?per_page=100', {
    headers: aadiFileHeaders(''), cache: 'no-store'
  });
  const data = await aadiFileJson(r);
  return (Array.isArray(data) ? data : []).filter(function (release) {
    return !release.draft && !release.prerelease
      && String(release.tag_name || '').startsWith(AADI_FILE_TAG_PREFIX)
      && Array.isArray(release.assets) && release.assets.length;
  });
}
function aadiRenderFiles(target) {
  if (!target) return;
  target.textContent = 'Loading published files…';
  aadiFileReleases().then(function (releases) {
    if (!releases.length) {
      target.innerHTML = '<div class="empty-state">No files have been published yet.</div>';
      return;
    }
    target.innerHTML = releases.map(function (release) {
      const assets = release.assets.map(function (asset) {
        return '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--line,#26384d)">'
          + '<div><strong>' + esc(asset.name) + '</strong><div class="tiny muted">' + esc(aadiFileSize(asset.size)) + '</div></div>'
          + '<a class="btn btn-secondary" href="' + esc(asset.browser_download_url) + '" target="_blank" rel="noopener noreferrer" download>Download file ↓</a></div>';
      }).join('');
      return '<section style="padding:12px 0;border-bottom:1px solid var(--line,#26384d)"><div class="card-head"><strong>'
        + esc(release.name || release.tag_name) + '</strong><span class="tag">'
        + esc(release.published_at ? new Date(release.published_at).toLocaleDateString() : 'Published')
        + '</span></div>' + (release.body ? '<p class="status-line">' + esc(release.body) + '</p>' : '') + assets + '</section>';
    }).join('');
  }).catch(function (e) { target.textContent = 'Unable to load published files: ' + e.message; });
}
function aadiBindFileLibrary() {
  const form = $('#aadi-owner-file-form');
  if (!form) return;
  const token = $('#aadi-file-token');
  const file = $('#aadi-file-input');
  const status = $('#aadi-file-status');
  const button = $('#aadi-file-publish');
  if (aadiPublishToken) token.value = aadiPublishToken;
  token.oninput = function () { aadiPublishToken = token.value.trim(); };
  $('#aadi-file-refresh').onclick = function () { aadiRenderFiles($('#aadi-owner-published-files')); };
  file.onchange = function () {
    const f = file.files && file.files[0];
    $('#aadi-file-size').textContent = f ? f.name + ' · ' + aadiFileSize(f.size) : 'Any file type · maximum 2 GB.';
  };
  aadiRenderFiles($('#aadi-owner-published-files'));
  form.onsubmit = async function (event) {
    event.preventDefault();
    const accessToken = token.value.trim();
    const selected = file.files && file.files[0];
    const title = $('#aadi-file-title').value.trim();
    if (!accessToken || !selected || !title) { toast('Enter the publishing token, file title and choose a file.'); return; }
    if (!selected.size || selected.size > 2 * 1024 * 1024 * 1024) { toast('Choose a non-empty file up to 2 GB.'); return; }
    aadiPublishToken = accessToken;
    button.disabled = true;
    status.textContent = 'Creating release…';
    let release = null;
    try {
      const created = await fetch(AADI_FILES_API + '/releases', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, aadiFileHeaders(accessToken)),
        body: JSON.stringify({
          tag_name: AADI_FILE_TAG_PREFIX + Date.now(),
          name: title,
          body: $('#aadi-file-notes').value.trim() || 'Shared by the AADI owner.',
          draft: true,
          prerelease: false,
          target_commitish: 'main'
        })
      });
      release = await aadiFileJson(created);
      status.textContent = 'Uploading ' + selected.name + ' (' + aadiFileSize(selected.size) + ')…';
      const uploadUrl = String(release.upload_url || '').replace(/\{\?name,label\}$/, '') + '?name=' + encodeURIComponent(selected.name);
      const uploaded = await fetch(uploadUrl, {
        method: 'POST',
        headers: Object.assign({}, aadiFileHeaders(accessToken), { 'Content-Type': selected.type || 'application/octet-stream' }),
        body: selected
      });
      await aadiFileJson(uploaded);
      status.textContent = 'Publishing file…';
      const published = await fetch(AADI_FILES_API + '/releases/' + release.id, {
        method: 'PATCH',
        headers: Object.assign({ 'Content-Type': 'application/json' }, aadiFileHeaders(accessToken)),
        body: JSON.stringify({ draft: false, prerelease: false, make_latest: 'false' })
      });
      await aadiFileJson(published);
      status.textContent = 'Published. The file is now available in the User Portal Downloads section.';
      toast('File published for AADI users.');
      form.reset();
      token.value = aadiPublishToken;
      $('#aadi-file-size').textContent = 'Any file type · maximum 2 GB.';
      aadiRenderFiles($('#aadi-owner-published-files'));
    } catch (e) {
      status.textContent = 'Upload failed: ' + e.message + (release ? ' A draft release may remain in GitHub Releases.' : '');
      toast('File upload failed.');
    } finally { button.disabled = false; }
  };
}
const aadiPreviousBindOwner = bindOwner;
bindOwner = function (page) {
  aadiPreviousBindOwner(page);
  if (page === 'files') aadiBindFileLibrary();
};
$('#signOut').addEventListener('click', function () { aadiPublishToken = ''; });
