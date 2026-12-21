import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  newStageState, upgradeQuestions, buildCellOrder, topicSet, afterScore, cellId, isEventId, openKeys, ALL_KEYS, shuffle,
  SCORE, CONTENT_VERSION, spendCoins, unlockHint, baseGameScore, doneCount, loadSave, writeSave, clearSave,
} from './game.js';
import { EVENTS, ITEMS } from './data/events.js';
import { STAGES } from './data/story.js';
import { duelOutcome, botFinishMs, botSnapshot } from './duel.js';
import Peer from 'peerjs';

const Ctx = createContext(null);
export const useGame = () => useContext(Ctx);

const EMPTY = { screen: 'login', params: {}, user: null, stage: 1, stages: {}, results: {}, modals: [], contentVersion: CONTENT_VERSION };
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

// 雙人連線房號：4 位數字。實際連線 ID 加上本遊戲專用的前綴，避免和其他網站的使用者撞號。
const ROOM_PREFIX = 'mystery-english-lab-room-';
const newRoomCode = () => String(Math.floor(Math.random() * 10000)).padStart(4, '0');
const roomPeerId = (room) => {
  const raw = String(room).trim();
  const digits = raw.replace(/\D/g, '');
  return digits.length === 4 ? ROOM_PREFIX + digits : raw.split('/').pop();
};

// 進行中遊戲的暫存（訪客與雙人連線用），6 小時後失效
const SESSION_KEY = 'mlab:session';
const SESSION_TTL = 6 * 60 * 60 * 1000;
export function readSession() {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(SESSION_KEY) || 'null');
    if (!saved?.state || Date.now() - saved.savedAt > SESSION_TTL || saved.state.contentVersion !== CONTENT_VERSION) return null;
    return saved;
  } catch { return null; }
}
function writeSession(data) { try { globalThis.localStorage?.setItem(SESSION_KEY, JSON.stringify({ ...data, savedAt: Date.now() })); } catch { /* 無法存檔時照常遊玩 */ } }
function clearSession() { try { globalThis.localStorage?.removeItem(SESSION_KEY); } catch { /* 略過 */ } }
const playerId = () => Math.random().toString(36).slice(2, 10);
// 測試用：網址同時有 ?debug&peer=主機:埠 時改連本機的 PeerJS 伺服器
const peerOptions = (() => {
  try {
    const q = new URLSearchParams(window.location.search);
    const host = q.has('debug') && q.get('peer');
    if (!host) return undefined;
    const [hostname, port] = host.split(':');
    return { host: hostname, port: Number(port) || 9000, path: '/', secure: false };
  } catch { return undefined; }
})();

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
        screen: startFullDemo ? 'modeSelect' : 'login',
        stage: stageNumber,
        fullPreview: true,
        user: { account: 'full-preview', name: '滿分預覽', guest: true },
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

  const beginOnlineMatch = (fullPreview) => {
    setS((prev) => prev.screen === 'onlineLobby' ? {
      ...EMPTY,
      user: prev.user,
      screen: fullPreview ? 'prologue' : 'mission',
      onlineMode: true,
      fullPreview,
    } : prev);
  };

  // ---------- 雙人連線：斷線自動重連 ----------
  // room：4 位數房號；role：host 建房／guest 加入；me、opponent：雙方的玩家代號，用來認出「回來的是同一位對手」
  const roomRef = useRef(null);
  const retryRef = useRef(null);
  const onlineRef = useRef(online);
  onlineRef.current = online;
  const lastSeenRef = useRef(0);
  const clearRetry = () => { clearTimeout(retryRef.current); retryRef.current = null; };
  const stopOnline = () => {
    clearRetry(); roomRef.current = null;
    connRef.current?.close(); peerRef.current?.destroy(); connRef.current = null; peerRef.current = null;
    setOnline({ status: 'idle', id: '', remote: null, remoteStages: {}, error: '' });
  };

  const progressFor = (state, n) => {
    const stage = state.stages[n];
    return {
      stage: n, current: n === state.stage, screen: n === state.stage ? state.screen : 'done', name: state.user?.name || '對手',
      layout: stage?.layout,
      cells: stage ? ALL_KEYS.map((key) => stage.cells[key]?.status || 'open') : null,
      learning: stage?.learning || 0, clues: stage?.seenClues || 0,
      reasoning: stage?.reasoning ? { correct: stage.reasoning.correct, elapsed: stage.reasoning.submittedAt - (stage.onlineStartedAt || stage.reasoning.submittedAt) } : null,
      result: state.results[n] ? { correct: state.results[n].correct, learning: state.results[n].learning } : null,
    };
  };
  // 連上（或重新連上）時，把兩關的進度都送給對手，讓剛重新整理的一方補回資料
  const sendAllProgress = (conn) => {
    const state = ref.current;
    if (!state.onlineMode || !conn?.open) return;
    Object.keys(state.stages).map(Number).filter((n) => [1, 2].includes(n)).forEach((n) => conn.send({ type: 'progress', value: progressFor(state, n) }));
  };

  // 對手掉線後：加入方每 3 秒重連一次，建房方保持房間等待對手回來（最多約 15 分鐘）
  const scheduleReconnect = () => {
    const room = roomRef.current;
    if (!room || retryRef.current) return;
    if (room.role === 'host') { setOnline((v) => ({ ...v, status: 'reconnecting', error: '' })); return; }
    room.attempts = (room.attempts || 0) + 1;
    if (room.attempts > 300) { setOnline((v) => ({ ...v, status: 'disconnected', error: '對手一直沒有回來，可以按「離開對戰」重新開始。' })); return; }
    setOnline((v) => ({ ...v, status: 'reconnecting', error: '' }));
    retryRef.current = setTimeout(() => { retryRef.current = null; connectToRoom(); }, 3000);
  };

  const attachConnection = (conn) => {
    const room = roomRef.current;
    const from = conn.metadata?.player;
    // 房間已有對手時：同一位對手回來就換成新的連線；其他人（例如輸錯房號）一律拒絕
    const refuse = () => conn.on('open', () => { conn.send({ type: 'full' }); setTimeout(() => conn.close(), 500); });
    if (room?.role === 'host' && room.opponent && from !== room.opponent) { refuse(); return; }
    if (room?.role === 'host' && !room.opponent && connRef.current?.open) { refuse(); return; }
    const old = connRef.current;
    connRef.current = conn;
    if (old && old !== conn) old.close();
    conn.on('open', () => {
      if (connRef.current !== conn) return;
      clearRetry();
      lastSeenRef.current = Date.now();
      if (room) { room.attempts = 0; room.opponentSeen = true; if (room.role === 'host' && from) room.opponent = from; }
      setOnline((v) => ({ ...v, status: 'connected', error: '' }));
      sendAllProgress(conn);
    });
    conn.on('data', (message) => {
      if (connRef.current !== conn || !message || typeof message !== 'object') return;
      lastSeenRef.current = Date.now();
      if (message.type === 'full') { stopOnline(); setOnline((v) => ({ ...v, status: 'error', error: '這個房間已經有兩個人了，請確認房號。' })); return; }
      if (message.type === 'start') beginOnlineMatch(message.fullPreview === true);
      if (message.type === 'progress' && message.value && [1, 2].includes(message.value.stage)) {
        const value = message.value;
        setOnline((v) => ({ ...v, remote: value.current === false ? v.remote : value, remoteStages: { ...v.remoteStages, [value.stage]: value } }));
      }
    });
    const lost = () => {
      if (connRef.current !== conn) return;
      connRef.current = null;
      if (roomRef.current?.opponentSeen) scheduleReconnect();
      else setOnline((v) => ({ ...v, status: 'disconnected', error: '對手已離線。' }));
    };
    conn.on('close', lost);
    conn.on('error', lost);
  };

  // 建房方以固定房號註冊；新房號被占用就換一組，重新整理後回來則等舊房號釋放再註冊
  const openPeer = (host = false, tries = 0, fixedCode = null) => {
    if (peerRef.current && !peerRef.current.destroyed) return peerRef.current;
    const code = host ? (fixedCode || newRoomCode()) : '';
    const peer = host ? new Peer(roomPeerId(code), peerOptions) : new Peer(peerOptions);
    peerRef.current = peer;
    if (host && roomRef.current) roomRef.current.room = code;
    setOnline((v) => ({ ...v, status: v.status === 'reconnecting' ? 'reconnecting' : 'connecting', id: '', error: '' }));
    const registrationTimeout = setTimeout(() => {
      if (peerRef.current !== peer || peer.open) return;
      peerRef.current = null;
      peer.destroy();
      if (!host && roomRef.current?.opponentSeen) scheduleReconnect();
      else setOnline((v) => ({ ...v, status: 'error', id: '', error: '連線服務沒有回應，請再試一次。' }));
    }, 15000);
    peer.on('open', () => {
      clearTimeout(registrationTimeout);
      if (peerRef.current !== peer) return;
      setOnline((v) => ({ ...v, status: ['connected', 'reconnecting'].includes(v.status) ? v.status : (host ? 'waiting' : v.status), id: host ? code : '' }));
    });
    peer.on('close', () => clearTimeout(registrationTimeout));
    peer.on('connection', attachConnection);
    peer.on('disconnected', () => { setTimeout(() => { if (peerRef.current === peer && peer.disconnected && !peer.destroyed) peer.reconnect(); }, 2000); });
    peer.on('error', (error) => {
      if (peerRef.current !== peer) return;
      const type = error?.type;
      if (host && type === 'unavailable-id') {
        peer.destroy(); peerRef.current = null;
        if (fixedCode && tries < 40) { retryRef.current = setTimeout(() => { retryRef.current = null; openPeer(true, tries + 1, fixedCode); }, 3000); return; }
        if (!fixedCode && tries < 6) { openPeer(true, tries + 1); return; }
      }
      if (!host && type === 'peer-unavailable' && roomRef.current?.opponentSeen) { scheduleReconnect(); return; }
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(type) && roomRef.current?.opponentSeen) return;
      setOnline((v) => ({ ...v, status: 'error', error: type === 'peer-unavailable' ? '找不到這個房號，請確認後再試一次。' : '連線服務暫時無法使用。' }));
    });
    return peer;
  };

  const connectToRoom = () => {
    const room = roomRef.current;
    if (!room || room.role !== 'guest') return;
    const peer = openPeer();
    const connect = () => {
      if (peerRef.current !== peer || roomRef.current !== room) return;
      const conn = peer.connect(roomPeerId(room.room), { reliable: true, metadata: { player: room.me } });
      attachConnection(conn);
      // 12 秒內沒連上就放棄這次，稍後再試
      setTimeout(() => {
        if (connRef.current !== conn || conn.open) return;
        connRef.current = null;
        conn.close();
        if (room.opponentSeen) scheduleReconnect();
        else setOnline((v) => v.status === 'error' ? v : ({ ...v, status: 'error', error: '加入房間逾時，請確認房主仍在房內，再試一次。' }));
      }, 12000);
    };
    if (peer.open) connect(); else peer.once('open', connect);
  };

  // 心跳：每 3 秒互相打招呼；20 秒沒有對方的消息就當作斷線（關掉分頁時瀏覽器不一定會通知對方）
  useEffect(() => {
    const timer = setInterval(() => {
      const conn = connRef.current;
      if (!conn?.open) return;
      try { conn.send({ type: 'ping' }); } catch { /* 交給下方逾時處理 */ }
      if (Date.now() - lastSeenRef.current > 20000) {
        connRef.current = null; conn.close();
        if (roomRef.current?.opponentSeen) scheduleReconnect();
        else setOnline((v) => ({ ...v, status: 'disconnected', error: '對手已離線。' }));
      }
    }, 3000);
    // 切回這個分頁時，若連線已斷就立刻重連，不必等下一次排程
    const back = () => {
      if (document.hidden || !roomRef.current?.opponentSeen || connRef.current?.open) return;
      if (roomRef.current.role === 'guest') { clearRetry(); connectToRoom(); }
    };
    document.addEventListener('visibilitychange', back);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', back); };
  }, []);

  // 對戰開始後記下房號與身分，對手第一次連上就算「見過對手」，之後斷線一律自動重連
  useEffect(() => {
    if (online.status === 'connected' && roomRef.current) roomRef.current.opponentSeen = true;
  }, [online.status]);

  // 訪客也保存進行中的遊戲（含雙人連線的房號與對手進度），不小心關掉或重新整理後可以接著玩
  useEffect(() => {
    if (!s.user || (!s.user.guest && !s.onlineMode)) return;
    if (!Object.keys(s.stages).length && !s.onlineMode) return;
    writeSession({ state: { ...s, modals: [] }, room: roomRef.current ? { ...roomRef.current, attempts: 0 } : null, remoteStages: onlineRef.current.remoteStages });
  }, [s, online.remoteStages]);

  useEffect(() => {
    if (!s.onlineMode || !connRef.current?.open) return;
    connRef.current.send({ type: 'progress', value: progressFor(s, s.stage) });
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
    logout: () => { stopOnline(); clearSession(); setS(EMPTY); },
    hostOnline: () => {
      if (roomRef.current?.role === 'host' && ['connecting', 'waiting', 'connected', 'reconnecting'].includes(online.status)) return;
      stopOnline();
      roomRef.current = { role: 'host', room: '', me: playerId(), opponent: null };
      openPeer(true);
    },
    exitOnlineLobby: () => { stopOnline(); update((d) => { d.screen = d.fullPreview ? 'modeSelect' : 'home'; }); },
    joinOnline: (room) => {
      stopOnline();
      roomRef.current = { role: 'guest', room: String(room).replace(/\D/g, ''), me: playerId(), opponent: null };
      connectToRoom();
    },
    // 接著玩上次沒結束的遊戲；雙人對戰會用同一個房號自動重新連線
    resumeSession: () => {
      const saved = readSession();
      if (!saved) return;
      const state = saved.state;
      Object.values(state.stages || {}).forEach((stage) => { upgradeQuestions(stage); if (!validNumberMap(stage.numberMap)) stage.numberMap = makeNumberMap(); });
      setS({ ...state, modals: [] });
      if (state.onlineMode && saved.room) {
        stopOnline();
        roomRef.current = { ...saved.room, attempts: 0, opponentSeen: true };
        setOnline({ status: 'reconnecting', id: saved.room.role === 'host' ? saved.room.room : '', remote: saved.remoteStages?.[state.stage] || null, remoteStages: saved.remoteStages || {}, error: '' });
        if (saved.room.role === 'host') openPeer(true, 0, saved.room.room); else connectToRoom();
      }
    },
    discardSession: () => { clearSession(); setS((prev) => ({ ...prev })); },
    leaveOnline: () => { stopOnline(); clearSession(); setS((prev) => ({ ...EMPTY, user: prev.user, screen: 'home' })); },
    startOnline: () => {
      if (!connRef.current?.open) return;
      const fullPreview = !!s.fullPreview;
      connRef.current.send({ type: 'start', fullPreview });
      beginOnlineMatch(fullPreview);
    },
    newGame: (duel = false, difficulty = 'normal') => { stopOnline(); clearSession(); update((d) => {
      if (d.user && !d.user.guest) clearSave(d.user.account);
      Object.assign(d, { stage: d.fullPreview ? d.stage : 1, stages: {}, results: {}, modals: [], screen: 'prologue', params: {}, duelMode: duel, duelDifficulty: duel ? difficulty : null, onlineMode: false, contentVersion: CONTENT_VERSION });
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
        const otherStage = d.stage === 1 ? 2 : 1;
        d.stages[otherStage] ??= makePreviewStage(otherStage, true);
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

    // ---- 提示 ----
    payHint: (key, questionIndex) => update((d) => {
      const stage = d.stages[d.stage];
      const cell = stage?.cells[key];
      if (d.screen !== 'cell' || d.params.key !== key || cell?.status !== 'progress' || cell.q !== questionIndex) return;
      unlockHint(stage, `${d.stage}:${key}:${questionIndex}`);
    }),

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
      update((d) => {
        const T = d.stages[d.stage];
        if (spendCoins(T, ITEMS[item].price)) T.items[item] += 1;
      });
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
        learning: S.learning, coins: S.coins, clueCount: S.clueCount,
        route: S.route, correct: reasoned ? S.reasoning.correct : null,
        game: reasoned ? baseGameScore(S.clueCount) + (S.reasoning.correct ? 200 : 0) : null,
        done: doneCount(S), lines: S.lines.length, hints: S.usage.hints,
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
