(() => {
  const $ = s => document.querySelector(s);
  const nav = $("#bottomNav"), list = $("#providerList");

  // Dock spring indicator
  const dot = document.createElement("i");
  dot.className = "dock-dot";
  nav.prepend(dot);
  const moveDot = () => {
    const a = nav.querySelector(".nav-item.active");
    dot.style.width = a.offsetWidth + "px";
    dot.style.transform = `translateX(${a.offsetLeft}px)`;
  };

  // Mini bar
  const mini = document.createElement("div");
  mini.className = "mini";
  mini.innerHTML = '<img src="mix-logo.png" alt=""><span></span><div class="eq"><i></i><i></i><i></i></div><button type="button" aria-label="Chat">▶</button>';
  document.body.append(mini);
  const chatTab = nav.querySelector('[data-view="chat"]');
  const syncMini = () => {
    const live = !$("#stopIcon").hasAttribute("hidden");
    mini.hidden = chatTab.classList.contains("active") || !$("#providerModal").hidden;
    mini.classList.toggle("live", live);
    mini.querySelector("button").textContent = live ? "■" : "▶";
    mini.querySelector("span").textContent = $("#currentSessionName").textContent || "Mix Free Code";
  };
  mini.querySelector("button").onclick = () => ($("#stopIcon").hasAttribute("hidden") ? chatTab : $("#sendBtn")).click();

  // Perspective carousel
  const track = document.createElement("div");
  track.className = "carousel";
  $("#view-providers").prepend(track);
  const colors = ["#ff4d00", "#7c3aed", "#e11d48", "#2563eb", "#059669", "#d946ef"];
  let current = -1, frame = 0, key = "";
  const paint = () => {
    frame = 0;
    if (!track.clientWidth) return;
    const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
    let best = 0, min = Infinity;
    [...track.children].forEach((slot, i) => {
      const r = slot.getBoundingClientRect();
      const d = Math.max(-1, Math.min(1, (r.left + r.width / 2 - mid) / r.width));
      const card = slot.firstChild;
      card.style.transform = `rotateY(${-28 * d}deg) scale(${1 - .16 * Math.abs(d)})`;
      card.style.opacity = 1 - .45 * Math.abs(d);
      if (Math.abs(d) < min) { min = Math.abs(d); best = i; }
    });
    if (best !== current) {
      current = best;
      document.body.style.setProperty("--glow", colors[best % colors.length]);
    }
  };
  const schedule = () => { frame ||= requestAnimationFrame(paint); };
  track.addEventListener("scroll", schedule, { passive: true });

  // Hero cards mirror the first six rendered providers (configured ones come first)
  const build = () => {
    const cards = [...list.querySelectorAll(".provider-card")].slice(0, 6);
    const next = cards.map(c => c.dataset.pid + c.querySelector(".pc-status").textContent).join();
    if (!cards.length || next === key) return;
    key = next;
    track.replaceChildren(...cards.map(c => {
      const slot = document.createElement("div"), hero = document.createElement("div");
      const name = document.createElement("b"), status = document.createElement("small");
      slot.className = "slot";
      hero.className = "hero";
      name.textContent = c.querySelector(".pc-name").textContent;
      status.textContent = c.querySelector(".pc-status").textContent;
      hero.append(c.querySelector("img").cloneNode(), name, status);
      hero.onclick = () => list.querySelector(`[data-pid="${CSS.escape(c.dataset.pid)}"]`)?.click();
      slot.append(hero);
      return slot;
    }));
    current = -1;
    schedule();
  };

  // Light haptic on every press
  document.addEventListener("click", e => {
    if (e.target.closest("button,.provider-card,.hero")) navigator.vibrate?.(8);
  }, true);

  const refresh = () => { moveDot(); syncMini(); schedule(); };
  new MutationObserver(build).observe(list, { childList: true });
  const watch = new MutationObserver(refresh);
  [nav, $("#stopIcon"), $("#providerModal"), $("#currentSessionName")].forEach((el, i) =>
    watch.observe(el, i ? { attributes: true, childList: true } : { attributes: true, subtree: true, attributeFilter: ["class"] }));
  new MutationObserver(() => requestAnimationFrame(refresh)).observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
  addEventListener("resize", refresh);
  $("#providerSearch").addEventListener("input", e => { track.hidden = !!e.target.value; schedule(); });
  build();
  refresh();
})();
