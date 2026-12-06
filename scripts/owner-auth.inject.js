/* AADI Owner Portal password gate.
   This static-site check is a convenience gate, not server-side authorization. */
async function aadiHandleOwnerSubmit(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  const error = $('#owner-password-error');
  const submit = $('#owner-gate-submit');
  const password = $('#owner-password').value;
  submit.disabled = true;
  submit.textContent = 'Checking password…';
  error.textContent = '';
  try {
    if (!password) throw new Error('Enter your AADI Owner password.');
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
    );
    const salt = Uint8Array.from('04c26cba5aae90a1a8f5975286d0ad78'.match(/../g), function (v) {
      return parseInt(v, 16);
    });
    const bits = await crypto.subtle.deriveBits({
      name: 'PBKDF2', salt: salt, iterations: 600000, hash: 'SHA-256'
    }, key, 256);
    const actual = Array.from(new Uint8Array(bits)).map(function (v) {
      return v.toString(16).padStart(2, '0');
    }).join('');
    const expected = '5a06e83fb148b9fd3e44cbffb8630d5943ba380046b70b9a681a749ea6709faa';
    if (actual !== expected) throw new Error('Incorrect AADI Owner password.');
    state.ownerAuthenticated = true;
    state.portal = 'owner';
    state.demo = true;
    state.demoRole = 'owner';
    state.session = {
      isOwner: true,
      demo: true,
      localPasswordGate: true,
      user: { uid: 'local-owner', displayName: 'AADI Owner', email: 'Owner Portal', photoURL: '' }
    };
    $('#owner-password').value = '';
    state.profile = {};
    state.page = 'overview';
    closeOwnerGate();
    showWorkspace();
    $('#connection-label').textContent = 'OWNER PASSWORD UNLOCKED';
    toast('Owner dashboard opened.');
  } catch (err) {
    error.textContent = err.message || 'Unable to verify the Owner password.';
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
