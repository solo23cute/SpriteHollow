/* Pure checks for save-integrity against a fake storage, no game boot needed. */

function runSaveIntegrityChecks() {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: !!ok, detail: String(detail || '') });

  function FakeStorage() {
    this.map = new Map();
    this.failWrites = false;
  }
  FakeStorage.prototype.getItem = function (key) { return this.map.has(key) ? this.map.get(key) : null; };
  FakeStorage.prototype.setItem = function (key, value) {
    if (this.failWrites) throw new Error('QuotaExceededError');
    this.map.set(key, String(value));
  };
  FakeStorage.prototype.removeItem = function (key) { this.map.delete(key); };
  FakeStorage.prototype.key = function (index) { return Array.from(this.map.keys())[index] || null; };
  Object.defineProperty(FakeStorage.prototype, 'length', { get() { return this.map.size; } });

  const save = (overrides) => JSON.stringify(Object.assign({
    v: 2,
    started: true,
    createdAt: 1,
    savedAt: 2,
    hollowName: 'Test Hollow',
    coins: 500,
    activeId: null,
    theme: { scene: 'grove', startGate: false },
    sprites: [{ id: 'a', name: 'A', element: 'normal', stage: 'baby' }],
  }, overrides || {}));

  const storage = new FakeStorage();
  const SI = window.SaveIntegrity;

  check('save-integrity exposes a versioned API',
    !!SI && SI.VERSION === 1 && SI.RING_SIZE === 3 && SI.RESTORE_LIMIT === 5 && SI.QUARANTINE_LIMIT === 3,
    `v${SI && SI.VERSION}`);

  const titleLimit = SI.titleImageLimit();
  check('the title-image cap stays at the documented size',
    !!titleLimit
      && titleLimit.maxBytes === 96 * 1024
      && titleLimit.maxStoredChars > titleLimit.maxBytes
      && Object.keys(titleLimit).sort().join(',') === 'maxBytes,maxStoredChars',
    titleLimit ? `${titleLimit.maxBytes / 1024} KB` : 'missing');

  const good = SI.describe(save());
  check('describe reads a healthy save', good.ok && good.sprites === 1 && good.coins === 500 && good.hollowName === 'Test Hollow',
    `${good.status} · ${good.sprites} sprites`);

  const truncated = SI.describe('{"v":2,"sprites":[');
  check('describe flags truncated JSON', !truncated.ok && truncated.status === 'invalid-json', truncated.status);

  const future = SI.describe(save({ v: 9 }));
  check('describe flags a save from a newer build', !future.ok && future.status === 'future-version', future.status);

  const empty = SI.describe('');
  check('describe treats an empty payload as empty', empty.bytes === 0 && empty.status === 'empty');

  SI.autoBackup(save(), { storage, now: 1000 });
  check('autoBackup keeps the first copy', SI.backups(storage).length === 1);

  let lazyReads = 0;
  const lazyThrottled = SI.autoBackup(() => {
    lazyReads += 1;
    return save({ coins: 600 });
  }, { storage, now: 2000 });
  check('autoBackup throttles before reading the previous payload',
    lazyThrottled === false && lazyReads === 0, `${lazyReads} payload reads`);

  SI.autoBackup(save({ coins: 600 }), { storage, now: 2000 });
  check('autoBackup is throttled inside the window', SI.backups(storage).length === 1);

  SI.autoBackup(save({ coins: 700 }), { storage, now: 1000 + SI.AUTO_BACKUP_MS + 1 });
  SI.autoBackup(save({ coins: 800 }), { storage, now: 1000 + SI.AUTO_BACKUP_MS * 2 + 2 });
  SI.autoBackup(save({ coins: 900 }), { storage, now: 1000 + SI.AUTO_BACKUP_MS * 3 + 3 });
  const ring = SI.backups(storage);
  check('autoBackup rotates without growing past the ring',
    ring.length === 3 && ring[0].coins === 900 && ring[2].coins === 700,
    `${ring.length} copies · newest ${ring[0] && ring[0].coins}`);

  const realParse = window.SaveSchema.parse;
  let bootParses = 0;
  window.SaveSchema.parse = function (...args) {
    bootParses += 1;
    return realParse.apply(this, args);
  };
  let bootHasCopies = false;
  try { bootHasCopies = SI.hasRecoverableCopy(storage); } finally { window.SaveSchema.parse = realParse; }
  check('hasRecoverableCopy checks metadata without parsing payloads',
    bootHasCopies === true && bootParses === 0, `${bootParses} payload parses`);
  check('hasRecoverableCopy ignores an empty store', SI.hasRecoverableCopy(new FakeStorage()) === false);
  const orphanStore = new FakeStorage();
  orphanStore.setItem(SI.RING_META, JSON.stringify([{ key: 'sprite-hollow.backup.0', slot: 0, at: 1 }]));
  check('hasRecoverableCopy ignores metadata whose payload is gone', SI.hasRecoverableCopy(orphanStore) === false);
  const quarantineOnly = new FakeStorage();
  SI.quarantine('broken', 'invalid-json', { storage: quarantineOnly, now: 4 });
  check('hasRecoverableCopy never treats quarantine as a recoverable copy',
    SI.hasRecoverableCopy(quarantineOnly) === false && SI.quarantined(quarantineOnly).length === 1);

  const before = SI.backups(storage).length;
  const refused = SI.autoBackup('{"v":2,"sprites":[', { storage, now: 1e12, force: true });
  check('autoBackup refuses to store a corrupt payload',
    refused === false && SI.backups(storage).length === before, `${SI.backups(storage).length} copies`);

  for (let i = 0; i < 7; i += 1) SI.createRestorePoint(save({ coins: 1000 + i }), `point ${i}`, { storage, now: 5000 + i });
  const points = SI.restorePoints(storage);
  check('restore points keep only the five newest',
    points.length === 5 && points[0].coins === 1006 && points[4].coins === 1002,
    `${points.length} points · newest ${points[0] && points[0].coins}`);

  const doomed = points[points.length - 1];
  SI.deleteRestorePoint(doomed.key, storage);
  check('deleting a restore point removes its bytes',
    SI.restorePoints(storage).length === 4 && storage.getItem(doomed.key) === null);

  for (let i = 0; i < 5; i += 1) SI.quarantine(`broken-${i}`, 'invalid-json', { storage, now: 9000 + i });
  const held = SI.quarantined(storage);
  check('quarantine keeps three payloads, newest first',
    held.length === 3 && held[0].reason === 'invalid-json' && held[0].bytes === 8,
    `${held.length} held · ${held[0] && held[0].status}`);

  /* A corrupt payload must never enter the ring, so recovery takes the newest
     readable copy. */
  const recoverStore = new FakeStorage();
  SI.autoBackup(save({ coins: 111 }), { storage: recoverStore, now: 1000 });
  SI.autoBackup(save({ coins: 222 }), { storage: recoverStore, now: 1000 + SI.AUTO_BACKUP_MS });
  SI.autoBackup('{"v":2,', { storage: recoverStore, now: 1000 + SI.AUTO_BACKUP_MS * 2, force: true });
  const recovered = SI.recover(recoverStore);
  check('recover picks the newest readable copy',
    !!recovered && recovered.save.coins === 222 && recovered.source === 'backup',
    recovered ? `coins ${recovered.save.coins} from ${recovered.source}` : 'nothing');

  check('recover returns null when nothing is readable', SI.recover(new FakeStorage()) === null);

  const health = SI.health(recoverStore);
  check('health reports copies, sizes and recoverability',
    health.backups.length === 2 && health.backups.every((entry) => entry.ok)
      && health.saveBytes === 0 && health.bytes > 0 && health.recoverable === true,
    `${health.backups.length} backups · ${health.bytes} B`);

  SI.setLastLoad({ status: 'recovered', message: 'invalid-json' });
  check('last load survives a round trip', SI.lastLoad().status === 'recovered', SI.lastLoad() && SI.lastLoad().status);

  SI.setLastLoad({ status: 'write-failed', message: 'QuotaExceededError' });
  const writeBlocked = SI.blockedState();
  check('a failed live write exposes a blocked-save state',
    !!writeBlocked && writeBlocked.status === 'write-failed' && /not saved/i.test(writeBlocked.message),
    writeBlocked && writeBlocked.status);

  SI.setLastLoad({ status: 'slot-write-failed', message: 'QuotaExceededError' });
  check('a failed slot mirror is also a blocked-save state',
    SI.blockedState() && SI.blockedState().status === 'slot-write-failed');

  SI.setLastLoad({ status: 'cloud-restore-blocked', message: 'QuotaExceededError' });
  check('a blocked cloud restore is a blocked-save state',
    SI.blockedState() && SI.blockedState().status === 'cloud-restore-blocked');

  SI.setLastLoad({ status: 'ok', message: '' });
  check('a healthy save clears the blocked-save state', SI.blockedState() === null);

  const roomStore = new FakeStorage();
  SI.quarantine('broken', 'invalid-json', { storage: roomStore, now: 1 });
  SI.createRestorePoint(save(), 'point', { storage: roomStore, now: 2 });
  const freed = SI.makeRoom(roomStore);
  check('makeRoom sheds quarantine before restore points',
    freed && SI.quarantined(roomStore).length === 0 && SI.restorePoints(roomStore).length === 1);

  const backupRoomStore = new FakeStorage();
  SI.autoBackup(save(), { storage: backupRoomStore, now: 10 });
  SI.createRestorePoint(save(), 'point', { storage: backupRoomStore, now: 20 });
  const backupFreed = SI.makeRoom(backupRoomStore);
  check('makeRoom sheds an automatic backup before a manual restore point',
    backupFreed && SI.backups(backupRoomStore).length === 0 && SI.restorePoints(backupRoomStore).length === 1);

  check('a corrupt payload is not stored as a restore point',
    SI.createRestorePoint('{"v":2,', 'broken', { storage: new FakeStorage(), now: 1 }) === null);

  const brokenStore = new FakeStorage();
  brokenStore.failWrites = true;
  let threw = false;
  try {
    SI.autoBackup(save(), { storage: brokenStore, now: 1 });
    SI.createRestorePoint(save(), 'x', { storage: brokenStore, now: 2 });
    SI.quarantine('bad', 'invalid-json', { storage: brokenStore, now: 3 });
  } catch (err) {
    threw = true;
  }
  check('a full or blocked storage never throws', !threw);

  return { pass: checks.length > 0 && checks.every((entry) => entry.ok), checks };
}
