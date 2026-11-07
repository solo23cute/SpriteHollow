/* Save codes: pack the whole Hollow into one line of text so a collection can
   move to a new phone, or survive an uninstall. Codes are base64 of the save
   JSON, deflated when the device supports CompressionStream. */

const SAVE_CODE_PLAIN = 'SH-save-1:';
const SAVE_CODE_PACKED = 'SH-save-2:';
const SAVE_CODE_MAX = 12 * 1024 * 1024;

function saveBytesToBase64(bytes) {
  let bin = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
  }
  return btoa(bin);
}

function saveBase64ToBytes(text) {
  const bin = atob(text);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function buildSaveCode(source = state) {
  const raw = new TextEncoder().encode(JSON.stringify(source));
  if (typeof CompressionStream === 'function') {
    try {
      const packed = await new Response(
        new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))
      ).arrayBuffer();
      const bytes = new Uint8Array(packed);
      if (bytes.length < raw.length) return SAVE_CODE_PACKED + saveBytesToBase64(bytes);
    } catch (err) {
      console.warn('Could not compress the save code, writing the plain one.', err);
    }
  }
  return SAVE_CODE_PLAIN + saveBytesToBase64(raw);
}

async function parseSaveCode(text) {
  const clean = String(text || '').trim().replace(/\s+/g, '');
  if (!clean) throw new Error('Paste a save code, or choose a file, first.');
  if (clean.length > SAVE_CODE_MAX) throw new Error('That code is far too big to be a Hollow save.');
  let json = clean;
  if (!clean.startsWith('{')) {
    const packed = clean.startsWith(SAVE_CODE_PACKED);
    const plain = clean.startsWith(SAVE_CODE_PLAIN);
    if (packed && typeof DecompressionStream !== 'function') {
      throw new Error('This device cannot unpack that code. Update the app and try again.');
    }
    let bytes;
    try {
      bytes = saveBase64ToBytes((packed || plain) ? clean.slice(clean.indexOf(':') + 1) : clean);
    } catch (err) {
      throw new Error('That save code is not readable. Copy the whole code and try again.');
    }
    if (packed) {
      bytes = new Uint8Array(await new Response(
        new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      ).arrayBuffer());
    }
    json = new TextDecoder().decode(bytes);
  }
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch (err) {
    throw new Error('That save code is damaged. Copy the whole code and try again.');
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sprites) || !parsed.theme || typeof parsed.theme !== 'object') {
    throw new Error('That is not a Sprite Hollow save.');
  }
  return parsed;
}

function saveSpriteCounts(source) {
  const sprites = Array.isArray(source?.sprites) ? source.sprites : [];
  const eggs = sprites.filter((s) => s && s.stage === 'egg').length;
  return { total: sprites.length, eggs, grown: sprites.length - eggs };
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    console.warn('Clipboard write refused, falling back to the selection copy.', err);
  }
  return false;
}

function copyFromField(field) {
  if (!field) return false;
  try {
    field.focus();
    field.select();
    return document.execCommand('copy');
  } catch (err) {
    return false;
  }
}

function downloadSaveCode(text) {
  try {
    const stamp = new Date().toISOString().slice(0, 10);
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `sprite-hollow-save-${stamp}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch (err) {
    console.warn('Could not offer the save file.', err);
    return false;
  }
}

async function applySaveCode(parsed) {
  const incoming = saveSpriteCounts(parsed);
  const current = saveSpriteCounts(state);
  const ok = await confirmModal(
    'Replace this Hollow?',
    `Restoring brings in ${incoming.total} sprite${incoming.total === 1 ? '' : 's'} (${incoming.eggs} still in eggs) and ${Number(parsed.coins) || 0} coins. The ${current.total} sprite${current.total === 1 ? '' : 's'} on this device now are replaced, and that cannot be undone.`,
    'Restore this save',
    { danger: true }
  );
  if (!ok) return false;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
  } catch (err) {
    console.error(err);
    toast('This device could not store that save.', '⚠️');
    return false;
  }
  lockSaves();
  toast('Save restored. Waking the Hollow…', '💾');
  setTimeout(() => location.reload(), 320);
  return true;
}

function openCloudSetup() {
  const statusLine = { text: '' };
  const { close } = openSheet({
    title: '☁️ Cloud Sync setup',
    sub: 'Paste your Firebase web config — no file editing needed',
    body: `
      <div class="card" style="padding:12px">
        <p class="tiny muted" style="margin:0 0 8px;line-height:1.5">Create a free Firebase project, enable <b>Google</b> under Authentication → Sign-in method, add this site under Authentication → Settings → Authorised domains, then paste the web app config below. Firebase web keys are public; your saves are protected by Firestore rules (see src/firebase-config.js).</p>
        <textarea data-cloud-config-input aria-label="Firebase web config" spellcheck="false" placeholder='{
  "apiKey": "…",
  "authDomain": "your-project.firebaseapp.com",
  "projectId": "your-project",
  "appId": "…"
}' style="width:100%;min-height:168px;padding:12px;border-radius:13px;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.5;outline:none;resize:vertical"></textarea>
        <input data-cloud-client-id aria-label="Google Web client ID" placeholder="Web client ID — …apps.googleusercontent.com (Android app only)" spellcheck="false" style="width:100%;margin-top:8px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--text);font-size:11px;outline:none">
        <p class="tiny muted" data-cloud-config-status style="margin:8px 2px 0;line-height:1.5"></p>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-primary btn-sm" data-cloud-config-test>Save &amp; test sign-in</button>
        <button class="btn btn-soft btn-sm" data-cloud-config-save>Save only</button>
        <button class="btn btn-ghost btn-sm" data-cloud-config-remove>Forget</button>
      </div>
      <p class="tiny muted" style="margin:8px 2px 0;line-height:1.5">In the Android app the Google account picker opens natively; in a browser the test opens a Google window. Save codes still work without any of this.</p>`,
    onMount: (root) => {
      const input = root.querySelector('[data-cloud-config-input]');
      const status = root.querySelector('[data-cloud-config-status]');
      const testBtn = root.querySelector('[data-cloud-config-test]');
      const saveBtn = root.querySelector('[data-cloud-config-save]');
      const removeBtn = root.querySelector('[data-cloud-config-remove]');
      input.value = cloudConfigText();
      const clientInput = root.querySelector('[data-cloud-client-id]');
      const existing = cloudConfig();
      if (clientInput && existing && existing.googleClientId) clientInput.value = existing.googleClientId;
      const backToSave = () => setTimeout(() => {
        close();
        setTimeout(() => {
          document.dispatchEvent(new CustomEvent('cloud-config-changed'));
          if (!document.querySelector('.sheet')) openSaveBackup();
        }, 140);
      }, 420);
      const persist = () => {
        const parsed = parseCloudConfigText(input.value);
        if (parsed.error) { status.textContent = parsed.error; return false; }
        const clientId = clientInput ? clientInput.value.trim() : '';
        if (clientId) parsed.config.googleClientId = clientId;
        try { saveCloudConfig(parsed.config); return true; }
        catch (err) { status.textContent = err.message; return false; }
      };
      saveBtn.addEventListener('click', () => {
        if (!persist()) return;
        status.textContent = 'Saved on this device. Closing…';
        backToSave();
      });
      testBtn.addEventListener('click', async () => {
        if (!persist()) return;
        testBtn.disabled = true;
        status.textContent = 'Opening Google sign-in…';
        try {
          const user = await signInCloudUser();
          if (!user) { status.textContent = 'Finish signing in in the Google window, then reopen this screen.'; testBtn.disabled = false; return; }
          status.textContent = `Signed in as ${user.email || user.displayName || 'your Google account'}. Closing…`;
          backToSave();
        } catch (err) {
          status.textContent = err.message || 'Cloud sign-in failed.';
          testBtn.disabled = false;
        }
      });
      removeBtn.addEventListener('click', () => {
        removeCloudConfig();
        input.value = '';
        status.textContent = 'Cloud config removed from this device.';
      });
    }
  });
  return { close };
}

function openSaveBackup() {
  const counts = saveSpriteCounts(state);
  const field = 'width:100%;min-height:96px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--text);font-size:11px;line-height:1.5;word-break:break-all;resize:vertical;outline:none';
  const { close } = openSheet({
    title: '💾 Save backup',
    sub: `${counts.total} sprite${counts.total === 1 ? '' : 's'} · ${counts.eggs} egg${counts.eggs === 1 ? '' : 's'} · ${state.coins} coins · v${APP_VERSION}`,
    body: `
      <div class="card" style="padding:12px">
        <div class="between"><b>${esc(state.hollowName)}</b><span class="chip">${state.coins} coins</span></div>
        <p class="tiny muted" style="margin:5px 0 0;line-height:1.5">${counts.grown} grown · ${counts.eggs} still in eggs — all of it lives on this device only.</p>
      </div>

      <div class="section-title"><h2>Back up</h2><span data-save-size>packing…</span></div>
      <textarea data-save-code readonly aria-label="Your save code" placeholder="Building your save code…" style="${field}"></textarea>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-primary btn-sm" data-save-copy disabled>Copy code</button>
        <button class="btn btn-soft btn-sm" data-save-download disabled>Download file</button>
      </div>
      <p class="tiny muted" style="margin:8px 2px 0;line-height:1.5">The code carries every sprite, egg, coin, streak, quest, guardian win, vault door and room theme. Paste it below on the new device, or keep it somewhere safe.</p>

      <div class="section-title"><h2>Restore</h2><span>replaces this device's Hollow</span></div>
      <textarea data-save-input aria-label="Paste a save code" placeholder="Paste a save code here…" style="${field}"></textarea>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
        <button class="btn btn-gold btn-sm" data-save-restore>Restore this save</button>
        <label class="btn btn-soft btn-sm" style="cursor:pointer;margin:0">Choose a file<input type="file" accept=".txt,.json,text/plain,application/json" data-save-file hidden></label>
      </div>
      <p class="tiny muted" data-save-note style="margin:8px 2px 0;line-height:1.5">Restoring overwrites what is on this device, so copy your own code first if you might want it back.</p>

      <div class="section-title"><h2>☁️ Cloud Sync</h2><span data-cloud-status>not signed in</span></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">
        <button class="btn btn-primary btn-sm" data-cloud-signin>Sign in with Google</button>
        <button class="btn btn-soft btn-sm" data-cloud-upload disabled>Sync to Cloud</button>
        <button class="btn btn-soft btn-sm" data-cloud-restore disabled>Restore from Cloud</button>
        <button class="btn btn-soft btn-sm" data-cloud-setup>Cloud setup</button>
        <button class="btn btn-ghost btn-sm" data-cloud-signout hidden>Sign out</button>
      </div>
      <p class="tiny muted" data-cloud-note style="margin:8px 2px 0;line-height:1.5">Sign in with Google to sync your Hollow to the cloud and restore it across devices or uninstalls.</p>
      <div class="toggle-row"><div><h4>Auto-sync</h4><p>Back up after every change, and retry when the internet returns.</p></div><button class="switch" data-cloud-auto aria-label="Toggle cloud auto-sync" aria-pressed="true"></button></div>`,
    onMount: (root) => {
      const out = root.querySelector('[data-save-code]');
      const copyBtn = root.querySelector('[data-save-copy]');
      const fileBtn = root.querySelector('[data-save-download]');
      const size = root.querySelector('[data-save-size]');
      const input = root.querySelector('[data-save-input]');
      const restoreBtn = root.querySelector('[data-save-restore]');
      const note = root.querySelector('[data-save-note]');
      let code = '';

      buildSaveCode().then((text) => {
        code = text;
        out.value = text;
        size.textContent = `${Math.max(1, Math.round(text.length / 1024))} KB`;
        copyBtn.disabled = false;
        fileBtn.disabled = false;
      }).catch((err) => {
        console.error(err);
        size.textContent = 'could not pack';
        note.textContent = 'This device could not build a save code. Reload the app and try again.';
      });

      copyBtn.addEventListener('click', async () => {
        if (!code) return;
        const copied = await copyToClipboard(code);
        if (copied || copyFromField(out)) toast('Save code copied.', '📋');
        else toast('Select the code and copy it by hand.', '📋');
      });

      fileBtn.addEventListener('click', () => {
        if (!code) return;
        if (!downloadSaveCode(code)) toast('This device will not save files. Use Copy code instead.', '⚠️');
      });

      restoreBtn.addEventListener('click', async () => {
        restoreBtn.disabled = true;
        try {
          const parsed = await parseSaveCode(input.value);
          const incoming = saveSpriteCounts(parsed);
          note.textContent = `Code read: ${incoming.total} sprites · ${incoming.eggs} eggs · ${Number(parsed.coins) || 0} coins.`;
          if (!await applySaveCode(parsed)) restoreBtn.disabled = false;
        } catch (err) {
          note.textContent = err.message || 'That save code did not work.';
          toast(note.textContent, '⚠️');
          restoreBtn.disabled = false;
        }
      });

      root.querySelector('[data-save-file]').addEventListener('change', async (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        try {
          await applySaveCode(await parseSaveCode(await file.text()));
        } catch (err) {
          note.textContent = err.message || 'That file is not a Sprite Hollow save.';
          toast(note.textContent, '⚠️');
        } finally {
          event.target.value = '';
        }
      });

      const cloudStatus = root.querySelector('[data-cloud-status]');
      const signinBtn = root.querySelector('[data-cloud-signin]');
      const uploadBtn = root.querySelector('[data-cloud-upload]');
      const cloudRestoreBtn = root.querySelector('[data-cloud-restore]');
      const signoutBtn = root.querySelector('[data-cloud-signout]');
      const cloudNote = root.querySelector('[data-cloud-note]');

      const renderCloudState = (user) => {
        const signedIn = !!user;
        cloudStatus.textContent = signedIn
          ? (user.email || 'signed in')
          : (cloudConfigured() ? 'not signed in' : 'not set up');
        signinBtn.textContent = signedIn ? 'Signed in' : 'Sign in with Google';
        signinBtn.disabled = signedIn;
        uploadBtn.disabled = !signedIn;
        cloudRestoreBtn.disabled = !signedIn;
        signoutBtn.hidden = !signedIn;
      };

      const autoBtn = root.querySelector('[data-cloud-auto]');
      const paintAuto = () => {
        if (!autoBtn) return;
        autoBtn.classList.toggle('on', cloudAutoEnabled());
        autoBtn.setAttribute('aria-pressed', cloudAutoEnabled() ? 'true' : 'false');
      };
      paintAuto();
      autoBtn?.addEventListener('click', () => {
        setCloudAuto(!cloudAutoEnabled());
        paintAuto();
        toast(cloudAutoEnabled() ? 'Cloud auto-sync is on.' : 'Cloud auto-sync is off. Use Sync to Cloud whenever you want a backup.', '☁️');
      });

      renderCloudState(getCloudUser());
      document.addEventListener('cloud-config-changed', () => {
        if (!root.isConnected) return;
        renderCloudState(getCloudUser());
        cloudNote.textContent = cloudConfigured()
          ? 'Cloud config saved on this device. Sign in with Google to sync your Hollow.'
          : 'Cloud Sync is not set up yet. Press Cloud setup to paste your Firebase web config on this device — save codes work right now.';
      });
      if (!cloudConfigured()) {
        cloudNote.textContent = 'Cloud Sync is not set up yet. Press Cloud setup to paste your Firebase web config on this device — save codes work right now.';
        cloudStatus.textContent = 'not set up';
      } else {
        initCloudSync()
          .then(() => renderCloudState(getCloudUser()))
          .catch((err) => { cloudNote.textContent = err.message || 'Cloud Sync could not start.'; });
        onCloudAuthChange(renderCloudState);
        document.addEventListener('cloud-pending-changed', () => {
          if (!root.isConnected) return;
          cloudNote.textContent = cloudHasPending()
            ? 'Saved on this device — waiting for the cloud.'
            : 'Cloud save is up to date.';
        });
        document.addEventListener('cloud-synced', () => {
          if (root.isConnected) cloudStatus.textContent = cloudUser?.email || 'synced';
        });
      }

      signinBtn.addEventListener('click', async () => {
        try {
          signinBtn.disabled = true;
          cloudStatus.textContent = 'signing in...';
          const user = await signInCloudUser();
          if (!user) {
            cloudStatus.textContent = 'finishing sign-in...';
            cloudNote.textContent = 'Finish signing in with Google, then return to this screen.';
            return;
          }
          renderCloudState(user);
          cloudNote.textContent = `Signed in as ${user.email || user.displayName || 'your Google account'}. Sync or restore whenever you like.`;
          try {
            const result = await cloudSyncNow();
            const labels = {
              uploaded: 'Hollow uploaded to the cloud.',
              restored: 'A newer cloud save was restored on this device.',
              'in-sync': 'The cloud save already matches this device.',
              'signed-out': 'Sign-in did not finish.',
              failed: 'Cloud sync will retry when the connection returns.',
            };
            cloudNote.textContent = labels[result.action] || 'Cloud sync checked.';
          } catch (err) {
            cloudNote.textContent = err.message || 'Cloud sync check failed.';
          }
          toast('Signed in to Cloud Sync.', '☁️');
        } catch (err) {
          cloudStatus.textContent = cloudConfigured() ? 'not signed in' : 'not set up';
          cloudNote.textContent = err.message || 'Cloud sign-in failed.';
          toast(err.message || 'Cloud sign-in failed.', '⚠️');
          signinBtn.disabled = false;
        }
      });

      root.querySelector('[data-cloud-setup]')?.addEventListener('click', () => openCloudSetup());

      signoutBtn.addEventListener('click', async () => {
        await signOutCloudUser();
        renderCloudState(null);
        cloudNote.textContent = 'Signed out. Your Hollow is still saved on this device.';
        toast('Signed out of Cloud Sync.', '☁️');
      });

      uploadBtn.addEventListener('click', async () => {
        try {
          uploadBtn.disabled = true;
          cloudStatus.textContent = 'syncing...';
          const ok = await flushCloudBackup(true);
          if (!ok) throw new Error('Cloud sync failed — the Hollow stays safe on this device.');
          cloudStatus.textContent = cloudUser?.email || 'synced';
          cloudNote.textContent = 'Hollow successfully backed up to cloud!';
          toast('Saved to cloud successfully!', '☁️💾');
        } catch (err) {
          cloudNote.textContent = err.message || 'Cloud sync failed.';
          toast('Cloud sync failed.', '⚠️');
        } finally {
          uploadBtn.disabled = false;
        }
      });

      cloudRestoreBtn.addEventListener('click', async () => {
        try {
          cloudRestoreBtn.disabled = true;
          cloudStatus.textContent = 'restoring...';
          const parsed = await downloadSaveFromCloud();
          if (parsed && await applySaveCode(parsed)) {
            cloudNote.textContent = 'Cloud save restored successfully!';
          } else {
            cloudRestoreBtn.disabled = false;
          }
        } catch (err) {
          cloudNote.textContent = err.message || 'Could not restore from cloud.';
          toast(err.message || 'Cloud restore failed.', '⚠️');
          cloudRestoreBtn.disabled = false;
        }
      });
    },
  });
  return { close };
}
