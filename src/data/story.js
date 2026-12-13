// 臺灣節慶與民俗成果展：兩階段調查故事。
export const GAME_TITLE = '英語實驗室密室命案';
export const GAME_SUB = 'THE MYSTERY IN ENGLISH LAB';

export const SUSPECTS = [
  { id: 'Alex', role: '英文社學生' },
  { id: 'Emma', role: '研究生' },
  { id: 'Kevin', role: '設備管理員' },
  { id: 'Sophia', role: '研究助理' },
];

export const PROLOGUE = {
  time: '2024-11-12 21:04 ・ AI English Lab A101',
  text: '學校即將舉辦「國際學習科技展」。成果展前一晚，林教授獨自留在英語學習實驗室整理資料。\n隔天早上，研究助理 Sophia 發現教授一直沒有回應——房門上鎖、窗戶緊閉，沒有打鬥痕跡，也沒有兇器。',
  message: '「如果你看到了這段訊息，代表事情可能已經失控了。我發現研究資料中有一些不尋常的地方……重要的資料已經整理在這個盤面中，希望你能找出真相。」',
};

export const STAGES = {
  1: {
    key: 'HOW', label: '第一關', name: '犯案方式', bingo: 'BINGO 1',
    mission: 'MISSION 01', missionTitle: '第一關｜HOW\n找出犯案方式',
    brief: '成果展前一晚，林教授獨自留在英語學習實驗室。隔天早上，他被發現已經死亡。\n房門上鎖、窗戶緊閉，沒有打鬥痕跡，也沒有兇器。',
    task: '完成 臺灣節慶與民俗 Bingo 累積學習分數、解鎖現場證據照片，在 1,500 分時推理出教授是怎麼被殺害的。',
    homeDesc: '房門上鎖、窗戶緊閉、沒有兇器。教授是怎麼被殺害的？',
    clueTitle: '調查進度', folderTitle: '案件證據資料夾｜第一關 犯案方式',
    clues: [
      { short: '門口監視器', title: '實驗室門口監視器', photo: '實驗室門口監視器', image: '/clues/lab-surveillance-2041.png', quote: '教授進入後，沒有人再從門口進入。', source: '監視器紀錄・11/12 20:41–21:30', summary: '沒有人再從門口進入' },
      { short: '鑑識紀錄', title: '教授桌邊的鑑識紀錄', photo: '教授桌邊的鑑識紀錄', image: '/clues/forensic-report-1113.png', quote: '沒有明顯外傷，疑似吸入異常物質。', source: '鑑識報告・11/13 08:52', summary: '疑似吸入異常物質' },
      { short: '空氣警示燈', title: '實驗室空氣警示燈', photo: '實驗室的空氣警示燈', image: '/clues/red-alert.png', quote: '通風系統啟動後，實驗室空氣才出現異常。', source: '警示紀錄・11/12 21:13', summary: '通風啟動後空氣才異常' },
      { short: '共用通風口', title: '實驗室與設備室共用通風口', photo: '天花板的共用通風口', image: '/clues/shared-ventilation.png', quote: '實驗室與設備室共用通風系統。', source: '建築平面圖・設備區', summary: '與設備室共用通風' },
      { short: '通風運轉紀錄', title: '設備室通風運轉紀錄', photo: '設備室通風啟動狀態', image: '/clues/ventilation-status-simple.png', quote: '21:11 通風關閉；21:12 通風系統啟動。', source: '設備運轉紀錄・11/12 21:12', summary: '案發時曾被啟動' },
    ],
    question: '根據所有線索，你認為林教授的犯案方式是？',
    options: [
      '兇手事先在實驗室內設置裝置',
      '林教授在進入實驗室以前就已接觸到致命物質',
      '兇手利用沒有被正常門禁記錄的其他入口進入實驗室',
      '兇手沒有進入實驗室，而是從隔壁設備室影響室內環境',
    ],
    answer: 3,
    confirmLabel: '你選擇的犯案方式',
    reveal: {
      tag: 'STAGE 01・TRUTH', title: '真相揭曉｜不需要進門的密室殺人',
      scenes: [
        { title: '設備室・案發時間', text: '有人在隔壁設備室，啟動了通風控制面板。' },
        { title: '共用的通風管線', text: '實驗室與設備室共用通風系統，異常物質順著管線送進實驗室。' },
        { title: '上鎖的實驗室', text: '門窗緊閉、沒有人進出，教授在不知情下吸入異常物質。' },
      ],
    },
    truth: '兇手沒有進入實驗室，\n而是從隔壁設備室，透過共用的通風系統影響室內空氣。',
    teaser: '但是——誰有權限啟動設備室的通風系統？\n第二關，找出真正兇手。',
    nextLabel: '進入第二關｜WHO',
  },
  2: {
    key: 'WHO', label: '第二關', name: '真正兇手', bingo: 'BINGO 2',
    mission: 'MISSION 02', missionTitle: '第二關｜WHO\n找出真正兇手',
    brief: '犯案方式已確認：兇手從設備室啟動了通風系統。\nAlex、Emma、Kevin、Sophia——四人都說了當晚的行蹤，但有人隱瞞了真相。',
    task: '完成 臺灣節慶與民俗 Bingo 解鎖嫌疑人線索，在 1,500 分時推理出誰是真正的兇手。',
    homeDesc: 'Alex、Emma、Kevin、Sophia——四人之中，誰在說謊？',
    clueTitle: '嫌疑人線索', folderTitle: '案件證據資料夾｜第二關 真正兇手',
    clues: [
      { short: '社團合照', title: '社團合照：案發時的英文社', photo: '英文社社團合照', image: '/clues/bingo2-english-club.png', quote: '社團合照證明，通風啟動時 Alex 在英文社活動。', source: '社團活動紀錄・11/12 21:12', summary: 'Alex 案發時在英文社' },
      { short: '監視器畫面', title: '圖書館監視器畫面', photo: '圖書館大廳監視器畫面', image: '/clues/bingo2-emma-cctv.png', quote: '監視器畫面顯示，通風啟動時 Emma 在校園圖書館。', source: '圖書館監視器紀錄・11/12 21:12', summary: 'Emma 當晚在圖書館' },
      { short: '通風啟動帳號', title: '通風系統的登入帳號', photo: '設備室電腦上的通風系統登入紀錄', image: '/clues/bingo2-kevin-computer-log-2112.png', quote: '設備室的通風系統，是用 Kevin 的帳號啟動的。', source: '系統操作紀錄・11/12 21:12', summary: '用 Kevin 的帳號啟動' },
      { short: '不在場證明', title: 'Kevin 的不在場證明', photo: '工程大樓 B 管理室監視器與門禁紀錄', image: '/clues/bingo2-kevin-manager-office-asleep.png', quote: '21:10 Kevin 進入工程大樓 B；21:12 的監視器拍到他在自己的管理室坐著睡著。', source: '門禁與監視器紀錄・11/12 21:10–21:12', summary: 'Kevin 在自己的管理室睡著' },
      { short: '設備室目擊', title: '設備室附近的監視器畫面', photo: '設備室外的走廊監視器畫面', image: '/clues/bingo2-sophia-equipment-corridor-2108.png', quote: '21:08，Sophia 曾出現在設備室門外。', source: '走廊監視器紀錄・11/12 21:08', summary: 'Sophia 出現在設備室附近' },
    ],
    question: '根據所有線索，你認為真正的兇手是誰？',
    options: ['Alex（英文社學生）', 'Emma（研究生）', 'Kevin（設備管理員）', 'Sophia（研究助理）'],
    answer: 3,
    confirmLabel: '你選擇的兇手',
    reveal: {
      tag: 'STAGE 02・THE CULPRIT', title: '真正的兇手是——研究助理 Sophia',
      suspects: [
        { name: 'Alex', role: '英文社學生', text: '社團合照證明，案發時他在英文社活動。', verdict: '排除' },
        { name: 'Emma', role: '研究生', text: '監視器畫面證明她當晚的行蹤。', verdict: '排除' },
        { name: 'Kevin', role: '設備管理員', text: '設備室使用了他的帳號，但他本人在另一棟樓。', verdict: '被冒用' },
        { name: 'Sophia', role: '研究助理', text: '案發時曾出現在設備室附近，用 Kevin 的帳號啟動通風系統。林教授發現研究資料有問題，正準備揭發她。', verdict: '兇手' },
      ],
    },
    truth: '真正的兇手是研究助理 Sophia。\n她用 Kevin 的帳號，從設備室啟動了通風系統。',
    teaser: '案件真相大白。兩關的成績會一起計入最終結算。',
    nextLabel: '查看最終結算',
  },
};

export const FINAL_TEXT = '她用 Kevin 的帳號在設備室啟動通風系統，因為林教授準備揭發她在研究資料上的問題。';

export const REMEDIAL = [
  {topic:'元宵節',q:'農曆正月十五，提燈籠、猜燈謎，指的是哪個節慶？',opts:['端午節','元宵節','中秋節','清明節'],ans:1,wrong:['端午節以龍舟等活動聞名。','','中秋節常見賞月。','清明節常見掃墓祭祖。'],point:'元宵節常見提燈籠、賞花燈與猜燈謎。',example:'以節慶日期與活動一起判斷。'},
  {topic:'端午節',q:'哪項活動最常與端午節相連？',opts:['賞月','猜燈謎','划龍舟','登高'],ans:2,wrong:['賞月常與中秋節相連。','猜燈謎常與元宵節相連。','','登高是重陽節傳統活動之一。'],point:'農曆五月初五的端午節常見龍舟競賽。',example:'習俗可能因地區而異。'},
  {topic:'地方祭典',q:'以蜂炮聞名的元宵活動位於哪裡？',opts:['新北平溪','臺南鹽水','屏東東港','臺中大甲'],ans:1,wrong:['平溪以天燈聞名。','','東港迎王是另一種祭典。','大甲以媽祖遶境進香聞名。'],point:'鹽水蜂炮與臺南鹽水相連。',example:'別把不同地區的祭典混在一起。'},
];
export const RULES = [
  {title:'臺灣節慶與民俗 Bingo',body:'先把 1–25 自由排進盤面，再抽數字挑戰。22 格一般題，每格隨機出一題。每關隨機安排三個事件格，各有三題。'},
  {title:'學習分數',body:'一般格答對 +100；事件三題全對 +200；每完成一條 Bingo 連線 +150。'},
  {title:'線索與推理',body:'選擇 1–5 個線索；學習分數達到 1,500 可推理一次。先答對推理，再比較完成時間與學習分數。'},
  {title:'遊戲分數',body:'基礎分：1000 − 線索數 × 200；推理正確再 +200。'},
  {title:'金幣與道具',body:'一般格完成 +5 金幣，事件成功 +20，失敗 −20。咖啡加 30 秒，放大鏡排除錯誤選項，盾牌提供一次同題重答。'},
  {title:'對戰與提示',body:'單人、電腦 PK、雙人連線都使用同一套題。一般題可用 5 枚金幣解鎖一次提示，之後免費重看，不扣學習分數。提示與道具共用金幣；事件開始後不能購買提示或道具。雙人連線需保持頁面開啟。'},
];
