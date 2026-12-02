// Share date parsing and edition routing between the regular and December pages.
const journalNavigation = (() => {
  function initialDate(parameter, today = new Date(), search = window.location.search) {
    const value = new URLSearchParams(search).get(parameter);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (match) {
      const year = Number(match[1]), month = Number(match[2]) - 1, day = Number(match[3]);
      const date = new Date(year, month, day);
      if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) return date;
    }
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }

  function shiftedDate(selected, year, month, delta) {
    const first = new Date(year, month + delta, 1);
    const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return new Date(first.getFullYear(), first.getMonth(), Math.min(selected.getDate(), lastDay));
  }

  function openEdition(file, parameter, date, replace = false) {
    const url = new URL(file, window.location.href);
    const pad = value => String(value).padStart(2, "0");
    url.searchParams.set(parameter, `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`);
    if (replace) window.location.replace(url.href);
    else window.location.assign(url.href);
  }

  function showPageTop(tab) {
    // Wait for the page flip's layout update, then leave focus on the visible tab.
    requestAnimationFrame(() => {
      tab.focus({ preventScroll: true });
      tab.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  return { initialDate, shiftedDate, openEdition, showPageTop };
})();
