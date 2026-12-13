import { TOPICS, BOARD_LAYOUT, COLS } from './data/topics.js';
import { EVENTS } from './data/events.js';
import { STAGES } from './data/story.js';

export const REASON_THRESHOLD = 1500;
export const MIN_LEARNING = 800;
export const HINT_COST = 5;
export const CONTENT_VERSION = 4;
export const SCORE = { cell: 100, event: 200, line: 150, cellCoin: 5, eventCoin: 20, eventFail: 20 };

// ---------- 小工具 ----------
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const fmt = (n) => Number(n).toLocaleString('en-US');
export const cellKey = (r, c) => `${r}-${c}`;
export const cellLabel = (key) => { const [r, c] = key.split('-').map(Number); return `${COLS[c]}${r + 1}`; };
export const cellId = (key, st) => { const [r, c] = key.split('-').map(Number); return (st?.layout ?? BOARD_LAYOUT)[r][c]; };
export const isEventId = (id) => id.startsWith('E');
export const ALL_KEYS = BOARD_LAYOUT.flatMap((row, r) => row.map((_, c) => cellKey(r, c)));

export function thresholds(n) {
  return Array.from({ length: n }, (_, i) => Math.round((REASON_THRESHOLD * (i + 1)) / n));
}
export function unlockedCount(learning, n) {
  return thresholds(n).filter((t) => learning >= t).length;
}
// 選 n 個線索時，拿到的是最後 n 個（最關鍵的證據）——依 Figma 16a-Z 系列
export function stageClues(stage, n) {
  const all = STAGES[stage].clues;
  return all.slice(all.length - n).map((c, i) => ({ ...c, n: i + 1 }));
}
export function baseGameScore(n) { return 1000 - n * 200; }
export function stars(totalLearning) {
  if (totalLearning >= 6000) return 5;
  if (totalLearning >= 5000) return 4;
  if (totalLearning >= 3600) return 3;
  if (totalLearning >= 2400) return 2;
  return 1;
}

// ---------- Bingo 連線 ----------
export const LINES = (() => {
  const L = [];
  for (let r = 0; r < 5; r++) L.push({ id: `R${r}`, label: `第 ${r + 1} 列`, keys: [0, 1, 2, 3, 4].map((c) => cellKey(r, c)) });
  for (let c = 0; c < 5; c++) L.push({ id: `C${c}`, label: `第 ${COLS[c]} 欄`, keys: [0, 1, 2, 3, 4].map((r) => cellKey(r, c)) });
  L.push({ id: 'D0', label: '左上到右下斜線', keys: [0, 1, 2, 3, 4].map((i) => cellKey(i, i)) });
  L.push({ id: 'D1', label: '右上到左下斜線', keys: [0, 1, 2, 3, 4].map((i) => cellKey(i, 4 - i)) });
  return L;
})();
export function lineCellNames(line, st) {
  return line.keys.map((k) => { const id = cellId(k, st); return isEventId(id) ? EVENTS[id].name : TOPICS[id].zh; }).join('・');
}

// ---------- 關卡狀態 ----------
export function newStageState(stage, clueCount, prevPick) {
  const pick = {};
  Object.keys(TOPICS).forEach((t) => {
    pick[t] = 0;
  });
  const pool = shuffle(BOARD_LAYOUT.flat());
  const layout = BOARD_LAYOUT.map(() => pool.splice(0, 5));
  const questionIndex = Object.fromEntries(Object.entries(TOPICS).map(([id, topic]) =>
    [id, Math.floor(Math.random() * topic.sets[0].qs.length)]));
  const cells = {};
  ALL_KEYS.forEach((k) => { cells[k] = { status: 'open' }; });
  return {
    stage, clueCount, pick, cells, layout, questionIndex,
    numberMap: null,
    eventSet: stage === 1 ? 'A' : 'B',
    learning: 0, coins: 0,
    items: { magnifier: 0, shield: 0, coffee: 0 },
    notes: {}, lines: [], seenClues: 0,
    reasoning: null, // { choice, correct }
    route: null,     // 'reason' | 'skip' | 'remedial'
    usage: { hints: 0 },
    paid: {},        // 已解鎖的題目提示
    drawCount: 0,
  };
}

export function challengedCount(st) {
  return ALL_KEYS.filter((k) => ['done', 'fail', 'skip'].includes(st.cells[k].status)).length;
}
export function openKeys(st) { return ALL_KEYS.filter((k) => st.cells[k].status === 'open'); }
export function progressKey(st) { return ALL_KEYS.find((k) => ['progress', 'event'].includes(st.cells[k].status)) || null; }
export function doneCount(st) { return ALL_KEYS.filter((k) => st.cells[k].status === 'done').length; }

// 學習分數增加後：檢查新連線（只算成功的格子）與新解鎖的線索，回傳要跳出的視窗
export function afterScore(st, modals) {
  for (const line of LINES) {
    if (st.lines.includes(line.id)) continue;
    if (line.keys.every((k) => st.cells[k].status === 'done')) {
      st.lines.push(line.id);
      st.learning += SCORE.line;
      modals.push({ type: 'bingo', line: line.id });
    }
  }
  const u = unlockedCount(st.learning, st.clueCount);
  while (st.seenClues < u) {
    st.seenClues += 1;
    modals.push({ type: 'clue', index: st.seenClues });
  }
}

// ---------- 一般格題目 ----------
export function upgradeQuestions(st) {
  if (st.questionIndex) return;
  st.questionIndex = {};
  for (const key of ALL_KEYS) {
    const id = cellId(key, st);
    if (isEventId(id)) continue;
    const cell = st.cells[key];
    const count = TOPICS[id].sets[0].qs.length;
    st.questionIndex[id] = cell.status === 'open'
      ? Math.floor(Math.random() * count)
      : Math.min(cell.q ?? 0, count - 1);
    if (cell.status === 'progress') {
      cell.q = 0;
      cell.results = [];
    }
  }
}

export function topicSet(st, topicId) {
  const set = TOPICS[topicId].sets[st.pick[topicId]];
  const index = st.questionIndex?.[topicId];
  return { ...set, qs: [set.qs[index ?? 0]] };
}

export function buildCellOrder(set) {
  if (set.qs) return null;
  return {
    q1: shuffle([set.w, ...set.ok]),
    q2: shuffle([`${set.fix[0]} → ${set.fix[1]}`, ...set.d2]),
    q3: shuffle([set.cue, set.rule, ...set.cards]),
  };
}

export function cellQuestion(set, order, qi) {
  if (set.qs) {
    const q = set.qs[qi];
    return { kind: 'choice', title: '臺灣節慶與民俗', prompt: q.q, opts: q.opts, answer: q.opts[q.ans], hint: '留意題目中的日期、地點或習俗關鍵字。', explain: `正確答案：${q.opts[q.ans]}` };
  }
  if (qi === 0) return {
    kind: 'choice', title: '選出文法錯誤的句子', prompt: '下面哪一個句子有文法錯誤？',
    opts: order.q1, answer: set.w, english: true,
    explain: `這句的錯誤在「${set.fix[0]}」：${set.why}`, hint: set.hint,
  };
  if (qi === 1) return {
    kind: 'choice', title: '找出錯誤的位置，選出正確的改法', prompt: set.w,
    opts: order.q2, answer: `${set.fix[0]} → ${set.fix[1]}`, english: true, promptIsSentence: true,
    explain: set.why, hint: `先找出句子裡的線索：${set.cue}，錯誤就在和它搭配的地方。`,
  };
  return {
    kind: 'reason', title: '把選項拖曳到空格，完成文法推理',
    prompt: `想一想：為什麼要把 ${set.fix[0]} 改成 ${set.fix[1]}？`,
    opts: order.q3, answer: [set.cue, set.rule],
    explain: set.tip, hint: '第一個空格放「句子裡的線索」，第二個空格放「要使用的文法」。',
  };
}

// ---------- 事件題 ----------
export function eventQuestions(st, eventId) { return EVENTS[eventId]; }

// ---------- 提示 ----------
export const hintUnlocked = (stage, questionKey) => Boolean(stage?.paid?.[questionKey + ':hint']);

export function spendCoins(stage, price) {
  if (stage.coins < price) return false;
  stage.coins -= price;
  return true;
}

export function unlockHint(stage, questionKey) {
  if (hintUnlocked(stage, questionKey) || !spendCoins(stage, HINT_COST)) return;
  stage.paid[questionKey + ':hint'] = true;
  stage.usage.hints += 1;
}

// ---------- 存檔 ----------
const SAVE_PREFIX = 'mlab_save_';
export function loadSave(account) {
  try {
    const raw = localStorage.getItem(SAVE_PREFIX + account);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || saved.contentVersion !== 3) return saved;

    for (const stage of Object.values(saved.stages ?? {})) {
      delete stage.assist;
      stage.usage = { hints: stage.usage?.hints ?? 0 };
      stage.paid = Object.fromEntries(Object.entries(stage.paid ?? {}).filter(([key]) => key.endsWith(':hint')));
    }
    for (const result of Object.values(saved.results ?? {})) {
      delete result.assist;
      delete result.ai;
      delete result.aiQuestions;
    }
    return saved;
  } catch { return null; }
}
export function writeSave(account, data) {
  try { localStorage.setItem(SAVE_PREFIX + account, JSON.stringify(data)); } catch { /* 無法存檔時照常遊玩 */ }
}
export function clearSave(account) {
  try { localStorage.removeItem(SAVE_PREFIX + account); } catch { /* ignore */ }
}
