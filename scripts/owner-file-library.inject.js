/* AADI GitHub Release Link Manager.
   GitHub Releases hosts the files; this website only publishes the release URL. */
const AADI_DEFAULT_RELEASE_URL = 'https://github.com/aadithyasgv/AADI-1.0/releases/tag/v1.0.0';
const AADI_RELEASE_MANIFEST = new URL('../release.json', import.meta.url).href;

ownerNav[2][1].push(['releaseLink', '↗', 'Download Link Manager']);
titles.releaseLink = ['Download Link Manager', 'Manage the release link shown in User Downloads'];

async function aadiGetReleaseLink() {
  const response = await fetch(AADI_RELEASE_MANIFEST + '?v=' + Date.now(), { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load the published AADI release link.');
  const data = await response.json();
  return {
    url: String(data.url || AADI_DEFAULT_RELEASE_URL),
    title: String(data.title || 'AADI — Latest Release'),
    updatedAt: String(data.updatedAt || '')
  };
}

function aadiIsGitHubReleaseUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'github.com'
      && /^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/releases\/(tag|download)\//.test(url.pathname);
  } catch (_) { return false; }
}

ownerPages.releaseLink = function () {
  return pageHeader('OWNER / RELEASE OPERATIONS / PUBLISHING', 'Download Link Manager',
    'Update the GitHub Release URL displayed to everyone in User Portal → Downloads & Updates.')
    + '<div class="card"><div class="card-head"><h3 class="card-title">Published AADI release</h3><span class="tag green">Owner only</span></div>'
    + '<div class="field"><label for="aadi-release-url">GitHub Release URL</label><input class="text-input" id="aadi-release-url" type="url" maxlength="1000" placeholder="https://github.com/owner/repository/releases/tag/version" required></div>'
    + '<div class="pill-row" style="margin-top:15px"><button class="btn btn-primary" id="aadi-release-save" type="button">Save / Update Link</button><button class="btn btn-secondary" id="aadi-release-refresh" type="button">Reload Current Link</button></div>'
    + '<p id="aadi-release-status" class="status-line" role="status" aria-live="polite">Loading current published link…</p>'
    + '<p class="tiny muted">Upload your APK or other files to GitHub Releases yourself, then paste the release page URL here. The website does not upload, store or delete files.</p></div>';
};

const aadiOriginalUserDownloads = userPages.downloads;
userPages.downloads = function () {
  return aadiOriginalUserDownloads()
    + '<div class="card" style="margin-top:15px"><div class="card-head"><h3 class="card-title">AADI Downloads</h3><span class="tag green">Official release</span></div>'
    + '<p class="status-line" id="aadi-user-release-status">Loading the latest AADI release…</p>'
    + '<div id="aadi-user-release-link"></div></div>';
};

async function aadiRenderUserRelease() {
  const status = $('#aadi-user-release-status');
  const target = $('#aadi-user-release-link');
  if (!status || !target) return;
  try {
    const release = await aadiGetReleaseLink();
    status.textContent = release.title + (release.updatedAt ? ' · Updated ' + new Date(release.updatedAt).toLocaleDateString() : '');
    target.innerHTML = '<a class="btn btn-primary" href="' + esc(release.url) + '" target="_blank" rel="noopener noreferrer">Open GitHub Release & Download ↗</a>';
  } catch (error) {
    status.textContent = error.message || 'The release link is temporarily unavailable.';
  }
}

async function aadiBindReleaseManager() {
  const input = $('#aadi-release-url');
  const status = $('#aadi-release-status');
  const save = $('#aadi-release-save');
  const refresh = $('#aadi-release-refresh');
  if (!input || !status || !save || !refresh) return;

  async function load() {
    status.textContent = 'Loading current published link…';
    try {
      const release = await aadiGetReleaseLink();
      input.value = release.url;
      status.textContent = 'Current link is live for all visitors.';
    } catch (error) {
      input.value = AADI_DEFAULT_RELEASE_URL;
      status.textContent = error.message || 'Could not load current link.';
    }
  }
  refresh.onclick = load;
  save.onclick = async function () {
    const url = input.value.trim();
    if (!aadiIsGitHubReleaseUrl(url)) {
      status.textContent = 'Enter a valid https://github.com/.../releases/tag/... or /download/... URL.';
      return;
    }
    save.disabled = true;
    status.textContent = 'Saving the new release link to GitHub…';
    try {
      const library = await import('./firebase-files.js');
      await library.updatePublishedReleaseLink(url);
      status.textContent = 'Saved. The new link is now published for all User Portal visitors.';
      toast('AADI download link updated.');
    } catch (error) {
      status.textContent = 'Could not publish the link: ' + (error.message || 'Publishing service unavailable.');
      toast('Release link was not changed.');
    } finally {
      save.disabled = false;
    }
  };
  await load();
}

const aadiPreviousBindOwner = bindOwner;
bindOwner = function (page) {
  aadiPreviousBindOwner(page);
  if (page === 'releaseLink') aadiBindReleaseManager();
};

const aadiPreviousBindPage = bindPage;
bindPage = function (page) {
  aadiPreviousBindPage(page);
  if (page === 'downloads' && !isOwner()) aadiRenderUserRelease();
};
