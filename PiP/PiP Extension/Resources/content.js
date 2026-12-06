(() => {
  if (window.__pipExtLoaded) return;
  window.__pipExtLoaded = true;

  const BTN_CLASS = "pipx-btn";
  const MIN_SIZE = 120; // ignore tiny/thumbnail videos for the hover button

  // ---- Finding videos (including inside open shadow roots) ----
  function allVideos(root = document, out = []) {
    root.querySelectorAll("video").forEach((v) => out.push(v));
    root.querySelectorAll("*").forEach((el) => {
      if (el.shadowRoot) allVideos(el.shadowRoot, out);
    });
    return out;
  }

  // Full scan is costly on big pages; reuse the result for a short while.
  let cache = [], cacheAt = 0;
  function cachedVideos() {
    const now = performance.now();
    if (now - cacheAt > 1000) { cache = allVideos(); cacheAt = now; }
    return cache;
  }

  function visibleArea(v) {
    const r = v.getBoundingClientRect();
    const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
    const h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
    return w * h;
  }

  // Prefer: playing > has audio/started > largest visible.
  function bestVideo() {
    const vids = allVideos().filter((v) => v.readyState > 0 || v.src || v.currentSrc);
    if (!vids.length) return null;
    const score = (v) =>
      (!v.paused && !v.ended ? 1e9 : 0) +
      (v.currentTime > 0 ? 1e8 : 0) +
      visibleArea(v);
    return vids.sort((a, b) => score(b) - score(a))[0];
  }

  // ---- Entering / leaving PiP ----
  function isInPip(v) {
    return (
      document.pictureInPictureElement === v ||
      v.webkitPresentationMode === "picture-in-picture"
    );
  }

  function anyInPip() {
    if (document.pictureInPictureElement) return document.pictureInPictureElement;
    return allVideos().find((v) => v.webkitPresentationMode === "picture-in-picture") || null;
  }

  async function enterPip(v) {
    // Sites like YouTube set this to hide the native button; lift it.
    v.removeAttribute("disablePictureInPicture");
    v.disablePictureInPicture = false;

    if (typeof v.webkitSetPresentationMode === "function" &&
        v.webkitSupportsPresentationMode?.("picture-in-picture")) {
      v.webkitSetPresentationMode("picture-in-picture");
      // Safari doesn't throw when it refuses; check shortly after.
      await new Promise((r) => setTimeout(r, 250));
      if (isInPip(v)) return true;
    }
    if (typeof v.requestPictureInPicture === "function") {
      await v.requestPictureInPicture();
      return true;
    }
    return false;
  }

  async function exitPip(v) {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else if (v && typeof v.webkitSetPresentationMode === "function") {
      v.webkitSetPresentationMode("inline");
    }
  }

  async function toggle(v) {
    const current = anyInPip();
    if (current) return exitPip(current);
    v = v || bestVideo();
    if (!v) return false;
    try {
      return await enterPip(v);
    } catch (e) {
      // Usually "NotAllowedError": the browser wants a click on the page itself.
      showPrompt(v);
      return false;
    }
  }

  // ---- Fallback prompt when Safari wants a real click in the page ----
  let promptEl = null;
  function showPrompt(v) {
    if (promptEl) promptEl.remove();
    promptEl = document.createElement("button");
    promptEl.className = "pipx-prompt";
    promptEl.textContent = "Click to open Picture in Picture";
    promptEl.addEventListener("click", async (e) => {
      e.stopPropagation();
      promptEl.remove();
      promptEl = null;
      try { await enterPip(v); } catch (_) {}
    });
    document.documentElement.appendChild(promptEl);
    setTimeout(() => { promptEl?.remove(); promptEl = null; }, 6000);
  }

  // ---- Hover button on each video ----
  const ICON =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' +
    '<rect x="2" y="4" width="20" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<rect x="12" y="11" width="8" height="7" rx="1.2" fill="currentColor"/></svg>';

  const btn = document.createElement("button");
  btn.className = BTN_CLASS;
  btn.type = "button";
  btn.title = "Picture in Picture (⌥⇧P)";
  btn.innerHTML = ICON;
  let hovered = null;
  let hideTimer = null;

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (hovered) toggle(hovered);
  }, true);
  btn.addEventListener("mouseenter", () => clearTimeout(hideTimer));
  btn.addEventListener("mouseleave", scheduleHide);

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      btn.classList.remove("pipx-show");
      hovered = null;
    }, 1200);
  }

  function placeOn(v) {
    const r = v.getBoundingClientRect();
    if (r.width < MIN_SIZE || r.height < MIN_SIZE * 0.56) return;
    if (!btn.isConnected) document.documentElement.appendChild(btn);
    hovered = v;
    btn.style.top = `${Math.max(r.top, 0) + 10}px`;
    btn.style.left = `${Math.min(r.right, innerWidth) - 46}px`;
    btn.classList.add("pipx-show");
    clearTimeout(hideTimer);
  }

  // Many players cover the <video> with overlay divs, so hit-test by geometry.
  document.addEventListener("mousemove", (e) => {
    if (e.target === btn || btn.contains(e.target)) return;
    const v = cachedVideos().find((v) => {
      const r = v.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right &&
             e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (v) placeOn(v);
    else if (hovered) scheduleHide();
  }, { passive: true });

  addEventListener("scroll", () => { if (hovered) placeOn(hovered); }, { passive: true, capture: true });

  // ---- Messages from the toolbar button / shortcut ----
  browser.runtime.onMessage.addListener((msg) => {
    if (msg?.type !== "toggle-pip") return;
    // Every frame gets the message. Only act if this frame holds a video;
    // top frame defers to iframes when it has none.
    if (anyInPip() || bestVideo()) toggle();
  });
})();
