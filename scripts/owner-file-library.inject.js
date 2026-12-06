/* AADI Owner File Library.
   Uses Firebase Storage; no GitHub token or second credential field. */
const AADI_FILE_MAX_BYTES = 2 * 1024 * 1024 * 1024;

ownerNav[2][1].push(['files', '▤', 'File Library']);
titles.files = ['File Library', 'Publish files for the AADI User Portal'];

ownerPages.files = function () {
  return pageHeader('OWNER / RELEASE OPERATIONS / FILE LIBRARY', 'File Library',
    'Upload files to AADI storage. Published files appear in the User Portal as read-only downloads.')
    + '<div class="card"><div class="card-head"><h3 class="card-title">Publish a file for users</h3><span class="tag green">Owner only</span></div>'
    + '<form id="aadi-owner-file-form"><div class="form-grid">'
    + '<div class="field"><label for="aadi-file-title">File title</label><input class="text-input" id="aadi-file-title" maxlength="150" placeholder="AADI Android build 1.0" required></div>'
    + '<div class="field"><label for="aadi-file-input">Choose file</label><input class="text-input" id="aadi-file-input" type="file" required><p class="tiny muted" id="aadi-file-size">Any file type · maximum 2 GB.</p></div>'
    + '<div class="field full"><label for="aadi-file-notes">Description / notes (optional)</label><textarea class="text-input" id="aadi-file-notes" maxlength="5000" placeholder="Tell users what this file contains."></textarea></div></div>'
    + '<div class="pill-row" style="margin-top:15px"><button class="btn btn-primary" id="aadi-file-publish" type="submit">Upload and publish file</button><button class="btn btn-secondary" id="aadi-file-refresh" type="button">Refresh published files</button></div>'
    + '<div id="aadi-file-progress-wrap" hidden style="margin-top:14px"><progress id="aadi-file-progress" max="100" value="0" style="width:100%"></progress><div id="aadi-file-status" class="status-line" role="status" aria-live="polite"></div></div>'
    + '<p class="tiny muted">Files are stored in the AADI Firebase Storage bucket. Users can view and download published files only.</p></form></div>'
    + '<div class="card" style="margin-top:15px"><div class="card-head"><h3 class="card-title">Published files</h3><span class="tag">Owner library</span></div><div id="aadi-owner-published-files" class="status-line">Loading published files…</div></div>';
};

const aadiOriginalUserDownloads = userPages.downloads;
userPages.downloads = function () {
  return aadiOriginalUserDownloads()
    + '<div class="card" style="margin-top:15px"><div class="card-head"><h3 class="card-title">Files shared by AADI</h3><span class="tag green">View & download only</span></div>'
    + '<p class="status-line">Files published by the AADI owner appear here. This is a read-only list; users cannot upload, edit or remove files.</p>'
    + '<div id="aadi-user-shared-files" class="status-line">Loading published files…</div></div>';
};

function aadiFileSize(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return n + ' B';
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
  return (n / 1073741824).toFixed(2) + ' GB';
}

function aadiFileListMarkup(files) {
  if (!files.length) return '<div class="empty-state">No files have been published yet.</div>';
  return files.map(function (file) {
    return '<section style="padding:13px 0;border-bottom:1px solid var(--line,#26384d)">'
      + '<div class="card-head"><strong>' + esc(file.title || file.fileName) + '</strong>'
      + '<span class="tag">' + esc(file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString() : 'Published') + '</span></div>'
      + (file.notes ? '<p class="status-line">' + esc(file.notes) + '</p>' : '')
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:8px">'
      + '<div><strong>' + esc(file.fileName) + '</strong><div class="tiny muted">' + esc(aadiFileSize(file.sizeBytes)) + ' · ' + esc(file.contentType) + '</div></div>'
      + '<a class="btn btn-secondary" href="' + esc(file.downloadUrl) + '" target="_blank" rel="noopener noreferrer" download>Download file ↓</a></div></section>';
  }).join('');
}

async function aadiRenderSharedFiles(target) {
  if (!target) return;
  target.textContent = 'Loading published files…';
  try {
    const library = await import('./firebase-files.js');
    const files = await library.listSharedFiles();
    target.innerHTML = aadiFileListMarkup(files);
  } catch (error) {
    target.textContent = 'AADI file storage is not available yet: ' + (error.message || 'Please try again later.');
  }
}

function aadiBindOwnerFileLibrary() {
  const form = $('#aadi-owner-file-form');
  if (!form) return;
  const fileInput = $('#aadi-file-input');
  const titleInput = $('#aadi-file-title');
  const notesInput = $('#aadi-file-notes');
  const button = $('#aadi-file-publish');
  const progressWrap = $('#aadi-file-progress-wrap');
  const progress = $('#aadi-file-progress');
  const status = $('#aadi-file-status');

  $('#aadi-file-refresh').onclick = function () {
    aadiRenderSharedFiles($('#aadi-owner-published-files'));
  };
  fileInput.onchange = function () {
    const file = fileInput.files && fileInput.files[0];
    $('#aadi-file-size').textContent = file
      ? file.name + ' · ' + aadiFileSize(file.size)
      : 'Any file type · maximum 2 GB.';
  };

  aadiRenderSharedFiles($('#aadi-owner-published-files'));
  form.onsubmit = async function (event) {
    event.preventDefault();
    const file = fileInput.files && fileInput.files[0];
    const title = titleInput.value.trim();
    if (!file || !title) { toast('Enter a file title and choose a file.'); return; }
    if (!file.size || file.size > AADI_FILE_MAX_BYTES) {
      toast('Choose a non-empty file up to 2 GB.');
      return;
    }

    button.disabled = true;
    progressWrap.hidden = false;
    progress.value = 0;
    status.textContent = 'Preparing secure Firebase upload…';
    try {
      const library = await import('./firebase-files.js');
      status.textContent = 'Uploading ' + file.name + '…';
      const uploaded = await library.uploadSharedFile(
        file,
        title,
        notesInput.value.trim(),
        function (transferred, total) {
          progress.value = total > 0 ? Math.round((transferred / total) * 100) : 0;
          status.textContent = 'Uploading ' + file.name + ' · ' + progress.value + '%';
        }
      );
      progress.value = 100;
      status.textContent = 'Published successfully. The file is now visible in User Portal → Downloads & Updates.';
      toast('File published for AADI users.');
      form.reset();
      $('#aadi-file-size').textContent = 'Any file type · maximum 2 GB.';
      await aadiRenderSharedFiles($('#aadi-owner-published-files'));
    } catch (error) {
      status.textContent = 'Upload failed: ' + (error.message || 'Unknown Firebase error.');
      toast('File upload failed.');
    } finally {
      button.disabled = false;
    }
  };
}

const aadiPreviousBindOwner = bindOwner;
bindOwner = function (page) {
  aadiPreviousBindOwner(page);
  if (page === 'files') aadiBindOwnerFileLibrary();
};

const aadiPreviousBindPage = bindPage;
bindPage = function (page) {
  aadiPreviousBindPage(page);
  if (page === 'downloads' && !isOwner()) {
    aadiRenderSharedFiles($('#aadi-user-shared-files'));
  }
};
