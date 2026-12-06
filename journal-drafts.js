// Shared text-save path for both editions. Photos are saved only by their
// explicit select/remove controls, never from an older tab's form.
const journalDrafts = (() => {
  const dirty = new Set();
  const morning = new Set(["goalsToday", "lookingForwardTo", "needToDoToday", "craftDescription", "mealDescription"]);
  const night = new Set(["gratefulFor", "madeMeHappy", "betterTomorrow", "madeTodayBetter", "weeklyGoal"]);
  const manualButtons = "#saveMorningBtn, #saveNightBtn, #saveMealBtn, #saveCraftBtn";
  let status;
  let timer;

  function changedValues(ids, day) {
    const changes = [];
    for (const id of ids) {
      const field = document.getElementById(id);
      if (!field) continue;
      if (morning.has(id)) changes.push(["morning", id, field.value]);
      else if (night.has(id) && (id !== "weeklyGoal" || day === 0)) changes.push(["night", id, field.value]);
      else if (id === "readingAnswer" && (day === 0 || day === 3)) {
        changes.push(["morning", day === 0 ? "readingTitle" : "readingProgress", field.value]);
      }
    }
    return changes;
  }

  function flush(only) {
    const fields = only ? (dirty.has(only) ? [only] : []) : [...dirty];
    if (!only) {
      clearTimeout(timer);
      timer = undefined;
    }
    if (!fields.length) return true;
    let gotStar = false;
    const changes = changedValues(fields, selectedDate.getDay());
    try {
      if (changes.length) {
        const entries = loadAllEntries();
        const iso = toISODate(selectedDate);
        const entry = getEntry(entries, iso);
        for (const [page, key, value] of changes) {
          (entry[page] ||= {})[key] = value;
        }
        entry.updatedAt = Date.now();
        gotStar = awardStarIfEligible(entries, iso);
        saveAllEntries(entries);
      }
    } catch {
      status("Couldn’t save your writing. Your answers are still here. Please try again before changing dates.");
      return false;
    }
    fields.forEach(id => dirty.delete(id));
    if (!dirty.size) {
      clearTimeout(timer);
      timer = undefined;
    }
    if (!changes.length) return true;
    renderSelectedDateHeader();
    if (fields.includes("craftDescription")) {
      const label = document.getElementById("craftStatus");
      if (label) label.textContent = "Craft reflection saved.";
    }
    if (fields.includes("mealDescription")) {
      const label = document.getElementById("mealStatus");
      if (label) label.textContent = "Meal reflection saved.";
    }
    if (gotStar) {
      showStarCelebration();
      playStarSound();
    }
    status(gotStar ? "Writing saved. You earned ⭐ for completing both pages!" : "Writing saved.");
    return true;
  }

  function saveButton(event) {
    const button = event.target.closest?.(manualButtons);
    if (!button || button.disabled) return;
    // Route the existing controls through the shared, field-aware path rather
    // than the full-form listeners shipped with the two page templates.
    event.preventDefault();
    event.stopImmediatePropagation();
    const field = button.id === "saveMealBtn" ? "mealDescription"
      : button.id === "saveCraftBtn" ? "craftDescription" : undefined;
    const wasDirty = field ? dirty.has(field) : dirty.size > 0;
    const saved = flush(field);
    const label = field && document.getElementById(field === "mealDescription" ? "mealStatus" : "craftStatus");
    if (!saved && label) label.textContent = "Couldn’t save your reflection. Please try again.";
    else if (saved && !wasDirty) {
      if (label) label.textContent = "No new changes to save.";
      else status("No new changes to save.");
    }
  }

  function init(options) {
    if (status) return;
    status = options.status;
    document.addEventListener("click", saveButton, true);
    document.addEventListener("input", event => {
      const field = event.target;
      if (!field.matches("textarea") || !field.closest("#morningPage, #nightPage")) return;
      if (!morning.has(field.id) && !night.has(field.id) && field.id !== "readingAnswer") return;
      dirty.add(field.id);
      status("Saving your writing…");
      clearTimeout(timer);
      timer = setTimeout(() => flush(), 400);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    window.addEventListener("pagehide", () => flush());
    window.addEventListener("beforeunload", event => {
      if (!flush()) {
        event.preventDefault();
        event.returnValue = "";
      }
    });
  }

  return { init, flush };
})();
