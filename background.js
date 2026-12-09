// Keeps each tab's volume (0-100) in chrome.storage.session, keyed by tab id.
const key = (id) => "t" + id;

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg && msg.type === "dial-get" && sender.tab) {
    const k = key(sender.tab.id);
    chrome.storage.session.get(k).then((r) => reply({ vol: r[k] ?? 100 }));
    return true;
  }
});

chrome.tabs.onRemoved.addListener((id) => chrome.storage.session.remove(key(id)));

// Prerendered or restored pages swap in under a new tab id: carry the volume over.
chrome.tabs.onReplaced.addListener(async (added, removed) => {
  const r = await chrome.storage.session.get(key(removed));
  if (r[key(removed)] !== undefined) {
    await chrome.storage.session.set({ [key(added)]: r[key(removed)] });
    await chrome.storage.session.remove(key(removed));
  }
});
