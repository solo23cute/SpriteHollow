/* Firebase cloud save: Google sign-in and one Firestore document per player.

   The Hollow lives on the device. This module only reads the local save to send
   a copy, and a downloaded copy is handed to the same reviewed restore path a
   save code uses. Nothing loads at boot: the SDK is fetched from gstatic the
   first time the player asks for the cloud, so an offline phone starts exactly
   as fast as before, and every failure leaves the local save untouched. */

const CLOUD_PREF_KEY = 'sprite-hollow.cloud';
const CLOUD_COLLECTION = 'hollows';
/* Firestore refuses a document over 1 MiB; keep well clear of the limit so the
   field names and the timestamp cannot tip a save over it. */
const CLOUD_CODE_LIMIT = 700 * 1024;
const CLOUD_SIGN_IN_TIMEOUT = 180000;

const CloudSave = (() => {
  const listeners = new Set();
  const scripts = new Map();
  let app = null;
  let auth = null;
  let db = null;
  let booting = null;
  let user = null;
  let note = '';
  let watching = false;

  function config() {
    return typeof FIREBASE_CLOUD === 'undefined' ? null : FIREBASE_CLOUD;
  }

  function configured() {
    const cfg = config();
    return !!(cfg && cfg.apiKey && cfg.projectId && cfg.appId && cfg.webClientId);
  }

  function bridge() {
    return typeof HollowAuth !== 'undefined' && HollowAuth && typeof HollowAuth.signIn === 'function'
      ? HollowAuth
      : null;
  }

  function readPref() {
    try {
      const raw = localStorage.getItem(CLOUD_PREF_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function writePref(next) {
    try {
      localStorage.setItem(CLOUD_PREF_KEY, JSON.stringify(next));
    } catch (err) {
      /* The remembered address is a convenience; a full disk keeps the sync. */
    }
  }

  function status() {
    const pref = readPref();
    return {
      ready: configured(),
      available: !!(configured() && bridge()),
      signedIn: !!user,
      user: user
        ? { uid: user.uid, email: user.email || '', name: user.displayName || '' }
        : null,
      lastSync: Number(pref.at) || 0,
      lastUid: pref.uid || '',
      note,
    };
  }

  function emit() {
    const current = status();
    listeners.forEach((fn) => {
      try { fn(current); } catch (err) { console.warn('A cloud listener failed.', err); }
    });
  }

  function on(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = src;
      tag.async = true;
      tag.onload = () => resolve(true);
      tag.onerror = () => reject(new Error('Could not reach the cloud service. Check the connection.'));
      document.head.appendChild(tag);
    });
  }

  /* A retry after a failed load must be allowed to try again, so a rejected
     script is dropped from the cache; a loaded one is never fetched twice. */
  function scriptOnce(src) {
    if (!scripts.has(src)) {
      scripts.set(src, loadScript(src).catch((err) => {
        scripts.delete(src);
        throw err;
      }));
    }
    return scripts.get(src);
  }

  function watchAuth() {
    if (watching) return;
    watching = true;
    auth.onAuthStateChanged((next) => {
      user = next || null;
      if (!user) note = '';
      emit();
    }, (err) => {
      note = err && err.message ? err.message : 'The cloud session could not be checked.';
      emit();
    });
  }

  function firstAuthState() {
    return new Promise((resolve) => {
      let done = false;
      const stop = () => {
        if (done) return;
        done = true;
        resolve();
      };
      try {
        auth.onAuthStateChanged((next) => {
          user = next || null;
          stop();
          emit();
        }, () => stop());
      } catch (err) {
        stop();
      }
      /* A WebView with no network can hold this callback back; the picker is
         the next step anyway, so do not wedge the sign-in button on it. */
      setTimeout(stop, 4000);
    });
  }

  async function start() {
    if (app) return app;
    if (booting) return booting;
    if (!configured()) throw new Error('Cloud sync is not set up in this build.');
    const cfg = config();
    const base = 'https://www.gstatic.com/firebasejs/' + cfg.sdk + '/';
    booting = (async () => {
      await scriptOnce(base + 'firebase-app-compat.js');
      await scriptOnce(base + 'firebase-auth-compat.js');
      await scriptOnce(base + 'firebase-firestore-compat.js');
      if (typeof firebase === 'undefined') throw new Error('The cloud SDK did not start.');
      app = firebase.apps && firebase.apps.length ? firebase.app() : firebase.initializeApp({
        apiKey: cfg.apiKey,
        authDomain: cfg.authDomain,
        projectId: cfg.projectId,
        storageBucket: cfg.storageBucket,
        messagingSenderId: cfg.messagingSenderId,
        appId: cfg.appId,
      });
      auth = firebase.auth(app);
      db = firebase.firestore(app);
      watchAuth();
      await firstAuthState();
      return app;
    })();
    try {
      return await booting;
    } finally {
      booting = null;
    }
  }

  /* The native shell opens the Google account picker and calls back with an ID
     token, or with a message explaining why it could not. */
  function askNativePicker(clientId) {
    return new Promise((resolve, reject) => {
      let timer = null;
      let settled = false;
      const previous = window.__hollowAuthResult;
      const finish = (token, error) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        if (previous) window.__hollowAuthResult = previous;
        else delete window.__hollowAuthResult;
        if (token) resolve(token);
        else reject(new Error(error || 'Google sign-in did not finish.'));
      };
      window.__hollowAuthResult = finish;
      timer = setTimeout(() => finish('', 'Google sign-in timed out. Try again.'), CLOUD_SIGN_IN_TIMEOUT);
      try {
        bridge().signIn(clientId);
      } catch (err) {
        finish('', 'The Google account picker could not open.');
      }
    });
  }

  async function signIn() {
    const cfg = config();
    if (!configured()) throw new Error('Cloud sync is not set up in this build.');
    if (!bridge()) {
      throw new Error('Google sign-in needs the Sprite Hollow app on Android.');
    }
    note = '';
    await start();
    const idToken = await askNativePicker(cfg.webClientId);
    const credential = firebase.auth.GoogleAuthProvider.credential(idToken);
    const result = await auth.signInWithCredential(credential);
    user = (result && result.user) || auth.currentUser || null;
    emit();
    return status();
  }

  async function signOut() {
    if (!auth) return status();
    await auth.signOut();
    user = null;
    note = '';
    emit();
    return status();
  }

  function requireUser() {
    if (!user) throw new Error('Sign in with Google first.');
    return user;
  }

  /* A save code already carries every sprite, egg, coin, quest and the title
     image, and the image store exports the real bytes rather than a local
     reference. Dropping the reference keeps a fresh device from pointing at an
     image it does not have. */
  async function pack() {
    if (typeof state === 'undefined' || !state || !state.started) {
      throw new Error('There is no Hollow to send yet.');
    }
    if (typeof buildSaveCode !== 'function') {
      throw new Error('This build cannot pack a save.');
    }
    const snapshot = JSON.parse(JSON.stringify(state));
    if (snapshot.theme && typeof snapshot.theme === 'object') {
      delete snapshot.theme.titleImage;
      delete snapshot.theme.titleImageId;
    }
    const code = await buildSaveCode(snapshot);
    if (code.length > CLOUD_CODE_LIMIT) {
      throw new Error('This Hollow is too large for the cloud. Use a save code instead.');
    }
    const counts = typeof saveSpriteCounts === 'function'
      ? saveSpriteCounts(snapshot)
      : { total: Array.isArray(snapshot.sprites) ? snapshot.sprites.length : 0, eggs: 0 };
    return {
      code,
      version: typeof APP_VERSION !== 'undefined' ? String(APP_VERSION) : '',
      sprites: counts.total,
      eggs: counts.eggs,
      coins: Number(snapshot.coins) || 0,
      hollowName: String(snapshot.hollowName || '').slice(0, 80),
      savedAt: Date.now(),
    };
  }

  async function push() {
    const account = requireUser();
    await start();
    const payload = await pack();
    await db.collection(CLOUD_COLLECTION).doc(account.uid).set(payload);
    const pref = readPref();
    writePref(Object.assign({}, pref, { at: payload.savedAt, uid: account.uid }));
    note = 'Your Hollow is in the cloud.';
    emit();
    return payload;
  }

  async function pull() {
    const account = requireUser();
    await start();
    const doc = await db.collection(CLOUD_COLLECTION).doc(account.uid).get();
    if (!doc.exists) return null;
    const data = doc.data() || {};
    if (!data.code || typeof data.code !== 'string') return null;
    if (typeof parseSaveCode !== 'function') throw new Error('This build cannot read a save.');
    const save = await parseSaveCode(data.code);
    return {
      save,
      meta: {
        savedAt: Number(data.savedAt) || 0,
        version: String(data.version || ''),
        hollowName: String(data.hollowName || ''),
        device: String(data.device || ''),
      },
    };
  }

  return {
    status,
    on,
    signIn,
    signOut,
    push,
    pull,
    start,
    configured,
    available: () => !!(configured() && bridge()),
    LIMIT: CLOUD_CODE_LIMIT,
  };
})();
