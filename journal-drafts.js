// Keep text drafts safe before date changes, redirects, and page exits.
const journalDrafts = (() => {
  const dirty = new Set();
  let adapter;
  let timer;

  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!dirty.size) return true;
    try {
      adapter.save(new Set(dirty));
      dirty.clear();
      return true;
    } catch {
      adapter.status("Couldn’t save your writing. Your answers are still here. Please try saving again before changing dates.");
      return false;
    }
  }

  function init(options) {
    if (adapter) return;
    adapter = options;
    document.addEventListener("input", event => {
      const field = event.target;
      if (!field.matches("textarea") || !field.closest("#morningPage, #nightPage")) return;
      dirty.add(field.id);
      adapter.status("Saving your writing…");
      clearTimeout(timer);
      timer = setTimeout(flush, 400);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", event => {
      if (!flush()) {
        event.preventDefault();
        event.returnValue = "";
      }
    });
  }

  return { init, flush };
})();
