// Display the chosen cursor on deliberate finger taps without intercepting controls.
(() => {
  let start;
  let icon;
  let timer;
  function clear() {
    if (icon) icon.remove();
    icon = undefined;
    clearTimeout(timer);
  }
  document.addEventListener("pointerdown", event => {
    start = event.pointerType === "touch" && event.isPrimary
      ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined;
  }, { passive: true });
  document.addEventListener("pointercancel", () => { start = undefined; clear(); }, { passive: true });
  document.addEventListener("scroll", clear, { passive: true, capture: true });
  document.addEventListener("pointerup", event => {
    const tap = start;
    start = undefined;
    if (!tap || event.pointerType !== "touch" || !event.isPrimary || event.pointerId !== tap.id) return;
    if (Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 12) return;
    if (event.target.closest?.(".cursorButtons") || !document.documentElement.classList.contains("customCursor")) return;
    const css = document.documentElement.style.getPropertyValue("--journal-cursor");
    const match = /url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/.exec(css);
    if (!match) return;
    clear();
    icon = document.createElement("img");
    icon.src = (match[1] || match[2] || match[3]).trim();
    icon.alt = "";
    icon.setAttribute("aria-hidden", "true");
    icon.className = "touchCursorArtwork";
    const left = Math.max(0, Math.min(window.innerWidth - 32, event.clientX - 16));
    const preferredTop = event.clientY < 48 ? event.clientY + 12 : event.clientY - 46;
    const top = Math.max(0, Math.min(window.innerHeight - 32, preferredTop));
    Object.assign(icon.style, { position: "fixed", pointerEvents: "none", width: "32px", height: "32px", left: `${left}px`, top: `${top}px`, zIndex: "2147483647" });
    document.body.appendChild(icon);
    timer = setTimeout(clear, 450);
  }, { passive: true });
})();
