/* Multiple Hollows on one device.

   The live save stays in SAVE_KEY, which every other part of the game already
   reads and writes. A slot is a copy of that save under its own key, plus a
   pointer naming the active slot. Auto-saves are mirrored into the active slot
   so switching away never loses the current Hollow; switching writes the
   current state into its slot, then loads the target into SAVE_KEY and reloads
   the page with saves locked, so a pagehide write cannot overwrite it. */

const SAVE_SLOT_COUNT = 4;
const SAVE_SLOT_PREFIX = 'sprite-hollow.slot.';
const SAVE_SLOT_POINTER_KEY = 'sprite-hollow.slot.active';
const SAVE_SLOT_LABEL_PREFIX = 'sprite-hollow.slot.label.';

function saveSlotKey(index) { return `${SAVE_SLOT_PREFIX}${index}`; }
function saveSlotLabelKey(index) { return `${SAVE_SLOT_LABEL_PREFIX}${index}`; }

function activeSaveSlot() {
  try {
    const index = Number(localStorage.getItem(SAVE_SLOT_POINTER_KEY));
    return index >= 1 && index <= SAVE_SLOT_COUNT ? index : 0;
  } catch {
    return 0;
  }
}

function readSaveSlot(index) {
  try {
    const raw = localStorage.getItem(saveSlotKey(index));
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && typeof data === 'object' && Array.isArray(data.sprites) ? data : null;
  } catch {
    return null;
  }
}

function saveSlotLabel(index) {
  try {
    return String(localStorage.getItem(saveSlotLabelKey(index)) || '').replace(/[<>]/g, '').slice(0, 28) || '';
  } catch {
    return '';
  }
}

function saveSlotInfo(index) {
  const data = readSaveSlot(index);
  if (!data) return { index, empty: true, label: '', active: index === activeSaveSlot() };
  const sprites = Array.isArray(data.sprites) ? data.sprites : [];
  return {
    index,
    empty: false,
    active: index === activeSaveSlot(),
    label: saveSlotLabel(index),
    hollowName: String(data.hollowName || 'Mosslight Hollow'),
    coins: Math.max(0, Math.floor(Number(data.coins) || 0)),
    sprites: sprites.length,
    eggs: sprites.filter((sprite) => sprite && sprite.stage === 'egg').length,
    geneSpecies: Array.isArray(data.geneDesigns) ? data.geneDesigns.length : 0,
    savedAt: Number(data.savedAt) || 0,
  };
}

/* The first time the panel opens, give the Hollow that is already here a home
   in slot 1 so switching never starts from nothing. */
function adoptSaveSlot() {
  const active = activeSaveSlot();
  if (active) return active;
  try {
    const raw = localStorage.getItem(SAVE_KEY) || JSON.stringify(state);
    localStorage.setItem(saveSlotKey(1), raw);
    localStorage.setItem(SAVE_SLOT_POINTER_KEY, '1');
    return 1;
  } catch {
    return 0;
  }
}

function captureSaveSlot(index) {
  if (!index) return false;
  try {
    localStorage.setItem(saveSlotKey(index), JSON.stringify(state));
    return true;
  } catch (err) {
    console.warn('Could not write save slot', err);
    return false;
  }
}

/* Called after every normal save so the active slot tracks the live Hollow. */
function mirrorActiveSaveSlot() {
  const index = activeSaveSlot();
  if (!index) return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) localStorage.setItem(saveSlotKey(index), raw);
  } catch { /* storage full or blocked: the live save still works */ }
}

function switchToSaveSlot(index) {
  const target = readSaveSlot(index);
  if (!target) return false;
  const active = activeSaveSlot();
  if (active && active !== index) captureSaveSlot(active);
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(target));
    localStorage.setItem(SAVE_SLOT_POINTER_KEY, String(index));
  } catch (err) {
    console.warn('Could not switch save slot', err);
    return false;
  }
  if (typeof lockSaves === 'function') lockSaves();
  location.reload();
  return true;
}

function writeSaveSlot(index, label) {
  if (!captureSaveSlot(index)) return false;
  try {
    localStorage.setItem(SAVE_SLOT_POINTER_KEY, String(activeSaveSlot() || index));
    if (label !== undefined) localStorage.setItem(saveSlotLabelKey(index), String(label || '').replace(/[<>]/g, '').slice(0, 28));
  } catch { /* the copy itself already landed */ }
  return true;
}

function clearSaveSlot(index) {
  if (!index || index === activeSaveSlot()) return false;
  try {
    localStorage.removeItem(saveSlotKey(index));
    localStorage.removeItem(saveSlotLabelKey(index));
    return true;
  } catch {
    return false;
  }
}

function renameSaveSlot(index, label) {
  try {
    localStorage.setItem(saveSlotLabelKey(index), String(label || '').replace(/[<>]/g, '').slice(0, 28));
    return true;
  } catch {
    return false;
  }
}

function saveSlotCardHTML(info) {
  const when = info.savedAt ? new Date(info.savedAt).toLocaleString() : 'never saved';
  return `<article class="slot-card${info.active ? ' is-active' : ''}${info.empty ? ' is-empty' : ''}">
    <div class="slot-head">
      <b>${info.empty ? `Slot ${info.index}` : esc(info.label || info.hollowName)}</b>
      ${info.active ? '<span class="chip slot-badge">Active</span>' : info.empty ? '<span class="chip">Empty</span>' : ''}
    </div>
    ${info.empty
      ? '<p class="tiny muted" style="margin:4px 0 0">No Hollow here yet. Save the current one in.</p>'
      : `<p class="tiny muted" style="margin:4px 0 0">${esc(info.hollowName)} · ${info.sprites} sprites · ${info.eggs} eggs${info.geneSpecies ? ` · ${info.geneSpecies} gene species` : ''}</p>
         <p class="tiny muted" style="margin:2px 0 0">${info.coins.toLocaleString()} coins · ${esc(when)}</p>`}
    <div class="row slot-actions">
      <button class="btn btn-primary btn-sm" type="button" data-slot-switch="${info.index}"${info.empty || info.active ? ' disabled' : ''}>${info.active ? 'In use' : 'Switch'}</button>
      <button class="btn btn-soft btn-sm" type="button" data-slot-write="${info.index}">${info.empty ? 'Save here' : 'Overwrite'}</button>
      <button class="btn btn-ghost btn-sm" type="button" data-slot-clear="${info.index}"${info.active || info.empty ? ' disabled' : ''}>Delete</button>
    </div>
  </article>`;
}

function openSaveSlots() {
  if (!state.started) return;
  adoptSaveSlot();
  openSheet({
    key: 'save-slots',
    title: '🗂️ Hollow slots',
    sub: `Keep up to ${SAVE_SLOT_COUNT} Hollows on this device and switch between them. Switching reloads the app with the chosen Hollow.`,
    body: `<div class="slot-hint card">
        <b>How it works</b>
        <p class="tiny muted" style="margin:4px 0 0;line-height:1.55">The Hollow you are in now saves automatically into its slot. Switch loads the other save, Overwrite replaces a slot with the current Hollow, and Delete only clears a slot you are not using.</p>
      </div>
      <div data-slot-list style="margin-top:10px"></div>
      <p class="tiny muted" style="margin:12px 2px 0;line-height:1.55">Slots live in this browser or app's storage, next to your normal save. A save code from Save backup still restores into whichever slot is active.</p>`,
    onMount: (root, closeSheet) => {
      const panel = root.querySelector('.sheet') || root;
      const list = root.querySelector('[data-slot-list]');
      const paint = () => {
        list.innerHTML = Array.from({ length: SAVE_SLOT_COUNT }, (_, i) => saveSlotCardHTML(saveSlotInfo(i + 1))).join('');
      };

      panel.addEventListener('click', async (event) => {
        const switchBtn = event.target.closest('[data-slot-switch]');
        if (switchBtn) {
          const index = Number(switchBtn.dataset.slotSwitch);
          const info = saveSlotInfo(index);
          const sure = await confirmModal(`Switch to ${info.label || info.hollowName}?`, `Your current Hollow is saved to its slot first. The app will reload into ${info.sprites} sprites and ${info.coins.toLocaleString()} coins.`, 'Switch Hollow');
          if (sure && switchToSaveSlot(index)) {
            closeSheet();
            toast('Switching Hollow…', '🗂️');
          }
          return;
        }
        const writeBtn = event.target.closest('[data-slot-write]');
        if (writeBtn) {
          const index = Number(writeBtn.dataset.slotWrite);
          const existing = saveSlotInfo(index);
          if (!existing.empty) {
            const sure = await confirmModal(`Overwrite slot ${index}?`, `This replaces ${existing.label || existing.hollowName} (${existing.sprites} sprites) with the Hollow you are in now.`, 'Overwrite slot', { danger: true });
            if (!sure) return;
          }
          writeSaveSlot(index);
          if (!activeSaveSlot()) localStorage.setItem(SAVE_SLOT_POINTER_KEY, String(index));
          paint();
          Sfx.coin();
          toast(`Saved to slot ${index}.`, '💾');
          return;
        }
        const clearBtn = event.target.closest('[data-slot-clear]');
        if (clearBtn) {
          const index = Number(clearBtn.dataset.slotClear);
          const info = saveSlotInfo(index);
          const sure = await confirmModal(`Delete slot ${index}?`, `This clears ${info.label || info.hollowName} from this device. Your current Hollow is untouched.`, 'Delete slot', { danger: true });
          if (!sure) return;
          if (clearSaveSlot(index)) {
            paint();
            toast(`Slot ${index} cleared.`, '🗂️');
          } else {
            toast('That slot is in use, so it cannot be deleted.', '⚠️');
          }
        }
      });

      paint();
    },
  });
}

/* The Studio button is inside an open sheet, which stops click propagation, so
   the delegate runs in the capture phase instead of on the bubble. */
document.addEventListener('click', (event) => {
  if (!event.target.closest || !event.target.closest('[data-save-slots]')) return;
  event.preventDefault();
  if (typeof openSaveSlots === 'function' && state.started) openSaveSlots();
}, true);
