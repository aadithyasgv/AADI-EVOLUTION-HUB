/* Verify the Owner access key with GitHub and reuse it for the File Library.
   The key is kept in memory only for this browser tab. */
async function aadiHandleOwnerSubmit(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  const error = $('#owner-password-error');
  const submit = $('#owner-gate-submit');
  const accessKey = $('#owner-password').value.trim();
  submit.disabled = true;
  submit.textContent = 'Verifying owner…';
  error.textContent = '';
  try {
    if (!accessKey) throw new Error('Enter your GitHub owner access key.');
    const headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + accessKey,
      'X-GitHub-Api-Version': '2022-11-28'
    };
    const whoResponse = await fetch('https://api.github.com/user', {
      headers: headers, cache: 'no-store'
    });
    const who = await whoResponse.json().catch(function () { return {}; });
    if (!whoResponse.ok) throw new Error('GitHub rejected this access key. Check that it is valid and not expired.');
    if (String(who.login || '').toLowerCase() !== 'aadithyasgv') {
      throw new Error('This GitHub account is not the AADI repository owner.');
    }
    const repoResponse = await fetch('https://api.github.com/repos/aadithyasgv/AADI-EVOLUTION-HUB', {
      headers: headers, cache: 'no-store'
    });
    const repository = await repoResponse.json().catch(function () { return {}; });
    if (!repoResponse.ok || !(repository.permissions && (repository.permissions.admin || repository.permissions.push))) {
      throw new Error('This account does not have write access to the AADI Evolution Hub repository.');
    }
    aadiPublishToken = accessKey;
    state.ownerAuthenticated = true;
    state.portal = 'owner';
    state.demo = true;
    state.demoRole = 'owner';
    state.session = {
      isOwner: true,
      demo: true,
      githubVerified: true,
      user: { uid: 'github-' + who.id, displayName: 'AADI Owner', email: who.login + ' · GitHub', photoURL: who.avatar_url || '' }
    };
    $('#owner-password').value = '';
    state.profile = {};
    state.page = 'overview';
    closeOwnerGate();
    showWorkspace();
    $('#connection-label').textContent = 'GITHUB-VERIFIED OWNER SESSION';
    toast('Owner dashboard unlocked.');
  } catch (err) {
    error.textContent = err.message || 'Unable to verify the owner access key.';
    $('#owner-password').select();
  } finally {
    submit.disabled = false;
    submit.textContent = 'Unlock Owner Portal';
  }
}
$('#owner-password-form').addEventListener('submit', aadiHandleOwnerSubmit, true);
if (document.body.dataset.portal === 'owner' || location.pathname.split('/').filter(Boolean).includes('owner')) {
  $('#portal-selection').classList.add('hidden');
  openOwnerGate();
}
