// 臺灣節慶與民俗成果展：兩階段調查故事。
export const GAME_TITLE = '節慶成果展・消失的紀錄';
export const GAME_SUB = 'THE MISSING FESTIVAL RECORDS';
export const SUSPECTS = [
  { id: 'Alex', role: '展場導覽學生' },
  { id: 'Emma', role: '民俗資料研究生' },
  { id: 'Kevin', role: '展場設備管理員' },
  { id: 'Sophia', role: '成果展研究助理' },
];
export const PROLOGUE = {
  time: '成果展開幕前一晚・民俗研究室',
  text: '林教授策劃的臺灣節慶與民俗成果展即將開幕，三份重要的研究紀錄卻被人改動。展示標籤與原始筆記對不上，部分資料還被鎖進設備室。你和另一位調查員各自展開調查，看看誰能先整理線索、找出真相。',
  message: '「別只看展示標籤。原始筆記、地方祭典紀錄與研究團隊的工作時間，才是解開這件事的關鍵。」',
};
export const STAGES = {
  1: {
    key: 'HOW', label: '第一關', name: '資料如何被改動', bingo: 'BINGO 1',
    mission: 'MISSION 01', missionTitle: '第一關｜HOW\n資料如何被改動',
    brief: '成果展的地方祭典標籤與原始筆記不符，設備室卻沒有明顯入侵痕跡。有人利用展場作業流程改動了資料。',
    task: '完成臺灣節慶與民俗 Bingo，取得原始筆記和展場紀錄，推理資料是如何被改動的。',
    homeDesc: '標籤被改、原始筆記卻正確，展示資料是如何遭人動手腳的？',
    clueTitle: '展場線索', folderTitle: '成果展資料夾｜第一關 改動方式',
    clues: [
      { short:'原始筆記', title:'林教授的原始節慶筆記', photo:'原始筆記', quote:'筆記裡的節慶日期與活動配對正確。', source:'教授工作筆記', summary:'原始資料沒有錯' },
      { short:'展示標籤', title:'被打亂的地方祭典標籤', photo:'展示標籤', quote:'鹽水蜂炮、平溪天燈和東港迎王的地點被互換。', source:'成果展展示紀錄', summary:'錯誤集中在展示標籤' },
      { short:'列印時間', title:'展場列印工作紀錄', photo:'列印紀錄', quote:'閉館後，展示標籤曾重新列印。', source:'展場印表機紀錄', summary:'閉館後有人重印標籤' },
      { short:'設備權限', title:'展場設備室權限表', photo:'權限表', quote:'研究團隊可使用設備室電腦更新展示資料。', source:'成果展作業規範', summary:'設備室可更新資料' },
      { short:'檔案版本', title:'展示檔案版本比對', photo:'版本比對', quote:'原始檔未變；只有展示版的配對內容被改。', source:'檔案比對紀錄', summary:'展示版本遭到修改' },
    ],
    question: '根據線索，成果展資料是如何被改動的？',
    options: ['教授的原始筆記本來就寫錯', '有人在展場更新展示檔並重新列印標籤', '參觀者開幕後移動了標籤', '地方祭典本身更改了活動地點'],
    answer: 1, confirmLabel: '你選擇的改動方式',
    reveal: { tag:'STAGE 01・HOW', title:'資料如何被改動', scenes:[
      {title:'原始筆記',text:'教授整理的節慶資料並沒有錯。'},
      {title:'展示檔案',text:'有人在閉館後修改展示版本，重新列印了錯誤標籤。'},
      {title:'下一步',text:'找出誰有機會操作設備室電腦。'},
    ] },
    truth:'有人在閉館後使用設備室電腦修改展示檔，並重新列印錯誤標籤。',
    teaser:'改動方式已經確認。第二關要查出是誰操作，以及為什麼要這麼做。', nextLabel:'進入第二關｜WHO',
  },
  2: {
    key: 'WHO', label: '第二關', name: '誰改動了展示資料', bingo: 'BINGO 2',
    mission: 'MISSION 02', missionTitle: '第二關｜WHO\n誰改動了展示資料',
    brief:'展示檔在閉館後遭到修改。Alex、Emma、Kevin、Sophia 都參與成果展，但工作紀錄指向不同的地點。',
    task:'完成節慶與民俗 Bingo，整理四人的行蹤和操作紀錄，找出改動展示資料的人。',
    homeDesc:'四名工作人員之中，誰有機會修改展示資料？',
    clueTitle:'工作紀錄', folderTitle:'成果展資料夾｜第二關 操作者',
    clues:[
      {short:'導覽簽到',title:'Alex 的導覽準備簽到',photo:'簽到表',quote:'Alex 閉館後在導覽區準備隔天的解說。',source:'導覽組簽到紀錄',summary:'Alex 在導覽區'},
      {short:'借閱紀錄',title:'Emma 的資料借閱紀錄',photo:'借閱表',quote:'Emma 晚間在圖書館比對民俗資料。',source:'圖書館借閱紀錄',summary:'Emma 在圖書館'},
      {short:'登入帳號',title:'設備室展示檔登入紀錄',photo:'登入紀錄',quote:'展示檔使用 Kevin 的共用管理帳號更新。',source:'設備室電腦紀錄',summary:'使用 Kevin 帳號'},
      {short:'值班紀錄',title:'Kevin 的展場值班紀錄',photo:'值班表',quote:'檔案更新時 Kevin 正在另一棟樓檢修投影設備。',source:'設備組值班紀錄',summary:'Kevin 不在設備室'},
      {short:'工作筆記',title:'Sophia 的展示版工作筆記',photo:'工作筆記',quote:'Sophia 閉館後借用設備室；她的筆記留有錯誤配對，旁邊寫著「初稿不能被發現」。',source:'設備室借用簿與工作筆記',summary:'Sophia 想隱瞞初稿錯誤'},
    ],
    question:'根據所有紀錄，誰改動了成果展展示資料？',
    options:['Alex（展場導覽學生）','Emma（民俗資料研究生）','Kevin（展場設備管理員）','Sophia（成果展研究助理）'],
    answer:3, confirmLabel:'你選擇的操作者',
    reveal:{tag:'STAGE 02・WHO',title:'改動展示資料的是 Sophia',suspects:[
      {name:'Alex',role:'展場導覽學生',text:'閉館後留在導覽區。',verdict:'排除'},
      {name:'Emma',role:'民俗資料研究生',text:'在圖書館比對資料。',verdict:'排除'},
      {name:'Kevin',role:'設備管理員',text:'帳號被使用，但本人正在另一棟樓。',verdict:'帳號被借用'},
      {name:'Sophia',role:'研究助理',text:'借用設備室；為掩蓋自己未核對的初稿，改動了展示版。',verdict:'操作者'},
    ]},
    truth:'Sophia 為掩蓋未核對的初稿，借用設備室、更新展示檔，並重新列印標籤。',
    teaser:'調查完成。比較你與對手的推理結果和速度。', nextLabel:'查看最終結算',
  },
};
export const FINAL_TEXT = 'Sophia 為掩蓋初稿的配對錯誤，借用設備室更新展示檔。教授的原始筆記保留正確資料，讓調查員得以比對並還原展示內容。';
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
