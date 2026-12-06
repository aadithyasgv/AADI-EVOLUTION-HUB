/* Owner password authentication is checked by Firebase Cloud Functions.
   The password never lives in this website's JavaScript or GitHub. */
async function aadiHandleOwnerSubmit(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  const error = $('#owner-password-error');
  const submit = $('#owner-gate-submit');
  const password = $('#owner-password').value;
  submit.disabled = true;
  submit.textContent = 'Verifying Owner password…';
  error.textContent = '';
  try {
    if (!password) throw new Error('Enter your AADI Owner password.');
    const firebaseFiles = await import('./firebase-files.js');
    const user = await firebaseFiles.signInOwnerWithPassword(password);
    const tokenResult = await user.getIdTokenResult(true);
    if (tokenResult.claims.owner !== true && tokenResult.claims.role !== 'owner') {
      await firebaseFiles.signOutOwner();
      throw new Error('This account is not authorised as the AADI Owner.');
    }
    $('#owner-password').value = '';
    state.ownerAuthenticated = true;
    state.portal = 'owner';
    state.demo = false;
    state.demoRole = 'owner';
    state.session = {
      isOwner: true,
      demo: false,
      firebaseVerified: true,
      claims: tokenResult.claims,
      user: user
    };
    state.profile = {};
    state.page = 'overview';
    closeOwnerGate();
    showWorkspace();
    $('#connection-label').textContent = 'FIREBASE-VERIFIED OWNER SESSION';
    toast('Owner dashboard unlocked.');
  } catch (err) {
    error.textContent = err.message || 'Owner sign-in failed. Check the password and Firebase setup.';
    $('#owner-password').select();
  } finally {
    submit.disabled = false;
    submit.textContent = 'Unlock Owner Portal';
  }
}
$('#owner-password-form').addEventListener('submit', aadiHandleOwnerSubmit, true);

async function aadiSignOutOwnerFirebase() {
  try {
    const firebaseFiles = await import('./firebase-files.js');
    await firebaseFiles.signOutOwner();
  } catch (_) {}
}
$('#signOut').addEventListener('click', aadiSignOutOwnerFirebase);
const aadiUserPortalButton = document.querySelector('[data-enter-portal="user"]');
if (aadiUserPortalButton) {
  aadiUserPortalButton.addEventListener('click', aadiSignOutOwnerFirebase);
}

if (document.body.dataset.portal === 'owner' || location.pathname.split('/').filter(Boolean).includes('owner')) {
  $('#portal-selection').classList.add('hidden');
  openOwnerGate();
}
