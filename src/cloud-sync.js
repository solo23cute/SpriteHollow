/* Cloud Sync: Firebase Authentication & Cloud Firestore synchronization
   for Sprite Hollow save data across devices and uninstalls. */

let cloudUser = null;
let cloudInitialized = false;

function initCloudSync() {
  if (cloudInitialized) return;
  if (typeof firebase !== 'undefined') {
    cloudInitialized = true;
  }
}

async function signInCloudUser() {
  try {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      throw new Error('Cloud sync SDK not loaded. Check internet connection.');
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    const result = await firebase.auth().signInWithPopup(provider);
    cloudUser = result.user;
    return cloudUser;
  } catch (err) {
    console.error('Cloud sign-in failed', err);
    throw err;
  }
}

async function signOutCloudUser() {
  try {
    if (typeof firebase !== 'undefined' && firebase.auth) {
      await firebase.auth().signOut();
    }
    cloudUser = null;
    return true;
  } catch (err) {
    console.error('Cloud sign-out failed', err);
    return false;
  }
}

async function uploadSaveToCloud(saveData) {
  if (!cloudUser) {
    throw new Error('Please sign in with Google first to sync to cloud.');
  }
  if (typeof firebase === 'undefined' || !firebase.firestore) {
    throw new Error('Cloud database SDK not available.');
  }
  const db = firebase.firestore();
  await db.collection('hollow_saves').doc(cloudUser.uid).set({
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    saveData: JSON.stringify(saveData),
    email: cloudUser.email || '',
    name: cloudUser.displayName || ''
  }, { merge: true });
  return true;
}

async function downloadSaveFromCloud() {
  if (!cloudUser) {
    throw new Error('Please sign in with Google first to restore from cloud.');
  }
  if (typeof firebase === 'undefined' || !firebase.firestore) {
    throw new Error('Cloud database SDK not available.');
  }
  const db = firebase.firestore();
  const doc = await db.collection('hollow_saves').doc(cloudUser.uid).get();
  if (!doc.exists) {
    throw new Error('No cloud save found for this account.');
  }
  const data = doc.data();
  return JSON.parse(data.saveData);
}
