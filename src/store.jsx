import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  newStageState, upgradeQuestions, buildCellOrder, topicSet, afterScore, cellId, isEventId, openKeys, ALL_KEYS, shuffle,
  SCORE, HINT_COST, AI_COST, baseGameScore, doneCount, loadSave, writeSave, clearSave,
} from './game.js';
import { EVENTS, ITEMS } from './data/events.js';
import { STAGES } from './data/story.js';
import { duelOutcome, botFinishMs, botSnapshot } from './duel.js';
import Peer from 'peerjs';

const Ctx = createContext(null);
export const useGame = () => useContext(Ctx);

const EMPTY = { screen: 'login', params: {}, user: null, stage: 1, stages: {}, results: {}, modals: [], contentVersion: 3 };
const makeNumberMap = () => {
  const numbers = shuffle(Array.from({ length: 25 }, (_, n) => n + 1));
  return Object.fromEntries(ALL_KEYS.map((key, i) => [key, numbers[i]]));
};
const validNumberMap = (map) => {
  const values = ALL_KEYS.map((key) => Number(map?.[key]));
  return values.length === 25 && values.every((n) => Number.isInteger(n) && n >= 1 && n <= 25) && new Set(values).size === 25;
};
const makePreviewStage = (stageNumber, full = false) => {
  const clueCount = STAGES[stageNumber].clues.length;
  const stage = newStageState(stageNumber, clueCount);
  // 滿分預覽仍要讓玩家親自安排 1–25；線索預覽則直接提供可查看的盤面。
  stage.numberMap = full ? null : makeNumberMap();
  stage.learning = full ? 6000 : 1500;
  stage.coins = full ? 999 : 0;
  stage.items = full ? { magnifier: 9, shield: 9, coffee: 9 } : stage.items;
  stage.seenClues = clueCount;
  stage.notes = Object.fromEntries(Object.keys(EVENTS).map((id) => [id, true]));
  return stage;
};

export function GameProvider({ children }) {
  const peerRef = useRef(null);
  const connRef = useRef(null);
  const [online, setOnline] = useState({ status: 'idle', id: '', remote: null, remoteStages: {}, error: '' });
  const [s, setS] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const preview = params.get('preview');
    if (!['clues', 'full', 'numbers'].includes(preview)) return EMPTY;
    const stageNumber = params.get('stage') === '2' ? 2 : 1;
    const startFullDemo = params.get('start') === '1';
    if (preview === 'numbers') {
      const clueCount = STAGES[stageNumber].clues.length;
      return {
        ...EMPTY,
        screen: 'numberSetup',
        stage: stageNumber,
        user: { account: 'number-preview', name: '號碼測試', guest: true },
        stages: { [stageNumber]: newStageState(stageNumber, clueCount) },
      };
    }
    if (preview === 'full') {
      return {
        ...EMPTY,
        screen: startFullDemo ? 'prologue' : 'login',
        stage: stageNumber,
        fullPreview: true,
        user: { account: 'full-preview', name: '滿分預覽', guest: true },
        stages: { 1: makePreviewStage(1, true), 2: makePreviewStage(2, true) },
      };
    }
    return { ...EMPTY, screen: 'board', stage: stageNumber, user: { account: 'clue-preview', name: '訪客', guest: true }, stages: { [stageNumber]: makePreviewStage(stageNumber) } };
  });
  const ref = useRef(s);
  ref.current = s;

  // 自動存檔（登入後）
  useEffect(() => {
    if (s.user && !s.user.guest && !s.onlineMode) writeSave(s.user.account, { ...s, modals: [] });
  }, [s]);

  const update = (fn) => setS((prev) => { const d = structuredClone(prev); fn(d); return d; });
  const st = s.stages[s.stage];

  const beginOnlineMatch = () => {
    setS((prev) => ({ ...EMPTY, user: prev.user, screen: 'mission', onlineMode: true, stage: 1 }));
  };
  const attachConnection = (conn) => {
    connRef.current?.close();
    connRef.current = conn;
    conn.on('open', () => { setOnline((v) => ({ ...v, status: 'connected', error: '' })); setS((prev) => ({ ...prev })); });
    conn.on('data', (message) => {
      if (!message || typeof message !== 'object') return;
      if (message.type === 'start') beginOnlineMatch();
      if (message.type === 'progress' && message.value && [1, 2].includes(message.value.stage)) {
        setOnline((v) => ({ ...v, remote: message.value, remoteStages: { ...v.remoteStages, [message.value.stage]: message.value } }));
      }
    });
    conn.on('close', () => setOnline((v) => ({ ...v, status: 'disconnected', error: '對手已離線。' })));
    conn.on('error', () => setOnline((v) => ({ ...v, status: 'error', error: '雙人連線中斷，請重新建立房間。' })));
  };
  const openPeer = () => {
    if (peerRef.current && !peerRef.current.destroyed) return peerRef.current;
    const peer = new Peer();
    peerRef.current = peer;
    setOnline({ status: 'connecting', id: '', remote: null, remoteStages: {}, error: '' });
    peer.on('open', (id) => setOnline((v) => ({ ...v, status: v.status === 'connected' ? 'connected' : 'waiting', id })));
    peer.on('connection', attachConnection);
    peer.on('error', (error) => setOnline((v) => ({ ...v, status: 'error', error: error?.type === 'peer-unavailable' ? '找不到房間，請確認代碼。' : '連線服務暫時無法使用。' })));
    return peer;
  };
  useEffect(() => {
    if (!s.onlineMode || !connRef.current?.open) return;
    const stage = s.stages[s.stage];
    connRef.current.send({ type: 'progress', value: {
      stage: s.stage, screen: s.screen, name: s.user?.name || '對手',
      layout: stage?.layout,
      cells: stage ? ALL_KEYS.map((key) => stage.cells[key]?.status || 'open') : null,
      learning: stage?.learning || 0, clues: stage?.seenClues || 0,
      reasoning: stage?.reasoning ? { correct: stage.reasoning.correct, elapsed: stage.reasoning.submittedAt - (stage.onlineStartedAt || stage.reasoning.submittedAt) } : null,
      result: s.results[s.stage] ? { correct: s.results[s.stage].correct, learning: s.results[s.stage].learning } : null,
    } });
  }, [s]);
  useEffect(() => () => peerRef.current?.destroy(), []);

  const A = {
    // ---- 測試用（只在 ?debug 時從主控台呼叫） ----
    __set: (fn) => update(fn),

    // ---- 導覽 ----
    go: (screen, params = {}) => update((d) => { d.screen = screen; d.params = params; }),
    switchPreviewStage: (stage) => update((d) => {
      if (d.fullPreview && d.stages[stage]) {
        d.stage = stage;
        d.screen = validNumberMap(d.stages[stage].numberMap) ? 'board' : 'numberSetup';
        d.params = {};
        d.modals = [];
      }
    }),
    popModal: () => update((d) => { d.modals.shift(); }),
    pushModal: (m) => update((d) => { d.modals.push(m); }),

    // ---- 帳號 ----
    login: (user) => update((d) => {
      const saved = user.guest ? null : loadSave(user.account);
      if (saved && saved.stages && Object.keys(saved.stages).length) {
        Object.values(saved.stages).forEach((stage) => {
          upgradeQuestions(stage);
          if (!validNumberMap(stage.numberMap)) stage.numberMap = makeNumberMap();
        });
        Object.assign(d, saved, { user, modals: [], screen: 'home', params: {} });
      } else {
        Object.assign(d, EMPTY, { user, screen: 'home' });
      }
    }),
    logout: () => { connRef.current?.close(); peerRef.current?.destroy(); connRef.current = null; peerRef.current = null; setOnline({ status: 'idle', id: '', remote: null, remoteStages: {}, error: '' }); setS(EMPTY); },
    hostOnline: () => { openPeer(); },
    joinOnline: (room) => {
      const id = room.trim().split('/').pop();
      const peer = openPeer();
      const connect = () => attachConnection(peer.connect(id, { reliable: true }));
      if (peer.open) connect(); else peer.once('open', connect);
    },
    startOnline: () => {
      if (!connRef.current?.open) return;
      connRef.current.send({ type: 'start' });
      beginOnlineMatch();
    },
    newGame: (duel = false, difficulty = 'normal') => { connRef.current?.close(); peerRef.current?.destroy(); connRef.current = null; peerRef.current = null; setOnline({ status: 'idle', id: '', remote: null, remoteStages: {}, error: '' }); update((d) => {
      if (d.user && !d.user.guest) clearSave(d.user.account);
      Object.assign(d, { stage: 1, stages: {}, results: {}, modals: [], screen: 'prologue', params: {}, duelMode: duel, duelDifficulty: duel ? difficulty : null, onlineMode: false, contentVersion: 3 });
    }); },
    resume: () => update((d) => {
      if (d.results[2]) { d.screen = 'final'; return; }
      const activeEvent = d.stages[d.stage] && ALL_KEYS.find((key) => d.stages[d.stage].cells[key]?.status === 'event');
      if (activeEvent) { d.screen = 'event'; d.params = { key: activeEvent }; return; }
      d.screen = d.stages[d.stage] ? 'board' : 'mission';
      d.params = {};
    }),

    // ---- 關卡開始 ----
    chooseClues: (n) => update((d) => {
      if (d.fullPreview) {
        // 滿分 Demo 經過開場與任務頁後，仍保留全部線索、紙條、道具與滿分資源。
        d.stages[d.stage] = makePreviewStage(d.stage, true);
      } else {
        const prev = d.stage === 2 && d.stages[1] ? d.stages[1].pick : null;
        d.stages[d.stage] = newStageState(d.stage, n, prev);
      }
      d.screen = 'numberSetup'; d.params = {};
    }),

    confirmNumberMap: (map) => update((d) => {
      if (!validNumberMap(map)) return;
      d.stages[d.stage].numberMap = Object.fromEntries(ALL_KEYS.map((key) => [key, Number(map[key])]));
      if (d.duelMode && !d.stages[d.stage].duelStartedAt) d.stages[d.stage].duelStartedAt = Date.now();
      if (d.onlineMode && !d.stages[d.stage].onlineStartedAt) d.stages[d.stage].onlineStartedAt = Date.now();
      d.screen = 'board'; d.params = {};
    }),

    // ---- 抽數字 ----
    pickRandomNumber: () => {
      const stage = ref.current.stages[ref.current.stage];
      if (stage.pendingDraw || ALL_KEYS.some((key) => ['progress', 'event'].includes(stage.cells[key].status))) return null;
      const keys = openKeys(stage);
      return keys.length ? keys[Math.floor(Math.random() * keys.length)] : null;
    },
    pickRandomCell: () => {
      const keys = openKeys(ref.current.stages[ref.current.stage]);
      return keys.length ? keys[Math.floor(Math.random() * keys.length)] : null;
    },
    recordDraw: (key) => update((d) => {
      const T = d.stages[d.stage];
      if (!key || T.pendingDraw || T.cells[key]?.status !== 'open' || ALL_KEYS.some((cell) => ['progress', 'event'].includes(T.cells[cell].status))) return;
      T.drawCount += 1; T.pendingDraw = key;
    }),
    clearDraw: () => update((d) => { delete d.stages[d.stage].pendingDraw; }),

    // ---- 一般格 ----
    startCell: (key) => update((d) => {
      const S = d.stages[d.stage]; const c = S.cells[key];
      delete S.pendingDraw;
      if (c.status === 'open') {
        const set = topicSet(S, cellId(key, S));
        S.cells[key] = { status: 'progress', q: 0, order: buildCellOrder(set), results: [] };
      }
      d.screen = 'cell'; d.params = { key };
    }),
    answerCell: (key, correct) => update((d) => {
      const S = d.stages[d.stage]; const c = S.cells[key];
      if (c.status !== 'progress') return;
      c.results.push(correct);
      if (!correct) { c.status = 'fail'; c.failedAt = c.q; return; }
      c.q += 1;
      if (c.q >= topicSet(S, cellId(key, S)).qs.length) {
        c.status = 'done';
        S.learning += SCORE.cell; S.coins += SCORE.cellCoin;
        const modals = []; afterScore(S, modals); c.newModals = modals;
      }
    }),
    finishCell: (key) => update((d) => {
      const S = d.stages[d.stage]; const c = S.cells[key];
      d.screen = 'cellResult'; d.params = { key };
      if (c.newModals) { d.pendingModals = c.newModals; delete c.newModals; }
    }),
    backToBoard: () => update((d) => {
      d.screen = 'board'; d.params = {};
      if (d.pendingModals) { d.modals.push(...d.pendingModals); delete d.pendingModals; }
    }),

    // ---- 協助：提示 / AI ----
    payHint: (qkey) => {
      const S = ref.current.stages[ref.current.stage];
      if (S.paid[qkey + ':hint']) return 'free';
      if (S.assist < HINT_COST) return 'insufficient';
      update((d) => { const T = d.stages[d.stage]; T.assist -= HINT_COST; T.usage.hints += 1; T.paid[qkey + ':hint'] = true; });
      return 'paid';
    },
    hintPaid: (qkey) => !!ref.current.stages[ref.current.stage]?.paid[qkey + ':hint'],
    aiPaid: (qkey, model) => !!ref.current.stages[ref.current.stage]?.paid[`${qkey}:ai:${model}`],
    payAI: (qkey, model) => update((d) => {
      const T = d.stages[d.stage]; const k = `${qkey}:ai:${model}`;
      if (T.paid[k]) return;
      T.paid[k] = true; T.usage.ai += 1;
      T.assist = Math.max(0, T.assist - AI_COST); // 分數不足仍可問 AI
    }),
    countAIQuestion: () => update((d) => { d.stages[d.stage].usage.aiQuestions += 1; }),

    // ---- 事件格 ----
    declineEvent: (key) => update((d) => { const T = d.stages[d.stage]; T.cells[key] = { status: 'skip' }; delete T.pendingDraw; d.screen = 'board'; d.params = {}; }),
    startEvent: (key) => update((d) => {
      const T = d.stages[d.stage]; delete T.pendingDraw;
      if (T.cells[key].status !== 'event') T.cells[key] = {
        status: 'event', q: 0, deadlineAt: EVENTS[cellId(key, T)].mode === 'timed' ? Date.now() + 60000 : null,
        used: {}, shieldSpent: false, gone: [],
      };
      d.screen = 'event'; d.params = { key };
    }),
    useEventItem: (key, item, gone = []) => update((d) => {
      const T = d.stages[d.stage]; const cell = T.cells[key];
      if (cell.status !== 'event' || !T.items[item] || cell.used?.[item] || !ITEMS[item].events.includes(cellId(key, T))) return;
      if (EVENTS[cellId(key, T)].mode === 'timed' && Date.now() >= cell.deadlineAt) return;
      T.items[item] -= 1;
      cell.used = { ...cell.used, [item]: true };
      if (item === 'coffee') cell.deadlineAt += 30000;
      if (item === 'magnifier') cell.gone = gone;
    }),
    retryEvent: (key) => update((d) => { const cell = d.stages[d.stage].cells[key]; if (cell.status === 'event') cell.shieldSpent = true; }),
    nextEventQuestion: (key) => update((d) => { const cell = d.stages[d.stage].cells[key]; if (cell.status === 'event' && cell.q < 2) { cell.q += 1; cell.gone = []; } }),
    endEvent: (key, ok) => update((d) => {
      const S = d.stages[d.stage]; const id = cellId(key, S);
      if (S.cells[key].status !== 'event') return;
      if (EVENTS[id].mode === 'timed' && (!S.cells[key].deadlineAt || Date.now() >= S.cells[key].deadlineAt)) ok = false;
      if (ok) {
        S.cells[key] = { status: 'done' };
        S.learning += SCORE.event; S.coins += SCORE.eventCoin; S.notes[id] = true;
        const modals = []; afterScore(S, modals); d.pendingModals = modals;
      } else {
        S.cells[key] = { status: 'fail' };
        S.coins = Math.max(0, S.coins - SCORE.eventFail);
      }
      d.screen = 'eventResult'; d.params = { key, ok };
    }),

    // ---- 商店 ----
    buy: (item) => {
      const S = ref.current.stages[ref.current.stage];
      if (S.coins < ITEMS[item].price) return false;
      update((d) => { const T = d.stages[d.stage]; T.coins -= ITEMS[item].price; T.items[item] += 1; });
      return true;
    },

    // ---- 推理與結算 ----
    submitReasoning: (choice) => update((d) => {
      const S = d.stages[d.stage];
      S.reasoning = { choice, correct: choice === STAGES[d.stage].answer, submittedAt: Date.now() };
      d.screen = 'afterReason'; d.params = {};
    }),
    setRoute: (route, screen) => update((d) => { d.stages[d.stage].route = route; d.screen = screen; d.params = {}; }),
    finishStage: () => update((d) => {
      const S = d.stages[d.stage];
      const reasoned = S.route === 'reason';
      d.results[d.stage] = {
        learning: S.learning, assist: S.assist, coins: S.coins, clueCount: S.clueCount,
        route: S.route, correct: reasoned ? S.reasoning.correct : null,
        game: reasoned ? baseGameScore(S.clueCount) + (S.reasoning.correct ? 200 : 0) : null,
        done: doneCount(S), lines: S.lines.length, hints: S.usage.hints, ai: S.usage.ai, aiQuestions: S.usage.aiQuestions,
        duel: d.duelMode && S.duelStartedAt ? { winner: duelOutcome(S, d.duelDifficulty), difficulty: d.duelDifficulty || 'normal', playerMs: S.reasoning?.submittedAt ? S.reasoning.submittedAt - S.duelStartedAt : null, botMs: botFinishMs(d.duelDifficulty), botLearning: botSnapshot(S.duelStartedAt, S.duelStartedAt + botFinishMs(d.duelDifficulty), d.stage, d.duelDifficulty, S).learning, botCorrect: true } : null,
        onlineElapsed: d.onlineMode && S.onlineStartedAt && S.reasoning?.submittedAt ? S.reasoning.submittedAt - S.onlineStartedAt : null,
      };
      if (d.stage === 1) { d.screen = 'stage2Intro'; } else { d.screen = 'final'; }
      d.params = {};
    }),
    enterStage2: () => update((d) => { d.stage = 2; d.screen = 'mission'; d.params = {}; }),
  };

  return <Ctx.Provider value={{ s, st, A, online }}>{children}</Ctx.Provider>;
}

export const isEvent = (key, st) => isEventId(cellId(key, st));
