chrome.runtime.onInstalled.addListener(async () => {
  await chrome.storage.local.set({ cirpherInstalledAt: new Date().toISOString() });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "CIRPHER_SMOKE_PING") return;
  (async () => {
    const record = {
      receivedAt: new Date().toISOString(),
      senderTabId: sender.tab?.id ?? null,
      payload: message.payload ?? null
    };
    await chrome.storage.local.set({ cirpherLastMessage: record });
    sendResponse({ ok: true, worker: "alive", record });
  })().catch(error => sendResponse({ ok: false, error: String(error) }));
  return true;
});
