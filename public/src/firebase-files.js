import { AADI_CONFIG } from './config.js';

const config = AADI_CONFIG.firebase || {};
const required = ['apiKey', 'projectId', 'storageBucket'];
const missing = required.filter(function (key) { return !String(config[key] || '').trim(); });
if (missing.length) {
  throw new Error('AADI Firebase file storage is not configured: ' + missing.join(', '));
}

const [appSdk, authSdk, functionsSdk, storageSdk] = await Promise.all([
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js'),
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-functions.js'),
  import('https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js')
]);

// The site uses the existing Android Firebase project identifiers. App ID is
// not needed by the Auth/Storage flows used here; no Android app ID is copied
// into a Web App appId field.
const appConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain || (config.projectId + '.firebaseapp.com'),
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId,
  measurementId: config.measurementId
};
const appName = 'AADIFileLibrary';
const app = appSdk.getApps().find(function (item) { return item.name === appName; })
  || appSdk.initializeApp(appConfig, appName);
const auth = authSdk.getAuth(app);
const functions = functionsSdk.getFunctions(app, 'asia-south1');
const storage = storageSdk.getStorage(app);
const sharedFilesRef = storageSdk.ref(storage, 'shared-files');

export async function signInOwnerWithPassword(password) {
  const callable = functionsSdk.httpsCallable(functions, 'ownerLogin');
  const response = await callable({ password: String(password || '') });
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

export async function listSharedFiles() {
  const result = await storageSdk.listAll(sharedFilesRef);
  const files = await Promise.all(result.items.map(async function (item) {
    const metadata = await storageSdk.getMetadata(item);
    const url = await storageSdk.getDownloadURL(item);
    const custom = metadata.customMetadata || {};
    return {
      id: item.fullPath,
      fileName: metadata.name || item.name,
      title: custom.title || metadata.name || item.name,
      notes: custom.notes || '',
      sizeBytes: Number(metadata.size || 0),
      contentType: metadata.contentType || 'application/octet-stream',
      uploadedAt: metadata.timeCreated || '',
      downloadUrl: url
    };
  }));
  files.sort(function (a, b) {
    return String(b.uploadedAt).localeCompare(String(a.uploadedAt));
  });
  return files;
}

export async function uploadSharedFile(file, title, notes, onProgress) {
  const user = auth.currentUser;
  if (!user) throw new Error('Owner sign-in has expired. Sign in again.');
  const idToken = await user.getIdToken(true);
  const safeName = String(file.name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 150);
  const objectName = Date.now() + '-' + crypto.randomUUID() + '-' + safeName;
  const objectRef = storageSdk.ref(storage, 'shared-files/' + objectName);
  const metadata = {
    contentType: file.type || 'application/octet-stream',
    customMetadata: {
      title: String(title || file.name || 'AADI shared file').slice(0, 150),
      notes: String(notes || '').slice(0, 5000),
      uploadedBy: user.uid
    }
  };

  // Verify Owner claim immediately before the side-effecting upload.
  const claims = await authSdk.getIdTokenResult(user);
  if (claims.claims.owner !== true && claims.claims.role !== 'owner') {
    throw new Error('Owner permissions are missing. Sign in again.');
  }
  if (!idToken) throw new Error('Firebase did not provide an authenticated Owner session.');

  const task = storageSdk.uploadBytesResumable(objectRef, file, metadata);
  await new Promise(function (resolve, reject) {
    task.on('state_changed', function (snapshot) {
      if (typeof onProgress === 'function') {
        onProgress(snapshot.bytesTransferred, snapshot.totalBytes);
      }
    }, reject, function () { resolve(); });
  });
  const downloadUrl = await storageSdk.getDownloadURL(objectRef);
  return {
    id: objectRef.fullPath,
    fileName: safeName,
    title: metadata.customMetadata.title,
    notes: metadata.customMetadata.notes,
    sizeBytes: file.size,
    contentType: metadata.contentType,
    uploadedAt: new Date().toISOString(),
    downloadUrl: downloadUrl
  };
}
