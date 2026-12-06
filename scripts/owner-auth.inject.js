/* AADI Owner gate — client-side convenience only.
   IMPORTANT: This password is visible to anyone who can inspect the public website source.
   The SHA-256 verifier below is configured in this repository.
   Do not use this for confidential data or sensitive actions. */
const AADI_OWNER_PASSWORD_SHA256 = 'b6a311fe3fa4dfd535421635b394e0ba5df32554cc128d875ca20678340ec86d';

async function aadiHandleOwnerSubmit(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  const error = $('#owner-password-error');
  const submit = $('#owner-gate-submit');
  const password = $('#owner-password').value;
  submit.disabled = true;
  submit.textContent = 'Checking Owner password…';
  error.textContent = '';
  try {
    const passwordBytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', passwordBytes);
    const suppliedHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (suppliedHash !== AADI_OWNER_PASSWORD_SHA256) throw new Error('Incorrect AADI Owner password.');
    $('#owner-password').value = '';
    state.ownerAuthenticated = true;
    state.portal = 'owner';
    state.demo = false;
    state.demoRole = 'owner';
    state.session = { isOwner: true, demo: false, clientPasswordGate: true };
    state.profile = {};
    state.page = 'overview';
    closeOwnerGate();
    showWorkspace();
    if (typeof aadiRenderOwnerDashboardNow === 'function') aadiRenderOwnerDashboardNow();
    else go('overview');
    $('#connection-label').textContent = 'OWNER SESSION · LOCAL PASSWORD CHECK';
    toast('Owner dashboard unlocked.');
  } catch (err) {
    error.textContent = err.message || 'Owner sign-in failed.';
    $('#owner-password').select();
  } finally {
    submit.disabled = false;
    submit.textContent = 'Unlock Owner Portal';
  }
}
$('#owner-password-form').addEventListener('submit', aadiHandleOwnerSubmit, true);

$('#signOut').addEventListener('click', function () {
  state.ownerAuthenticated = false;
  state.portal = 'user';
  state.session = null;
});
const aadiUserPortalButton = document.querySelector('[data-enter-portal="user"]');
if (aadiUserPortalButton) {
  aadiUserPortalButton.addEventListener('click', function () {
    state.ownerAuthenticated = false;
    state.session = null;
  });
}

if (document.body.dataset.portal === 'owner' || location.pathname.split('/').filter(Boolean).includes('owner')) {
  $('#portal-selection').classList.add('hidden');
  openOwnerGate();
}
