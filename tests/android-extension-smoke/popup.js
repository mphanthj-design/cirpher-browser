const output = document.getElementById("result");

document.getElementById("run").addEventListener("click", async () => {
  output.textContent = "Testing…";
  const results = {};
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    results.tabsQuery = { ok: true, activeTabCount: tabs.length, activeTabId: tabs[0]?.id ?? null, url: tabs[0]?.url ?? null };
  } catch (error) {
    results.tabsQuery = { ok: false, error: String(error) };
  }
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    results.activeTab = { ok: Boolean(activeTab?.id), tabId: activeTab?.id ?? null, url: activeTab?.url ?? null };
    if (activeTab?.id) {
      const injected = await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: () => ({ title: document.title, href: location.href, readyState: document.readyState })
      });
      results.scriptingExecuteScript = { ok: true, result: injected[0]?.result ?? null };
    } else {
      results.scriptingExecuteScript = { ok: false, error: "No active tab" };
    }
  } catch (error) {
    results.scriptingExecuteScript = { ok: false, error: String(error) };
  }
  try {
    await chrome.storage.local.set({ cirpherPopupTest: "storage-write-ok" });
    const stored = await chrome.storage.local.get("cirpherPopupTest");
    results.storageLocal = { ok: stored.cirpherPopupTest === "storage-write-ok", value: stored.cirpherPopupTest };
  } catch (error) {
    results.storageLocal = { ok: false, error: String(error) };
  }
  try {
    results.runtimeMessaging = await chrome.runtime.sendMessage({ type: "CIRPHER_SMOKE_PING", payload: "hello-from-popup" });
  } catch (error) {
    results.runtimeMessaging = { ok: false, error: String(error) };
  }
  output.textContent = JSON.stringify(results, null, 2);
});
