self.CirpherMockProvider = {
  generate({ title = "", url = "", selectedText = "", prompt = "" } = {}) {
    const excerpt = String(selectedText).trim();
    const request = String(prompt).trim();
    return [
      "MÔ PHỎNG OFFLINE — chưa gọi mô hình AI thật.",
      "",
      "Yêu cầu: " + (request || "(chưa nhập yêu cầu)"),
      "Trang: " + (title || "(không có tiêu đề)"),
      "URL: " + (url || "(không có URL)"),
      "",
      excerpt
        ? "Đoạn văn bản đã nhận (" + excerpt.length + " ký tự):\n" + excerpt
        : "Chưa có đoạn văn bản được chọn. Hãy bôi đen nội dung trên trang rồi lấy ngữ cảnh lại.",
      "",
      "Luồng popup → service worker → provider đã chạy. Chưa có dữ liệu nào được gửi ra mạng."
    ].join("\n");
  }
};
