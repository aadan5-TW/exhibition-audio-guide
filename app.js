/**
 * 個人展覽足跡與語音導覽圖鑑
 * Pure frontend ES Module — GitHub Pages & Mobile-first friendly
 * Supports 66+ artwork exhibitions: Auto-Play Next, Auto-Scroll Glow, Quick Jump, Custom Add & Export JSON
 */

const SPEECH_RATES = [0.8, 1.0, 1.25, 1.5];
const PREF_AUTO_PLAY_KEY = 'pref_auto_play_next';
const PREF_SPEECH_VOICE_KEY = 'pref_speech_voice_uri';
const PREF_THEME_KEY = 'pref_theme';
const PREF_GEMINI_API_KEY = 'pref_gemini_api_key';
const PREF_GEMINI_MODEL = 'pref_gemini_model';
const PREF_GEMINI_THINKING = 'pref_gemini_thinking_level';
const PREF_GEMINI_WEB_SEARCH = 'pref_gemini_web_search';
const GEMINI_DEFAULT_MODEL = 'gemini-helium';
const GEMINI_DEFAULT_THINKING = 'medium';
const GEMINI_INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1/interactions';
const HAS_SPEECH = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

const APP_VERSION = 'v1.21.0';
const APP_CREATOR = 'Edward';
const APP_CHANGELOG = [
  {
    version: 'v1.21.0',
    date: '2027-01-02',
    items: [
      '交叉核對臺中綠美圖《蠍子與青蛙：國巨基金會典藏展》官方 TGM GO 全部 20 個導覽點（5F 展覽室 D：401–409、6F 展覽室 E：501–511），確認全展 66 件作品排序與數量 100% 一致',
      '校正 11 件作品精確年份（含里希特《毛澤東》1968→1971、巴塞利茲《伊戈兒》→1971、傅丹→2020、布爾喬亞《編織的孩子》→2002 等）與巴內特・紐曼《白焰之一》色彩描述（海藍色域與赭黃／深藍垂直拉鍊）',
      '全面體檢 66 件作品媒材與視覺描述：修正畢卡索《哭泣的女人之一》為黑白銅版畫（移除誤植的紅黃藍油畫描述）、507 素描展間（#50–#54）改為紙本素描、常玉《荷塘白鶴》改為六扇屏風、里希特《毛澤東》為油彩畫布、席勒《男人與女人（擁抱）》為紙本膠彩，並補實卡特蘭《謊言》《始》與庫爾特鹿紋細節',
      '融合館方策展脈絡充實導覽稿與場館動線攻略（M02），並於作品卡片新增「館方 401・Ⅰ」外連徽章與編號搜尋支援',
    ],
  },
  {
    version: 'v1.20.0',
    date: '2027-01-01',
    items: [
      '升級 AI 現場導覽為「兩段式策展人深度生成」：Step 1 精準辨識展牌與作品、自動串接本地 156 位藝術家檔案，Step 2 內建標竿範本並啟用 Google Search 聯網查證，以純散文模式撰寫約 500 字深度口語導覽',
      '支援「主圖＋展牌／細節」雙圖上傳（可一鍵互換主圖），解決拍展牌看不到畫面的資訊缺口',
      '新增導覽稿即時字數與預估時長顯示、「✨ 深化／重寫導覽稿」一鍵重寫按鈕，以及輕量模型（3.5 Flash-Lite）深度提醒',
    ],
  },
  {
    version: 'v1.19.0',
    date: '2026-12-31',
    items: [
      '全館擴充至 213 則導覽（156 位畫家／藝術家）：補齊富邦《托雷多 I》全展 52/52 件真跡（含拆分夏爾丹合併條目）、富邦《托雷多 II》擴充至 56/57 件已查證托雷多借展作品',
      '國美館《時代印記》與 2026 亞雙《共織》擴充至 16 件代表作，並將 6 張文化部原圖轉存標準 RGB JPEG 提升載入相容性',
      '新增 65 則策展人深度語音導覽 MP3 與 62 位藝術家圖鑑簡介；《托雷多 II》7 件受版權保護的現代借展作品採用官方 2000px 展廳實景並於導覽稿內誠實標註',
    ],
  },
  {
    version: 'v1.18.0',
    date: '2026-12-31',
    items: [
      '全面潤飾全館 5 場展覽共 132 則原本以問句收尾的導覽稿，改為更自然多變的策展人收束（畫面餘韻、歷史回響與現場細節），並重新合成對應的 Neural TTS 語音 MP3',
      '優化「AI 辨識展牌並生成導覽」提示詞，未來現場新生成的導覽稿也不再制式使用反問句結尾',
    ],
  },
  {
    version: 'v1.17.0',
    date: '2026-12-31',
    items: [
      '專為 Google Pixel 10 Pro Fold 折疊／展開優化：新增 680px 展開斷點與避開中線摺痕的 24px 雙欄間距（支援 CSS viewport-segments）',
      '展開內螢幕（1:1 方形）最佳化垂直空間：展覽工具列與底部迷你播放器自動轉為精簡橫向排版，作品清單、博物館分組與畫家圖鑑自動切換雙欄呈現',
      '電腦寬螢幕（≥1280px）支援三欄作品清單與三欄畫家圖鑑，彈窗與大圖燈箱同步放大適配',
    ],
  },
  {
    version: 'v1.16.0',
    date: '2026-12-31',
    items: [
      '首頁新增「畫家圖鑑」分頁：完整收錄全館 94 位畫家與藝術家的生平、流派、風格關鍵字與策展人深度簡介',
      '支援依藝術時期（文藝復興／巴洛克、古典／浪漫、印象派與現代、戰後與當代、台灣與日本美術）篩選與即時關鍵字搜尋',
      '每位畫家卡片均整合本圖鑑收錄作品清單，點擊即可直接跳轉至對應展覽的該件作品，並支援語音朗讀畫家簡介',
    ],
  },
  {
    version: 'v1.15.1',
    date: '2026-12-31',
    items: [
      '全面升級作品高解析度圖源（富邦兩檔展切換為無壓縮原圖、Wikimedia 升級 1920px，《蠍子與青蛙》批次替換為美術館／Wikimedia 高清原圖）',
      '作品大圖燈箱新增多段放大檢視（100%／200%／300%，支援點擊放大與滑動平移細看筆觸）',
      '現場拍照壓縮上限提升至 1280px（畫質 85%），並將高解析度抓圖規範存為永久技能',
    ],
  },
  {
    version: 'v1.15.0',
    date: '2026-12-31',
    items: [
      '全館 5 場展覽共 148 件作品與博物館介紹，全面升級為「策展人深度版」導覽稿（約 2 分鐘）並重新合成全套高品質 Neural TTS 語音 MP3',
      'AI 現場拍展牌辨識預設複雜度調整為「中（medium）」並升級為「策展人深度導覽（約 2 分鐘）」提示詞，涵蓋視覺技法、時代故事、美術史定位與現場隱藏細節',
      '為語音 MP3 與展覽資料加上版本快取參數，確保手機端立即載入最新導覽內容',
    ],
  },
  {
    version: 'v1.14.1',
    date: '2026-12-31',
    items: [
      '在「＋ 補充展品」AI 辨識區塊內直接加入「辨識模型」與「辨識複雜度（低／中／高）」手動切換選單（預設改為免費層最穩定的 3.5 Flash-Lite），自動記憶於本機並與設定頁雙向同步',
      '新增 AI 辨識即時進度條、耗時計時器與逐步驟紀錄輸出（清楚顯示每次呼叫、HTTP 狀態碼、重試與備援切換原因，方便立即排查失敗原因）',
      '優化手動新增展品的「移除」按鈕樣式，加入刪除確認視窗並同步清除已閱覽與收藏紀錄',
    ],
  },
  {
    version: 'v1.14.0',
    date: '2026-12-30',
    items: [
      '移植 BoardGamePicker 專案的 Gemini Interactions API 最佳化：新增嚴格 JSON Schema 結構化輸出（response_format）、獨立 system_instruction 與動態 thinking_level 控制',
      '新增模型偏好設定（Helium / 3.5 Flash-Lite / 4 Hydrogen / 4 Neon）與思考模式切換（低 / 中 / 高）',
      '新增多模型自動備援鏈與重試（HTTP 503 延遲 1.2s 重試，429／404／逾時自動切換備援，絕不自動切換付費 Neon）、動態逾時與一鍵取消辨識',
      '新增低信心／反光模糊複核警告提示，並支援 trailing model_output steps 與舊版 outputs 雙重相容解析',
    ],
  },
  {
    version: 'v1.13.0',
    date: '2026-12-30',
    items: [
      '「＋ 補充展品」支援手機直接拍照／相簿選圖（前端自動壓縮至 ≤960px JPEG，省空間且可離線顯示）',
      '新增「✨ AI 展牌辨識並生成導覽」（串接 Gemini API gemini-helium，拍展牌自動填寫藝術家／作品名／媒材與約 1.5 分鐘口語導覽稿，金鑰僅存本機瀏覽器）',
      '新增「儲存並立即播放」按鈕，辨識完成一鍵存檔並朗讀',
    ],
  },
  {
    version: 'v1.12.1',
    date: '2026-12-30',
    items: [
      '全館 148 個項目完成圖片總體檢：修復國美館《甘露水》與《水牛群像》縮圖網址，並補齊 5 處缺圖，達成 148 / 148（100%）皆具可顯示照片',
    ],
  },
  {
    version: 'v1.12.0',
    date: '2026-12-30',
    items: [
      '全部 4 座博物館均補齊「博物館介紹」專區（建築、空間動線、攻略與 AI 語音，共新增 8 則導覽）',
      '首頁預設改為「依博物館」視圖，各館皆提供一鍵「博物館介紹」按鈕與「常設展／特展」雙分區（可切換回時間軸）',
      '首頁篩選列新增「全部類型／常設展／特展」篩選下拉選單',
    ],
  },
  {
    version: 'v1.11.0',
    date: '2026-12-30',
    items: [
      '京都《時を塗る》展覽新增「博物館介紹」專區（建築歷史、岡崎順遊動線、ENFUSE 限定漆椀和菓子）',
      '擴充京都展至 15 則導覽與 AI 語音（補齊漆藝演變總覽、楠部彌弌《色繪扇面三友茶碗》、菊池契月前文藝復興與西洋版畫五大技法）',
    ],
  },
  {
    version: 'v1.10.0',
    date: '2026-12-30',
    items: [
      '新增日本京都《收藏室特集：時を塗る—京都のうるしが映した近代》（京都市京瓷美術館，2027/01/26 行程），收錄 8 件官方精選作品、高清照片與 AI 語音導覽',
      '首頁國家篩選器正式啟用「日本 (1)」與「台灣 (4)」跨國展覽分類',
    ],
  },
  {
    version: 'v1.9.0',
    date: '2026-12-30',
    items: [
      '補齊《現代藝術百年：莫內到馬諦斯》至 31 件（31/31 全數含高清作品照片與 AI 語音）',
      '補齊《古典光影大師：林布蘭到哥雅》至 22 件（22/22 全數含高清作品照片與 AI 語音）',
      '補上國美館 2026 亞雙《織山》現場照片，全館總計收錄 125 件 AI 導覽音檔',
      '展覽卡片與內頁清楚標示「精選 X／全展 Y 件」與「全展完整收錄」',
    ],
  },
  {
    version: 'v1.8.0',
    date: '2026-12-30',
    items: [
      '首頁新增「展覽時間（年份／月份）」與「展覽所在國家」篩選功能',
      '新增富邦美術館《現代藝術百年：莫內到馬諦斯－托雷多美術館珍藏展 II》與《古典光影大師：林布蘭到哥雅－托雷多美術館珍藏展 I》',
      '修正 2026/12/12 國美館參觀日期並擴充《時代印記》與《2026 亞洲藝術雙年展：共織》重點展品（共 6 件）',
    ],
  },
  {
    version: 'v1.7.0',
    date: '2026-12-30',
    items: [
      '新增「深色／淺色模式」一鍵切換（預設暗色逛展模式，淺色採用美術館暖白紙本配色，自動記憶偏好）',
      '修復手機端點擊版本號碼未開啟更新紀錄視窗，加大觸控區並加入腳本防快取機制',
    ],
  },
  {
    version: 'v1.6.0',
    date: '2026-12-30',
    items: [
      '升級 AI 真人感台灣中文語音導覽（全展 68 件預錄 MP3、播放進度條拖曳、鎖屏／耳機線控支援）',
      '新增備援瀏覽器語音智慧挑選與人聲試聽設定',
      '加入版本號碼、創作者資訊與更新紀錄視窗',
    ],
  },
  {
    version: 'v1.5.0',
    date: '2026-12-30',
    items: [
      '新增「我的最愛 ♥」收藏與篩選功能',
      '新增本機 JSON 備份還原與 Google Drive 雲端雙向同步（內建預設 OAuth Client ID）',
    ],
  },
  {
    version: 'v1.4.0',
    date: '2026-12-30',
    items: [
      '補齊《蠍子與青蛙》官方完整 66 件作品並對齊展間順序（5F D 室 1–32、6F E 室 33–66）',
      '加入作品高清照片與全螢幕燈箱放大檢視',
      '全面擴充導覽口語稿至約 1.5 分鐘深度解說',
    ],
  },
  {
    version: 'v1.2.0',
    date: '2026-12-30',
    items: [
      '新增連播模式（Auto）、換曲自動捲動與古銅金發光高亮',
      '新增依作品編號快速跳轉，以及現場補登展品與匯出 JSON',
    ],
  },
  {
    version: 'v1.0.0',
    date: '2026-12-30',
    items: [
      '初版上線：暗色逛展友善 PWA、展覽時間軸、Web Speech 語音導覽與本機閱覽進度紀錄',
    ],
  },
];

function loadAutoPlayPref() {
  try {
    return localStorage.getItem(PREF_AUTO_PLAY_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadSpeechVoicePref() {
  try {
    return localStorage.getItem(PREF_SPEECH_VOICE_KEY) || '';
  } catch {
    return '';
  }
}

const audioEl = new Audio();
audioEl.preload = 'metadata';
let isSeekingAudio = false;

const state = {
  exhibitions: [],
  artists: [],
  itemsCache: new Map(), // exhibitionId -> base items[] from JSON
  currentView: 'home',     // 'home' | 'detail'
  homeViewMode: 'museum',  // 'museum' | 'timeline' | 'artists'
  homeFilter: 'all',       // 'all' | 'upcoming' | 'visited'
  homeTimeFilter: 'all',   // 'all' | 'year:YYYY' | 'month:YYYY-MM'
  homeCountryFilter: 'all', // 'all' | country name
  homeTypeFilter: 'all',   // 'all' | 'permanent' | 'special'
  artistEraFilter: 'all',
  artistSearch: '',
  expandedArtists: new Set(),
  speakingArtistName: '',
  currentExhibition: null,
  detailFilter: 'all',   // 'all' | 'highlight' | 'unvisited' | galleryName
  pendingDetailFilter: null,
  pendingFocusItemId: null,
  pendingCustomImageDataUrl: '',
  pendingCustomImageBase64: '',
  pendingSecondaryImageDataUrl: '',
  pendingSecondaryImageBase64: '',
  lastAiPlacardText: '',
  lastAiVisualNotes: '',
  isAiRecognizing: false,
  searchQuery: '',
  expandedScripts: new Set(), // `${exhibitionId}_${itemId}`
  speechRate: 1.0,
  autoPlayNext: loadAutoPlayPref(),
  selectedVoiceURI: loadSpeechVoicePref(),
  preferredVoice: null,
  player: {
    exhibitionId: null,
    itemId: null,
    mode: null,     // 'audio' | 'speech' | null
    status: 'idle', // 'idle' | 'playing' | 'paused'
    token: 0,
  },
};

// DOM references
const el = {
  homeView: document.getElementById('home-view'),
  detailView: document.getElementById('detail-view'),
  totalStats: document.getElementById('total-stats'),
  exhibitionList: document.getElementById('exhibition-list'),
  homeViewBtns: document.querySelectorAll('[data-home-view]'),
  homeExhibitionFilters: document.getElementById('home-exhibition-filters'),
  homeArtistsToolbar: document.getElementById('home-artists-toolbar'),
  artistSearchInput: document.getElementById('artist-search-input'),
  artistSearchClear: document.getElementById('artist-search-clear'),
  artistEraFilters: document.getElementById('artist-era-filters'),
  artistCountSummary: document.getElementById('artist-count-summary'),
  homeFilterBtns: document.querySelectorAll('[data-home-filter]'),
  homeTimeFilter: document.getElementById('home-time-filter'),
  homeCountryFilter: document.getElementById('home-country-filter'),
  homeTypeFilter: document.getElementById('home-type-filter'),

  appCreatorName: document.getElementById('app-creator-name'),
  appVersionBadge: document.getElementById('app-version-badge'),
  openChangelogBtn: document.getElementById('open-changelog-btn'),
  openChangelogFromSync: document.getElementById('open-changelog-from-sync'),
  changelogModal: document.getElementById('changelog-modal'),
  changelogCloseBtn: document.getElementById('changelog-close-btn'),
  changelogModalVersion: document.getElementById('changelog-modal-version'),
  changelogList: document.getElementById('changelog-list'),

  backBtn: document.getElementById('back-btn'),
  openSyncBtnDetail: document.getElementById('open-sync-btn-detail'),
  detailTitle: document.getElementById('detail-title'),
  detailMeta: document.getElementById('detail-meta'),
  detailProgressLabel: document.getElementById('detail-progress-label'),
  detailProgressBar: document.getElementById('detail-progress-bar'),
  detailProgressBarWrap: document.getElementById('detail-progress-bar-wrap'),
  searchInput: document.getElementById('search-input'),
  searchClearBtn: document.getElementById('search-clear-btn'),
  jumpInput: document.getElementById('jump-input'),
  jumpBtn: document.getElementById('jump-btn'),
  jumpSelect: document.getElementById('jump-select'),
  addItemBtn: document.getElementById('add-item-btn'),
  exportJsonBtn: document.getElementById('export-json-btn'),
  exportJsonLabel: document.getElementById('export-json-label'),
  detailFilters: document.getElementById('detail-filters'),
  artworkList: document.getElementById('artwork-list'),

  addItemModal: document.getElementById('add-item-modal'),
  addItemCloseBtn: document.getElementById('add-item-close-btn'),
  addItemCancelBtn: document.getElementById('add-item-cancel-btn'),
  addItemForm: document.getElementById('add-item-form'),
  customIdInput: document.getElementById('custom-id'),
  customGalleryInput: document.getElementById('custom-gallery'),
  gallerySuggestions: document.getElementById('gallery-suggestions'),
  customArtistInput: document.getElementById('custom-artist'),
  customTitleInput: document.getElementById('custom-title'),
  customYearInput: document.getElementById('custom-year'),
  customMediumInput: document.getElementById('custom-medium'),
  customSummaryInput: document.getElementById('custom-summary'),
  customScriptInput: document.getElementById('custom-script'),
  customImageInput: document.getElementById('custom-image'),
  customHighlightInput: document.getElementById('custom-highlight'),
  customCameraBtn: document.getElementById('custom-camera-btn'),
  customPhotoBtn: document.getElementById('custom-photo-btn'),
  customCameraInput: document.getElementById('custom-camera-input'),
  customPhotoInput: document.getElementById('custom-photo-input'),
  customPhotoPreviewWrap: document.getElementById('custom-photo-preview-wrap'),
  customPhotoPreviewImg: document.getElementById('custom-photo-preview-img'),
  customPhotoMeta: document.getElementById('custom-photo-meta'),
  customPhotoClearBtn: document.getElementById('custom-photo-clear-btn'),
  customCamera2Btn: document.getElementById('custom-camera2-btn'),
  customPhoto2Btn: document.getElementById('custom-photo2-btn'),
  customCamera2Input: document.getElementById('custom-camera2-input'),
  customPhoto2Input: document.getElementById('custom-photo2-input'),
  customPhoto2PreviewWrap: document.getElementById('custom-photo2-preview-wrap'),
  customPhoto2PreviewImg: document.getElementById('custom-photo2-preview-img'),
  customPhoto2Meta: document.getElementById('custom-photo2-meta'),
  customPhoto2SwapBtn: document.getElementById('custom-photo2-swap-btn'),
  customPhoto2ClearBtn: document.getElementById('custom-photo2-clear-btn'),
  aiRecognizeBtn: document.getElementById('ai-recognize-btn'),
  aiRecognizeBtnLabel: document.getElementById('ai-recognize-btn-label'),
  aiInlineModelSelect: document.getElementById('ai-inline-model-select'),
  aiInlineThinkingSelect: document.getElementById('ai-inline-thinking-select'),
  aiWebSearchToggle: document.getElementById('ai-web-search-toggle'),
  aiLiteModelHint: document.getElementById('ai-lite-model-hint'),
  aiSwitchHeliumBtn: document.getElementById('ai-switch-helium-btn'),
  customScriptCharCount: document.getElementById('custom-script-char-count'),
  aiDeepenScriptBtn: document.getElementById('ai-deepen-script-btn'),
  aiCancelBtn: document.getElementById('ai-cancel-btn'),
  aiRecognizeStatus: document.getElementById('ai-recognize-status'),
  aiProgressPanel: document.getElementById('ai-progress-panel'),
  aiProgressStage: document.getElementById('ai-progress-stage'),
  aiProgressElapsed: document.getElementById('ai-progress-elapsed'),
  aiProgressBar: document.getElementById('ai-progress-bar'),
  aiProgressLog: document.getElementById('ai-progress-log'),
  aiRecognizeWarnings: document.getElementById('ai-recognize-warnings'),
  aiKeyInlineWrap: document.getElementById('ai-key-inline-wrap'),
  aiKeyInlineInput: document.getElementById('ai-key-inline-input'),
  aiKeyInlineSaveBtn: document.getElementById('ai-key-inline-save-btn'),
  addItemSavePlayBtn: document.getElementById('add-item-save-play-btn'),

  imageLightbox: document.getElementById('image-lightbox'),
  lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
  lightboxStage: document.getElementById('lightbox-stage'),
  lightboxZoomOut: document.getElementById('lightbox-zoom-out'),
  lightboxZoomReset: document.getElementById('lightbox-zoom-reset'),
  lightboxZoomIn: document.getElementById('lightbox-zoom-in'),
  lightboxImg: document.getElementById('lightbox-img'),
  lightboxTitle: document.getElementById('lightbox-title'),
  lightboxArtist: document.getElementById('lightbox-artist'),

  openSyncBtn: document.getElementById('open-sync-btn'),
  syncModal: document.getElementById('sync-modal'),
  syncCloseBtn: document.getElementById('sync-close-btn'),
  syncLocalSummary: document.getElementById('sync-local-summary'),
  backupExportBtn: document.getElementById('backup-export-btn'),
  backupImportBtn: document.getElementById('backup-import-btn'),
  backupImportInput: document.getElementById('backup-import-input'),
  gdriveClientIdInput: document.getElementById('gdrive-client-id'),
  gdriveSyncBtn: document.getElementById('gdrive-sync-btn'),
  gdriveSyncStatus: document.getElementById('gdrive-sync-status'),
  speechVoiceSelect: document.getElementById('speech-voice-select'),
  speechVoiceTestBtn: document.getElementById('speech-voice-test-btn'),
  geminiApiKeyInput: document.getElementById('gemini-api-key-input'),
  geminiModelSelect: document.getElementById('gemini-model-select'),
  geminiThinkingSelect: document.getElementById('gemini-thinking-select'),
  geminiApiKeySaveBtn: document.getElementById('gemini-api-key-save-btn'),
  geminiApiKeyClearBtn: document.getElementById('gemini-api-key-clear-btn'),
  geminiApiKeyStatus: document.getElementById('gemini-api-key-status'),

  stickyPlayer: document.getElementById('sticky-player'),
  playerEq: document.getElementById('player-eq'),
  playerStatus: document.getElementById('player-status'),
  playerTitle: document.getElementById('player-title'),
  playerArtist: document.getElementById('player-artist'),
  playerAutoBtn: document.getElementById('player-auto-btn'),
  playerSpeedBtn: document.getElementById('player-speed-btn'),
  playerProgressRow: document.getElementById('player-progress-row'),
  playerCurrentTime: document.getElementById('player-current-time'),
  playerSeek: document.getElementById('player-seek'),
  playerDuration: document.getElementById('player-duration'),
  playerPrevBtn: document.getElementById('player-prev-btn'),
  playerToggleBtn: document.getElementById('player-toggle-btn'),
  playerToggleIcon: document.getElementById('player-toggle-icon'),
  playerToggleLabel: document.getElementById('player-toggle-label'),
  playerNextBtn: document.getElementById('player-next-btn'),
  playerStopBtn: document.getElementById('player-stop-btn'),

  toast: document.getElementById('toast'),
};

let toastTimer = null;
let autoNextTimer = null;

// ==================== UTILITIES ====================

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  if (!el.toast) return;
  el.toast.textContent = message;
  el.toast.classList.remove('opacity-0', 'translate-y-2');
  el.toast.classList.add('opacity-100', 'translate-y-0');

  if (state.player.status !== 'idle') {
    el.toast.classList.add('bottom-36');
    el.toast.classList.remove('bottom-8');
  } else {
    el.toast.classList.add('bottom-8');
    el.toast.classList.remove('bottom-36');
  }

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.add('opacity-0', 'translate-y-2');
    el.toast.classList.remove('opacity-100', 'translate-y-0');
  }, 2600);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return dateStr.replace(/-/g, '.');
}

function getStorageKey(exhibitionId, itemId) {
  return `visited_${exhibitionId}_${itemId}`;
}

function getCustomItemsKey(exhibitionId) {
  return `custom_items_${exhibitionId}`;
}

function isVisited(exhibitionId, itemId) {
  try {
    return localStorage.getItem(getStorageKey(exhibitionId, itemId)) === 'true';
  } catch {
    return false;
  }
}

function setVisited(exhibitionId, itemId, visited) {
  try {
    const key = getStorageKey(exhibitionId, itemId);
    if (visited) {
      localStorage.setItem(key, 'true');
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function getFavoriteKey(exhibitionId, itemId) {
  return `favorite_${exhibitionId}_${itemId}`;
}

function isFavorite(exhibitionId, itemId) {
  try {
    return localStorage.getItem(getFavoriteKey(exhibitionId, itemId)) === 'true';
  } catch {
    return false;
  }
}

function setFavorite(exhibitionId, itemId, fav) {
  try {
    const key = getFavoriteKey(exhibitionId, itemId);
    if (fav) {
      localStorage.setItem(key, 'true');
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function getFavoriteCount(exhibitionId) {
  const items = getAllItems(exhibitionId);
  let count = 0;
  for (const item of items) {
    if (isFavorite(exhibitionId, item.id)) count += 1;
  }
  return count;
}

function getCustomItems(exhibitionId) {
  try {
    const raw = localStorage.getItem(getCustomItemsKey(exhibitionId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomItems(exhibitionId, items) {
  try {
    if (!items || items.length === 0) {
      localStorage.removeItem(getCustomItemsKey(exhibitionId));
    } else {
      localStorage.setItem(getCustomItemsKey(exhibitionId), JSON.stringify(items));
    }
    return true;
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      showToast('本機空間已滿！請先移除舊補登照片或匯出 JSON 備份');
    } else {
      showToast('無法寫入本機儲存空間，請檢查瀏覽器設定');
    }
    return false;
  }
}

function compareItemIds(a, b) {
  const numA = parseInt(String(a.id).trim(), 10);
  const numB = parseInt(String(b.id).trim(), 10);
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
    return numA - numB;
  }
  return String(a.id || '').localeCompare(String(b.id || ''), 'zh-Hant', { numeric: true });
}

function getAllItems(exhibitionId) {
  const base = state.itemsCache.get(exhibitionId) || [];
  const custom = getCustomItems(exhibitionId);
  return [...base, ...custom].sort(compareItemIds);
}

function isCustomItem(exhibitionId, itemId) {
  return getCustomItems(exhibitionId).some((item) => item.id === itemId);
}

function getProgress(exhibitionId) {
  const items = getAllItems(exhibitionId);
  const totalCount = items.length;
  let visitedCount = 0;
  for (const item of items) {
    if (isVisited(exhibitionId, item.id)) {
      visitedCount += 1;
    }
  }
  const percent = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;
  return { visitedCount, totalCount, percent };
}

function findExhibition(exhibitionId) {
  return state.exhibitions.find((ex) => ex.id === exhibitionId) || null;
}

function findItem(exhibitionId, itemId) {
  const items = getAllItems(exhibitionId);
  return items.find((item) => item.id === itemId) || null;
}

function formatRate(rate) {
  return Number.isInteger(rate) ? `${rate}.0x` : `${rate}x`;
}

// ==================== SCROLL & HIGHLIGHT ====================

function scrollToArtwork(itemId, { flash = false, focusPlay = false } = {}) {
  requestAnimationFrame(() => {
    const card = el.artworkList.querySelector(`[data-item-card="${CSS.escape(itemId)}"]`);
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });

    if (flash) {
      card.classList.remove('artwork-jump-flash');
      void card.offsetWidth; // trigger reflow for repeated jumps
      card.classList.add('artwork-jump-flash');
      setTimeout(() => {
        card.classList.remove('artwork-jump-flash');
      }, 1900);
    }

    if (focusPlay) {
      const playBtn = card.querySelector('[data-play-item]');
      if (playBtn) {
        playBtn.focus({ preventScroll: true });
      }
    }
  });
}

// ==================== AUDIO & WEB SPEECH API ====================

function normalizeLang(lang) {
  return String(lang || '').toLowerCase().replace('_', '-');
}

function scoreVoice(voice) {
  if (!voice) return 0;
  const lang = normalizeLang(voice.lang);
  let score = 0;

  if (lang === 'zh-tw') score += 100;
  else if (lang.startsWith('zh-tw')) score += 90;
  else if (lang.includes('zh-hant')) score += 80;
  else if (lang.startsWith('zh')) score += 40;
  else return 0;

  const name = String(voice.name || '').toLowerCase();
  if (/hsiaochen|yunjhe|hsiaoyu/.test(name)) score += 40;
  if (/natural|neural|online/.test(name)) score += 35;
  if (/enhanced|premium|siri/.test(name)) score += 30;
  if (/google/.test(name)) score += 25;
  if (/meijia|美佳/.test(name)) score += 15;
  if (voice.localService === false) score += 10;

  return score;
}

function getRankedChineseVoices() {
  if (!HAS_SPEECH) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  return voices
    .filter((v) => scoreVoice(v) > 0)
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
}

function resolvePreferredVoice() {
  if (!HAS_SPEECH) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  if (state.selectedVoiceURI) {
    const manual = voices.find((v) => v.voiceURI === state.selectedVoiceURI);
    if (manual) return manual;
  }

  const ranked = getRankedChineseVoices();
  return ranked.length > 0 ? ranked[0] : null;
}

function populateVoiceSelect() {
  if (!el.speechVoiceSelect) return;
  const ranked = getRankedChineseVoices();
  const options = ['<option value="">自動挑選最佳台灣人聲（推薦）</option>'];

  for (const voice of ranked) {
    const label = `${voice.name} (${voice.lang})${voice.localService === false ? '・雲端' : ''}`;
    options.push(
      `<option value="${escapeHtml(voice.voiceURI)}">${escapeHtml(label)}</option>`
    );
  }

  el.speechVoiceSelect.innerHTML = options.join('');
  if (state.selectedVoiceURI && ranked.some((v) => v.voiceURI === state.selectedVoiceURI)) {
    el.speechVoiceSelect.value = state.selectedVoiceURI;
  } else {
    el.speechVoiceSelect.value = '';
  }
}

function initSpeechVoices() {
  if (!HAS_SPEECH) return;
  state.preferredVoice = resolvePreferredVoice();
  populateVoiceSelect();

  const onVoicesChanged = () => {
    state.preferredVoice = resolvePreferredVoice();
    populateVoiceSelect();
  };

  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
  } else {
    window.speechSynthesis.onvoiceschanged = onVoicesChanged;
  }
}

function testSelectedVoice() {
  if (!HAS_SPEECH) {
    showToast('此瀏覽器不支援語音合成試聽');
    return;
  }
  if (state.player.mode === 'audio' && state.player.status === 'playing') {
    try {
      audioEl.pause();
    } catch {
      // Ignore
    }
    state.player.status = 'paused';
    updateStickyPlayerUI();
    updateMediaSessionPlaybackState('paused');
    if (state.currentView === 'detail') renderArtworks();
  }

  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }

  const voice = resolvePreferredVoice();
  state.preferredVoice = voice;
  const utterance = new SpeechSynthesisUtterance('你好，歡迎來到美術館，接下來為你導覽這件作品。');
  utterance.lang = 'zh-TW';
  utterance.rate = state.speechRate;
  utterance.pitch = 1.0;
  if (voice) utterance.voice = voice;

  try {
    window.speechSynthesis.speak(utterance);
    showToast(voice ? `正在試聽：${voice.name}` : '正在試聽系統預設中文語音');
  } catch {
    showToast('無法啟動試聽語音');
  }
}

function formatClockTime(seconds) {
  const num = Number(seconds);
  if (!Number.isFinite(num) || num < 0) return '0:00';
  const total = Math.floor(num);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function updateMediaSessionPlaybackState(playbackState) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.playbackState = playbackState;
  } catch {
    // Ignore unsupported platforms
  }
}

function updateMediaSession(exhibition, item) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    const artwork = item?.image
      ? [{ src: item.image, sizes: '512x512', type: 'image/jpeg' }]
      : [];
    navigator.mediaSession.metadata = new MediaMetadata({
      title: item?.title || '語音導覽',
      artist: item?.artist || '',
      album: exhibition?.title || '個人展覽足跡與語音導覽圖鑑',
      artwork,
    });
    navigator.mediaSession.setActionHandler('play', () => {
      if (state.player.exhibitionId && state.player.itemId && state.player.status === 'paused') {
        togglePlayForItem(state.player.exhibitionId, state.player.itemId);
      }
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      if (state.player.exhibitionId && state.player.itemId && state.player.status === 'playing') {
        togglePlayForItem(state.player.exhibitionId, state.player.itemId);
      }
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => navigatePlayback(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => navigatePlayback(1));
    navigator.mediaSession.setActionHandler('stop', () => stopSpeech());
    updateMediaSessionPlaybackState('playing');
  } catch {
    // Ignore unsupported Media Session API implementations
  }
}

function resetAudioProgressUI() {
  if (el.playerCurrentTime) el.playerCurrentTime.textContent = '0:00';
  if (el.playerDuration) el.playerDuration.textContent = '--:--';
  if (el.playerSeek) {
    el.playerSeek.min = '0';
    el.playerSeek.max = '100';
    el.playerSeek.value = '0';
  }
}

function stopAudioElement() {
  audioEl.onloadedmetadata = null;
  audioEl.ontimeupdate = null;
  audioEl.onended = null;
  audioEl.onerror = null;
  isSeekingAudio = false;
  try {
    audioEl.pause();
    audioEl.removeAttribute('src');
    audioEl.load();
  } catch {
    // Ignore
  }
}

function clearAutoNextTimer() {
  if (autoNextTimer) {
    clearTimeout(autoNextTimer);
    autoNextTimer = null;
  }
}

function getActivePlaybackList(exhibitionId, currentItemId) {
  const fullList = getAllItems(exhibitionId);
  if (state.currentView === 'detail' && state.currentExhibition?.id === exhibitionId) {
    const filtered = getFilteredArtworks(exhibitionId);
    if (filtered.some((item) => item.id === currentItemId)) {
      return filtered;
    }
  }
  return fullList;
}

function getAdjacentItem(exhibitionId, currentItemId, delta) {
  const sourceList = getActivePlaybackList(exhibitionId, currentItemId);
  const curIndex = sourceList.findIndex((item) => item.id === currentItemId);
  if (curIndex === -1) return null;
  const nextIndex = curIndex + delta;
  if (nextIndex < 0 || nextIndex >= sourceList.length) return null;
  return sourceList[nextIndex];
}

function stopSpeech() {
  clearAutoNextTimer();
  state.player.token += 1;
  state.player.exhibitionId = null;
  state.player.itemId = null;
  state.player.mode = null;
  state.player.status = 'idle';

  stopAudioElement();
  if (HAS_SPEECH) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }

  updateMediaSessionPlaybackState('none');
  resetAudioProgressUI();
  updateStickyPlayerUI();
  if (state.currentView === 'detail') {
    renderArtworks();
  }
}

function splitSpeechChunks(text, targetMax = 120) {
  const cleaned = String(text || '').trim();
  if (!cleaned) return [];

  const rawSentences = cleaned
    .split(/(?<=[。！？；\n])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  let buffer = '';

  for (const sentence of rawSentences) {
    if (sentence.length > targetMax) {
      if (buffer) {
        chunks.push(buffer);
        buffer = '';
      }
      // Sub-split very long sentence on commas
      const clauses = sentence.split(/(?<=[，、：])/).map((c) => c.trim()).filter(Boolean);
      let sub = '';
      for (const clause of clauses) {
        if (sub && sub.length + clause.length > targetMax) {
          chunks.push(sub);
          sub = clause;
        } else {
          sub += clause;
        }
      }
      if (sub) chunks.push(sub);
      continue;
    }

    if (buffer && buffer.length + sentence.length > targetMax) {
      chunks.push(buffer);
      buffer = sentence;
    } else {
      buffer += sentence;
    }
  }

  if (buffer) chunks.push(buffer);
  return chunks.length > 0 ? chunks : [cleaned];
}

function formatEstimatedDuration(text, rate = 1.0) {
  const chars = String(text || '').replace(/\s+/g, '').length;
  if (!chars) return '';
  const totalSeconds = Math.max(10, Math.round(chars / (4.2 * rate)));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `約 ${secs} 秒`;
  if (secs === 0) return `約 ${mins} 分鐘`;
  return `約 ${mins} 分 ${secs} 秒`;
}

function speakItem(exhibitionId, itemId, { scroll = false } = {}) {
  const exhibition = findExhibition(exhibitionId);
  const item = findItem(exhibitionId, itemId);
  if (!item) return;

  clearAutoNextTimer();
  // Mark as visited immediately on play
  setVisited(exhibitionId, itemId, true);

  // Guard against stale callbacks from previous stop/cancel
  state.player.token += 1;
  const activeToken = state.player.token;

  stopAudioElement();
  if (HAS_SPEECH) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  state.player.exhibitionId = exhibitionId;
  state.player.itemId = itemId;

  const finishItemPlayback = () => {
    if (state.player.token !== activeToken) return;

    setVisited(exhibitionId, itemId, true);
    updateProgressUI();

    if (state.autoPlayNext) {
      const nextItem = getAdjacentItem(exhibitionId, itemId, 1);
      if (nextItem) {
        clearAutoNextTimer();
        autoNextTimer = setTimeout(() => {
          if (state.player.token !== activeToken) return;
          speakItem(exhibitionId, nextItem.id, { scroll: true });
        }, 350);
        return;
      }
      state.player.status = 'idle';
      state.player.mode = null;
      state.player.exhibitionId = null;
      state.player.itemId = null;
      updateMediaSessionPlaybackState('none');
      updateStickyPlayerUI();
      if (state.currentView === 'detail') renderArtworks();
      showToast('已完成本清單所有語音導覽');
      return;
    }

    state.player.status = 'idle';
    state.player.mode = null;
    state.player.exhibitionId = null;
    state.player.itemId = null;
    updateMediaSessionPlaybackState('none');
    updateStickyPlayerUI();
    if (state.currentView === 'detail') renderArtworks();
  };

  const startSpeechFallback = (token) => {
    if (state.player.token !== token) return;
    stopAudioElement();

    if (!HAS_SPEECH) {
      state.player.mode = 'speech';
      state.player.status = 'paused';
      showToast('此瀏覽器不支援語音朗讀，已標記為已閱覽並展開文字稿');
      state.expandedScripts.add(`${exhibitionId}_${itemId}`);
      updateProgressUI();
      updateStickyPlayerUI();
      if (state.currentView === 'detail') {
        renderArtworks();
        if (scroll && state.currentExhibition?.id === exhibitionId) {
          scrollToArtwork(itemId, { flash: false });
        }
      }
      return;
    }

    state.player.mode = 'speech';
    state.player.status = 'playing';

    const voice = resolvePreferredVoice();
    if (voice) state.preferredVoice = voice;

    const cleanArtist = String(item.artist || '').replace(/\s*[\(（][^\)）]*[\)）]\s*/g, '').trim();
    const speechText = `${item.title}，${cleanArtist || item.artist}。${item.audioScript || item.summary || ''}`;
    const chunks = splitSpeechChunks(speechText, 120);

    const speakChunk = (chunkIndex) => {
      if (state.player.token !== token) return;
      if (chunkIndex >= chunks.length) {
        finishItemPlayback();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[chunkIndex]);
      utterance.lang = 'zh-TW';
      utterance.rate = state.speechRate;
      utterance.pitch = 1.0;
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onend = () => {
        if (state.player.token !== token) return;
        if (chunkIndex + 1 < chunks.length) {
          speakChunk(chunkIndex + 1);
        } else {
          finishItemPlayback();
        }
      };

      utterance.onerror = (event) => {
        if (state.player.token !== token) return;
        const code = event?.error;
        if (code === 'canceled' || code === 'interrupted') return;
        state.player.status = 'paused';
        showToast('語音播放發生錯誤，請改用文字稿閱讀');
        updateStickyPlayerUI();
        if (state.currentView === 'detail') renderArtworks();
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        state.player.status = 'paused';
        showToast('無法啟動語音播放器，請再點擊一次');
        updateStickyPlayerUI();
      }
    };

    updateProgressUI();
    updateStickyPlayerUI();
    updateMediaSession(exhibition, item);
    if (state.currentView === 'detail') {
      renderArtworks();
      if (scroll && state.currentExhibition?.id === exhibitionId) {
        scrollToArtwork(itemId);
      }
    }

    speakChunk(0);
  };

  if (item.audioFile) {
    state.player.mode = 'audio';
    state.player.status = 'playing';
    resetAudioProgressUI();

    audioEl.onloadedmetadata = () => {
      if (state.player.token !== activeToken) return;
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        if (el.playerDuration) el.playerDuration.textContent = formatClockTime(audioEl.duration);
        if (el.playerSeek) el.playerSeek.max = String(audioEl.duration);
      }
    };

    audioEl.ontimeupdate = () => {
      if (state.player.token !== activeToken || isSeekingAudio) return;
      const cur = audioEl.currentTime || 0;
      if (el.playerCurrentTime) el.playerCurrentTime.textContent = formatClockTime(cur);
      if (el.playerSeek && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        el.playerSeek.max = String(audioEl.duration);
        el.playerSeek.value = String(cur);
      }
    };

    audioEl.onended = () => {
      if (state.player.token !== activeToken) return;
      finishItemPlayback();
    };

    audioEl.onerror = () => {
      if (state.player.token !== activeToken) return;
      showToast('AI 語音檔載入失敗，已自動切換為瀏覽器語音');
      startSpeechFallback(activeToken);
    };

    const audioSrc = item.audioFile.includes('?')
      ? item.audioFile
      : `${item.audioFile}?v=${encodeURIComponent(APP_VERSION)}`;
    audioEl.src = audioSrc;
    audioEl.playbackRate = state.speechRate;

    updateProgressUI();
    updateStickyPlayerUI();
    updateMediaSession(exhibition, item);
    if (state.currentView === 'detail') {
      renderArtworks();
      if (scroll && state.currentExhibition?.id === exhibitionId) {
        scrollToArtwork(itemId);
      }
    }

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (state.player.token !== activeToken) return;
        if (err?.name === 'AbortError') return;
        if (err?.name === 'NotAllowedError') {
          state.player.status = 'paused';
          updateStickyPlayerUI();
          updateMediaSessionPlaybackState('paused');
          if (state.currentView === 'detail') renderArtworks();
          showToast('請再點一次播放鍵啟動語音');
          return;
        }
        showToast('AI 語音檔載入失敗，已自動切換為瀏覽器語音');
        startSpeechFallback(activeToken);
      });
    }
    return;
  }

  startSpeechFallback(activeToken);
}

function togglePlayForItem(exhibitionId, itemId) {
  const isSame =
    state.player.exhibitionId === exhibitionId &&
    state.player.itemId === itemId;

  if (!isSame || state.player.status === 'idle') {
    speakItem(exhibitionId, itemId);
    return;
  }

  if (state.player.mode === 'audio') {
    if (state.player.status === 'playing') {
      clearAutoNextTimer();
      try {
        audioEl.pause();
      } catch {
        // Ignore
      }
      state.player.status = 'paused';
      updateMediaSessionPlaybackState('paused');
      updateStickyPlayerUI();
      if (state.currentView === 'detail') renderArtworks();
    } else if (state.player.status === 'paused') {
      const playPromise = audioEl.play();
      state.player.status = 'playing';
      updateMediaSessionPlaybackState('playing');
      updateStickyPlayerUI();
      if (state.currentView === 'detail') renderArtworks();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (err?.name === 'AbortError') return;
          speakItem(exhibitionId, itemId);
        });
      }
    }
    return;
  }

  if (!HAS_SPEECH) {
    showToast('此瀏覽器不支援語音朗讀');
    return;
  }

  if (state.player.status === 'playing') {
    clearAutoNextTimer();
    try {
      window.speechSynthesis.pause();
    } catch {
      // Ignore
    }
    state.player.status = 'paused';
    updateMediaSessionPlaybackState('paused');
    updateStickyPlayerUI();
    if (state.currentView === 'detail') renderArtworks();
  } else if (state.player.status === 'paused') {
    if (window.speechSynthesis.speaking && window.speechSynthesis.paused) {
      try {
        window.speechSynthesis.resume();
        state.player.status = 'playing';
        updateMediaSessionPlaybackState('playing');
        updateStickyPlayerUI();
        if (state.currentView === 'detail') renderArtworks();
        return;
      } catch {
        // Fallback to fresh speak below
      }
    }
    speakItem(exhibitionId, itemId);
  }
}

function toggleAutoPlayNext() {
  state.autoPlayNext = !state.autoPlayNext;
  try {
    localStorage.setItem(PREF_AUTO_PLAY_KEY, String(state.autoPlayNext));
  } catch {
    // Ignore
  }
  updateAutoPlayBtnUI();
  showToast(state.autoPlayNext ? '已開啟連播模式（播畢自動下一件）' : '已關閉連播模式');
}

function updateAutoPlayBtnUI() {
  if (!el.playerAutoBtn) return;
  const on = state.autoPlayNext;
  el.playerAutoBtn.setAttribute('aria-pressed', String(on));
  el.playerAutoBtn.classList.toggle('bg-gold/20', on);
  el.playerAutoBtn.classList.toggle('border-gold', on);
  el.playerAutoBtn.classList.toggle('text-gold', on);
  el.playerAutoBtn.classList.toggle('bg-card', !on);
  el.playerAutoBtn.classList.toggle('border-line', !on);
  el.playerAutoBtn.classList.toggle('text-muted', !on);
}

function cycleSpeechRate() {
  const idx = SPEECH_RATES.indexOf(state.speechRate);
  const nextRate = SPEECH_RATES[(idx + 1) % SPEECH_RATES.length];
  state.speechRate = nextRate;
  el.playerSpeedBtn.textContent = formatRate(nextRate);

  if (state.player.status !== 'idle' && state.player.exhibitionId && state.player.itemId) {
    if (state.player.mode === 'audio') {
      audioEl.playbackRate = nextRate;
      showToast(`語速已切換為 ${formatRate(nextRate)}`);
    } else {
      speakItem(state.player.exhibitionId, state.player.itemId);
      showToast(`語速已切換為 ${formatRate(nextRate)}，重新播放本段`);
    }
  } else {
    showToast(`語速已設為 ${formatRate(nextRate)}`);
  }
}

function navigatePlayback(delta) {
  const exId = state.player.exhibitionId;
  const curId = state.player.itemId;
  if (!exId || !curId) return;

  const target = getAdjacentItem(exId, curId, delta);
  if (!target) {
    showToast(delta < 0 ? '已經是本清單第一件作品' : '已經是本清單最後一件作品');
    return;
  }

  speakItem(exId, target.id, { scroll: true });
}

function updateStickyPlayerUI() {
  const { exhibitionId, itemId, status, mode } = state.player;
  const isVisible = status !== 'idle' && exhibitionId && itemId;

  updateAutoPlayBtnUI();

  if (!isVisible) {
    el.stickyPlayer.classList.add('hidden');
    if (el.playerProgressRow) el.playerProgressRow.classList.add('hidden');
    el.homeView.classList.remove('has-player-padding');
    el.detailView.classList.remove('has-player-padding');
    el.toast.classList.remove('bottom-44');
    el.toast.classList.add('bottom-8');
    return;
  }

  const item = findItem(exhibitionId, itemId);
  if (!item) return;

  el.stickyPlayer.classList.remove('hidden');
  el.homeView.classList.add('has-player-padding');
  el.detailView.classList.add('has-player-padding');
  el.toast.classList.add('bottom-44');
  el.toast.classList.remove('bottom-8');

  if (el.playerProgressRow) {
    el.playerProgressRow.classList.toggle('hidden', mode !== 'audio');
  }

  el.playerTitle.textContent = item.title;
  el.playerArtist.textContent = `${item.id} ・ ${item.artist}`;
  el.playerSpeedBtn.textContent = formatRate(state.speechRate);

  const modePrefix = mode === 'audio' ? 'AI 語音・' : mode === 'speech' ? '瀏覽器語音・' : '';

  if (status === 'playing') {
    el.playerStatus.textContent = `${modePrefix}播放中`;
    el.playerEq.classList.remove('eq-paused');
    el.playerToggleLabel.textContent = '暫停';
    el.playerToggleIcon.innerHTML =
      '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>';
  } else {
    el.playerStatus.textContent = `${modePrefix}已暫停`;
    el.playerEq.classList.add('eq-paused');
    el.playerToggleLabel.textContent = '繼續';
    el.playerToggleIcon.innerHTML = '<path d="M6 4.5v15l13-7.5L6 4.5z"/>';
  }
}

// ==================== QUICK JUMP ====================

function populateJumpSelect(exhibitionId) {
  if (!el.jumpSelect) return;
  const items = getAllItems(exhibitionId);
  const optionsHtml = [
    `<option value="">依編號快速選擇（共 ${items.length} 件）…</option>`,
    ...items.map((item) => {
      const label = `#${item.id} ${item.artist} — ${item.title}`;
      return `<option value="${escapeHtml(item.id)}">${escapeHtml(label)}</option>`;
    }),
  ].join('');
  el.jumpSelect.innerHTML = optionsHtml;
}

function jumpToArtworkByQuery(rawValue) {
  if (!state.currentExhibition) return;
  const exId = state.currentExhibition.id;
  const raw = String(rawValue || '').trim();
  if (!raw) {
    showToast('請輸入作品編號（例如 01 或 15）');
    return;
  }

  const allItems = getAllItems(exId);
  const rawNum = parseInt(raw.replace(/^#/, ''), 10);
  const target = allItems.find((item) => {
    const itemIdStr = String(item.id).trim();
    if (itemIdStr.toLowerCase() === raw.replace(/^#/, '').toLowerCase()) return true;
    const itemNum = parseInt(itemIdStr, 10);
    return !Number.isNaN(rawNum) && !Number.isNaN(itemNum) && itemNum === rawNum;
  });

  if (!target) {
    showToast(`找不到編號「${raw}」的作品`);
    return;
  }

  const filtered = getFilteredArtworks(exId);
  const isVisible = filtered.some((item) => item.id === target.id);
  if (!isVisible) {
    state.detailFilter = 'all';
    state.searchQuery = '';
    el.searchInput.value = '';
    el.searchClearBtn.classList.add('hidden');
    el.searchClearBtn.classList.remove('flex');
    renderDetailFilters(exId);
    renderArtworks();
    showToast(`已切換為「全部」並跳轉至 #${target.id}`);
  } else {
    showToast(`已跳轉至 #${target.id} ${target.title}`);
  }

  scrollToArtwork(target.id, { flash: true, focusPlay: true });
}

// ==================== CUSTOM ADD & EXPORT JSON ====================

function getNextSuggestedId(exhibitionId) {
  const items = getAllItems(exhibitionId);
  let maxNum = 0;
  for (const item of items) {
    const n = parseInt(String(item.id), 10);
    if (!Number.isNaN(n) && n > maxNum) maxNum = n;
  }
  const next = maxNum + 1;
  return String(next).padStart(2, '0');
}

function updateExportBtnLabel(exhibitionId) {
  if (!el.exportJsonLabel) return;
  const customCount = getCustomItems(exhibitionId).length;
  el.exportJsonLabel.textContent =
    customCount > 0 ? `匯出 JSON（含補登 ${customCount}）` : '匯出當前展覽 JSON';
}

// ==================== PHOTO COMPRESSION & GEMINI AI ====================

let aiAbortController = null;

function getGeminiApiKey() {
  try {
    return (localStorage.getItem(PREF_GEMINI_API_KEY) || '').trim();
  } catch {
    return '';
  }
}

function getGeminiModel() {
  try {
    return (localStorage.getItem(PREF_GEMINI_MODEL) || GEMINI_DEFAULT_MODEL).trim() || GEMINI_DEFAULT_MODEL;
  } catch {
    return GEMINI_DEFAULT_MODEL;
  }
}

function getGeminiThinkingLevel() {
  try {
    const raw = (localStorage.getItem(PREF_GEMINI_THINKING) || GEMINI_DEFAULT_THINKING).trim().toLowerCase();
    return ['low', 'medium', 'high'].includes(raw) ? raw : GEMINI_DEFAULT_THINKING;
  } catch {
    return GEMINI_DEFAULT_THINKING;
  }
}

function getThinkingShortLabel(level) {
  if (level === 'high') return '高思考 (high)';
  if (level === 'medium') return '中思考 (medium)';
  return '低思考 (low)';
}

function resolveEffectiveThinkingLevel(model, requestedLevel) {
  const trimmed = String(requestedLevel || GEMINI_DEFAULT_THINKING).trim().toLowerCase();
  const isGemini4 = String(model).toLowerCase().startsWith('gemini-4');
  const isFlashLite = String(model).toLowerCase().includes('flash-lite');
  if (trimmed === 'minimal') return isGemini4 ? 'low' : 'minimal';
  if (trimmed === 'xhigh') return isFlashLite ? 'high' : 'xhigh';
  return ['low', 'medium', 'high'].includes(trimmed) ? trimmed : GEMINI_DEFAULT_THINKING;
}

function resolveGeminiTimeoutMs(thinkingLevel, isFallback = false) {
  const normalized = String(thinkingLevel || 'low').trim().toLowerCase();
  if (isFallback) {
    if (normalized === 'high' || normalized === 'xhigh') return 90000;
    if (normalized === 'medium') return 65000;
    return 45000;
  }
  if (normalized === 'high' || normalized === 'xhigh') return 85000;
  if (normalized === 'medium') return 55000;
  return 35000;
}

function buildGeminiFallbackChain(primaryModel) {
  const primary = String(primaryModel || GEMINI_DEFAULT_MODEL).trim() || GEMINI_DEFAULT_MODEL;
  const defaults = [GEMINI_DEFAULT_MODEL, 'gemini-3.5-flash-lite', 'gemini-4-neon'];
  return Array.from(new Set([primary, ...defaults]));
}

function getGeminiWebSearchEnabled() {
  try {
    return localStorage.getItem(PREF_GEMINI_WEB_SEARCH) !== 'false';
  } catch {
    return true;
  }
}

function setGeminiWebSearchPref(enabled) {
  const val = Boolean(enabled);
  try {
    localStorage.setItem(PREF_GEMINI_WEB_SEARCH, val ? 'true' : 'false');
  } catch {
    // Ignore
  }
  if (el.aiWebSearchToggle) el.aiWebSearchToggle.checked = val;
  showToast(val ? '已開啟 Google 聯網查證美術史' : '已關閉聯網查證（速度較快）');
}

function updateLiteModelHintUI() {
  if (!el.aiLiteModelHint) return;
  const isLite = getGeminiModel() === 'gemini-3.5-flash-lite';
  el.aiLiteModelHint.classList.toggle('hidden', !isLite);
}

function updateCustomScriptCharCount() {
  if (!el.customScriptCharCount || !el.customScriptInput) return;
  const text = String(el.customScriptInput.value || '').replace(/\s+/g, '');
  const len = text.length;
  if (len === 0) {
    el.customScriptCharCount.textContent = '0 字';
    el.customScriptCharCount.className = 'ml-1.5 text-[11px] text-muted tabular-nums';
    return;
  }
  const mins = (len / 255).toFixed(1);
  el.customScriptCharCount.textContent = `${len} 字・約 ${mins} 分鐘`;
  if (len < 380) {
    el.customScriptCharCount.className = 'ml-1.5 text-[11px] text-amber-400 tabular-nums';
  } else {
    el.customScriptCharCount.className = 'ml-1.5 text-[11px] text-emerald-400 tabular-nums';
  }
}

function setGeminiModelPref(rawModel) {
  const val = String(rawModel || GEMINI_DEFAULT_MODEL).trim() || GEMINI_DEFAULT_MODEL;
  try {
    localStorage.setItem(PREF_GEMINI_MODEL, val);
  } catch {
    // Ignore
  }
  if (el.geminiModelSelect) el.geminiModelSelect.value = val;
  if (el.aiInlineModelSelect) el.aiInlineModelSelect.value = val;
  updateLiteModelHintUI();
  showToast(`已記憶辨識模型：${val}`);
}

function setGeminiThinkingPref(rawLevel) {
  const val = ['low', 'medium', 'high'].includes(String(rawLevel || '').trim().toLowerCase())
    ? String(rawLevel).trim().toLowerCase()
    : GEMINI_DEFAULT_THINKING;
  try {
    localStorage.setItem(PREF_GEMINI_THINKING, val);
  } catch {
    // Ignore
  }
  if (el.geminiThinkingSelect) el.geminiThinkingSelect.value = val;
  if (el.aiInlineThinkingSelect) el.aiInlineThinkingSelect.value = val;
  showToast(`已記憶辨識複雜度：${getThinkingShortLabel(val)}`);
}

function updateGeminiKeyStatusUI() {
  const key = getGeminiApiKey();
  const model = getGeminiModel();
  const thinking = getGeminiThinkingLevel();
  const webSearch = getGeminiWebSearchEnabled();
  if (el.geminiApiKeyStatus) {
    if (key) {
      const tail = key.slice(-4);
      el.geminiApiKeyStatus.textContent = `已設定 API Key（尾碼 …${tail}），僅存於本機瀏覽器`;
      el.geminiApiKeyStatus.className = 'text-[11px] text-emerald-400 min-h-[16px]';
    } else {
      el.geminiApiKeyStatus.textContent = '尚未設定 API Key（拍展牌 AI 辨識需先填入）';
      el.geminiApiKeyStatus.className = 'text-[11px] text-muted min-h-[16px]';
    }
  }
  if (el.geminiApiKeyInput && document.activeElement !== el.geminiApiKeyInput) {
    el.geminiApiKeyInput.value = key;
  }
  if (el.geminiModelSelect) el.geminiModelSelect.value = model;
  if (el.geminiThinkingSelect) el.geminiThinkingSelect.value = thinking;
  if (el.aiInlineModelSelect) el.aiInlineModelSelect.value = model;
  if (el.aiInlineThinkingSelect) el.aiInlineThinkingSelect.value = thinking;
  if (el.aiWebSearchToggle) el.aiWebSearchToggle.checked = webSearch;
  updateLiteModelHintUI();
  if (el.aiKeyInlineWrap && key) {
    el.aiKeyInlineWrap.classList.add('hidden');
  }
}

function saveGeminiApiKey(rawKey) {
  const trimmed = String(rawKey || '').trim();
  try {
    if (trimmed) {
      localStorage.setItem(PREF_GEMINI_API_KEY, trimmed);
      showToast('已儲存 Gemini API Key（僅存於本機）');
    } else {
      localStorage.removeItem(PREF_GEMINI_API_KEY);
      showToast('已清除 Gemini API Key');
    }
  } catch {
    showToast('無法寫入本機儲存空間');
  }
  updateGeminiKeyStatusUI();
}

function setAiStatus(message, tone = 'muted') {
  if (!el.aiRecognizeStatus) return;
  if (!message) {
    el.aiRecognizeStatus.classList.add('hidden');
    el.aiRecognizeStatus.textContent = '';
    return;
  }
  const colorCls =
    tone === 'gold'
      ? 'text-gold'
      : tone === 'success'
      ? 'text-emerald-400'
      : tone === 'error'
      ? 'text-rose-400'
      : 'text-muted';
  el.aiRecognizeStatus.className = `text-[11px] leading-relaxed ${colorCls}`;
  el.aiRecognizeStatus.textContent = message;
  el.aiRecognizeStatus.classList.remove('hidden');
}

let aiElapsedTimer = null;
let aiProgressStartMs = 0;

function stopAiProgressTimer() {
  if (aiElapsedTimer !== null) {
    clearInterval(aiElapsedTimer);
    aiElapsedTimer = null;
  }
  if (aiProgressStartMs > 0 && el.aiProgressElapsed) {
    el.aiProgressElapsed.textContent = `${((performance.now() - aiProgressStartMs) / 1000).toFixed(1)}s`;
  }
}

function resetAiProgress() {
  stopAiProgressTimer();
  aiProgressStartMs = 0;
  if (el.aiProgressPanel) el.aiProgressPanel.classList.add('hidden');
  if (el.aiProgressBar) {
    el.aiProgressBar.style.width = '0%';
    el.aiProgressBar.className = 'h-full rounded-full bg-gold transition-all duration-300';
  }
  if (el.aiProgressStage) {
    el.aiProgressStage.textContent = '準備中…';
    el.aiProgressStage.className = 'font-medium text-gold truncate';
  }
  if (el.aiProgressElapsed) el.aiProgressElapsed.textContent = '0.0s';
  if (el.aiProgressLog) el.aiProgressLog.innerHTML = '';
}

function startAiProgress(startMs) {
  stopAiProgressTimer();
  aiProgressStartMs = typeof startMs === 'number' ? startMs : performance.now();
  if (el.aiProgressPanel) el.aiProgressPanel.classList.remove('hidden');
  if (el.aiProgressLog) el.aiProgressLog.innerHTML = '';
  if (el.aiProgressElapsed) el.aiProgressElapsed.textContent = '0.0s';
  if (el.aiProgressBar) {
    el.aiProgressBar.className = 'h-full rounded-full bg-gold transition-all duration-300';
    el.aiProgressBar.style.width = '8%';
  }
  if (el.aiProgressStage) {
    el.aiProgressStage.textContent = '準備中…';
    el.aiProgressStage.className = 'font-medium text-gold truncate';
  }
  aiElapsedTimer = setInterval(() => {
    if (aiProgressStartMs > 0 && el.aiProgressElapsed) {
      el.aiProgressElapsed.textContent = `${((performance.now() - aiProgressStartMs) / 1000).toFixed(1)}s`;
    }
  }, 100);
}

function appendAiProgressStep(stageText, percent, logMessage, tone = 'active') {
  if (el.aiProgressStage) {
    const stageColor =
      tone === 'success'
        ? 'text-emerald-400'
        : tone === 'error'
        ? 'text-rose-400'
        : tone === 'muted'
        ? 'text-muted'
        : 'text-gold';
    el.aiProgressStage.textContent = stageText;
    el.aiProgressStage.className = `font-medium ${stageColor} truncate`;
  }
  if (el.aiProgressBar) {
    const barColor =
      tone === 'success'
        ? 'bg-emerald-400'
        : tone === 'error'
        ? 'bg-rose-400'
        : tone === 'muted'
        ? 'bg-muted'
        : 'bg-gold';
    const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
    el.aiProgressBar.className = `h-full rounded-full ${barColor} transition-all duration-300`;
    el.aiProgressBar.style.width = `${clamped}%`;
  }
  if (el.aiProgressLog && logMessage) {
    const elapsedSec = aiProgressStartMs > 0
      ? ((performance.now() - aiProgressStartMs) / 1000).toFixed(1)
      : '0.0';
    const li = document.createElement('li');
    li.className =
      tone === 'error'
        ? 'text-rose-400'
        : tone === 'success'
        ? 'text-emerald-400'
        : 'text-muted';
    li.textContent = `[${elapsedSec}s] ${logMessage}`;
    el.aiProgressLog.appendChild(li);
    el.aiProgressLog.scrollTop = el.aiProgressLog.scrollHeight;
  }
}

function setAiWarnings(warnings, confidence) {
  if (!el.aiRecognizeWarnings) return;
  const list = Array.isArray(warnings)
    ? warnings.map((w) => String(w || '').trim()).filter(Boolean)
    : [];
  const isLow = String(confidence || '').toLowerCase() === 'low';
  if (list.length === 0 && !isLow) {
    el.aiRecognizeWarnings.classList.add('hidden');
    el.aiRecognizeWarnings.innerHTML = '';
    return;
  }
  const header = isLow
    ? '⚠ 信心度偏低，建議人工確認以下欄位：'
    : '⚠ 辨識提醒（建議核對現場展牌）：';
  const itemsHtml = list.map((w) => `<li>・${escapeHtml(w)}</li>`).join('');
  el.aiRecognizeWarnings.innerHTML = `<p class="font-semibold">${header}</p>${
    itemsHtml ? `<ul class="space-y-0.5">${itemsHtml}</ul>` : ''
  }`;
  el.aiRecognizeWarnings.classList.remove('hidden');
}

function cancelAiRecognition() {
  if (aiAbortController) {
    try {
      aiAbortController.abort();
    } catch {
      // Ignore
    }
    aiAbortController = null;
  }
}

function clearCustomPhotoPreview() {
  state.pendingCustomImageDataUrl = '';
  state.pendingCustomImageBase64 = '';
  if (el.customCameraInput) el.customCameraInput.value = '';
  if (el.customPhotoInput) el.customPhotoInput.value = '';
  if (el.customPhotoPreviewImg) el.customPhotoPreviewImg.src = '';
  if (el.customPhotoMeta) el.customPhotoMeta.textContent = '';
  if (el.customPhotoPreviewWrap) el.customPhotoPreviewWrap.classList.add('hidden');
}

function clearSecondaryPhotoPreview() {
  state.pendingSecondaryImageDataUrl = '';
  state.pendingSecondaryImageBase64 = '';
  if (el.customCamera2Input) el.customCamera2Input.value = '';
  if (el.customPhoto2Input) el.customPhoto2Input.value = '';
  if (el.customPhoto2PreviewImg) el.customPhoto2PreviewImg.src = '';
  if (el.customPhoto2Meta) el.customPhoto2Meta.textContent = '';
  if (el.customPhoto2PreviewWrap) el.customPhoto2PreviewWrap.classList.add('hidden');
}

function clearAllCustomPhotos() {
  clearCustomPhotoPreview();
  clearSecondaryPhotoPreview();
  state.lastAiPlacardText = '';
  state.lastAiVisualNotes = '';
}

function swapCustomPhotos() {
  if (!state.pendingSecondaryImageDataUrl && !state.pendingSecondaryImageBase64) return;
  const tmpDataUrl = state.pendingCustomImageDataUrl;
  const tmpBase64 = state.pendingCustomImageBase64;
  const tmpMeta = el.customPhotoMeta ? el.customPhotoMeta.textContent : '';

  state.pendingCustomImageDataUrl = state.pendingSecondaryImageDataUrl;
  state.pendingCustomImageBase64 = state.pendingSecondaryImageBase64;
  if (el.customPhotoPreviewImg) el.customPhotoPreviewImg.src = state.pendingCustomImageDataUrl;
  if (el.customPhotoMeta && el.customPhoto2Meta) {
    el.customPhotoMeta.textContent = el.customPhoto2Meta.textContent;
  }
  if (el.customPhotoPreviewWrap) {
    el.customPhotoPreviewWrap.classList.toggle('hidden', !state.pendingCustomImageDataUrl);
  }

  state.pendingSecondaryImageDataUrl = tmpDataUrl;
  state.pendingSecondaryImageBase64 = tmpBase64;
  if (el.customPhoto2PreviewImg) el.customPhoto2PreviewImg.src = state.pendingSecondaryImageDataUrl;
  if (el.customPhoto2Meta) el.customPhoto2Meta.textContent = tmpMeta;
  if (el.customPhoto2PreviewWrap) {
    el.customPhoto2PreviewWrap.classList.toggle('hidden', !state.pendingSecondaryImageDataUrl);
  }
  showToast('已將第 2 張設為主圖（作品縮圖）');
}

function getPendingAiImages() {
  const images = [];
  if (state.pendingCustomImageBase64) {
    images.push({ label: '照片 1（主圖）', base64: state.pendingCustomImageBase64 });
  }
  if (state.pendingSecondaryImageBase64) {
    images.push({ label: '照片 2（補充照）', base64: state.pendingSecondaryImageBase64 });
  }
  return images;
}

function compressImageFile(file, { maxDim = 1280, quality = 0.85 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('請選擇圖片檔案'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('讀取圖片失敗'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('無法解析此圖片格式'));
      img.onload = () => {
        let { width, height } = img;
        const largest = Math.max(width, height);
        if (largest > maxDim) {
          const scale = maxDim / largest;
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('瀏覽器不支援圖片壓縮'));
          return;
        }
        ctx.fillStyle = '#121212';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const commaIdx = dataUrl.indexOf(',');
        const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
        const kb = Math.max(1, Math.round((base64.length * 0.75) / 1024));
        resolve({ dataUrl, base64, mimeType: 'image/jpeg', kb, width, height });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

async function handleCustomPhotoSelected(file, slot = 1) {
  if (!file) return;
  const isSecondary = slot === 2;
  try {
    setAiWarnings([], '');
    setAiStatus(isSecondary ? '正在壓縮第 2 張照片…' : '正在壓縮圖片…', 'muted');
    const result = await compressImageFile(
      file,
      isSecondary ? { maxDim: 1440, quality: 0.86 } : { maxDim: 1280, quality: 0.85 }
    );
    if (isSecondary) {
      state.pendingSecondaryImageDataUrl = result.dataUrl;
      state.pendingSecondaryImageBase64 = result.base64;
      if (el.customPhoto2PreviewImg) el.customPhoto2PreviewImg.src = result.dataUrl;
      if (el.customPhoto2Meta) {
        el.customPhoto2Meta.textContent = `${result.width}×${result.height} px・約 ${result.kb} KB`;
      }
      if (el.customPhoto2PreviewWrap) el.customPhoto2PreviewWrap.classList.remove('hidden');
    } else {
      state.pendingCustomImageDataUrl = result.dataUrl;
      state.pendingCustomImageBase64 = result.base64;
      if (el.customPhotoPreviewImg) el.customPhotoPreviewImg.src = result.dataUrl;
      if (el.customPhotoMeta) {
        el.customPhotoMeta.textContent = `${result.width}×${result.height} px・約 ${result.kb} KB`;
      }
      if (el.customPhotoPreviewWrap) el.customPhotoPreviewWrap.classList.remove('hidden');
    }
    const count = getPendingAiImages().length;
    setAiStatus(
      count >= 2
        ? '已載入雙圖（展牌＋作品）！按下「✨ AI 辨識展牌並生成導覽」即可獲得最深度的解析。'
        : '照片已就緒！可直接按「✨ AI 辨識展牌並生成導覽」，或再補拍第 2 張照片。',
      'gold'
    );
  } catch (err) {
    if (isSecondary) {
      clearSecondaryPhotoPreview();
    } else {
      clearCustomPhotoPreview();
    }
    setAiStatus(err.message || '圖片處理失敗，請改選其他照片', 'error');
  }
}

function extractTrailingModelText(steps) {
  if (!Array.isArray(steps)) return '';
  const collected = [];
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const step = steps[i];
    if (!step || typeof step !== 'object') continue;
    if (step.type === 'model_output') {
      const contents = Array.isArray(step.content) ? step.content : [];
      const texts = contents
        .filter((item) => item && item.type === 'text' && typeof item.text === 'string')
        .map((item) => item.text);
      if (texts.length > 0) {
        collected.unshift(texts.join(''));
      }
    } else if (collected.length > 0) {
      break;
    }
  }
  return collected.join('').trim();
}

function extractLegacyOutputsText(outputs) {
  if (!Array.isArray(outputs)) return '';
  for (let i = outputs.length - 1; i >= 0; i -= 1) {
    const out = outputs[i];
    if (!out || typeof out !== 'object') continue;
    if (typeof out.text === 'string' && out.text.trim()) return out.text.trim();
    if (Array.isArray(out.content)) {
      const txt = out.content
        .filter((item) => item && item.type === 'text' && typeof item.text === 'string')
        .map((item) => item.text)
        .join('')
        .trim();
      if (txt) return txt;
    }
  }
  return '';
}

function extractInteractionText(data) {
  if (data && typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  const fromSteps = extractTrailingModelText(data?.steps);
  if (fromSteps) return fromSteps;
  return extractLegacyOutputsText(data?.outputs);
}

function parseJsonFromModelText(rawText) {
  let cleaned = String(rawText || '').trim();
  if (cleaned.startsWith('```')) {
    const firstNewline = cleaned.indexOf('\n');
    if (firstNewline !== -1) cleaned = cleaned.slice(firstNewline + 1);
    if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI 回傳格式無法解析，請重試一次');
  }
}

const CURATOR_FEW_SHOT_EXAMPLE = [
  '說起十九世紀最真摯描繪農民與勞工的法國畫家，你一定聽過米勒的《拾穗者》與《晚禱》。這幅約完成於一八四六年至一八四七年間的《採石工人》，誕生時間比那些經典農村題材更早，是米勒早期非常珍貴的寫實油彩力作。整幅畫的構圖極為緊湊而壓抑，畫面中幾乎看不見多餘的天空與風景裝飾，兩名工人深深彎下腰身，在灰褐色的岩石、土塊與厚重陰影裡默默使力搬運巨石。他們的臉龐隱沒在低垂的帽沿與背光之中，米勒刻意捨棄清楚的五官特寫，讓觀眾把全部注意力放在緊繃的手臂、弓起的背部與腳下粗糙的石塊上。他的色彩極其節制，以低沉的土黃、灰褐與深暗色調交織，搭配略帶粗糙顆粒感的油彩肌理，彷彿能讓人在展廳裡直接感覺到石頭的重量，以及空氣裡瀰漫的汗水與塵土。',
  '',
  '當時正是法國巴比松畫派與寫實主義興起的關鍵年代，畫家們走出巴黎沙龍的虛構神話，親身走入鄉間與勞動現場；而米勒年輕時自己也曾歷經困頓與體力勞作，對底層勞動者的處境有著最深切的體會。在藝術史上，這份不加美化、近乎粗糲的真誠極具震撼力，數十年後更深深打動了梵谷，讓梵谷一生都把米勒視為精神導師。走近觀察時，請特別留意石塊邊緣那幾筆厚實而有力的暗部堆積，以及工人姿態構成的沉重弧線。米勒沒有替勞動加上任何浪漫濾鏡，卻用厚實坦誠的筆觸，替最不起眼的雙手留下了永恆的紀念碑。',
].join('\n');

function buildExhibitionContextBlock(exhibition, galleryInput = '') {
  if (!exhibition) {
    return '目前場館：美術館展覽';
  }
  const lines = [
    `目前展覽：「${exhibition.title}」`,
    `場館：${exhibition.venue}（${exhibition.country || '台灣'}・${exhibition.city || ''}）`,
  ];
  if (Array.isArray(exhibition.tags) && exhibition.tags.length > 0) {
    lines.push(`展覽關鍵詞：${exhibition.tags.join('、')}`);
  }
  if (exhibition.note) {
    lines.push(`策展主軸與簡介：${exhibition.note}`);
  }
  const galleries = [];
  if (typeof getAllItems === 'function') {
    for (const item of getAllItems(exhibition.id)) {
      const g = String(item?.gallery || '').trim();
      if (g && g !== '現場補充' && !galleries.includes(g)) {
        galleries.push(g);
      }
    }
  }
  if (galleries.length > 0) {
    lines.push(`本展既有展區：${galleries.join('、')}`);
  }
  const cleanGallery = String(galleryInput || '').trim();
  if (cleanGallery) {
    lines.push(`目前作品所在展間：${cleanGallery}`);
  }
  return lines.join('\n');
}

function normalizeArtistKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[\s・·•\-—–_]+/g, '')
    .trim();
}

function findMatchingArtistProfile(artistName) {
  const raw = String(artistName || '').trim();
  if (!raw || !Array.isArray(state.artists) || state.artists.length === 0) return null;

  const extractParts = (str) => {
    const parts = new Set();
    const full = normalizeArtistKey(str);
    if (full) parts.add(full);
    const zhMatch = str.match(/^([^(\uff08]+)/);
    if (zhMatch && zhMatch[1]) {
      const zh = normalizeArtistKey(zhMatch[1]);
      if (zh.length >= 2) parts.add(zh);
    }
    const enMatch = str.match(/[(\uff08]([^)\uff09]+)[)\uff09]/);
    if (enMatch && enMatch[1]) {
      const en = normalizeArtistKey(enMatch[1]);
      if (en.length >= 3) parts.add(en);
    }
    return Array.from(parts);
  };

  const queryKeys = extractParts(raw);
  if (queryKeys.length === 0) return null;

  for (const profile of state.artists) {
    if (!profile?.name) continue;
    const targetKeys = extractParts(profile.name);
    if (queryKeys.some((qk) => targetKeys.includes(qk))) {
      return profile;
    }
  }
  for (const profile of state.artists) {
    if (!profile?.name) continue;
    const targetKeys = extractParts(profile.name);
    if (
      queryKeys.some(
        (qk) =>
          qk.length >= 3 &&
          targetKeys.some((tk) => tk.length >= 3 && (tk.includes(qk) || qk.includes(tk)))
      )
    ) {
      return profile;
    }
  }
  return null;
}

function extractGoogleSearchQueries(data) {
  const seen = new Set();
  const out = [];
  if (!Array.isArray(data?.steps)) return out;
  for (const step of data.steps) {
    if (step?.type === 'google_search_call' && Array.isArray(step?.arguments?.queries)) {
      for (const q of step.arguments.queries) {
        const clean = String(q || '').trim();
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          out.push(clean);
        }
      }
    }
  }
  return out;
}

function cleanGeneratedAudioScript(rawText) {
  let text = String(rawText || '').trim();
  if (text.startsWith('```')) {
    const firstNl = text.indexOf('\n');
    if (firstNl !== -1) text = text.slice(firstNl + 1);
    if (text.endsWith('```')) text = text.slice(0, -3);
  }
  text = text.trim();
  text = text.replace(/^(語音導覽稿|導覽稿|策展人導覽|導覽文稿)\s*[：:]\s*/i, '');
  // Remove inline citation markers such as [1], [2, 3] inserted by web search grounding
  text = text.replace(/\s*\[\d+(?:\s*[,，、-]\s*\d+)*\]/g, '');
  text = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  return text.trim();
}

function buildImageInputBlocks(images) {
  const blocks = [];
  for (const img of Array.isArray(images) ? images : []) {
    if (!img?.base64) continue;
    blocks.push({
      type: 'text',
      text: `${img.label || '照片'}：`,
    });
    blocks.push({
      type: 'image',
      data: img.base64,
      mime_type: 'image/jpeg',
    });
  }
  return blocks;
}

function buildArtworkOcrPayload(model, thinkingLevel, images, exhibition, currentGallery = '') {
  const systemInstruction = [
    '你是一位嚴謹的美術館典藏研究助理。',
    '任務：檢視使用者拍攝的展牌與／或作品照片，精準擷取展牌印刷文字與客觀畫面觀察，供下一步策展人深度導覽撰寫使用。',
    '規則要求：',
    '1. 全部輸出文字一律使用台灣繁體中文（外文藝術家或作品原名請保留於括號內，例如：尚-法蘭索瓦・米勒 (Jean-François Millet)）。',
    '2. 【展牌印刷文字優先原則】若照片中有展牌，年份、媒材、標題、藝術家與館藏資訊必須嚴格以展牌印刷內容為準，不可憑空捏造年份或編號。',
    '3. 若有兩張照片（例如一張展牌、一張作品），請交叉整合兩張照片的資訊。',
    '4. 若有反光、模糊、裁切或未拍到展牌導致部分欄位無法確定，請在 warnings 中列出需人工複核的欄位，並將 confidence 設為 "low"。',
    '5. 若找不到某一欄位的確切文字，請留空字串或寫「未知」，不要臆測。',
  ].join('\n');

  const exContext = buildExhibitionContextBlock(exhibition, currentGallery);
  const effectiveThinking = resolveEffectiveThinkingLevel(model, thinkingLevel);

  return {
    model,
    store: false,
    system_instruction: systemInstruction,
    input: [
      {
        type: 'text',
        text: `${exContext}\n本次提供 ${images.length} 張照片，請辨識並依 JSON Schema 回傳。`,
      },
      ...buildImageInputBlocks(images),
    ],
    generation_config: {
      thinking_level: effectiveThinking,
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          artist: {
            type: 'string',
            description: '藝術家中文姓名，若展牌或已知資料有外文原名請保留於半形括號內。',
          },
          title: {
            type: 'string',
            description: '作品中文名稱（若有官方譯名請優先採用展牌文字）。',
          },
          year: {
            type: 'string',
            description: '創作年份或時代，如「1887」、「約 1846–1847」或「明治時期」。',
          },
          medium: {
            type: 'string',
            description: '媒材與技法，如「油彩、畫布」或「蒔繪、木胎漆器」。',
          },
          gallery: {
            type: 'string',
            description: '若展牌或指示牌看得出展區／展間名稱請填入，否則留空字串。',
          },
          placardText: {
            type: 'string',
            description: '完整抄錄展牌上的策展說明文字（若無展牌說明或模糊請留空或註明）。',
          },
          visualNotes: {
            type: 'string',
            description: '僅根據照片實際可見的作品畫面，客觀描述構圖、色彩、光影、筆觸、肌理與焦點細節；若照片只拍到展牌未見作品本體，請填「僅拍到展牌，未見作品畫面」。',
          },
          summary: {
            type: 'string',
            description: '30–48 字的精煉一句話簡介，點出時代地位或最具代表性的藝術特色。',
          },
          highlight: {
            type: 'boolean',
            description: '是否為展場焦點大師或重要代表作。',
          },
          confidence: {
            type: 'string',
            enum: ['high', 'medium', 'low'],
            description: '整體辨識信心度。',
          },
          warnings: {
            type: 'array',
            items: { type: 'string' },
            description: '因反光、模糊、裁切或缺展牌而建議人工核對的具體提醒清單。',
          },
        },
        required: [
          'artist',
          'title',
          'year',
          'medium',
          'gallery',
          'placardText',
          'visualNotes',
          'summary',
          'highlight',
          'confidence',
          'warnings',
        ],
      },
    },
  };
}

function buildDeepGuidePayload(
  model,
  thinkingLevel,
  {
    artwork,
    exhibition,
    artistProfile,
    images = [],
    placardText = '',
    visualNotes = '',
    existingScript = '',
    enableWebSearch = true,
  } = {},
  { disableSearch = false } = {}
) {
  const systemInstruction = [
    '你是一位資深且擅長說故事的台灣美術館策展人與語音導覽總編輯。',
    '任務：撰寫一段可以直接用耳機聆聽的繁體中文「策展人深度語音導覽稿」。',
    '',
    '【四層深度結構（自然串聯，不可列點）】',
    '1. 第一眼視覺進入：從構圖、光影、色彩、筆觸肌理與媒材技法切入，帶聽眾真正「看見」這件作品。',
    '2. 創作當下脈絡：藝術家當時的生平階段、師承或轉折，以及作品誕生的社會與時代氛圍。',
    '3. 美術史與本展定位：這件作品在藝術史上的突破或影響，以及它如何呼應本場展覽的策展主軸。',
    '4. 現場近看細節與餘韻收束：指出站在作品前最值得細看的一至兩個具體細節，最後以畫面餘韻、歷史回響或安靜觀看的感受自然收尾（嚴禁使用制式反問句收尾）。',
    '',
    '【嚴格格式與風格規範】',
    '- 字數目標：480–560 字（繁體中文含標點），絕對不可低於 430 字。',
    '- 排版：自然分成兩大段，段與段之間空一行。',
    '- 語言：台灣繁體中文自然口語。所有年份與世紀請寫成中文（例：「一八八七年」、「十九世紀末」），方便語音朗讀。',
    '- 禁用項目：禁止條列符號、星號、粗體、小標題、開頭「導覽稿：」等標籤、網站來源網址或 `[1]` 等引用編號。',
    '- 誠實原則：若提供資料註明「未見作品畫面」或只拍到展牌，請聚焦於已查證的藝術家技法與創作史料，不可憑空捏造看不到的細部筆觸或局部顏色。',
    '- 事實查證：若已啟用 Google 搜尋工具，請優先查證作品背景、創作故事、典藏脈絡與展覽關聯，再內化為流暢口語，不要露出搜尋痕跡。',
    '',
    '【前置標竿範本（請對齊此深度、節奏、畫面感與收束品質）】',
    CURATOR_FEW_SHOT_EXAMPLE,
  ].join('\n');

  const exContext = buildExhibitionContextBlock(exhibition, artwork?.gallery || '');
  const infoLines = [
    `藝術家：${artwork?.artist || '未知'}`,
    `作品名稱：${artwork?.title || '未命名'}`,
    `創作年份：${artwork?.year || '未知'}`,
    `媒材：${artwork?.medium || '未知'}`,
  ];
  if (artwork?.summary) infoLines.push(`一句話簡介：${artwork.summary}`);

  const promptSections = [
    exContext,
    '',
    '【作品基本資料】',
    infoLines.join('\n'),
  ];

  if (placardText) {
    promptSections.push('', '【展牌原文紀錄（最高事實基準）】', placardText);
  }
  if (visualNotes) {
    promptSections.push('', '【現場照片客觀視覺觀察】', visualNotes);
  }
  if (artistProfile) {
    promptSections.push(
      '',
      '【本館藝術家資料庫（已自動命中）】',
      `名稱：${artistProfile.name}（${artistProfile.lifespan || ''}・${artistProfile.nationality || ''}・${artistProfile.movement || artistProfile.era || ''}）`,
      `一句話定位：${artistProfile.tagline || ''}`,
      `核心風格：${Array.isArray(artistProfile.signatureStyle) ? artistProfile.signatureStyle.join('、') : ''}`,
      `生平與賞析重點：${artistProfile.bio || ''}`
    );
  }
  if (existingScript) {
    promptSections.push(
      '',
      '【目前版本草稿（請在此基礎上大幅深化史料、視覺細節與策展敘事張力，重新改寫為 480–560 字純口語兩段式導覽稿）】',
      existingScript
    );
  }

  promptSections.push(
    '',
    '請直接輸出最終的兩段式純口語導覽稿本文，不要加上任何前言、後記、字數統計或引用編號。'
  );

  const effectiveThinking = resolveEffectiveThinkingLevel(model, thinkingLevel);
  const payload = {
    model,
    store: false,
    system_instruction: systemInstruction,
    input: [
      {
        type: 'text',
        text: promptSections.join('\n'),
      },
      ...buildImageInputBlocks(images),
    ],
    generation_config: {
      thinking_level: effectiveThinking,
    },
  };

  if (enableWebSearch && !disableSearch) {
    payload.tools = [{ type: 'google_search' }];
  }

  return payload;
}

function delayMs(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

function setAiActionButtonsBusy(busy, recognizeLabel = 'AI 辨識展牌並生成導覽') {
  state.isAiRecognizing = busy;
  if (el.aiRecognizeBtn) el.aiRecognizeBtn.disabled = busy;
  if (el.aiDeepenScriptBtn) el.aiDeepenScriptBtn.disabled = busy;
  if (el.aiCancelBtn) el.aiCancelBtn.classList.toggle('hidden', !busy);
  if (el.aiRecognizeBtnLabel) el.aiRecognizeBtnLabel.textContent = recognizeLabel;
}

async function callGeminiInteractionWithFallback({
  apiKey,
  primaryModel,
  requestedThinking,
  buildPayload,
  stagePrefix,
  progressStart,
  progressEnd,
  masterController,
  allowSearchToolFallback = false,
}) {
  const candidates = buildGeminiFallbackChain(primaryModel);
  const span = Math.max(4, progressEnd - progressStart);
  let lastRetryableError = '';

  for (let idx = 0; idx < candidates.length; idx += 1) {
    const candidateModel = candidates[idx];
    const maxAttempts = idx === 0 ? 2 : 1;
    const effectiveThinking = resolveEffectiveThinkingLevel(candidateModel, requestedThinking);
    const timeoutMs = resolveGeminiTimeoutMs(effectiveThinking, idx > 0);
    const thinkingLabel = getThinkingShortLabel(effectiveThinking);
    let disableSearchForCandidate = false;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      if (masterController.signal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      const attemptLabel = `第 ${attempt + 1}/${maxAttempts} 次`;
      const stepPercent = Math.min(
        progressEnd,
        Math.round(progressStart + (idx / Math.max(1, candidates.length)) * span * 0.7 + attempt * 4)
      );
      const searchSuffix = disableSearchForCandidate ? '・無聯網備援' : '';
      appendAiProgressStep(
        `${stagePrefix}：${candidateModel}（${thinkingLabel}${searchSuffix}）`,
        stepPercent,
        `${stagePrefix} → 連線 ${candidateModel}（${thinkingLabel}${searchSuffix}，${attemptLabel}，逾時 ${Math.round(timeoutMs / 1000)}s）…`
      );
      setAiStatus(
        `${stagePrefix}：呼叫 ${candidateModel}（${thinkingLabel}${searchSuffix}，${attemptLabel}）…`,
        'gold'
      );

      const attemptController = new AbortController();
      const onMasterAbort = () => attemptController.abort();
      masterController.signal.addEventListener('abort', onMasterAbort, { once: true });
      const timeoutId = setTimeout(() => attemptController.abort('timeout'), timeoutMs);

      let resp;
      try {
        const payload = buildPayload(candidateModel, effectiveThinking, {
          disableSearch: disableSearchForCandidate,
        });
        resp = await fetch(GEMINI_INTERACTIONS_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify(payload),
          signal: attemptController.signal,
        });
      } catch (fetchErr) {
        clearTimeout(timeoutId);
        masterController.signal.removeEventListener('abort', onMasterAbort);
        if (masterController.signal.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
        if (attemptController.signal.aborted) {
          lastRetryableError = `${candidateModel} 超過 ${Math.round(timeoutMs / 1000)} 秒未回應（逾時）`;
          if (idx + 1 < candidates.length) {
            appendAiProgressStep(
              `逾時，切換備援 ${candidates[idx + 1]}`,
              Math.min(progressEnd, stepPercent + 4),
              `${lastRetryableError}，自動切換備援 ${candidates[idx + 1]}…`
            );
            setAiStatus(`${lastRetryableError}，自動切換備援 ${candidates[idx + 1]}…`, 'gold');
            break;
          }
          throw new Error('所有 Gemini 模型皆逾時未回應，請稍後重試或改用「低思考」模式');
        }
        throw fetchErr;
      }

      clearTimeout(timeoutId);
      masterController.signal.removeEventListener('abort', onMasterAbort);

      if (resp.ok) {
        const data = await resp.json();
        const text = extractInteractionText(data);
        if (!text) {
          throw new Error('AI 未回傳文字內容，請換一張較清楚的照片或再試一次');
        }
        return {
          data,
          text,
          modelUsed: candidateModel,
          thinkingUsed: effectiveThinking,
          searchQueries: extractGoogleSearchQueries(data),
        };
      }

      let detail = '';
      try {
        const errJson = await resp.json();
        detail = typeof errJson?.error === 'object' ? errJson.error?.message || '' : String(errJson?.error || '');
      } catch {
        // Ignore
      }

      if (resp.status === 401 || resp.status === 403) {
        if (el.aiKeyInlineWrap) el.aiKeyInlineWrap.classList.remove('hidden');
        const msg = detail ? `HTTP ${resp.status}：${detail}` : `HTTP ${resp.status}（Key 無效或權限不足）`;
        appendAiProgressStep('金鑰驗證失敗', 100, msg, 'error');
        throw new Error('API Key 無效或未啟用權限，請重新確認 Key 設定');
      }

      // If Google Search grounding tool is rejected (HTTP 400), immediately retry same model without tool
      if (resp.status === 400 && allowSearchToolFallback && !disableSearchForCandidate) {
        disableSearchForCandidate = true;
        appendAiProgressStep(
          `${candidateModel} 不支援聯網工具，改用離線模式重試`,
          Math.min(progressEnd, stepPercent + 3),
          `${candidateModel} 回傳 HTTP 400（${detail || 'search tool 不支援'}），自動關閉聯網工具重試一次…`
        );
        attempt -= 1;
        continue;
      }

      if (resp.status === 503) {
        lastRetryableError = detail ? `HTTP 503：${detail}` : 'Gemini 伺服器暫時忙碌（HTTP 503）';
        if (attempt + 1 < maxAttempts) {
          appendAiProgressStep(
            `${candidateModel} 忙碌，重試中`,
            Math.min(progressEnd, stepPercent + 3),
            `${candidateModel} 回傳 ${lastRetryableError}，1.2 秒後重試…`
          );
          setAiStatus(`${candidateModel} 忙碌（HTTP 503），1.2 秒後重試…`, 'gold');
          await delayMs(1200, masterController.signal);
          continue;
        }
        if (idx + 1 < candidates.length) {
          appendAiProgressStep(
            `切換備援 ${candidates[idx + 1]}`,
            Math.min(progressEnd, stepPercent + 4),
            `${candidateModel} 回傳 ${lastRetryableError}，切換備援 ${candidates[idx + 1]}…`
          );
          setAiStatus(`${candidateModel} 忙碌（HTTP 503），切換備援 ${candidates[idx + 1]}…`, 'gold');
          break;
        }
        throw new Error(lastRetryableError);
      }

      if (resp.status === 429 || resp.status === 404) {
        lastRetryableError =
          resp.status === 429
            ? `${candidateModel} 達額度上限（HTTP 429）`
            : `${candidateModel} 無法存取（HTTP 404）`;
        const logDetail = detail ? `${lastRetryableError}｜${detail}` : lastRetryableError;
        if (idx + 1 < candidates.length) {
          appendAiProgressStep(
            `切換備援 ${candidates[idx + 1]}`,
            Math.min(progressEnd, stepPercent + 4),
            `${logDetail} → 切換備援 ${candidates[idx + 1]}…`
          );
          setAiStatus(`${lastRetryableError}，切換備援 ${candidates[idx + 1]}…`, 'gold');
          break;
        }
        appendAiProgressStep('模型無可用額度', 100, logDetail, 'error');
        throw new Error(detail ? `${lastRetryableError}：${detail}` : lastRetryableError);
      }

      const otherMsg = detail ? `辨識失敗（HTTP ${resp.status}）：${detail}` : `辨識失敗（HTTP ${resp.status}）`;
      appendAiProgressStep(`HTTP ${resp.status} 錯誤`, 100, otherMsg, 'error');
      throw new Error(otherMsg);
    }
  }

  throw new Error(lastRetryableError || '所有 Gemini 模型目前皆無法使用，請稍後再試');
}

async function recognizeArtworkFromPhoto() {
  if (state.isAiRecognizing) return;

  const images = getPendingAiImages();
  if (images.length === 0) {
    setAiStatus('請先「拍主圖」或「相簿選主圖」上傳展牌／作品照片，再執行 AI 辨識。', 'gold');
    showToast('請先拍照或選擇一張照片');
    return;
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    if (el.aiKeyInlineWrap) el.aiKeyInlineWrap.classList.remove('hidden');
    setAiStatus('請先在下方填入 Gemini API Key（僅存於本機），儲存後再點一次辨識。', 'gold');
    if (el.aiKeyInlineInput) el.aiKeyInlineInput.focus();
    return;
  }

  const primaryModel = getGeminiModel();
  const requestedThinking = getGeminiThinkingLevel();
  const enableWebSearch = el.aiWebSearchToggle ? el.aiWebSearchToggle.checked : getGeminiWebSearchEnabled();
  const candidates = buildGeminiFallbackChain(primaryModel);
  const overallStart = performance.now();

  setAiWarnings([], '');
  startAiProgress(overallStart);
  appendAiProgressStep(
    '準備圖片與兩段式參數',
    10,
    `照片：${images.length} 張｜模型：${primaryModel}｜複雜度：${getThinkingShortLabel(requestedThinking)}｜聯網查證：${enableWebSearch ? '開' : '關'}｜備援鏈：${candidates.join(' → ')}`
  );
  setAiActionButtonsBusy(true, 'AI 辨識中（Step 1/2）…');

  const masterController = new AbortController();
  aiAbortController = masterController;

  try {
    // ---- Step 1: High-accuracy OCR + objective visual observation (low thinking) ----
    const ocrResult = await callGeminiInteractionWithFallback({
      apiKey,
      primaryModel,
      requestedThinking: 'low',
      buildPayload: (m, t) =>
        buildArtworkOcrPayload(
          m,
          t,
          images,
          state.currentExhibition,
          el.customGalleryInput ? el.customGalleryInput.value : ''
        ),
      stagePrefix: 'Step 1/2 辨識展牌',
      progressStart: 14,
      progressEnd: 42,
      masterController,
      allowSearchToolFallback: false,
    });

    const parsed = parseJsonFromModelText(ocrResult.text);
    const artistVal = String(parsed.artist || '').trim();
    const titleVal = String(parsed.title || '').trim();
    const yearVal = String(parsed.year || '').trim();
    const mediumVal = String(parsed.medium || '').trim();
    const galleryVal = String(parsed.gallery || '').trim();
    const summaryVal = String(parsed.summary || '').trim();
    const placardText = String(parsed.placardText || '').trim();
    const visualNotes = String(parsed.visualNotes || '').trim();

    if (artistVal && el.customArtistInput) el.customArtistInput.value = artistVal;
    if (titleVal && el.customTitleInput) el.customTitleInput.value = titleVal;
    if (yearVal && el.customYearInput) el.customYearInput.value = yearVal;
    if (mediumVal && el.customMediumInput) el.customMediumInput.value = mediumVal;
    if (galleryVal && el.customGalleryInput && !el.customGalleryInput.value.trim()) {
      el.customGalleryInput.value = galleryVal;
    }
    if (summaryVal && el.customSummaryInput) el.customSummaryInput.value = summaryVal;
    if (el.customHighlightInput && typeof parsed.highlight === 'boolean') {
      el.customHighlightInput.checked = parsed.highlight;
    }

    state.lastAiPlacardText = placardText;
    state.lastAiVisualNotes = visualNotes;
    setAiWarnings(parsed.warnings, parsed.confidence);

    const artistProfile = findMatchingArtistProfile(artistVal);
    appendAiProgressStep(
      'Step 1 完成，準備深化導覽稿',
      46,
      `已擷取「${titleVal || '未命名'}」（${artistVal || '未知'}）｜藝術家庫：${artistProfile ? `命中「${artistProfile.name}」` : '未命中（將仰賴聯網與內建知識）'}`
    );

    // ---- Step 2: Pure-prose curator guide generation (+ optional Google Search) ----
    if (el.aiRecognizeBtnLabel) el.aiRecognizeBtnLabel.textContent = '策展撰寫中（Step 2/2）…';
    const artworkSnapshot = {
      artist: artistVal,
      title: titleVal,
      year: yearVal,
      medium: mediumVal,
      gallery: galleryVal || (el.customGalleryInput ? el.customGalleryInput.value.trim() : ''),
      summary: summaryVal,
    };

    const guideResult = await callGeminiInteractionWithFallback({
      apiKey,
      primaryModel,
      requestedThinking,
      buildPayload: (m, t, opts) =>
        buildDeepGuidePayload(
          m,
          t,
          {
            artwork: artworkSnapshot,
            exhibition: state.currentExhibition,
            artistProfile,
            images,
            placardText,
            visualNotes,
            enableWebSearch,
          },
          opts
        ),
      stagePrefix: 'Step 2/2 撰寫深度導覽',
      progressStart: 50,
      progressEnd: 94,
      masterController,
      allowSearchToolFallback: enableWebSearch,
    });

    const script = cleanGeneratedAudioScript(guideResult.text);
    if (script && el.customScriptInput) {
      el.customScriptInput.value = script;
      updateCustomScriptCharCount();
    }
    const charCount = script.replace(/\s+/g, '').length;
    const elapsed = ((performance.now() - overallStart) / 1000).toFixed(1);
    const searchNote =
      guideResult.searchQueries.length > 0
        ? `已聯網查證 ${guideResult.searchQueries.length} 組關鍵詞`
        : enableWebSearch
        ? '未觸發搜尋（依展牌與內建知識）'
        : '離線模式';
    const usedLiteFallback = guideResult.modelUsed === 'gemini-3.5-flash-lite';

    stopAiProgressTimer();
    appendAiProgressStep(
      `完成（${guideResult.modelUsed}・${charCount} 字）`,
      100,
      `完成！「${titleVal || '未命名'}」共 ${charCount} 字｜${searchNote}｜耗時 ${elapsed}s${usedLiteFallback ? '｜提示：實際使用輕量模型，可改選 Helium 再點「深化／重寫」' : ''}`,
      'success'
    );
    setAiStatus(
      `完成！（${guideResult.modelUsed}・${getThinkingShortLabel(guideResult.thinkingUsed)}・${charCount} 字・${searchNote}・耗時 ${elapsed} 秒）${usedLiteFallback ? '若覺得深度不夠，可切回 Helium 再按「✨ 深化／重寫導覽稿」。' : '確認後可按「儲存並立即播放」。'}`,
      'success'
    );
    showToast(`AI 深度導覽完成（${charCount} 字）！`);
  } catch (err) {
    stopAiProgressTimer();
    if (err?.name === 'AbortError') {
      appendAiProgressStep('已取消辨識', 100, '使用者手動取消辨識', 'muted');
      setAiStatus('已取消 AI 辨識。', 'muted');
      showToast('已取消 AI 辨識');
    } else {
      appendAiProgressStep('辨識失敗', 100, `錯誤：${err.message || '連線失敗'}`, 'error');
      setAiStatus(err.message || '連線失敗，請檢查網路後重試', 'error');
      showToast(err.message || 'AI 辨識失敗');
    }
  } finally {
    stopAiProgressTimer();
    aiAbortController = null;
    setAiActionButtonsBusy(false);
  }
}

async function deepenArtworkScript() {
  if (state.isAiRecognizing) return;

  const artistVal = el.customArtistInput ? el.customArtistInput.value.trim() : '';
  const titleVal = el.customTitleInput ? el.customTitleInput.value.trim() : '';
  const images = getPendingAiImages();
  if (!artistVal && !titleVal && images.length === 0) {
    setAiStatus('請先填入「藝術家」或「作品名稱」（或上傳照片），再深化導覽稿。', 'gold');
    showToast('請先填寫藝術家或作品名稱');
    return;
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    if (el.aiKeyInlineWrap) el.aiKeyInlineWrap.classList.remove('hidden');
    setAiStatus('請先在下方填入 Gemini API Key（僅存於本機），儲存後再執行深化重寫。', 'gold');
    if (el.aiKeyInlineInput) el.aiKeyInlineInput.focus();
    return;
  }

  const primaryModel = getGeminiModel();
  const requestedThinking = getGeminiThinkingLevel();
  const enableWebSearch = el.aiWebSearchToggle ? el.aiWebSearchToggle.checked : getGeminiWebSearchEnabled();
  const overallStart = performance.now();

  const artworkSnapshot = {
    artist: artistVal,
    title: titleVal,
    year: el.customYearInput ? el.customYearInput.value.trim() : '',
    medium: el.customMediumInput ? el.customMediumInput.value.trim() : '',
    gallery: el.customGalleryInput ? el.customGalleryInput.value.trim() : '',
    summary: el.customSummaryInput ? el.customSummaryInput.value.trim() : '',
  };
  const existingScript = el.customScriptInput ? el.customScriptInput.value.trim() : '';
  const artistProfile = findMatchingArtistProfile(artistVal);

  startAiProgress(overallStart);
  appendAiProgressStep(
    '準備深化／重寫導覽稿',
    12,
    `目標：「${titleVal || '未命名'}」（${artistVal || '未知'}）｜藝術家庫：${artistProfile ? `命中「${artistProfile.name}」` : '未命中'}｜照片：${images.length} 張｜聯網：${enableWebSearch ? '開' : '關'}`
  );
  setAiActionButtonsBusy(true, '深化撰寫中…');

  const masterController = new AbortController();
  aiAbortController = masterController;

  try {
    const guideResult = await callGeminiInteractionWithFallback({
      apiKey,
      primaryModel,
      requestedThinking,
      buildPayload: (m, t, opts) =>
        buildDeepGuidePayload(
          m,
          t,
          {
            artwork: artworkSnapshot,
            exhibition: state.currentExhibition,
            artistProfile,
            images,
            placardText: state.lastAiPlacardText,
            visualNotes: state.lastAiVisualNotes,
            existingScript,
            enableWebSearch,
          },
          opts
        ),
      stagePrefix: '深化重寫導覽稿',
      progressStart: 18,
      progressEnd: 94,
      masterController,
      allowSearchToolFallback: enableWebSearch,
    });

    const script = cleanGeneratedAudioScript(guideResult.text);
    if (script && el.customScriptInput) {
      el.customScriptInput.value = script;
      updateCustomScriptCharCount();
    }
    const charCount = script.replace(/\s+/g, '').length;
    const elapsed = ((performance.now() - overallStart) / 1000).toFixed(1);
    const searchNote =
      guideResult.searchQueries.length > 0
        ? `已聯網查證 ${guideResult.searchQueries.length} 組關鍵詞`
        : enableWebSearch
        ? '未觸發搜尋'
        : '離線模式';

    stopAiProgressTimer();
    appendAiProgressStep(
      `深化完成（${guideResult.modelUsed}・${charCount} 字）`,
      100,
      `已重寫「${titleVal || '未命名'}」共 ${charCount} 字｜${searchNote}｜耗時 ${elapsed}s`,
      'success'
    );
    setAiStatus(
      `已深化導覽稿！（${guideResult.modelUsed}・${getThinkingShortLabel(guideResult.thinkingUsed)}・${charCount} 字・${searchNote}・耗時 ${elapsed} 秒）`,
      'success'
    );
    showToast(`導覽稿已深化（${charCount} 字）！`);
  } catch (err) {
    stopAiProgressTimer();
    if (err?.name === 'AbortError') {
      appendAiProgressStep('已取消重寫', 100, '使用者手動取消深化重寫', 'muted');
      setAiStatus('已取消深化重寫。', 'muted');
    } else {
      appendAiProgressStep('深化失敗', 100, `錯誤：${err.message || '連線失敗'}`, 'error');
      setAiStatus(err.message || '連線失敗，請檢查網路後重試', 'error');
      showToast(err.message || '深化重寫失敗');
    }
  } finally {
    stopAiProgressTimer();
    aiAbortController = null;
    setAiActionButtonsBusy(false);
  }
}

function openAddItemModal() {
  if (!state.currentExhibition) return;
  const exId = state.currentExhibition.id;

  el.addItemForm.reset();
  clearAllCustomPhotos();
  updateCustomScriptCharCount();
  setAiStatus('');
  resetAiProgress();
  setAiWarnings([], '');
  updateGeminiKeyStatusUI();
  if (el.aiKeyInlineWrap) el.aiKeyInlineWrap.classList.add('hidden');
  el.customIdInput.value = getNextSuggestedId(exId);
  el.customGalleryInput.value = '';

  const galleries = [];
  for (const item of getAllItems(exId)) {
    if (item.gallery && !galleries.includes(item.gallery)) {
      galleries.push(item.gallery);
    }
  }
  el.gallerySuggestions.innerHTML = galleries
    .map((g) => `<option value="${escapeHtml(g)}"></option>`)
    .join('');

  el.addItemModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeAddItemModal() {
  cancelAiRecognition();
  el.addItemModal.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

function handleAddItemSubmit(e, { autoPlay = false } = {}) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (!state.currentExhibition) return;
  const exId = state.currentExhibition.id;

  const id = el.customIdInput.value.trim();
  const gallery = el.customGalleryInput.value.trim() || '現場補充';
  const artist = el.customArtistInput.value.trim();
  const title = el.customTitleInput.value.trim();
  const year = el.customYearInput.value.trim() || '未知';
  const medium = el.customMediumInput.value.trim() || '現場補登';
  const summary = el.customSummaryInput.value.trim();
  const audioScript = el.customScriptInput.value.trim() || summary;
  const urlImage = el.customImageInput ? el.customImageInput.value.trim() : '';
  const image = state.pendingCustomImageDataUrl || state.pendingSecondaryImageDataUrl || urlImage;
  const highlight = el.customHighlightInput.checked;

  if (!id || !artist || !title || !summary) {
    showToast('請填寫必填欄位（編號、藝術家、作品名稱、簡介）');
    return;
  }

  // Avoid duplicate IDs
  const existing = getAllItems(exId).some((item) => String(item.id).trim() === id);
  if (existing) {
    showToast(`編號 #${id} 已存在，請使用其他編號`);
    el.customIdInput.focus();
    return;
  }

  const newItem = {
    id,
    gallery,
    artist,
    title,
    year,
    medium,
    highlight,
    summary,
    audioScript,
    ...(image ? { image } : {}),
  };

  const customList = getCustomItems(exId);
  customList.push(newItem);
  const saved = saveCustomItems(exId, customList);
  if (!saved) return;

  clearAllCustomPhotos();
  closeAddItemModal();
  renderDetailHeader(state.currentExhibition);
  renderDetailFilters(exId);
  populateJumpSelect(exId);
  updateExportBtnLabel(exId);
  updateProgressUI();

  // Show all so the newly added item is immediately visible
  state.detailFilter = 'all';
  state.searchQuery = '';
  el.searchInput.value = '';
  el.searchClearBtn.classList.add('hidden');
  el.searchClearBtn.classList.remove('flex');
  renderDetailFilters(exId);
  renderArtworks();
  showToast(`已新增 #${newItem.id}「${newItem.title}」至本機`);
  if (autoPlay) {
    speakItem(exId, newItem.id, { scroll: true });
  } else {
    scrollToArtwork(newItem.id, { flash: true });
  }
}

function deleteCustomArtwork(exhibitionId, itemId) {
  const customList = getCustomItems(exhibitionId);
  const target = customList.find((item) => item.id === itemId);
  if (!target) return;
  if (!window.confirm(`確定要移除手動新增的「#${itemId} ${target.title || ''}」嗎？`)) {
    return;
  }

  const nextList = customList.filter((item) => item.id !== itemId);
  if (state.player.exhibitionId === exhibitionId && state.player.itemId === itemId) {
    stopSpeech();
  }

  saveCustomItems(exhibitionId, nextList);
  setVisited(exhibitionId, itemId, false);
  setFavorite(exhibitionId, itemId, false);
  renderDetailHeader(state.currentExhibition);
  renderDetailFilters(exhibitionId);
  populateJumpSelect(exhibitionId);
  updateExportBtnLabel(exhibitionId);
  updateProgressUI();
  renderArtworks();
  showToast(`已移除手動新增展品 #${itemId}`);
}

function exportCurrentExhibitionJson() {
  if (!state.currentExhibition) return;
  const exId = state.currentExhibition.id;
  const items = getAllItems(exId);
  const jsonText = JSON.stringify(items, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `${exId}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  showToast(`已匯出 ${exId}.json（共 ${items.length} 件）`);
}

// ==================== BACKUP, RESTORE & GOOGLE DRIVE SYNC ====================

const GDRIVE_CLIENT_ID_KEY = 'pref_gdrive_client_id';
const DEFAULT_GDRIVE_CLIENT_ID = '818117960890-l6jt8vsu3vunpnrfmrqbs5gtd9hbeo3b.apps.googleusercontent.com';
const LAST_SYNC_AT_KEY = 'pref_last_sync_at';
const GDRIVE_SYNC_FILENAME = 'exhibition-guide-sync.json';
const GDRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

let gdriveAccessToken = null;
let gdriveTokenExpiresAt = 0;
let gsiScriptPromise = null;

function parseScopedKey(key, prefix) {
  if (!key.startsWith(prefix)) return null;
  const rest = key.slice(prefix.length);
  // Prefer matching known exhibition IDs so IDs with underscores remain exact
  for (const ex of state.exhibitions) {
    if (rest.startsWith(`${ex.id}_`)) {
      return { exhibitionId: ex.id, itemId: rest.slice(ex.id.length + 1) };
    }
  }
  const lastIdx = rest.lastIndexOf('_');
  if (lastIdx <= 0) return null;
  return { exhibitionId: rest.slice(0, lastIdx), itemId: rest.slice(lastIdx + 1) };
}

function parsePairEntry(entry) {
  if (typeof entry === 'string') {
    const sep = entry.indexOf('::');
    if (sep > 0) {
      return { exhibitionId: entry.slice(0, sep), itemId: entry.slice(sep + 2) };
    }
  } else if (entry && typeof entry === 'object' && entry.exhibitionId && entry.itemId) {
    return { exhibitionId: String(entry.exhibitionId), itemId: String(entry.itemId) };
  }
  return null;
}

function buildUserBackupPayload() {
  const visited = [];
  const favorites = [];
  const customItems = {};

  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key) continue;

      if (key.startsWith('visited_') && localStorage.getItem(key) === 'true') {
        const parsed = parseScopedKey(key, 'visited_');
        if (parsed) visited.push(`${parsed.exhibitionId}::${parsed.itemId}`);
      } else if (key.startsWith('favorite_') && localStorage.getItem(key) === 'true') {
        const parsed = parseScopedKey(key, 'favorite_');
        if (parsed) favorites.push(`${parsed.exhibitionId}::${parsed.itemId}`);
      } else if (key.startsWith('custom_items_')) {
        const exId = key.slice('custom_items_'.length);
        try {
          const list = JSON.parse(localStorage.getItem(key) || '[]');
          if (Array.isArray(list) && list.length > 0) {
            customItems[exId] = list;
          }
        } catch {
          // Ignore malformed custom item entries
        }
      }
    }
  } catch {
    // Ignore storage access errors
  }

  visited.sort();
  favorites.sort();

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    visited,
    favorites,
    customItems,
    prefs: {
      autoPlayNext: Boolean(state.autoPlayNext),
    },
  };
}

function countBackupStats(payload) {
  const visitedCount = Array.isArray(payload.visited) ? payload.visited.length : 0;
  const favoriteCount = Array.isArray(payload.favorites) ? payload.favorites.length : 0;
  let customCount = 0;
  if (payload.customItems && typeof payload.customItems === 'object') {
    for (const list of Object.values(payload.customItems)) {
      if (Array.isArray(list)) customCount += list.length;
    }
  }
  return { visitedCount, favoriteCount, customCount };
}

function mergeUserBackupPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('備份檔案格式不正確');
  }

  if (Array.isArray(payload.visited)) {
    for (const entry of payload.visited) {
      const pair = parsePairEntry(entry);
      if (pair) setVisited(pair.exhibitionId, pair.itemId, true);
    }
  }

  if (Array.isArray(payload.favorites)) {
    for (const entry of payload.favorites) {
      const pair = parsePairEntry(entry);
      if (pair) setFavorite(pair.exhibitionId, pair.itemId, true);
    }
  }

  if (payload.customItems && typeof payload.customItems === 'object') {
    for (const [exId, incomingList] of Object.entries(payload.customItems)) {
      if (!Array.isArray(incomingList)) continue;
      const existingList = getCustomItems(exId);
      const map = new Map();
      for (const item of existingList) {
        if (item && item.id != null) map.set(String(item.id), item);
      }
      for (const item of incomingList) {
        if (item && item.id != null && !map.has(String(item.id))) {
          map.set(String(item.id), item);
        }
      }
      saveCustomItems(exId, Array.from(map.values()));
    }
  }

  if (payload.prefs && typeof payload.prefs.autoPlayNext === 'boolean') {
    state.autoPlayNext = payload.prefs.autoPlayNext;
    try {
      localStorage.setItem(PREF_AUTO_PLAY_KEY, String(state.autoPlayNext));
    } catch {
      // Ignore
    }
    updateAutoPlayBtnUI();
  }

  updateProgressUI();
  renderHome();
  if (state.currentView === 'detail' && state.currentExhibition) {
    const exId = state.currentExhibition.id;
    renderDetailHeader(state.currentExhibition);
    renderDetailFilters(exId);
    populateJumpSelect(exId);
    updateExportBtnLabel(exId);
    renderArtworks();
  }

  const merged = buildUserBackupPayload();
  return countBackupStats(merged);
}

function updateSyncSummaryUI() {
  if (!el.syncLocalSummary) return;
  const stats = countBackupStats(buildUserBackupPayload());
  el.syncLocalSummary.textContent = `目前本機：已閱覽 ${stats.visitedCount} 件 ・ ♥ 最愛 ${stats.favoriteCount} 件 ・ 補登 ${stats.customCount} 件`;

  if (el.gdriveSyncStatus) {
    let lastSync = '';
    try {
      lastSync = localStorage.getItem(LAST_SYNC_AT_KEY) || '';
    } catch {
      // Ignore
    }
    if (lastSync) {
      const formatted = new Date(lastSync).toLocaleString('zh-TW', {
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
      el.gdriveSyncStatus.textContent = `上次同步：${formatted}`;
    } else {
      el.gdriveSyncStatus.textContent = '尚未執行雲端同步';
    }
  }
}

function openSyncModal() {
  if (!el.syncModal) return;
  if (el.gdriveClientIdInput) {
    try {
      el.gdriveClientIdInput.value = localStorage.getItem(GDRIVE_CLIENT_ID_KEY) || DEFAULT_GDRIVE_CLIENT_ID;
    } catch {
      el.gdriveClientIdInput.value = DEFAULT_GDRIVE_CLIENT_ID;
    }
  }
  populateVoiceSelect();
  updateGeminiKeyStatusUI();
  updateSyncSummaryUI();
  el.syncModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeSyncModal() {
  if (!el.syncModal) return;
  el.syncModal.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

// ==================== THEME (DARK / LIGHT) ====================

const SUN_ICON_SVG =
  '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const MOON_ICON_SVG =
  '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

function getCurrentTheme() {
  try {
    return localStorage.getItem(PREF_THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  }
}

function applyTheme(theme, { persist = true } = {}) {
  const mode = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = mode;
  document.documentElement.classList.toggle('dark', mode === 'dark');

  const meta = document.getElementById('theme-color-meta');
  if (meta) {
    meta.setAttribute('content', mode === 'light' ? '#F6F4EF' : '#121212');
  }

  if (persist) {
    try {
      localStorage.setItem(PREF_THEME_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }

  const isLight = mode === 'light';
  const nextLabel = isLight ? '深色模式' : '淺色模式';
  const nextAria = isLight ? '切換深色模式' : '切換淺色模式';
  const nextIcon = isLight ? MOON_ICON_SVG : SUN_ICON_SVG;

  document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', nextAria);
    const iconEl = btn.querySelector('[data-theme-icon]');
    if (iconEl) iconEl.innerHTML = nextIcon;
    const labelEl = btn.querySelector('[data-theme-label]');
    if (labelEl) labelEl.textContent = nextLabel;
  });
}

function toggleTheme() {
  const next = getCurrentTheme() === 'light' ? 'dark' : 'light';
  applyTheme(next, { persist: true });
  showToast(next === 'light' ? '已切換為淺色模式' : '已切換為深色逛展模式');
}

// ==================== VERSION & CHANGELOG ====================

function renderVersionAndChangelog() {
  if (el.appCreatorName) el.appCreatorName.textContent = APP_CREATOR;
  if (el.appVersionBadge) el.appVersionBadge.textContent = APP_VERSION;
  if (el.changelogModalVersion) el.changelogModalVersion.textContent = APP_VERSION;

  if (!el.changelogList) return;
  el.changelogList.innerHTML = APP_CHANGELOG.map((entry, idx) => {
    const isLatest = idx === 0;
    const borderCls = isLatest ? 'border-gold/50 bg-gold/5' : 'border-line bg-canvas/70';
    const badgeCls = isLatest
      ? 'bg-gold text-ongold'
      : 'bg-card border border-line text-muted';
    const itemsHtml = entry.items
      .map((line) => `<li class="leading-relaxed">${escapeHtml(line)}</li>`)
      .join('');
    return `
      <article class="rounded-2xl border ${borderCls} p-4">
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${badgeCls}">
            ${escapeHtml(entry.version)}
          </span>
          <span class="text-[11px] text-muted tabular-nums">${escapeHtml(entry.date)}</span>
        </div>
        <ul class="space-y-1.5 pl-4 list-disc text-xs text-ink/90">
          ${itemsHtml}
        </ul>
      </article>
    `;
  }).join('');
}

function openChangelogModal() {
  if (!el.changelogModal) return;
  renderVersionAndChangelog();
  el.changelogModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeChangelogModal() {
  if (!el.changelogModal) return;
  el.changelogModal.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

function exportUserBackupFile() {
  const payload = buildUserBackupPayload();
  const stats = countBackupStats(payload);
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const filename = `exhibition-guide-backup-${ymd}.json`;

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  showToast(`已匯出個人紀錄檔（已閱覽 ${stats.visitedCount}・最愛 ${stats.favoriteCount}・補登 ${stats.customCount}）`);
}

async function handleBackupImportFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const stats = mergeUserBackupPayload(parsed);
    updateSyncSummaryUI();
    showToast(`已還原並合併紀錄（已閱覽 ${stats.visitedCount}・最愛 ${stats.favoriteCount}・補登 ${stats.customCount}）`);
  } catch (err) {
    showToast(`匯入失敗：${err.message || '檔案格式錯誤'}`);
  }
}

function loadGoogleIdentityScript() {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('無法載入 Google 登入元件，請檢查網路連線'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

function requestGoogleAccessToken(clientId) {
  if (gdriveAccessToken && Date.now() < gdriveTokenExpiresAt - 60000) {
    return Promise.resolve(gdriveAccessToken);
  }

  return new Promise((resolve, reject) => {
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: GDRIVE_SCOPE,
        callback: (resp) => {
          if (resp.error) {
            reject(new Error(resp.error_description || resp.error));
            return;
          }
          gdriveAccessToken = resp.access_token;
          const expiresIn = Number(resp.expires_in) || 3500;
          gdriveTokenExpiresAt = Date.now() + expiresIn * 1000;
          resolve(gdriveAccessToken);
        },
        error_callback: () => {
          reject(new Error('Google 登入視窗已取消或被瀏覽器攔截'));
        },
      });
      tokenClient.requestAccessToken({ prompt: gdriveAccessToken ? '' : 'consent' });
    } catch (err) {
      reject(new Error(err.message || '初始化 Google 登入失敗'));
    }
  });
}

async function syncWithGoogleDrive() {
  const clientId = el.gdriveClientIdInput?.value.trim() || DEFAULT_GDRIVE_CLIENT_ID;
  if (!clientId) {
    showToast('請先貼上 Google OAuth Client ID');
    el.gdriveClientIdInput?.focus();
    return;
  }

  try {
    localStorage.setItem(GDRIVE_CLIENT_ID_KEY, clientId);
  } catch {
    // Ignore
  }

  if (el.gdriveSyncBtn) {
    el.gdriveSyncBtn.disabled = true;
    el.gdriveSyncBtn.classList.add('opacity-70');
  }
  if (el.gdriveSyncStatus) {
    el.gdriveSyncStatus.textContent = '正在載入 Google 授權…';
  }

  try {
    await loadGoogleIdentityScript();
    const token = await requestGoogleAccessToken(clientId);
    const authHeaders = { Authorization: `Bearer ${token}` };

    if (el.gdriveSyncStatus) {
      el.gdriveSyncStatus.textContent = '正在搜尋雲端同步檔…';
    }

    const query = encodeURIComponent(`name='${GDRIVE_SYNC_FILENAME}' and trashed=false`);
    const searchRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,modifiedTime)&spaces=drive`,
      { headers: authHeaders }
    );
    if (!searchRes.ok) {
      throw new Error(`搜尋雲端檔案失敗 (${searchRes.status})`);
    }
    const searchData = await searchRes.json();
    const existingFile = Array.isArray(searchData.files) && searchData.files.length > 0
      ? searchData.files[0]
      : null;

    if (existingFile) {
      if (el.gdriveSyncStatus) {
        el.gdriveSyncStatus.textContent = '正在下載並合併雲端紀錄…';
      }
      const dlRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(existingFile.id)}?alt=media`,
        { headers: authHeaders }
      );
      if (dlRes.ok) {
        const remoteText = await dlRes.text();
        if (remoteText.trim()) {
          try {
            const remoteData = JSON.parse(remoteText);
            mergeUserBackupPayload(remoteData);
          } catch {
            // If remote file is corrupted, overwrite with local data below
          }
        }
      }
    }

    if (el.gdriveSyncStatus) {
      el.gdriveSyncStatus.textContent = '正在上傳合併後紀錄…';
    }

    const mergedPayload = buildUserBackupPayload();
    const mergedJson = JSON.stringify(mergedPayload, null, 2);

    let uploadRes;
    if (existingFile) {
      uploadRes = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFile.id)}?uploadType=media`,
        {
          method: 'PATCH',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json;charset=UTF-8',
          },
          body: mergedJson,
        }
      );
    } else {
      const boundary = 'exhibition_guide_sync_boundary';
      const metadata = {
        name: GDRIVE_SYNC_FILENAME,
        mimeType: 'application/json',
      };
      const multipartBody =
        `--${boundary}\r\n` +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        `${JSON.stringify(metadata)}\r\n` +
        `--${boundary}\r\n` +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        `${mergedJson}\r\n` +
        `--${boundary}--`;

      uploadRes = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
        {
          method: 'POST',
          headers: {
            ...authHeaders,
            'Content-Type': `multipart/related; boundary=${boundary}`,
          },
          body: multipartBody,
        }
      );
    }

    if (!uploadRes.ok) {
      throw new Error(`上傳至 Google Drive 失敗 (${uploadRes.status})`);
    }

    try {
      localStorage.setItem(LAST_SYNC_AT_KEY, new Date().toISOString());
    } catch {
      // Ignore
    }

    updateSyncSummaryUI();
    showToast('✓ 已與 Google Drive 完成雙向同步');
  } catch (err) {
    if (el.gdriveSyncStatus) {
      el.gdriveSyncStatus.textContent = `同步失敗：${err.message}`;
    }
    showToast(`Google Drive 同步失敗：${err.message}`);
  } finally {
    if (el.gdriveSyncBtn) {
      el.gdriveSyncBtn.disabled = false;
      el.gdriveSyncBtn.classList.remove('opacity-70');
    }
  }
}

// ==================== DATA LOADING ====================

async function fetchExhibitionItems(exhibition) {
  if (state.itemsCache.has(exhibition.id)) {
    return state.itemsCache.get(exhibition.id);
  }
  const dataUrl = exhibition.dataFile.includes('?')
    ? exhibition.dataFile
    : `${exhibition.dataFile}?v=${encodeURIComponent(APP_VERSION)}`;
  const res = await fetch(dataUrl);
  if (!res.ok) {
    throw new Error(`無法載入 ${exhibition.dataFile} (${res.status})`);
  }
  const data = await res.json();
  state.itemsCache.set(exhibition.id, Array.isArray(data) ? data : []);
  return state.itemsCache.get(exhibition.id);
}

async function loadInitialData() {
  try {
    const res = await fetch(`./data/exhibitions.json?v=${encodeURIComponent(APP_VERSION)}`);
    if (!res.ok) {
      throw new Error(`無法載入展覽目錄 (${res.status})`);
    }
    const list = await res.json();
    // Sort newest to oldest by date
    state.exhibitions = (Array.isArray(list) ? list : []).sort((a, b) =>
      String(b.date || '').localeCompare(String(a.date || ''))
    );

    // Prefetch all exhibition dataFiles + artist encyclopedia so home progress bars & artist view are instant
    await Promise.allSettled([
      ...state.exhibitions.map((ex) => fetchExhibitionItems(ex)),
      fetch(`./data/artists.json?v=${encodeURIComponent(APP_VERSION)}`)
        .then((r) => (r.ok ? r.json() : []))
        .then((arr) => {
          state.artists = Array.isArray(arr) ? arr : [];
        })
        .catch(() => {
          state.artists = [];
        }),
    ]);

    populateHomeFilterSelects();
    handleRoute();
  } catch (err) {
    el.exhibitionList.innerHTML = `
      <div class="rounded-2xl bg-card border border-line p-6 text-center">
        <p class="text-sm text-ink font-medium mb-1">資料載入失敗</p>
        <p class="text-xs text-muted">${escapeHtml(err.message)}</p>
      </div>
    `;
    el.totalStats.textContent = '載入錯誤';
  }
}

// ==================== FILTERING ====================

function populateHomeFilterSelects() {
  if (el.homeTimeFilter) {
    const yearCounts = new Map();
    const monthCounts = new Map();
    for (const ex of state.exhibitions) {
      const dateStr = String(ex.date || '');
      const year = dateStr.slice(0, 4);
      const month = dateStr.slice(0, 7);
      if (/^\d{4}$/.test(year)) {
        yearCounts.set(year, (yearCounts.get(year) || 0) + 1);
      }
      if (/^\d{4}-\d{2}$/.test(month)) {
        monthCounts.set(month, (monthCounts.get(month) || 0) + 1);
      }
    }

    const years = Array.from(yearCounts.keys()).sort((a, b) => b.localeCompare(a));
    const months = Array.from(monthCounts.keys()).sort((a, b) => b.localeCompare(a));

    const parts = [`<option value="all">全部時間</option>`];
    if (years.length > 0) {
      parts.push(
        `<optgroup label="依年份">${years
          .map((y) => `<option value="year:${escapeHtml(y)}">${escapeHtml(y)} 年 (${yearCounts.get(y)})</option>`)
          .join('')}</optgroup>`
      );
    }
    if (months.length > 0) {
      parts.push(
        `<optgroup label="依月份">${months
          .map((m) => `<option value="month:${escapeHtml(m)}">${escapeHtml(m)} (${monthCounts.get(m)})</option>`)
          .join('')}</optgroup>`
      );
    }
    el.homeTimeFilter.innerHTML = parts.join('');
    el.homeTimeFilter.value = state.homeTimeFilter;
  }

  if (el.homeCountryFilter) {
    const countryCounts = new Map();
    for (const ex of state.exhibitions) {
      const country = String(ex.country || '台灣').trim() || '台灣';
      countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    }
    const countries = Array.from(countryCounts.keys());
    const options = [
      `<option value="all">全部國家</option>`,
      ...countries.map(
        (c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${countryCounts.get(c)})</option>`
      ),
    ];
    el.homeCountryFilter.innerHTML = options.join('');
    el.homeCountryFilter.value = state.homeCountryFilter;
  }
}

function getFilteredExhibitions() {
  return state.exhibitions.filter((ex) => {
    if (state.homeFilter !== 'all' && ex.status !== state.homeFilter) return false;

    if (state.homeTimeFilter !== 'all') {
      const dateStr = String(ex.date || '');
      if (state.homeTimeFilter.startsWith('year:')) {
        const y = state.homeTimeFilter.slice(5);
        if (!dateStr.startsWith(y)) return false;
      } else if (state.homeTimeFilter.startsWith('month:')) {
        const m = state.homeTimeFilter.slice(6);
        if (!dateStr.startsWith(m)) return false;
      }
    }

    if (state.homeCountryFilter !== 'all') {
      const country = String(ex.country || '台灣').trim() || '台灣';
      if (country !== state.homeCountryFilter) return false;
    }

    if (state.homeTypeFilter !== 'all') {
      const t = ex.exhibitionType || 'special';
      if (state.homeTypeFilter === 'permanent' && t !== 'permanent' && t !== 'both') return false;
      if (state.homeTypeFilter === 'special' && t !== 'special' && t !== 'both') return false;
    }

    return true;
  });
}

function getFilteredArtworks(exhibitionId) {
  const items = getAllItems(exhibitionId);
  const query = state.searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    if (state.detailFilter === 'favorite' && !isFavorite(exhibitionId, item.id)) return false;
    if (state.detailFilter === 'highlight' && !item.highlight) return false;
    if (state.detailFilter === 'unvisited' && isVisited(exhibitionId, item.id)) return false;
    if (
      state.detailFilter !== 'all' &&
      state.detailFilter !== 'favorite' &&
      state.detailFilter !== 'highlight' &&
      state.detailFilter !== 'unvisited' &&
      item.gallery !== state.detailFilter
    ) {
      return false;
    }

    if (query) {
      const hay = `${item.id} ${item.title} ${item.artist} ${item.gallery}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }

    return true;
  });
}

function getExhibitionTypeMeta(exhibitionType) {
  if (exhibitionType === 'permanent') {
    return { label: '常設展', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35' };
  }
  if (exhibitionType === 'both') {
    return { label: '常設展＋特展', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/35' };
  }
  return { label: '特展', cls: 'bg-gold/15 text-gold border-gold/35' };
}

function getMuseumIntroCount(exhibitionId) {
  return getAllItems(exhibitionId).filter((item) => item.gallery === '博物館介紹').length;
}

function getExhibitionScopeLabel(ex, progress, customCount, isDetail = false) {
  const introCount = getMuseumIntroCount(ex.id);
  const workCount = Math.max(0, progress.totalCount - introCount);
  const introSuffix = introCount > 0 ? `＋博物館介紹 ${introCount} 則` : '';
  const customSuffix = customCount > 0 ? `・含補登 ${customCount}` : '';

  if (ex.exhibitionTotal && workCount < ex.exhibitionTotal) {
    return isDetail
      ? `精選導覽 ${workCount} 件（全展共 ${ex.exhibitionTotal} 件）${introSuffix}`
      : `精選 ${workCount}／全展 ${ex.exhibitionTotal} 件${introSuffix}${customSuffix}`;
  }
  if (ex.exhibitionTotal) {
    return isDetail
      ? `全展完整收錄 ${workCount} 件${introSuffix}`
      : `全展完整 ${workCount} 件${introSuffix}${customSuffix}`;
  }
  return isDetail
    ? `精選導覽 ${workCount} 件${introSuffix}`
    : `精選 ${workCount} 件${introSuffix}${customSuffix}`;
}

// ==================== RENDERING ====================

function updateProgressUI() {
  const isFiltered =
    state.homeFilter !== 'all' ||
    state.homeTimeFilter !== 'all' ||
    state.homeCountryFilter !== 'all' ||
    state.homeTypeFilter !== 'all';

  if (isFiltered) {
    const filteredCount = getFilteredExhibitions().length;
    el.totalStats.textContent = `顯示 ${filteredCount} / ${state.exhibitions.length} 檔展覽`;
  } else {
    el.totalStats.textContent = `共 ${state.exhibitions.length} 檔展覽`;
  }

  if (state.currentView === 'home') {
    renderHome();
  } else if (state.currentExhibition) {
    const p = getProgress(state.currentExhibition.id);
    el.detailProgressLabel.textContent = `已聽 ${p.visitedCount} / ${p.totalCount} 件`;
    el.detailProgressBar.style.width = `${p.percent}%`;
    el.detailProgressBarWrap.setAttribute('aria-valuenow', String(p.percent));
  }
}

function renderHomeViewTabs() {
  el.homeViewBtns.forEach((btn) => {
    const isActive = btn.dataset.homeView === state.homeViewMode;
    btn.classList.toggle('bg-gold', isActive);
    btn.classList.toggle('text-ongold', isActive);
    btn.classList.toggle('text-muted', !isActive);
    btn.classList.toggle('hover:text-ink', !isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function renderHomeFilterTabs() {
  el.homeFilterBtns.forEach((btn) => {
    const isActive = btn.dataset.homeFilter === state.homeFilter;
    btn.classList.toggle('bg-gold', isActive);
    btn.classList.toggle('text-ongold', isActive);
    btn.classList.toggle('border-gold', isActive);
    btn.classList.toggle('bg-card', !isActive);
    btn.classList.toggle('text-muted', !isActive);
    btn.classList.toggle('border-line', !isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function renderMuseumGroupedHome(list) {
  const museumMap = new Map();
  for (const ex of list) {
    const museumName = String(ex.museum || ex.venue || '其他館舍').trim();
    if (!museumMap.has(museumName)) {
      museumMap.set(museumName, {
        name: museumName,
        country: ex.country || '台灣',
        city: ex.city || '',
        exhibitions: [],
      });
    }
    museumMap.get(museumName).exhibitions.push(ex);
  }

  const renderSubRow = (ex, sectionType) => {
    const progress = getProgress(ex.id);
    const customCount = getCustomItems(ex.id).length;
    const favCount = getFavoriteCount(ex.id);
    const isUpcoming = ex.status === 'upcoming';
    const statusText = isUpcoming ? '即將前往' : '已參觀回顧';
    const statusBadgeClass = isUpcoming
      ? 'bg-gold/15 text-gold border-gold/40'
      : 'bg-line/70 text-muted border-line';
    const isBoth = ex.exhibitionType === 'both';
    const openFilter = isBoth
      ? sectionType === 'permanent'
        ? ex.permanentFilter || ''
        : ex.specialFilter || ''
      : '';
    const displayTitle = isBoth
      ? sectionType === 'permanent'
        ? ex.permanentFilter || ex.title
        : ex.specialFilter || ex.title
      : ex.title;
    const filterAttr = openFilter ? `data-open-filter="${escapeHtml(openFilter)}"` : '';
    const scopeLabel = getExhibitionScopeLabel(ex, progress, customCount, false);

    return `
      <button
        type="button"
        data-open-exhibition="${escapeHtml(ex.id)}"
        ${filterAttr}
        class="w-full text-left rounded-xl bg-canvas border border-line hover:border-gold/55 active:scale-[0.99] p-3.5 transition-all focus:outline-none focus:ring-2 focus:ring-gold/50"
      >
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <time datetime="${escapeHtml(ex.date)}" class="text-xs font-semibold ${isUpcoming ? 'text-gold' : 'text-ink/85'} tabular-nums">
            ${escapeHtml(formatDate(ex.date))}
          </time>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${statusBadgeClass}">
            ${statusText}
          </span>
        </div>
        <div class="flex items-start justify-between gap-2">
          <h4 class="text-sm font-bold text-ink leading-snug">${escapeHtml(displayTitle)}</h4>
          <svg class="w-4 h-4 text-muted shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
        <div class="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
          <span class="truncate">${escapeHtml(scopeLabel)}</span>
          <span class="shrink-0 tabular-nums text-ink/85 font-medium">${
            favCount > 0 ? `<span class="text-rose-400 mr-1.5">♥ ${favCount}</span>` : ''
          }已聽 ${progress.visitedCount}/${progress.totalCount}</span>
        </div>
        <div class="mt-1.5 h-1 w-full bg-line rounded-full overflow-hidden">
          <div class="h-full bg-gold rounded-full transition-all duration-300" style="width: ${progress.percent}%"></div>
        </div>
      </button>
    `;
  };

  const groupsHtml = Array.from(museumMap.values())
    .map((group) => {
      const firstEx = group.exhibitions[0];
      const permanentItems = group.exhibitions.filter(
        (ex) => ex.exhibitionType === 'permanent' || ex.exhibitionType === 'both'
      );
      const specialItems = group.exhibitions.filter(
        (ex) => ex.exhibitionType === 'special' || ex.exhibitionType === 'both'
      );
      const showPermanent = state.homeTypeFilter === 'all' || state.homeTypeFilter === 'permanent';
      const showSpecial = state.homeTypeFilter === 'all' || state.homeTypeFilter === 'special';
      const locText = group.country ? `${group.country}・${group.city}` : group.city;

      return `
        <section class="rounded-2xl bg-card border border-line p-4 space-y-4">
          <div class="flex items-start justify-between gap-3 pb-3 border-b border-line/80">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 text-[11px] text-gold/90 font-medium mb-1">
                <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
                </svg>
                <span>${escapeHtml(locText)}</span>
              </div>
              <h2 class="text-lg font-bold text-ink leading-snug">${escapeHtml(group.name)}</h2>
            </div>
            <button
              type="button"
              data-open-exhibition="${escapeHtml(firstEx.id)}"
              data-open-filter="博物館介紹"
              class="shrink-0 inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-gold/15 border border-gold/45 text-xs font-semibold text-gold hover:bg-gold/25 active:scale-[0.98] transition-colors"
            >
              <span>博物館介紹</span>
            </button>
          </div>

          ${
            showPermanent
              ? `
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true"></span>
                      常設展
                    </h3>
                    <span class="text-[11px] text-muted tabular-nums">${permanentItems.length} 檔</span>
                  </div>
                  ${
                    permanentItems.length > 0
                      ? `<div class="space-y-2">${permanentItems.map((ex) => renderSubRow(ex, 'permanent')).join('')}</div>`
                      : `<p class="text-xs text-muted/75 bg-canvas/60 border border-dashed border-line rounded-xl px-3 py-2.5">目前尚無收錄常設展紀錄</p>`
                  }
                </div>
              `
              : ''
          }

          ${
            showSpecial
              ? `
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="inline-flex items-center gap-1.5 text-xs font-semibold text-gold">
                      <span class="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true"></span>
                      特展
                    </h3>
                    <span class="text-[11px] text-muted tabular-nums">${specialItems.length} 檔</span>
                  </div>
                  ${
                    specialItems.length > 0
                      ? `<div class="space-y-2">${specialItems.map((ex) => renderSubRow(ex, 'special')).join('')}</div>`
                      : `<p class="text-xs text-muted/75 bg-canvas/60 border border-dashed border-line rounded-xl px-3 py-2.5">目前尚無收錄特展紀錄</p>`
                  }
                </div>
              `
              : ''
          }
        </section>
      `;
    })
    .join('');

  return `<div class="grid grid-cols-1 fold:grid-cols-2 gap-4 fold:gap-6 fold-hinge-grid items-start">${groupsHtml}</div>`;
}

// ==================== ARTIST ENCYCLOPEDIA ====================

const ARTIST_ERAS = [
  '文藝復興／巴洛克',
  '古典／浪漫主義',
  '印象派與現代',
  '戰後與當代',
  '台灣與日本美術',
];

function getExhibitionShortLabel(ex) {
  if (!ex) return '';
  if (ex.id === '2027-01-yageo') return '蠍子與青蛙';
  if (ex.id === '2026-12-ntmofa') return '國美館';
  if (ex.id === '2027-01-kyoto-urushi') return '京都漆器';
  if (ex.id === '2026-09-fubon-toledo-1') return '托雷多 I';
  if (ex.id === '2027-02-fubon-toledo-2') return '托雷多 II';
  return ex.title ? ex.title.slice(0, 8) : ex.id;
}

function getAggregatedArtists() {
  const worksByArtist = new Map();
  for (const ex of state.exhibitions) {
    const items = getAllItems(ex.id);
    const exShort = getExhibitionShortLabel(ex);
    for (const item of items) {
      if (item.gallery === '博物館介紹') continue;
      const name = String(item.artist || '').trim();
      if (!name) continue;
      if (!worksByArtist.has(name)) {
        worksByArtist.set(name, []);
      }
      worksByArtist.get(name).push({
        exhibitionId: ex.id,
        exhibitionTitle: ex.title,
        exhibitionShort: exShort,
        itemId: item.id,
        title: item.title,
        year: item.year || '',
        image: item.image || '',
        visited: isVisited(ex.id, item.id),
      });
    }
  }

  return state.artists
    .map((profile) => {
      const works = worksByArtist.get(profile.name) || [];
      const rep = works.find((w) => w.image) || works[0] || null;
      return {
        ...profile,
        works,
        repImage: rep ? rep.image : '',
        repTitle: rep ? rep.title : '',
      };
    })
    .sort((a, b) => b.works.length - a.works.length || a.name.localeCompare(b.name, 'zh-Hant'));
}

function stopArtistBioSpeech() {
  if (!state.speakingArtistName) return;
  state.speakingArtistName = '';
  if (HAS_SPEECH) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

function toggleSpeakArtistBio(artistName) {
  if (!HAS_SPEECH) {
    showToast('此瀏覽器不支援語音朗讀');
    return;
  }
  if (state.speakingArtistName === artistName) {
    stopArtistBioSpeech();
    renderArtistsDirectory();
    return;
  }

  const profile = state.artists.find((a) => a.name === artistName);
  if (!profile) return;

  // Stop any active exhibition playback first
  stopSpeech();
  stopArtistBioSpeech();

  const text = `${profile.name}，${profile.lifespan || ''}，${profile.nationality || ''}。${profile.movement || ''}。${profile.bio || profile.tagline || ''}`;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickPreferredVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'zh-TW';
    } else {
      utterance.lang = 'zh-TW';
    }
    utterance.rate = state.speechRate || 1.0;

    state.speakingArtistName = artistName;
    utterance.onend = () => {
      if (state.speakingArtistName === artistName) {
        state.speakingArtistName = '';
        if (state.homeViewMode === 'artists' && state.currentView === 'home') {
          renderArtistsDirectory();
        }
      }
    };
    utterance.onerror = () => {
      if (state.speakingArtistName === artistName) {
        state.speakingArtistName = '';
        if (state.homeViewMode === 'artists' && state.currentView === 'home') {
          renderArtistsDirectory();
        }
      }
    };
    window.speechSynthesis.speak(utterance);
    renderArtistsDirectory();
  } catch {
    state.speakingArtistName = '';
    showToast('無法啟動語音朗讀');
  }
}

function renderArtistEraFilters(allArtists) {
  if (!el.artistEraFilters) return;
  const counts = new Map();
  for (const a of allArtists) {
    counts.set(a.era, (counts.get(a.era) || 0) + 1);
  }
  const chips = [
    { key: 'all', label: `全部 (${allArtists.length})` },
    ...ARTIST_ERAS.map((era) => ({ key: era, label: `${era} (${counts.get(era) || 0})` })),
  ];
  el.artistEraFilters.innerHTML = chips
    .map((c) => {
      const active = state.artistEraFilter === c.key;
      const cls = active
        ? 'bg-gold text-ongold border-gold font-semibold'
        : 'bg-card text-muted border-line hover:text-ink hover:border-muted/60';
      return `<button type="button" data-artist-era="${escapeHtml(c.key)}" class="shrink-0 min-h-[38px] px-3.5 rounded-full text-xs border transition-colors whitespace-nowrap ${cls}">${escapeHtml(c.label)}</button>`;
    })
    .join('');
}

function renderArtistsDirectory() {
  const allArtists = getAggregatedArtists();
  renderArtistEraFilters(allArtists);

  const q = state.artistSearch.trim().toLowerCase();
  const filtered = allArtists.filter((a) => {
    if (state.artistEraFilter !== 'all' && a.era !== state.artistEraFilter) return false;
    if (!q) return true;
    const hay = [
      a.name,
      a.lifespan,
      a.nationality,
      a.era,
      a.movement,
      a.tagline,
      a.bio,
      ...(a.signatureStyle || []),
      ...a.works.map((w) => w.title),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  if (el.artistCountSummary) {
    el.artistCountSummary.textContent =
      q || state.artistEraFilter !== 'all'
        ? `顯示 ${filtered.length} / ${allArtists.length} 位畫家與藝術家`
        : `共收錄 ${allArtists.length} 位畫家與藝術家（依收錄作品數排序）`;
  }
  el.totalStats.textContent = `共 ${allArtists.length} 位畫家`;

  if (allArtists.length === 0) {
    el.exhibitionList.innerHTML = `
      <div class="rounded-2xl bg-card border border-line p-8 text-center text-sm text-muted">
        畫家圖鑑資料載入中…
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    el.exhibitionList.innerHTML = `
      <div class="rounded-2xl bg-card border border-line p-8 text-center">
        <p class="text-sm text-muted mb-3">找不到符合條件的畫家或藝術家。</p>
        <button
          type="button"
          data-reset-artist-filters
          class="min-h-[40px] px-4 rounded-xl bg-card border border-gold/50 text-xs font-semibold text-gold hover:bg-gold/10 active:bg-gold/20 transition-colors"
        >
          重設搜尋與篩選
        </button>
      </div>
    `;
    return;
  }

  const cardsHtml = filtered
    .map((a) => {
      const isExpanded = state.expandedArtists.has(a.name);
      const isSpeaking = state.speakingArtistName === a.name;
      const stylesHtml = (a.signatureStyle || [])
        .map(
          (s) =>
            `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] bg-canvas border border-line text-muted">${escapeHtml(s)}</span>`
        )
        .join('');

      const worksHtml = a.works
        .map((w) => {
          const checkMark = w.visited ? '<span class="text-gold shrink-0" aria-label="已閱覽">✓</span>' : '';
          return `
            <button
              type="button"
              data-jump-exhibition-id="${escapeHtml(w.exhibitionId)}"
              data-jump-item-id="${escapeHtml(w.itemId)}"
              class="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl bg-canvas border border-line hover:border-gold/50 active:bg-line/40 flex items-center justify-between gap-2 text-left transition-colors"
            >
              <span class="min-w-0 flex items-center gap-1.5 text-xs">
                <span class="shrink-0 px-1.5 py-0.5 rounded bg-line/70 text-[10px] text-muted font-medium">${escapeHtml(w.exhibitionShort)}</span>
                <span class="shrink-0 text-[11px] text-gold tabular-nums">#${escapeHtml(w.itemId)}</span>
                <span class="text-ink truncate">${escapeHtml(w.title)}</span>
              </span>
              <span class="shrink-0 flex items-center gap-1 text-[11px] text-muted">
                ${checkMark}
                <span aria-hidden="true">→</span>
              </span>
            </button>
          `;
        })
        .join('');

      return `
        <article class="rounded-2xl bg-card border border-line p-4 space-y-3">
          <div class="flex items-start gap-3">
            ${
              a.repImage
                ? `
                  <button
                    type="button"
                    data-zoom-image="${escapeHtml(a.repImage)}"
                    data-zoom-title="${escapeHtml(a.repTitle || a.name)}"
                    data-zoom-artist="${escapeHtml(a.name)}"
                    class="shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-media border border-line active:scale-95 transition"
                    aria-label="放大檢視 ${escapeHtml(a.name)} 代表作"
                  >
                    <img
                      src="${escapeHtml(a.repImage)}"
                      alt="${escapeHtml(a.repTitle || a.name)}"
                      loading="lazy"
                      referrerpolicy="no-referrer"
                      class="w-full h-full object-cover"
                    />
                  </button>
                `
                : `
                  <div class="shrink-0 w-20 h-20 rounded-xl bg-media border border-line flex items-center justify-center text-lg font-bold text-gold/80">
                    ${escapeHtml(a.name.slice(0, 1))}
                  </div>
                `
            }
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-gold/15 border border-gold/40 text-gold">${escapeHtml(a.era || '')}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] bg-canvas border border-line text-muted tabular-nums">${a.works.length} 件收錄</span>
              </div>
              <h3 class="text-base font-bold text-ink leading-snug">${escapeHtml(a.name)}</h3>
              <p class="text-[11px] text-muted mt-0.5">
                ${escapeHtml(a.nationality || '')}${a.lifespan ? ` ・ ${escapeHtml(a.lifespan)}` : ''}${a.movement ? ` ・ ${escapeHtml(a.movement)}` : ''}
              </p>
            </div>
          </div>

          <p class="text-xs sm:text-sm text-ink/90 leading-relaxed">${escapeHtml(a.tagline || '')}</p>

          ${stylesHtml ? `<div class="flex flex-wrap gap-1.5">${stylesHtml}</div>` : ''}

          <div class="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              data-toggle-artist-bio="${escapeHtml(a.name)}"
              aria-expanded="${isExpanded}"
              class="flex-1 min-h-[40px] px-3 rounded-xl bg-canvas border border-line text-xs font-medium text-ink hover:border-gold/50 inline-flex items-center justify-between gap-2 transition-colors"
            >
              <span>${isExpanded ? '收合畫家介紹' : '展開畫家介紹'}</span>
              <svg class="w-4 h-4 text-muted transition-transform ${isExpanded ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              data-speak-artist="${escapeHtml(a.name)}"
              class="shrink-0 min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                isSpeaking
                  ? 'bg-gold text-ongold border-gold'
                  : 'bg-gold/15 text-gold border-gold/40 hover:bg-gold/25'
              }"
            >
              <span aria-hidden="true">${isSpeaking ? '■' : '▶'}</span>
              <span>${isSpeaking ? '停止朗讀' : '朗讀簡介'}</span>
            </button>
          </div>

          <div class="script-panel ${isExpanded ? 'is-open' : ''}">
            <div class="script-panel-inner">
              <div class="mt-1 rounded-xl bg-canvas/70 border border-line p-3 text-xs sm:text-sm text-ink/90 leading-relaxed">
                ${escapeHtml(a.bio || '')}
              </div>
            </div>
          </div>

          ${
            worksHtml
              ? `
                <div class="pt-2 border-t border-line/70 space-y-1.5">
                  <p class="text-[11px] font-medium text-muted">收錄作品（點選直接跳轉）</p>
                  <div class="space-y-1.5">${worksHtml}</div>
                </div>
              `
              : ''
          }
        </article>
      `;
    })
    .join('');

  el.exhibitionList.innerHTML = `<div class="grid grid-cols-1 fold:grid-cols-2 xl:grid-cols-3 gap-3.5 fold:gap-5 fold-hinge-grid items-start">${cardsHtml}</div>`;
}

function renderHome() {
  renderHomeViewTabs();

  const isArtistsMode = state.homeViewMode === 'artists';
  if (el.homeExhibitionFilters) {
    el.homeExhibitionFilters.classList.toggle('hidden', isArtistsMode);
  }
  if (el.homeArtistsToolbar) {
    el.homeArtistsToolbar.classList.toggle('hidden', !isArtistsMode);
  }

  if (isArtistsMode) {
    renderArtistsDirectory();
    return;
  }

  stopArtistBioSpeech();
  renderHomeFilterTabs();

  const list = getFilteredExhibitions();
  const isFiltered =
    state.homeFilter !== 'all' ||
    state.homeTimeFilter !== 'all' ||
    state.homeCountryFilter !== 'all' ||
    state.homeTypeFilter !== 'all';

  if (isFiltered) {
    el.totalStats.textContent = `顯示 ${list.length} / ${state.exhibitions.length} 檔展覽`;
  } else {
    el.totalStats.textContent = `共 ${state.exhibitions.length} 檔展覽`;
  }

  if (el.homeTimeFilter && el.homeTimeFilter.value !== state.homeTimeFilter) {
    el.homeTimeFilter.value = state.homeTimeFilter;
  }
  if (el.homeCountryFilter && el.homeCountryFilter.value !== state.homeCountryFilter) {
    el.homeCountryFilter.value = state.homeCountryFilter;
  }
  if (el.homeTypeFilter && el.homeTypeFilter.value !== state.homeTypeFilter) {
    el.homeTypeFilter.value = state.homeTypeFilter;
  }

  if (list.length === 0) {
    el.exhibitionList.innerHTML = `
      <div class="rounded-2xl bg-card border border-line p-8 text-center">
        <p class="text-sm text-muted mb-3">目前沒有符合篩選條件的展覽紀錄。</p>
        <button
          type="button"
          data-reset-home-filters
          class="min-h-[40px] px-4 rounded-xl bg-card border border-gold/50 text-xs font-semibold text-gold hover:bg-gold/10 active:bg-gold/20 transition-colors"
        >
          重設篩選條件
        </button>
      </div>
    `;
    return;
  }

  if (state.homeViewMode === 'museum') {
    el.exhibitionList.innerHTML = renderMuseumGroupedHome(list);
    return;
  }

  const cardsHtml = list
    .map((ex, index) => {
      const progress = getProgress(ex.id);
      const customCount = getCustomItems(ex.id).length;
      const favCount = getFavoriteCount(ex.id);
      const isUpcoming = ex.status === 'upcoming';
      const statusText = isUpcoming ? '即將前往' : '已參觀回顧';
      const statusBadgeClass = isUpcoming
        ? 'bg-gold/15 text-gold border-gold/40'
        : 'bg-line/70 text-muted border-line';
      const typeMeta = getExhibitionTypeMeta(ex.exhibitionType);
      const dotClass = isUpcoming
        ? 'bg-gold ring-4 ring-gold/20'
        : 'bg-muted/70 ring-4 ring-canvas';
      const isLast = index === list.length - 1;

      const tagsHtml = (ex.tags || [])
        .map(
          (tag) =>
            `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-canvas border border-line text-muted">${escapeHtml(tag)}</span>`
        )
        .join('');

      const locPrefix = ex.country ? `${ex.country}・${ex.city}` : ex.city;
      const scopeLabel = getExhibitionScopeLabel(ex, progress, customCount, false);

      return `
        <article class="relative pl-7 ${isLast ? '' : 'pb-6'}">
          ${
            isLast
              ? ''
              : '<span class="absolute left-[7px] top-5 bottom-0 w-px bg-line" aria-hidden="true"></span>'
          }
          <span class="absolute left-0 top-2.5 w-[15px] h-[15px] rounded-full ${dotClass}" aria-hidden="true"></span>

          <div class="flex items-center justify-between gap-2 mb-2">
            <time datetime="${escapeHtml(ex.date)}" class="text-sm font-semibold tracking-wide ${isUpcoming ? 'text-gold' : 'text-ink/85'} tabular-nums">
              ${escapeHtml(formatDate(ex.date))}
            </time>
            <div class="flex items-center gap-1.5">
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${typeMeta.cls}">
                ${escapeHtml(typeMeta.label)}
              </span>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass}">
                ${statusText}
              </span>
            </div>
          </div>

          <button
            type="button"
            data-open-exhibition="${escapeHtml(ex.id)}"
            class="w-full text-left rounded-2xl bg-card border border-line hover:border-gold/50 active:scale-[0.99] p-4 transition-all focus:outline-none focus:ring-2 focus:ring-gold/50"
          >
            <div class="flex items-start justify-between gap-3">
              <h2 class="text-[17px] font-bold text-ink leading-snug">
                ${escapeHtml(ex.title)}
              </h2>
              <svg class="w-5 h-5 text-muted shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>

            <div class="mt-2 flex items-center gap-1.5 text-xs text-muted">
              <svg class="w-3.5 h-3.5 shrink-0 text-gold/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>${escapeHtml(locPrefix)}・${escapeHtml(ex.venue)}</span>
            </div>

            ${tagsHtml ? `<div class="mt-3 flex flex-wrap gap-1.5">${tagsHtml}</div>` : ''}

            ${
              ex.note
                ? `<p class="mt-3 text-xs text-muted leading-relaxed">${escapeHtml(ex.note)}</p>`
                : ''
            }

            <div class="mt-4 pt-3 border-t border-line/80">
              <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
                <span class="text-muted">導覽進度（${escapeHtml(scopeLabel)}）</span>
                <div class="flex items-center gap-2 shrink-0">
                  ${
                    favCount > 0
                      ? `<span class="inline-flex items-center gap-0.5 text-[11px] font-medium text-rose-400 tabular-nums">♥ ${favCount}</span>`
                      : ''
                  }
                  <span class="font-medium text-ink tabular-nums">已聽 ${progress.visitedCount} / ${progress.totalCount} 件</span>
                </div>
              </div>
              <div class="h-1.5 w-full bg-canvas rounded-full overflow-hidden">
                <div class="h-full bg-gold rounded-full transition-all duration-300" style="width: ${progress.percent}%"></div>
              </div>
            </div>
          </button>
        </article>
      `;
    })
    .join('');

  el.exhibitionList.innerHTML = `<div class="max-w-2xl mx-auto">${cardsHtml}</div>`;
}

function renderDetailHeader(ex) {
  const p = getProgress(ex.id);
  const statusText = ex.status === 'upcoming' ? '即將前往' : '已參觀回顧';
  const typeMeta = getExhibitionTypeMeta(ex.exhibitionType);
  const scopeText = getExhibitionScopeLabel(ex, p, getCustomItems(ex.id).length, true);
  const locPrefix = ex.country ? `${ex.country}・${ex.city}` : ex.city;
  el.detailTitle.textContent = ex.title;
  el.detailMeta.innerHTML = `
    <span class="tabular-nums text-gold">${escapeHtml(formatDate(ex.date))}</span>
    <span>${escapeHtml(typeMeta.label)}</span>
    <span>${escapeHtml(statusText)}</span>
    <span>${escapeHtml(locPrefix)}・${escapeHtml(ex.venue)}</span>
    <span class="text-gold/90">${escapeHtml(scopeText)}</span>
  `;
  el.detailProgressLabel.textContent = `已聽 ${p.visitedCount} / ${p.totalCount} 件`;
  el.detailProgressBar.style.width = `${p.percent}%`;
  el.detailProgressBarWrap.setAttribute('aria-valuenow', String(p.percent));
}

function renderDetailFilters(exhibitionId) {
  const items = getAllItems(exhibitionId);
  const favCount = getFavoriteCount(exhibitionId);
  const galleries = [];
  for (const item of items) {
    if (item.gallery && !galleries.includes(item.gallery)) {
      galleries.push(item.gallery);
    }
  }

  const options = [
    { id: 'all', label: '全部' },
    { id: 'favorite', label: favCount > 0 ? `♥ 我的最愛 (${favCount})` : '♥ 我的最愛' },
    { id: 'highlight', label: '焦點大師' },
    { id: 'unvisited', label: '未閱覽' },
    ...galleries.map((g) => ({ id: g, label: g })),
  ];

  el.detailFilters.innerHTML = options
    .map((opt) => {
      const isActive = state.detailFilter === opt.id;
      const cls = isActive
        ? 'bg-gold text-ongold border-gold'
        : 'bg-card text-muted border-line hover:text-ink';
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          data-detail-filter="${escapeHtml(opt.id)}"
          class="shrink-0 min-h-[38px] px-3.5 rounded-full text-xs font-medium border transition-colors ${cls}"
        >
          ${escapeHtml(opt.label)}
        </button>
      `;
    })
    .join('');
}

function renderArtworks() {
  const ex = state.currentExhibition;
  if (!ex) return;

  const list = getFilteredArtworks(ex.id);
  if (list.length === 0) {
    el.artworkList.innerHTML = `
      <div class="col-span-full rounded-2xl bg-card border border-line p-8 text-center">
        <p class="text-sm text-ink font-medium mb-1">找不到符合條件的作品</p>
        <p class="text-xs text-muted">試試清除搜尋關鍵字或切換其他展間篩選。</p>
      </div>
    `;
    return;
  }

  const html = list
    .map((item) => {
      const visited = isVisited(ex.id, item.id);
      const fav = isFavorite(ex.id, item.id);
      const custom = isCustomItem(ex.id, item.id);
      const isCurrent =
        state.player.exhibitionId === ex.id &&
        state.player.itemId === item.id &&
        state.player.status !== 'idle';
      const isPlaying = isCurrent && state.player.status === 'playing';
      const scriptKey = `${ex.id}_${item.id}`;
      const isExpanded = state.expandedScripts.has(scriptKey);

      const cardBorder = isCurrent ? 'artwork-playing-glow' : 'border-line';

      const playBtnClass = isPlaying
        ? 'bg-gold text-ongold border-gold'
        : isCurrent
        ? 'bg-gold/20 text-gold border-gold'
        : 'bg-gold text-ongold border-gold hover:brightness-105';

      const durationLabel = formatEstimatedDuration(item.audioScript || item.summary || '', state.speechRate);
      const basePlayLabel = item.audioFile ? '播放 AI 導覽' : '播放語音導覽';
      const playBtnLabel = isPlaying
        ? '暫停導覽'
        : isCurrent
        ? '繼續播放'
        : durationLabel
        ? `${basePlayLabel}・${durationLabel}`
        : basePlayLabel;
      const playIcon = isPlaying
        ? '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
        : '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4.5v15l13-7.5L6 4.5z"/></svg>';

      return `
        <article
          data-item-card="${escapeHtml(item.id)}"
          class="rounded-2xl bg-card border ${cardBorder} p-4 transition-all"
        >
          <!-- Top metadata row -->
          <div class="flex items-start justify-between gap-2 mb-2.5">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-canvas border border-line text-xs font-mono font-semibold text-gold tabular-nums">
                #${escapeHtml(item.id)}
              </span>
              <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-canvas border border-line text-[11px] text-muted">
                ${escapeHtml(item.gallery)}
              </span>
              ${
                item.officialCode
                  ? item.officialUrl
                    ? `<a href="${escapeHtml(item.officialUrl)}" target="_blank" rel="noopener noreferrer" title="開啟館方官方導覽頁面" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-canvas border border-line text-[11px] font-mono text-muted hover:text-gold hover:border-gold/40 transition-colors tabular-nums">館方 ${escapeHtml(item.officialCode)}${item.officialSection ? `・${escapeHtml(item.officialSection)}` : ''}</a>`
                    : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-canvas border border-line text-[11px] font-mono text-muted tabular-nums">館方 ${escapeHtml(item.officialCode)}${item.officialSection ? `・${escapeHtml(item.officialSection)}` : ''}</span>`
                  : ''
              }
              ${
                item.highlight
                  ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gold/15 border border-gold/40 text-[11px] font-medium text-gold">★ 焦點大師</span>'
                  : ''
              }
              ${
                custom
                  ? '<span class="inline-flex items-center px-2 py-0.5 rounded-md bg-line/80 border border-gold/30 text-[11px] text-ink/90">現場補登</span>'
                  : ''
              }
            </div>

            <div class="shrink-0 flex items-center gap-0.5">
              ${
                custom
                  ? `<button type="button" data-delete-custom="${escapeHtml(item.id)}" aria-label="移除手動新增展品" title="移除手動新增展品" class="min-h-[36px] px-2.5 rounded-lg inline-flex items-center gap-1 bg-rose-500/10 border border-rose-400/40 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20 active:scale-95 transition"><svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg><span>移除</span></button>`
                  : ''
              }
              <!-- Favorite heart toggle -->
              <button
                type="button"
                data-toggle-favorite="${escapeHtml(item.id)}"
                aria-pressed="${fav}"
                aria-label="${fav ? '取消我的最愛' : '加入我的最愛'}"
                title="${fav ? '取消我的最愛' : '加入我的最愛'}"
                class="min-h-[36px] min-w-[36px] rounded-lg inline-flex items-center justify-center hover:bg-line/40 active:scale-95 transition ${fav ? 'text-rose-400' : 'text-muted hover:text-rose-400'}"
              >
                <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
              <!-- Visited toggle checkbox -->
              <label class="inline-flex items-center gap-1.5 min-h-[36px] px-2 -mr-1 rounded-lg cursor-pointer select-none hover:bg-line/40 transition-colors">
                <input
                  type="checkbox"
                  data-toggle-visited="${escapeHtml(item.id)}"
                  ${visited ? 'checked' : ''}
                  class="w-4 h-4 rounded accent-[#D4AF37] cursor-pointer"
                />
                <span class="text-xs ${visited ? 'text-gold font-medium' : 'text-muted'}">已閱覽</span>
              </label>
            </div>
          </div>

          <!-- Artist & title -->
          <p class="text-xs font-medium text-gold/90 tracking-wide">${escapeHtml(item.artist)}</p>
          <h3 class="mt-0.5 text-lg font-bold text-ink leading-snug">${escapeHtml(item.title)}</h3>
          <p class="mt-1 text-xs text-muted">${escapeHtml(item.year)} ・ ${escapeHtml(item.medium)}</p>

          ${
            item.image
              ? `<button
                  type="button"
                  data-zoom-image="${escapeHtml(item.image)}"
                  data-zoom-title="#${escapeHtml(item.id)} ${escapeHtml(item.title)}"
                  data-zoom-artist="${escapeHtml(item.artist)}"
                  class="mt-3 h-64 w-full overflow-hidden rounded-xl bg-media border border-line/80 hover:border-gold/50 transition-colors focus:outline-none focus:ring-2 focus:ring-gold/50 flex items-center justify-center p-1"
                  aria-label="放大檢視 ${escapeHtml(item.title)}"
                >
                  <img
                    src="${escapeHtml(item.image)}"
                    alt="${escapeHtml(item.title)}"
                    loading="lazy"
                    decoding="async"
                    referrerpolicy="no-referrer"
                    class="max-h-full max-w-full object-contain block rounded-lg"
                    onerror="this.closest('[data-zoom-image]').classList.add('hidden')"
                  />
                </button>`
              : ''
          }

          <!-- One-line summary -->
          <p class="mt-3 text-sm text-ink/90 leading-relaxed">${escapeHtml(item.summary)}</p>

          <!-- Primary Play button & Script toggle -->
          <div class="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              data-play-item="${escapeHtml(item.id)}"
              class="w-full min-h-[48px] rounded-xl border font-semibold text-sm inline-flex items-center justify-center gap-2 active:scale-[0.99] transition ${playBtnClass}"
            >
              ${playIcon}
              <span>${playBtnLabel}</span>
            </button>

            <button
              type="button"
              data-toggle-script="${escapeHtml(item.id)}"
              aria-expanded="${isExpanded}"
              class="w-full min-h-[42px] px-3 rounded-xl bg-canvas border border-line text-xs font-medium text-muted hover:text-ink hover:border-line/90 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>${isExpanded ? '收合語音文字稿' : '展開語音文字稿'}</span>
              <svg class="w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <div class="script-panel ${isExpanded ? 'is-open' : ''}">
              <div class="script-panel-inner">
                <div class="mt-1 p-3.5 rounded-xl bg-canvas/90 border border-line text-sm text-ink/90 leading-7">
                  ${escapeHtml(item.audioScript || '（暫無語音稿）')}
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  el.artworkList.innerHTML = html;
}

// ==================== IMAGE LIGHTBOX ====================

let lightboxZoom = 1;
const LIGHTBOX_MIN_ZOOM = 1;
const LIGHTBOX_MAX_ZOOM = 3;

function setLightboxZoom(nextZoom) {
  const clamped = Math.max(LIGHTBOX_MIN_ZOOM, Math.min(LIGHTBOX_MAX_ZOOM, Math.round(nextZoom * 10) / 10));
  lightboxZoom = clamped;
  if (el.lightboxZoomReset) {
    el.lightboxZoomReset.textContent = `${Math.round(clamped * 100)}%`;
  }
  if (el.lightboxZoomOut) {
    el.lightboxZoomOut.disabled = clamped <= LIGHTBOX_MIN_ZOOM;
  }
  if (el.lightboxZoomIn) {
    el.lightboxZoomIn.disabled = clamped >= LIGHTBOX_MAX_ZOOM;
  }
  if (!el.lightboxImg || !el.lightboxStage) return;
  if (clamped <= 1) {
    el.lightboxImg.style.width = '';
    el.lightboxImg.style.maxWidth = '';
    el.lightboxImg.style.maxHeight = '';
    el.lightboxImg.classList.remove('cursor-zoom-out');
    el.lightboxImg.classList.add('cursor-zoom-in');
    el.lightboxStage.classList.add('items-center', 'justify-center');
    el.lightboxStage.scrollLeft = 0;
    el.lightboxStage.scrollTop = 0;
  } else {
    el.lightboxImg.style.width = `${Math.round(clamped * 100)}%`;
    el.lightboxImg.style.maxWidth = 'none';
    el.lightboxImg.style.maxHeight = 'none';
    el.lightboxImg.classList.remove('cursor-zoom-in');
    el.lightboxImg.classList.add('cursor-zoom-out');
    el.lightboxStage.classList.remove('items-center', 'justify-center');
  }
}

function openLightbox(src, title, artist) {
  if (!el.imageLightbox || !src) return;
  el.lightboxImg.src = src;
  el.lightboxImg.alt = title || '作品照片';
  el.lightboxTitle.textContent = title || '';
  el.lightboxArtist.textContent = artist || '';
  setLightboxZoom(1);
  el.imageLightbox.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function closeLightbox() {
  if (!el.imageLightbox) return;
  el.imageLightbox.classList.add('hidden');
  setLightboxZoom(1);
  el.lightboxImg.src = '';
  document.body.classList.remove('overflow-hidden');
}

// ==================== NAVIGATION / ROUTING ====================

function showHome() {
  state.currentView = 'home';
  state.currentExhibition = null;
  closeAddItemModal();
  closeLightbox();
  el.detailView.classList.add('hidden');
  el.homeView.classList.remove('hidden');
  updateProgressUI();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

async function openExhibition(exhibitionId) {
  const ex = findExhibition(exhibitionId);
  if (!ex) {
    showHome();
    return;
  }

  state.currentView = 'detail';
  state.currentExhibition = ex;
  state.detailFilter = 'all';
  state.searchQuery = '';
  el.searchInput.value = '';
  el.searchClearBtn.classList.add('hidden');
  el.searchClearBtn.classList.remove('flex');
  el.jumpInput.value = '';

  el.homeView.classList.add('hidden');
  el.detailView.classList.remove('hidden');
  renderDetailHeader(ex);
  el.artworkList.innerHTML = '<div class="col-span-full text-sm text-muted py-10 text-center">載入作品清單中…</div>';

  try {
    await fetchExhibitionItems(ex);
    if (state.pendingDetailFilter) {
      const targetFilter = state.pendingDetailFilter;
      state.pendingDetailFilter = null;
      const items = getAllItems(ex.id);
      if (
        targetFilter === 'all' ||
        targetFilter === 'favorite' ||
        targetFilter === 'highlight' ||
        targetFilter === 'unvisited' ||
        items.some((item) => item.gallery === targetFilter)
      ) {
        state.detailFilter = targetFilter;
      }
    }
    renderDetailHeader(ex);
    renderDetailFilters(ex.id);
    populateJumpSelect(ex.id);
    updateExportBtnLabel(ex.id);
    renderArtworks();
    if (state.pendingFocusItemId) {
      const focusId = state.pendingFocusItemId;
      state.pendingFocusItemId = null;
      requestAnimationFrame(() => scrollToArtwork(focusId, { flash: true }));
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  } catch (err) {
    el.artworkList.innerHTML = `
      <div class="rounded-2xl bg-card border border-line p-6 text-center">
        <p class="text-sm text-ink font-medium mb-1">無法載入作品清單</p>
        <p class="text-xs text-muted">${escapeHtml(err.message)}</p>
      </div>
    `;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function handleRoute() {
  const hash = window.location.hash || '';
  const match = hash.match(/^#exhibition\/(.+)$/);
  if (match) {
    const id = decodeURIComponent(match[1]);
    if (findExhibition(id)) {
      stopArtistBioSpeech();
      openExhibition(id);
      return;
    }
  }
  if (hash === '#artists') {
    state.homeViewMode = 'artists';
  }
  showHome();
}

// ==================== EVENT LISTENERS ====================

function bindEvents() {
  // Home view mode switcher (by museum vs timeline vs artists)
  el.homeViewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.homeView || 'museum';
      state.homeViewMode = nextMode;
      if (nextMode === 'artists') {
        if (window.location.hash !== '#artists') {
          history.replaceState(null, '', '#artists');
        }
      } else if (window.location.hash === '#artists') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      renderHome();
    });
  });

  // Artist Encyclopedia search & era filters
  if (el.artistSearchInput) {
    el.artistSearchInput.addEventListener('input', (e) => {
      state.artistSearch = e.target.value;
      const hasText = state.artistSearch.length > 0;
      if (el.artistSearchClear) {
        el.artistSearchClear.classList.toggle('hidden', !hasText);
        el.artistSearchClear.classList.toggle('flex', hasText);
      }
      if (state.homeViewMode === 'artists') renderArtistsDirectory();
    });
  }
  if (el.artistSearchClear) {
    el.artistSearchClear.addEventListener('click', () => {
      state.artistSearch = '';
      if (el.artistSearchInput) el.artistSearchInput.value = '';
      el.artistSearchClear.classList.add('hidden');
      el.artistSearchClear.classList.remove('flex');
      if (state.homeViewMode === 'artists') renderArtistsDirectory();
    });
  }
  if (el.artistEraFilters) {
    el.artistEraFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-artist-era]');
      if (!btn) return;
      state.artistEraFilter = btn.dataset.artistEra || 'all';
      renderArtistsDirectory();
    });
  }

  // Home status filter tabs
  el.homeFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.homeFilter = btn.dataset.homeFilter;
      renderHome();
    });
  });

  if (el.homeTimeFilter) {
    el.homeTimeFilter.addEventListener('change', (e) => {
      state.homeTimeFilter = e.target.value || 'all';
      renderHome();
    });
  }

  if (el.homeCountryFilter) {
    el.homeCountryFilter.addEventListener('change', (e) => {
      state.homeCountryFilter = e.target.value || 'all';
      renderHome();
    });
  }

  if (el.homeTypeFilter) {
    el.homeTypeFilter.addEventListener('change', (e) => {
      state.homeTypeFilter = e.target.value || 'all';
      renderHome();
    });
  }

  // Open exhibition card, artist actions, or reset empty-state filters
  el.exhibitionList.addEventListener('click', (e) => {
    const zoomBtn = e.target.closest('[data-zoom-image]');
    if (zoomBtn) {
      openLightbox(
        zoomBtn.dataset.zoomImage,
        zoomBtn.dataset.zoomTitle || '',
        zoomBtn.dataset.zoomArtist || ''
      );
      return;
    }

    const resetArtistBtn = e.target.closest('[data-reset-artist-filters]');
    if (resetArtistBtn) {
      state.artistEraFilter = 'all';
      state.artistSearch = '';
      if (el.artistSearchInput) el.artistSearchInput.value = '';
      if (el.artistSearchClear) {
        el.artistSearchClear.classList.add('hidden');
        el.artistSearchClear.classList.remove('flex');
      }
      renderArtistsDirectory();
      return;
    }

    const bioToggleBtn = e.target.closest('[data-toggle-artist-bio]');
    if (bioToggleBtn) {
      const name = bioToggleBtn.dataset.toggleArtistBio;
      if (name) {
        if (state.expandedArtists.has(name)) {
          state.expandedArtists.delete(name);
        } else {
          state.expandedArtists.add(name);
        }
        renderArtistsDirectory();
      }
      return;
    }

    const speakArtistBtn = e.target.closest('[data-speak-artist]');
    if (speakArtistBtn) {
      const name = speakArtistBtn.dataset.speakArtist;
      if (name) toggleSpeakArtistBio(name);
      return;
    }

    const jumpBtn = e.target.closest('[data-jump-exhibition-id]');
    if (jumpBtn) {
      const exId = jumpBtn.dataset.jumpExhibitionId;
      const itemId = jumpBtn.dataset.jumpItemId;
      if (exId) {
        stopArtistBioSpeech();
        state.pendingDetailFilter = null;
        state.pendingFocusItemId = itemId || null;
        const nextHash = `#exhibition/${encodeURIComponent(exId)}`;
        if (window.location.hash === nextHash) {
          openExhibition(exId);
        } else {
          window.location.hash = nextHash;
        }
      }
      return;
    }

    const resetBtn = e.target.closest('[data-reset-home-filters]');
    if (resetBtn) {
      state.homeFilter = 'all';
      state.homeTimeFilter = 'all';
      state.homeCountryFilter = 'all';
      state.homeTypeFilter = 'all';
      renderHome();
      return;
    }
    const trigger = e.target.closest('[data-open-exhibition]');
    if (!trigger) return;
    const id = trigger.dataset.openExhibition;
    const targetFilter = trigger.dataset.openFilter || null;
    state.pendingDetailFilter = targetFilter;
    const nextHash = `#exhibition/${encodeURIComponent(id)}`;
    if (window.location.hash === nextHash) {
      openExhibition(id);
    } else {
      window.location.hash = nextHash;
    }
  });

  // Back button
  el.backBtn.addEventListener('click', () => {
    if (window.location.hash) {
      window.location.hash = '';
    } else {
      showHome();
    }
  });

  // Search input
  el.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    const hasText = state.searchQuery.length > 0;
    el.searchClearBtn.classList.toggle('hidden', !hasText);
    el.searchClearBtn.classList.toggle('flex', hasText);
    renderArtworks();
  });

  el.searchClearBtn.addEventListener('click', () => {
    state.searchQuery = '';
    el.searchInput.value = '';
    el.searchClearBtn.classList.add('hidden');
    el.searchClearBtn.classList.remove('flex');
    renderArtworks();
    el.searchInput.focus();
  });

  // Quick jump controls
  el.jumpBtn.addEventListener('click', () => {
    jumpToArtworkByQuery(el.jumpInput.value);
  });

  el.jumpInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      jumpToArtworkByQuery(el.jumpInput.value);
    }
  });

  el.jumpSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (!val) return;
    el.jumpInput.value = val;
    jumpToArtworkByQuery(val);
    e.target.value = '';
  });

  // Add custom artwork modal & export JSON
  el.addItemBtn.addEventListener('click', openAddItemModal);
  el.addItemCloseBtn.addEventListener('click', closeAddItemModal);
  el.addItemCancelBtn.addEventListener('click', closeAddItemModal);
  el.addItemModal.addEventListener('click', (e) => {
    if (e.target === el.addItemModal) closeAddItemModal();
  });
  el.addItemForm.addEventListener('submit', (e) => handleAddItemSubmit(e, { autoPlay: false }));
  if (el.addItemSavePlayBtn) {
    el.addItemSavePlayBtn.addEventListener('click', () => handleAddItemSubmit(null, { autoPlay: true }));
  }
  if (el.customCameraBtn && el.customCameraInput) {
    el.customCameraBtn.addEventListener('click', () => {
      el.customCameraInput.value = '';
      el.customCameraInput.click();
    });
    el.customCameraInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleCustomPhotoSelected(file, 1);
    });
  }
  if (el.customPhotoBtn && el.customPhotoInput) {
    el.customPhotoBtn.addEventListener('click', () => {
      el.customPhotoInput.value = '';
      el.customPhotoInput.click();
    });
    el.customPhotoInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleCustomPhotoSelected(file, 1);
    });
  }
  if (el.customPhotoClearBtn) {
    el.customPhotoClearBtn.addEventListener('click', () => {
      clearCustomPhotoPreview();
      setAiStatus('');
    });
  }
  if (el.customCamera2Btn && el.customCamera2Input) {
    el.customCamera2Btn.addEventListener('click', () => {
      el.customCamera2Input.value = '';
      el.customCamera2Input.click();
    });
    el.customCamera2Input.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleCustomPhotoSelected(file, 2);
    });
  }
  if (el.customPhoto2Btn && el.customPhoto2Input) {
    el.customPhoto2Btn.addEventListener('click', () => {
      el.customPhoto2Input.value = '';
      el.customPhoto2Input.click();
    });
    el.customPhoto2Input.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleCustomPhotoSelected(file, 2);
    });
  }
  if (el.customPhoto2SwapBtn) {
    el.customPhoto2SwapBtn.addEventListener('click', swapCustomPhotos);
  }
  if (el.customPhoto2ClearBtn) {
    el.customPhoto2ClearBtn.addEventListener('click', () => {
      clearSecondaryPhotoPreview();
      setAiStatus(getPendingAiImages().length > 0 ? '已移除第 2 張照片。' : '', 'muted');
    });
  }
  if (el.aiRecognizeBtn) {
    el.aiRecognizeBtn.addEventListener('click', recognizeArtworkFromPhoto);
  }
  if (el.aiDeepenScriptBtn) {
    el.aiDeepenScriptBtn.addEventListener('click', deepenArtworkScript);
  }
  if (el.aiCancelBtn) {
    el.aiCancelBtn.addEventListener('click', cancelAiRecognition);
  }
  if (el.aiInlineModelSelect) {
    el.aiInlineModelSelect.addEventListener('change', (e) => {
      setGeminiModelPref(e.target.value);
    });
  }
  if (el.aiInlineThinkingSelect) {
    el.aiInlineThinkingSelect.addEventListener('change', (e) => {
      setGeminiThinkingPref(e.target.value);
    });
  }
  if (el.aiWebSearchToggle) {
    el.aiWebSearchToggle.addEventListener('change', (e) => {
      setGeminiWebSearchPref(e.target.checked);
    });
  }
  if (el.aiSwitchHeliumBtn) {
    el.aiSwitchHeliumBtn.addEventListener('click', () => {
      setGeminiModelPref('gemini-helium');
    });
  }
  if (el.customScriptInput) {
    el.customScriptInput.addEventListener('input', updateCustomScriptCharCount);
  }
  if (el.aiKeyInlineSaveBtn && el.aiKeyInlineInput) {
    el.aiKeyInlineSaveBtn.addEventListener('click', () => {
      const val = el.aiKeyInlineInput.value.trim();
      if (!val) {
        showToast('請先輸入 Gemini API Key');
        return;
      }
      saveGeminiApiKey(val);
      el.aiKeyInlineInput.value = '';
      if (el.aiKeyInlineWrap) el.aiKeyInlineWrap.classList.add('hidden');
      setAiStatus('API Key 已儲存！現在可以直接點「✨ AI 辨識展牌並生成導覽」。', 'success');
    });
  }
  el.exportJsonBtn.addEventListener('click', exportCurrentExhibitionJson);

  // Image lightbox close & zoom controls
  if (el.lightboxCloseBtn) {
    el.lightboxCloseBtn.addEventListener('click', closeLightbox);
  }
  if (el.lightboxZoomOut) {
    el.lightboxZoomOut.addEventListener('click', (e) => {
      e.stopPropagation();
      setLightboxZoom(lightboxZoom - 0.5);
    });
  }
  if (el.lightboxZoomReset) {
    el.lightboxZoomReset.addEventListener('click', (e) => {
      e.stopPropagation();
      setLightboxZoom(1);
    });
  }
  if (el.lightboxZoomIn) {
    el.lightboxZoomIn.addEventListener('click', (e) => {
      e.stopPropagation();
      setLightboxZoom(lightboxZoom + 0.5);
    });
  }
  if (el.lightboxImg) {
    el.lightboxImg.addEventListener('click', (e) => {
      e.stopPropagation();
      setLightboxZoom(lightboxZoom > 1 ? 1 : 2.2);
    });
  }
  if (el.imageLightbox) {
    el.imageLightbox.addEventListener('click', (e) => {
      if (e.target === el.imageLightbox || e.target === el.lightboxStage) closeLightbox();
    });
  }

  // Sync & Backup modal controls
  if (el.openSyncBtn) {
    el.openSyncBtn.addEventListener('click', openSyncModal);
  }
  if (el.openSyncBtnDetail) {
    el.openSyncBtnDetail.addEventListener('click', openSyncModal);
  }
  if (el.syncCloseBtn) {
    el.syncCloseBtn.addEventListener('click', closeSyncModal);
  }
  if (el.syncModal) {
    el.syncModal.addEventListener('click', (e) => {
      if (e.target === el.syncModal) closeSyncModal();
    });
  }
  if (el.backupExportBtn) {
    el.backupExportBtn.addEventListener('click', exportUserBackupFile);
  }
  if (el.backupImportBtn && el.backupImportInput) {
    el.backupImportBtn.addEventListener('click', () => {
      el.backupImportInput.value = '';
      el.backupImportInput.click();
    });
    el.backupImportInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleBackupImportFile(file);
    });
  }
  if (el.gdriveClientIdInput) {
    el.gdriveClientIdInput.addEventListener('input', (e) => {
      try {
        const val = e.target.value.trim();
        if (val) {
          localStorage.setItem(GDRIVE_CLIENT_ID_KEY, val);
        } else {
          localStorage.removeItem(GDRIVE_CLIENT_ID_KEY);
        }
      } catch {
        // Ignore
      }
    });
  }
  if (el.gdriveSyncBtn) {
    el.gdriveSyncBtn.addEventListener('click', syncWithGoogleDrive);
  }
  if (el.geminiApiKeySaveBtn && el.geminiApiKeyInput) {
    el.geminiApiKeySaveBtn.addEventListener('click', () => {
      saveGeminiApiKey(el.geminiApiKeyInput.value);
    });
  }
  if (el.geminiApiKeyClearBtn) {
    el.geminiApiKeyClearBtn.addEventListener('click', () => {
      saveGeminiApiKey('');
      if (el.geminiApiKeyInput) el.geminiApiKeyInput.value = '';
    });
  }
  if (el.geminiModelSelect) {
    el.geminiModelSelect.addEventListener('change', (e) => {
      setGeminiModelPref(e.target.value);
    });
  }
  if (el.geminiThinkingSelect) {
    el.geminiThinkingSelect.addEventListener('change', (e) => {
      setGeminiThinkingPref(e.target.value);
    });
  }
  if (el.speechVoiceSelect) {
    el.speechVoiceSelect.addEventListener('change', (e) => {
      const uri = e.target.value || '';
      state.selectedVoiceURI = uri;
      try {
        if (uri) {
          localStorage.setItem(PREF_SPEECH_VOICE_KEY, uri);
        } else {
          localStorage.removeItem(PREF_SPEECH_VOICE_KEY);
        }
      } catch {
        // Ignore
      }
      state.preferredVoice = resolvePreferredVoice();
      showToast(state.preferredVoice ? `備援人聲已設為：${state.preferredVoice.name}` : '已切換回自動挑選最佳台灣人聲');
    });
  }
  if (el.speechVoiceTestBtn) {
    el.speechVoiceTestBtn.addEventListener('click', testSelectedVoice);
  }

  // Theme toggle buttons (Home & Detail)
  document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
    btn.addEventListener('click', toggleTheme);
  });

  // Changelog modal controls (delegated for reliable mobile taps)
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-changelog]');
    if (!trigger) return;
    if (el.syncModal && !el.syncModal.classList.contains('hidden')) {
      closeSyncModal();
    }
    openChangelogModal();
  });
  if (el.changelogCloseBtn) {
    el.changelogCloseBtn.addEventListener('click', closeChangelogModal);
  }
  if (el.changelogModal) {
    el.changelogModal.addEventListener('click', (e) => {
      if (e.target === el.changelogModal) closeChangelogModal();
    });
  }

  // Close modals with Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (el.imageLightbox && !el.imageLightbox.classList.contains('hidden')) {
      closeLightbox();
    } else if (el.changelogModal && !el.changelogModal.classList.contains('hidden')) {
      closeChangelogModal();
    } else if (el.syncModal && !el.syncModal.classList.contains('hidden')) {
      closeSyncModal();
    } else if (!el.addItemModal.classList.contains('hidden')) {
      closeAddItemModal();
    }
  });

  // Detail filter pills
  el.detailFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-detail-filter]');
    if (!btn || !state.currentExhibition) return;
    state.detailFilter = btn.dataset.detailFilter;
    renderDetailFilters(state.currentExhibition.id);
    renderArtworks();
  });

  // Artwork list delegated interactions
  el.artworkList.addEventListener('click', (e) => {
    if (!state.currentExhibition) return;
    const exId = state.currentExhibition.id;

    const favBtn = e.target.closest('[data-toggle-favorite]');
    if (favBtn) {
      const itemId = favBtn.dataset.toggleFavorite;
      const nextFav = !isFavorite(exId, itemId);
      setFavorite(exId, itemId, nextFav);
      renderDetailFilters(exId);
      renderArtworks();
      showToast(nextFav ? `已將 #${itemId} 加入「我的最愛」` : `已將 #${itemId} 從「我的最愛」移除`);
      return;
    }

    const zoomBtn = e.target.closest('[data-zoom-image]');
    if (zoomBtn) {
      openLightbox(
        zoomBtn.dataset.zoomImage,
        zoomBtn.dataset.zoomTitle,
        zoomBtn.dataset.zoomArtist
      );
      return;
    }

    const deleteBtn = e.target.closest('[data-delete-custom]');
    if (deleteBtn) {
      deleteCustomArtwork(exId, deleteBtn.dataset.deleteCustom);
      return;
    }

    const playBtn = e.target.closest('[data-play-item]');
    if (playBtn) {
      togglePlayForItem(exId, playBtn.dataset.playItem);
      return;
    }

    const scriptBtn = e.target.closest('[data-toggle-script]');
    if (scriptBtn) {
      const itemId = scriptBtn.dataset.toggleScript;
      const key = `${exId}_${itemId}`;
      if (state.expandedScripts.has(key)) {
        state.expandedScripts.delete(key);
      } else {
        state.expandedScripts.add(key);
      }
      renderArtworks();
    }
  });

  el.artworkList.addEventListener('change', (e) => {
    if (!state.currentExhibition) return;
    const checkbox = e.target.closest('[data-toggle-visited]');
    if (!checkbox) return;

    const exId = state.currentExhibition.id;
    const itemId = checkbox.dataset.toggleVisited;
    setVisited(exId, itemId, checkbox.checked);
    updateProgressUI();

    if (state.detailFilter === 'unvisited' && checkbox.checked) {
      renderArtworks();
    } else {
      const labelSpan = checkbox.parentElement?.querySelector('span');
      if (labelSpan) {
        labelSpan.classList.toggle('text-gold', checkbox.checked);
        labelSpan.classList.toggle('font-medium', checkbox.checked);
        labelSpan.classList.toggle('text-muted', !checkbox.checked);
      }
    }
  });

  // Sticky player controls
  el.playerAutoBtn.addEventListener('click', toggleAutoPlayNext);
  el.playerPrevBtn.addEventListener('click', () => navigatePlayback(-1));
  el.playerToggleBtn.addEventListener('click', () => {
    if (state.player.exhibitionId && state.player.itemId) {
      togglePlayForItem(state.player.exhibitionId, state.player.itemId);
    }
  });
  el.playerNextBtn.addEventListener('click', () => navigatePlayback(1));
  el.playerStopBtn.addEventListener('click', stopSpeech);
  el.playerSpeedBtn.addEventListener('click', cycleSpeechRate);

  if (el.playerSeek) {
    el.playerSeek.addEventListener('input', (e) => {
      isSeekingAudio = true;
      if (el.playerCurrentTime) {
        el.playerCurrentTime.textContent = formatClockTime(e.target.value);
      }
    });
    el.playerSeek.addEventListener('change', (e) => {
      const targetTime = Number(e.target.value);
      if (state.player.mode === 'audio' && Number.isFinite(targetTime)) {
        try {
          audioEl.currentTime = targetTime;
        } catch {
          // Ignore seek errors before metadata is ready
        }
      }
      isSeekingAudio = false;
    });
  }

  // Hash navigation
  window.addEventListener('hashchange', handleRoute);
}

// ==================== INIT ====================

applyTheme(getCurrentTheme(), { persist: false });
renderVersionAndChangelog();
initSpeechVoices();
updateAutoPlayBtnUI();
bindEvents();
loadInitialData();
