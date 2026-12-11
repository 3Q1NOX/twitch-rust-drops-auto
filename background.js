// Arka plandaki sekmede zamanlayıcılar yavaşlatılır; ritmi service worker verir.
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "rdo:beat") return;
  const id = setInterval(() => port.postMessage(1), 5000);
  port.onMessage.addListener(() => {}); // gelen yanıt service worker'ı uyanık tutar
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError; // bfcache kapanışı beklenen durum, hata olarak kaydedilmesin
    clearInterval(id);
  });
});

// Chrome bellek tasarrufu sekmeyi uykuya atmasın.
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== "rdo:keepalive" || !sender.tab) return;
  chrome.tabs.update(sender.tab.id, { autoDiscardable: !msg.on }).catch(() => {});
});

// Content script CORS'a takılır; Facepunch sayfasını service worker çeker.
chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg?.type !== "rdo:facepunch") return;
  fetch("https://twitch.facepunch.com/", { cache: "no-store" })
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error("HTTP " + r.status))))
    .then((html) => reply({ ok: true, html }))
    .catch((e) => reply({ ok: false, error: e.message }));
  return true;
});
