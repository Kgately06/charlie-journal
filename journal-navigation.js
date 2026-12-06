// Share date parsing and edition routing between the regular and December pages.
const journalNavigation = (() => {
  function explicitDate(parameter, search) {
    const value = new URLSearchParams(search).get(parameter);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (match) {
      const year = Number(match[1]), month = Number(match[2]) - 1, day = Number(match[3]);
      const date = new Date(year, month, day);
      if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) return date;
    }
    return null;
  }

  function initialDate(parameter, today = new Date(), search = window.location.search) {
    return explicitDate(parameter, search) || new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }

  function shiftedDate(selected, year, month, delta) {
    const first = new Date(year, month + delta, 1);
    const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return new Date(first.getFullYear(), first.getMonth(), Math.min(selected.getDate(), lastDay));
  }

  function openEdition(file, parameter, date, replace = false) {
    const url = new URL(file, window.location.href);
    // Startup redirects should remain date-free unless the incoming link was pinned.
    // User-initiated edition changes always keep the date they chose.
    const sourceParameter = parameter === "holiday" ? "date" : "holiday";
    if (!replace || explicitDate(sourceParameter, window.location.search)) {
      const pad = value => String(value).padStart(2, "0");
      url.searchParams.set(parameter, `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`);
    }
    if (replace) window.location.replace(url.href);
    else window.location.assign(url.href);
  }

  let cancelPageScroll = () => {};
  function showPageTop(tab) {
    cancelPageScroll();
    const flip = document.getElementById("pageFlip");
    let timer;
    function align() {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        // Keep keyboard focus in the header, without pulling the screen back to the tabs.
        const headerControl = document.getElementById(tab.id === "nightTab" ? "nightQuick" : "morningQuick");
        (headerControl || tab).focus({ preventScroll: true });
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }));
    }
    function cleanup() {
      clearTimeout(timer);
      flip?.removeEventListener("transitionend", onTransition);
    }
    function finish() { cleanup(); align(); }
    function onTransition(event) {
      if (event.target === flip && event.propertyName === "transform") finish();
    }
    flip?.addEventListener("transitionend", onTransition);
    // Also handles reduced motion and browsers that omit transitionend.
    timer = setTimeout(finish, 650);
    cancelPageScroll = cleanup;
    align();
  }

  // Both editions rebuild the calendar synchronously after a successful day
  // selection. A failed draft save leaves the original day button connected.
  document.addEventListener("click", event => {
    const day = event.target.closest?.("button.dayBtn[role=gridcell]:not(:disabled)");
    if (!day) return;
    requestAnimationFrame(() => {
      if (day.isConnected) return;
      const date = document.getElementById("selectedDateText");
      if (date) {
        date.setAttribute("tabindex", "-1");
        date.focus({ preventScroll: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
  }, true);

  return { initialDate, shiftedDate, openEdition, showPageTop };
})();
