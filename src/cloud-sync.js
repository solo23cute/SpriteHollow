/* Cloud Sync: Firebase Authentication + Cloud Firestore for Sprite Hollow saves.
   The web app config can come from src/firebase-config.js
   (window.SPRITE_HOLLOW_FIREBASE) or from the in-app Cloud setup screen,
   which stores it on this device under CLOUD_CONFIG_KEY.
   Firebase's web API key is public; protect data with the Firestore rules
   documented in src/firebase-config.js. */

const CLOUD_SDK_VERSION = '10.12.5';
const CLOUD_SDK_BASE = `https://www.gstatic.com/firebasejs/${CLOUD_SDK_VERSION}/`;
const CLOUD_CONFIG_KEY = 'sprite-hollow.cloud-config.v1';

let cloudUser = null;
let cloudInit = null;
let cloudAuthHooked = false;
let cloudListeners = [];

function cloudStoredConfig() {
  try {
    const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
    if (!raw) return null;
    const cfg = JSON.parse(raw);
    return cfg && typeof cfg === 'object' ? cfg : null;
  } catch (err) {
    console.warn('Cloud config could not be read', err);
    return null;
  }
}

function cloudNormalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') return { error: 'Paste the Firebase web config object.' };
  if (raw.firebaseConfig && typeof raw.firebaseConfig === 'object') raw = raw.firebaseConfig;
  const cfg = {
    apiKey: raw.apiKey,
    authDomain: raw.authDomain,
    projectId: raw.projectId,
    appId: raw.appId,
    storageBucket: raw.storageBucket,
    messagingSenderId: raw.messagingSenderId
  };
  const missing = ['apiKey', 'authDomain', 'projectId', 'appId'].filter((key) => typeof cfg[key] !== 'string' || !cfg[key].trim());
  if (missing.length) return { error: `That config is missing ${missing.join(', ')}. Paste the whole firebaseConfig block from Firebase.` };
  if (!/^[a-z0-9.-]+$/i.test(cfg.authDomain)) return { error: 'authDomain should look like your-project.firebaseapp.com.' };
  Object.keys(cfg).forEach((key) => { if (typeof cfg[key] === 'string') cfg[key] = cfg[key].trim(); });
  return { config: cfg };
}

function parseCloudConfigText(text) {
  const src = String(text || '').trim();
  if (!src) return { error: 'Paste your Firebase web config first.' };
  const start = src.indexOf('{');
  const end = src.lastIndexOf('}');
  if (start < 0 || end <= start) return { error: 'That does not look like a Firebase config object.' };
  const body = src.slice(start, end + 1);
  let obj;
  try {
    obj = JSON.parse(body);
  } catch (jsonErr) {
    try {
      obj = Function('"use strict";return (' + body + ');')();
    } catch (evalErr) {
      return { error: 'Could not read that config. Paste it exactly as Firebase shows it — the const firebaseConfig = { ... } block is fine.' };
    }
  }
  return cloudNormalizeConfig(obj);
}

function saveCloudConfig(config) {
  const normalized = cloudNormalizeConfig(config);
  if (normalized.error) throw new Error(normalized.error);
  localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(normalized.config));
  cloudResetRuntime();
  document.dispatchEvent(new CustomEvent('cloud-config-changed'));
  return normalized.config;
}

function removeCloudConfig() {
  try { localStorage.removeItem(CLOUD_CONFIG_KEY); } catch (err) { console.warn(err); }
  cloudResetRuntime();
  document.dispatchEvent(new CustomEvent('cloud-config-changed'));
}

function cloudResetRuntime() {
  cloudUser = null;
  cloudInit = null;
  cloudAuthHooked = false;
  if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
    try { firebase.app().delete(); } catch (err) { console.warn('Cloud app reset', err); }
  }
  cloudListeners.slice().forEach((fn) => {
    try { fn(null); } catch (err) { console.error(err); }
  });
}

function cloudConfig() {
  const cfg = cloudStoredConfig() || window.SPRITE_HOLLOW_FIREBASE;
  if (!cfg || typeof cfg !== 'object') return null;
  return cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId ? cfg : null;
}

function cloudConfigSource() {
  if (cloudStoredConfig()) return 'device';
  return window.SPRITE_HOLLOW_FIREBASE ? 'file' : null;
}

function cloudConfigured() {
  return !!cloudConfig();
}

function cloudConfigText() {
  const cfg = cloudConfig();
  return cfg ? JSON.stringify(cfg, null, 2) : '';
}

function cloudEmbeddedBrowser() {
  const ua = navigator.userAgent || '';
  if (/\bwv\b/.test(ua) || /; wv\)/.test(ua)) return true;
  if (/Android/.test(ua) && /Version\/[\d.]+ Chrome\/[\d.]+ Mobile Safari/.test(ua)) return true;
  if (/FBAN|FBAV|Instagram|Line\/|Twitter/.test(ua)) return true;
  return false;
}

function cloudLoadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-cloud-sdk="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') { resolve(); return; }
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', () => reject(new Error('Could not load the cloud sync library. Check your internet connection.')), { once: true });
      return;
    }
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    el.dataset.cloudSdk = src;
    el.onload = () => { el.dataset.loaded = '1'; resolve(); };
    el.onerror = () => {
      el.remove();
      reject(new Error('Could not load the cloud sync library. Check your internet connection.'));
    };
    document.head.appendChild(el);
  });
}

function cloudFriendlyError(err) {
  const code = (err && err.code) || '';
  const host = location.hostname || 'this site';
  const map = {
    'auth/unauthorized-domain': `Google sign-in is not allowed from ${host}. Add it under Firebase → Authentication → Settings → Authorised domains.`,
    'auth/configuration-not-found': 'Google sign-in is not enabled for this Firebase project. Enable it under Authentication → Sign-in method.',
    'auth/invalid-api-key': 'The Firebase web API key is not valid. Recheck the config you pasted.',
    'auth/network-request-failed': 'Could not reach Firebase. Check your internet connection and try again.',
    'auth/popup-blocked': 'Your browser blocked the Google sign-in window. Allow pop-ups and try again.',
    'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.',
    'auth/cancelled-popup-request': 'Google sign-in was interrupted. Try again.',
    'auth/operation-not-supported-in-this-environment': 'Google blocks sign-in in this embedded browser. Open Sprite Hollow in Chrome or Safari.',
    'auth/web-storage-unsupported': 'This browser blocks the storage Cloud Sync needs. Leave private mode or allow site storage.',
    'auth/quota-exceeded': 'Firebase sign-in quota reached. Try again later.'
  };
  return map[code] || (err && err.message) || 'Cloud sign-in failed.';
}

async function ensureCloudSdk() {
  if (typeof firebase !== 'undefined' && firebase.auth && firebase.firestore && firebase.apps.length) return;
  const cfg = cloudConfig();
  if (!cfg) {
    throw new Error('Cloud Sync is not set up yet. Open Cloud setup and paste your Firebase web config.');
  }
  await cloudLoadScript(CLOUD_SDK_BASE + 'firebase-app-compat.js');
  await cloudLoadScript(CLOUD_SDK_BASE + 'firebase-auth-compat.js');
  await cloudLoadScript(CLOUD_SDK_BASE + 'firebase-firestore-compat.js');
  if (typeof firebase === 'undefined') {
    throw new Error('The cloud sync library did not start. Check your internet connection and reload the game.');
  }
  if (!firebase.apps.length) firebase.initializeApp(cfg);
  if (!cloudAuthHooked) {
    cloudAuthHooked = true;
    firebase.auth().onAuthStateChanged((user) => {
      cloudUser = user || null;
      cloudListeners.slice().forEach((fn) => {
        try { fn(cloudUser); } catch (err) { console.error(err); }
      });
    });
  }
  try {
    await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);
  } catch (err) {
    console.warn('Cloud persistence unavailable', err);
  }
}

async function initCloudSync() {
  if (!cloudInit) {
    cloudInit = ensureCloudSdk()
      .then(async () => {
        // Completes a signInWithRedirect flow on the page reload.
        try { await firebase.auth().getRedirectResult(); }
        catch (err) { console.warn('Cloud redirect result', err); }
        return true;
      })
      .catch((err) => {
        cloudInit = null;
        throw err;
      });
  }
  return cloudInit;
}

function getCloudUser() {
  return cloudUser;
}

function onCloudAuthChange(fn) {
  cloudListeners.push(fn);
  if (cloudUser) {
    try { fn(cloudUser); } catch (err) { console.error(err); }
  }
  return () => { cloudListeners = cloudListeners.filter((listener) => listener !== fn); };
}

async function signInCloudUser() {
  await initCloudSync();
  if (cloudEmbeddedBrowser()) {
    throw new Error('Google blocks sign-in inside embedded app browsers. Open Sprite Hollow in Chrome or Safari — or move your Hollow with a save code.');
  }
  const provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await firebase.auth().signInWithPopup(provider);
    cloudUser = (result && result.user) || firebase.auth().currentUser;
    return cloudUser;
  } catch (err) {
    const code = (err && err.code) || '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await firebase.auth().signInWithRedirect(provider);
      return null;
    }
    console.error('Cloud sign-in failed', err);
    throw new Error(cloudFriendlyError(err));
  }
}

async function signOutCloudUser() {
  try {
    await initCloudSync();
    await firebase.auth().signOut();
    cloudUser = null;
    return true;
  } catch (err) {
    console.error('Cloud sign-out failed', err);
    return false;
  }
}

async function uploadSaveToCloud(saveData) {
  await initCloudSync();
  const user = firebase.auth().currentUser;
  if (!user) throw new Error('Please sign in with Google first to sync to cloud.');
  cloudUser = user;
  await firebase.firestore().collection('hollow_saves').doc(user.uid).set({
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    saveData: JSON.stringify(saveData),
    email: user.email || '',
    name: user.displayName || '',
    version: typeof APP_VERSION === 'string' ? APP_VERSION : '',
    updatedAtLocal: new Date().toISOString()
  }, { merge: true });
  return true;
}

async function downloadSaveFromCloud() {
  await initCloudSync();
  const user = firebase.auth().currentUser;
  if (!user) throw new Error('Please sign in with Google first to restore from cloud.');
  const doc = await firebase.firestore().collection('hollow_saves').doc(user.uid).get();
  if (!doc.exists) throw new Error('No cloud save found for this account yet — press Sync to Cloud first.');
  const data = doc.data() || {};
  if (!data.saveData) throw new Error('That cloud save is empty.');
  return JSON.parse(data.saveData);
}
