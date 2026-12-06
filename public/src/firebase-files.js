import { AADI_CONFIG } from './config.js';

const config = AADI_CONFIG.firebase || {};
const required = ['apiKey', 'projectId'];
const missing = required.filter(function (key) { return !String(config[key] || '').trim(); });
if (missing.length) {
  throw new Error('AADI Owner authentication is not configured: ' + missing.join(', '));
}

const [appSdk, authSdk, functionsSdk] = await Promise.all([
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js'),
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-functions.js')
]);

const appConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain || (config.projectId + '.firebaseapp.com'),
  projectId: config.projectId,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId,
  measurementId: config.measurementId
};
const appName = 'AADIFileLibrary';
const app = appSdk.getApps().find(function (item) { return item.name === appName; })
  || appSdk.initializeApp(appConfig, appName);
const auth = authSdk.getAuth(app);
const functions = functionsSdk.getFunctions(app, 'asia-south1');

export async function signInOwnerWithPassword(password) {
  const callable = functionsSdk.httpsCallable(functions, 'ownerLogin');
  let response;
  try {
    response = await callable({ password: String(password || '') });
  } catch (error) {
    const code = String(error && error.code || '');
    const message = String(error && error.message || '');
    if (code.endsWith('/not-found') || code === 'functions/not-found') {
      throw new Error('AADI Owner sign-in is not deployed yet. Deploy the Firebase ownerLogin function from firebase-file-library, then try again.');
    }
    if (code.endsWith('/unauthenticated') || code === 'functions/unauthenticated') {
      throw new Error('Incorrect AADI Owner password.');
    }
    if (code.endsWith('/permission-denied') || code === 'functions/permission-denied') {
      throw new Error(message || 'Firebase denied Owner access. Check the AADI Owner account permissions.');
    }
    if (code.endsWith('/failed-precondition') || code === 'functions/failed-precondition') {
      throw new Error(message || 'AADI Owner sign-in is not fully configured in Firebase.');
    }
    if (code.endsWith('/internal') || code === 'functions/internal' || message.toLowerCase().includes('internal')) {
      throw new Error('Firebase could not complete Owner verification. The ownerLogin Cloud Function may be missing, undeployed, or failing on the server. Deploy/check the function in Firebase Console → Functions. (Firebase code: ' + (code || 'internal') + ')');
    }
    throw new Error(message || 'Owner sign-in failed. Firebase code: ' + (code || 'unknown'));
  }
  const customToken = response && response.data && response.data.customToken;
  if (!customToken) throw new Error('The Owner authentication service returned no sign-in token.');
  const credential = await authSdk.signInWithCustomToken(auth, customToken);
  const token = await authSdk.getIdTokenResult(credential.user, true);
  if (token.claims.owner !== true && token.claims.role !== 'owner') {
    await authSdk.signOut(auth);
    throw new Error('This Firebase account does not have AADI Owner permissions.');
  }
  return credential.user;
}

export async function signOutOwner() {
  await authSdk.signOut(auth);
}

export async function updatePublishedReleaseLink(url) {
  const user = auth.currentUser;
  if (!user) throw new Error('Owner sign-in has expired. Sign in again.');
  const token = await authSdk.getIdTokenResult(user, true);
  if (token.claims.owner !== true && token.claims.role !== 'owner') {
    throw new Error('Owner permission is required to update the release link.');
  }
  const callable = functionsSdk.httpsCallable(functions, 'updateReleaseLink');
  const response = await callable({ url: String(url || '') });
  if (!response || !response.data || response.data.success !== true) {
    throw new Error('The GitHub publishing service did not confirm the update.');
  }
  return response.data;
}
