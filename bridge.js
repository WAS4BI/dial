// Isolated world: passes the tab's volume from the extension to page.js.
(() => {
  const EV = "dial-3f8a1c-vol";
  const post = (vol) => window.dispatchEvent(new CustomEvent(EV, { detail: Number(vol) }));
  const ask = () =>
    chrome.runtime
      .sendMessage({ type: "dial-get" })
      .then((r) => r && post(r.vol))
      .catch(() => {});

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (!msg) return;
    if (msg.type === "dial-vol") post(msg.vol);
    if (msg.type === "dial-ping") reply(true);
  });
  // Back/forward cache: messages sent while the page was stored were missed.
  window.addEventListener("pageshow", (e) => e.persisted && ask());
  ask();
})();
