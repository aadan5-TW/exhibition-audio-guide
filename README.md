# 個人展覽足跡與語音導覽圖鑑（exhibition-audio-guide）

暗色系逛展友善的個人展覽足跡與語音導覽圖鑑 PWA（純前端 ES Module + Web Speech API，支援 GitHub Pages 部署與本機離線快取）。

## Gemini API 預設設定（Plan A）

「拍展牌 AI 辨識並生成導覽」功能串接 **Gemini Interactions API (`v1`)**，API Key 僅存於本機瀏覽器 `localStorage`：

- **首選（Primary）**：`gemini-helium`
- **備援 1（Fallback 1）**：`gemini-3.5-flash-lite`
- **備援 2（Fallback 2）**：`gemini-4-neon`
- **預設思考等級**：`medium`（均衡）

（於介面「偏好模型／辨識複雜度」選單仍可手動切換；若瀏覽器曾儲存舊版偏好，手動選回 `gemini-helium` + `medium` 即可。）
