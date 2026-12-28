const pageTitle = document.getElementById("page-title");
const pageUrl = document.getElementById("page-url");
const selection = document.getElementById("selection");
const promptInput = document.getElementById("prompt");
const answer = document.getElementById("answer");
const status = document.getElementById("status");
const runButton = document.getElementById("run-demo");

let pageContext = null;

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tabs.length || !tabs[0].id) {
    throw new Error("Không tìm thấy tab đang hoạt động.");
  }
  return tabs[0];
}

document.getElementById("read-page").addEventListener("click", async () => {
  status.textContent = "Đang đọc phần văn bản được chọn…";
  runButton.disabled = true;
  answer.textContent = "Chưa chạy.";
  try {
    const tab = await getActiveTab();
    const injected = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        title: document.title,
        url: location.href,
        selectedText: window.getSelection()?.toString().trim() ?? ""
      })
    });
    const result = injected[0]?.result;
    if (!result) throw new Error("Không nhận được dữ liệu trang.");
    pageContext = {
      title: result.title || tab.title || "",
      url: result.url || tab.url || "",
      selectedText: result.selectedText || ""
    };
    pageTitle.textContent = pageContext.title || "(Không có tiêu đề)";
    pageUrl.textContent = pageContext.url;
    selection.textContent = pageContext.selectedText || "Chưa có văn bản được bôi đen. Anh hãy quay lại trang, chọn một đoạn rồi mở lại tiện ích.";
    runButton.disabled = false;
    status.textContent = "Đã lấy dữ liệu. Anh có thể kiểm tra nội dung trước khi chạy.";
  } catch (error) {
    pageContext = null;
    selection.textContent = "Không thể đọc trang này. Một số trang nội bộ hoặc trang bị hạn chế không cho phép tiện ích truy cập.";
    status.textContent = String(error);
  }
});

runButton.addEventListener("click", async () => {
  if (!pageContext) return;
  status.textContent = "Đang chạy mô phỏng offline…";
  runButton.disabled = true;
  try {
    const response = await chrome.runtime.sendMessage({
      type: "CIRPHER_AI_DEMO",
      payload: {
        title: pageContext.title,
        url: pageContext.url,
        selectedText: pageContext.selectedText,
        prompt: promptInput.value.trim()
      }
    });
    if (!response?.ok) throw new Error(response?.error || "Service worker không trả kết quả.");
    answer.textContent = response.answer;
    status.textContent = "Hoàn tất. Dữ liệu chỉ được xử lý cục bộ trong bản demo.";
  } catch (error) {
    status.textContent = String(error);
  } finally {
    runButton.disabled = false;
  }
});
