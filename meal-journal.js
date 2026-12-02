// Shared meal reflection and photo controls for both journal editions.
const mealJournal = (() => {
  let adapter;
  let els;
  let imageDataUrl = "";
  let photoRequest = 0;

  function resize() {
    adapter.resize();
  }

  function setBusy(busy) {
    els.imageInput.disabled = busy;
    els.saveButton.disabled = busy;
    els.removeButton.disabled = busy || !imageDataUrl;
  }

  function renderPhoto() {
    const hasImage = Boolean(imageDataUrl);
    journalPhotoStorage.bind(els.preview, imageDataUrl).catch(() => {
      els.status.textContent = "Couldn’t load the saved meal photo.";
    });
    els.frame.classList.toggle("hasImage", hasImage);
    els.frame.hidden = !hasImage;
    els.removeButton.hidden = !hasImage;
    els.removeButton.disabled = !hasImage;
    resize();
  }

  function saveFields(fields) {
    const entries = adapter.loadEntries();
    const entry = adapter.getEntry(entries, adapter.getDate());
    Object.assign(entry.morning, fields);
    entry.updatedAt = Date.now();
    adapter.saveEntries(entries);
    adapter.refresh();
  }

  function writeTo(morning) {
    morning.mealDescription = els.description.value;
    morning.mealImageDataUrl = imageDataUrl;
  }

  function load(morning) {
    photoRequest++;
    els.imageInput.value = "";
    els.description.value = morning.mealDescription || "";
    imageDataUrl = morning.mealImageDataUrl || "";
    els.status.textContent = "";
    renderPhoto();
    setBusy(false);
  }

  function saveMeal() {
    try {
      saveFields({ mealDescription: els.description.value, mealImageDataUrl: imageDataUrl });
      els.status.textContent = "Meal saved.";
    } catch {
      els.status.textContent = "Couldn’t save your meal. Please try again or use a smaller photo.";
    }
    resize();
  }

  async function selectPhoto(file) {
    if (!file) return;
    const date = adapter.getDate();
    const request = ++photoRequest;
    setBusy(true);
    els.status.textContent = "Preparing your meal photo…";
    resize();
    let storedPhoto = "";
    try {
      const dataUrl = await adapter.photoUrl(file);
      storedPhoto = dataUrl;
      if (request !== photoRequest || adapter.getDate() !== date || els.imageInput.files[0] !== file) {
        await adapter.discardPhoto(dataUrl).catch(() => {});
        return;
      }
      saveFields({ mealImageDataUrl: dataUrl });
      imageDataUrl = dataUrl;
      renderPhoto();
      els.status.textContent = "Meal photo saved. Add your reflection and choose Save my meal.";
    } catch {
      if (storedPhoto) await adapter.discardPhoto(storedPhoto).catch(() => {});
      if (request === photoRequest && adapter.getDate() === date) {
        els.status.textContent = "Couldn’t save that meal photo. Try another photo or a smaller copy.";
      }
    } finally {
      if (request === photoRequest) {
        els.imageInput.value = "";
        setBusy(false);
        resize();
      }
    }
  }

  function removePhoto() {
    try {
      saveFields({ mealImageDataUrl: "" });
      imageDataUrl = "";
      renderPhoto();
      els.status.textContent = "Meal photo removed.";
    } catch {
      els.status.textContent = "Couldn’t remove the meal photo. Please try again.";
    }
    resize();
  }

  function init(options) {
    if (adapter) return;
    adapter = options;
    els = {
      description: document.getElementById("mealDescription"),
      imageInput: document.getElementById("mealImageInput"),
      preview: document.getElementById("mealImagePreview"),
      frame: document.getElementById("mealPhotoFrame"),
      saveButton: document.getElementById("saveMealBtn"),
      removeButton: document.getElementById("removeMealImageBtn"),
      status: document.getElementById("mealStatus"),
    };
    els.saveButton.addEventListener("click", saveMeal);
    els.removeButton.addEventListener("click", removePhoto);
    els.imageInput.addEventListener("change", event => selectPhoto(event.target.files?.[0]));
    els.description.addEventListener("input", () => {
      els.status.textContent = "Meal changes not saved yet.";
      resize();
    });
  }

  return { init, load, writeTo };
})();
