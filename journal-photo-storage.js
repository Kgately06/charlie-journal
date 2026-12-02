// Photos live in IndexedDB; journal text keeps small references in localStorage.
const journalPhotoStorage = (() => {
  const prefix = "journal-photo:";
  const fields = ["craftImageDataUrl", "pictureOfDayDataUrl", "mealImageDataUrl"];
  const images = new WeakMap();
  let database;

  function open() {
    if (!database) database = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("Photo storage is unavailable.")); return; }
      const request = indexedDB.open("dream-believer-photos", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("photos");
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Photo storage is busy in another window."));
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
    }).catch(error => { database = null; throw error; });
    return database;
  }

  async function transaction(mode, work) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("photos", mode);
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onerror = tx.onabort = () => reject(tx.error || new Error("Couldn’t store the photo."));
      try { work(tx.objectStore("photos"), value => { result = value; }); }
      catch (error) { tx.abort(); reject(error); }
    });
  }

  function key() { return prefix + crypto.randomUUID(); }
  function isReference(value) { return typeof value === "string" && value.startsWith(prefix); }
  function references(entries) {
    const refs = new Set();
    for (const entry of Object.values(entries || {})) {
      for (const field of fields) {
        const value = entry?.morning?.[field];
        if (isReference(value)) refs.add(value);
      }
    }
    return refs;
  }

  async function prepare(file) {
    const url = URL.createObjectURL(file);
    let blob;
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const scale = Math.min(1, 1440 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Couldn’t prepare that photo.");
      context.fillStyle = "white";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Couldn’t prepare that photo.")), "image/jpeg", .78));
    } finally { URL.revokeObjectURL(url); }
    const ref = key();
    await transaction("readwrite", store => store.put(blob, ref));
    return ref;
  }

  async function bind(image, value) {
    const previous = images.get(image);
    if (previous?.url) URL.revokeObjectURL(previous.url);
    const state = {};
    images.set(image, state);
    image.removeAttribute("src");
    if (!value) return;
    if (!isReference(value)) { image.src = value; return; }
    const blob = await transaction("readonly", (store, done) => {
      const request = store.get(value);
      request.onsuccess = () => done(request.result);
    });
    if (images.get(image) !== state) return;
    if (!blob) throw new Error("The saved photo couldn’t be loaded.");
    state.url = URL.createObjectURL(blob);
    image.src = state.url;
  }

  async function migrate(storageKey) {
    try {
      const original = localStorage.getItem(storageKey);
      if (!original) return false;
      const entries = JSON.parse(original);
      const records = [];
      for (const entry of Object.values(entries || {})) {
        for (const field of fields) {
          const value = entry?.morning?.[field];
          if (typeof value !== "string" || !value.startsWith("data:image/")) continue;
          const blob = await (await fetch(value)).blob();
          const ref = key();
          records.push([ref, blob]);
          entry.morning[field] = ref;
        }
      }
      if (!records.length) return false;
      // Commit all photos before changing the original journal record.
      await transaction("readwrite", store => {
        for (const [ref, blob] of records) store.put(blob, ref);
      });
      // Another tab may have saved while migration was running.
      if (localStorage.getItem(storageKey) !== original) {
        await transaction("readwrite", store => { for (const [ref] of records) store.delete(ref); });
        return false;
      }
      try { localStorage.setItem(storageKey, JSON.stringify(entries)); }
      catch (error) {
        await transaction("readwrite", store => { for (const [ref] of records) store.delete(ref); });
        throw error;
      }
      return false;
    } catch { return true; } // Keep the original inline photos if migration fails.
  }

  async function discard(ref, storageKey) {
    if (!isReference(ref)) return;
    // Never delete a photo that a completed save still references.
    const entries = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (references(entries).has(ref)) return;
    await transaction("readwrite", store => store.delete(ref));
  }

  function releaseRemoved(before, after, storageKey) {
    const retained = references(after);
    for (const ref of references(before)) {
      if (!retained.has(ref)) discard(ref, storageKey).catch(() => {});
    }
  }

  return { prepare, bind, migrate, discard, releaseRemoved, isReference };
})();
