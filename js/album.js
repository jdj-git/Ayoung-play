// Save one picture per record. Keep the legacy album until the transaction commits.
const legacyKey = 'ay4:photos';
let connection;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('ayoung-album', 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore('photos', { autoIncrement: true });
      store.createIndex('digest', 'digest');
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); connection = null; };
      db.onclose = () => { connection = null; };
      resolve(db);
    };
  });
}

async function picture({url, label}) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url));
  return {url, label, digest: Array.from(new Uint8Array(hash)).join('-')};
}

function insert(db, records) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    const store = tx.objectStore('photos');
    for (const record of records) {
      const find = store.index('digest').getKey(record.digest);
      find.onsuccess = () => {
        if (find.result !== undefined) store.delete(find.result);
        store.add(record);
      };
    }
  });
}

async function connect() {
  const db = await openDatabase();
  let raw;
  try { raw = localStorage.getItem(legacyKey); } catch { return db; }
  if (raw && raw !== '[]') {
    try {
      const old = JSON.parse(raw);
      if (!Array.isArray(old) || !old.every(p => typeof p.url === 'string')) return db;
      await insert(db, await Promise.all(old.reverse().map(picture)));
    } catch (err) {
      db.close();
      throw err;
    }
    try {
      if (localStorage.getItem(legacyKey) === raw) localStorage.removeItem(legacyKey);
    } catch { /* The database already holds a copy. */ }
  }
  return db;
}

export function prepareAlbum() {
  if (!connection) connection = connect().catch(err => { connection = null; throw err; });
  return connection;
}

export function savePhoto(photo) {
  return Promise.all([prepareAlbum(), picture(photo)]).then(([db, record]) => insert(db, [record]));
}

export function photoPage(before) {
  return prepareAlbum().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction('photos');
    const range = before == null ? null : IDBKeyRange.upperBound(before, true);
    const req = tx.objectStore('photos').openCursor(range, 'prev');
    const photos = [];
    let last;
    tx.onabort = () => reject(tx.error);
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor || photos.length === 20) {
        resolve({photos, next: cursor ? last : null});
        return;
      }
      photos.push({ ...cursor.value, key: cursor.primaryKey });
      last = cursor.key;
      cursor.continue();
    };
  }));
}

export function deletePhoto({key, url}) {
  if (key == null) {
    // Only used while the older local album is still being displayed.
    const old = JSON.parse(localStorage.getItem(legacyKey));
    if (!Array.isArray(old) || !old.some(p => p.url === url)) throw new Error('Album changed');
    localStorage.setItem(legacyKey, JSON.stringify(old.filter(p => p.url !== url)));
    return;
  }
  return prepareAlbum().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    tx.objectStore('photos').delete(key);
  }));
}
