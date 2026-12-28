importScripts("mock-provider.js");

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "CIRPHER_AI_DEMO") return;
  try {
    const answer = self.CirpherMockProvider.generate(message.payload ?? {});
    sendResponse({ ok: true, answer });
  } catch (error) {
    sendResponse({ ok: false, error: String(error) });
  }
});
