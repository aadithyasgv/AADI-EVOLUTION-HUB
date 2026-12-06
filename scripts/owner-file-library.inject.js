/* AADI GitHub Release Link Manager.
   GitHub Pages serves public/release.json. Updating it is done through GitHub's web editor,
   so no Firebase, paid backend, or exposed GitHub token is required. */
const AADI_DEFAULT_RELEASE_URL = 'https://github.com/aadithyasgv/AADI-1.0/releases/tag/v1.0.0';
const AADI_RELEASE_MANIFEST = new URL('../release.json', import.meta.url).href;
const AADI_RELEASE_EDIT_URL = 'https://github.com/aadithyasgv/AADI-EVOLUTION-HUB/edit/main/public/release.json';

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
    + '<div class="card"><div class="card-head"><h3 class="card-title">Published AADI release</h3><span class="tag green">Owner portal</span></div>'
    + '<div class="field"><label for="aadi-release-url">GitHub Release URL</label><input class="text-input" id="aadi-release-url" type="url" maxlength="1000" placeholder="https://github.com/owner/repository/releases/tag/version" required></div>'
    + '<div class="pill-row" style="margin-top:15px"><button class="btn btn-primary" id="aadi-release-save" type="button">Prepare Update</button><button class="btn btn-secondary" id="aadi-release-refresh" type="button">Reload Current Link</button></div>'
    + '<p id="aadi-release-status" class="status-line" role="status" aria-live="polite">Loading current published link…</p>'
    + '<p class="tiny muted">Prepare Update copies the updated release.json content and opens its GitHub editor. Paste, commit, and the User Portal will show the new link. No GitHub token is stored in this website.</p></div>';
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
      status.textContent = 'Enter a valid GitHub Releases URL.';
      return;
    }
    const manifest = {
      title: 'AADI — Latest Release',
      url: url,
      updatedAt: new Date().toISOString()
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(manifest, null, 2));
      status.textContent = 'Updated release.json copied. GitHub editor opened — paste the content and commit the change.';
    } catch (_) {
      status.textContent = 'GitHub editor opened. Replace the JSON with the updated release details, then commit.';
    }
    window.open(AADI_RELEASE_EDIT_URL, '_blank', 'noopener');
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
