(() => {
  const $ = s => document.querySelector(s);
  const go = v => $(`.nav-item[data-view="${v}"]`).click();
  const drawer = document.createElement("div");
  drawer.className = "drawer"; drawer.hidden = true;
  drawer.innerHTML = `<aside><h2>Mix Code</h2>
    <button data-go="chat">💬 الشات</button>
    <button data-go="providers">🔑 المزودين والمفاتيح</button>
    <button data-go="models">✨ الموديلات</button>
    <button data-add>🧩 إضافة مزود</button>
    <button data-go="server">🖥️ السيرفر</button>
    <button data-go="settings">⚙️ الإعدادات</button>
    <hr><div class="recent"></div><button class="new">✎ Chat</button></aside>`;
  document.body.append(drawer);
  const list = $("#sessionsList"), modal = $("#sessionsModal");
  drawer.querySelector(".recent").append(list);
  const close = () => drawer.hidden = true;
  const menu = document.createElement("button");
  menu.className = "icon-pill"; menu.textContent = "☰";
  menu.onclick = () => { $("#openSessionsBtn").click(); modal.hidden = true; drawer.hidden = false; };
  $(".brand-row").prepend(menu);
  $("#openSessionsBtn").addEventListener("click", e => { if (e.isTrusted) { modal.hidden = true; menu.click(); } });
  list.onclick = e => { modal.hidden = true; if (!e.target.dataset.delSid) { close(); go("chat"); } };
  drawer.onclick = e => { if (e.target === drawer) close(); };
  drawer.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { close(); go(b.dataset.go); });
  drawer.querySelector("[data-add]").onclick = () => { close(); go("providers"); $("#addCustomProviderBtn").click(); };
  drawer.querySelector(".new").onclick = () => { close(); go("chat"); $("#newSessionBtn").click(); };

  const mic = document.createElement("button");
  mic.type = "button"; mic.className = "composer-icon"; mic.textContent = "🎤"; mic.title = "تسجيل صوتي";
  mic.onclick = () => window.MixBridge?.startVoice();
  $("#sendBtn").before(mic);
  window.onVoice = text => {
    const i = $("#chatInput");
    i.value = (i.value + " " + text).trim();
    i.dispatchEvent(new Event("input", { bubbles: true }));
  };
  go("chat");
})();
