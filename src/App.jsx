import React, { useEffect, useState } from 'react';
import { GameProvider, useGame } from './store.jsx';
import { Stage, Background } from './components/ui.jsx';
import { QueueModal } from './components/Panels.jsx';
import Auth from './screens/Auth.jsx';
import { Home, ModeSelect, Prologue, Rules, Mission, Stage2Intro } from './screens/Intro.jsx';
import NumberSetup from './screens/NumberSetup.jsx';
import OnlineLobby from './screens/OnlineLobby.jsx';
import Board from './screens/Board.jsx';
import { CellPlay, CellResult, Review } from './screens/Cell.jsx';
import { EventIntro, EventPrep, EventPlay, EventResult, Shop } from './screens/Event.jsx';
import { TOPICS } from './data/topics.js';
import { EVENTS } from './data/events.js';
import { Reasoning, AfterReason, Reveal, Settle, Direct, RemedialStart, Remedial, RemedialDone, Final } from './screens/Ending.jsx';
import { getLanguage, setLanguage } from './i18n.js';
import { initAudio, isMusicOn, onMusicChange, setMood, setMusicOn } from './audio.js';

// 各畫面的背景音樂；undefined 代表沿用目前的音樂（例如答題後的節慶曲延續到結果頁）
const MOODS = {
  prologue: null, reveal: null,
  cell: 'question', event: 'event',
  cellResult: undefined, eventResult: undefined,
};
const moodFor = (screen) => (Object.hasOwn(MOODS, screen) ? MOODS[screen] : 'lab');

function MusicToggle() {
  const [on, setOn] = useState(isMusicOn);
  useEffect(() => onMusicChange(setOn), []);
  return (
    <button type="button" className={`music-toggle${on ? '' : ' off'}`} onClick={() => setMusicOn(!on)} aria-pressed={on}>
      <span className="bars" aria-hidden="true"><i /><i /><i /></span>
      <span>{on ? '音樂：開' : '音樂：關'}</span>
    </button>
  );
}

const SCREENS = {
  login: Auth, register: Auth, forgot: Auth,
  home: Home, modeSelect: ModeSelect, prologue: Prologue, rules: Rules, mission: Mission, numberSetup: NumberSetup, stage2Intro: Stage2Intro, onlineLobby: OnlineLobby,
  board: Board, cell: CellPlay, cellResult: CellResult, review: Review,
  eventIntro: EventIntro, eventPrep: EventPrep, event: EventPlay, eventResult: EventResult, shop: Shop,
  reasoning: Reasoning, afterReason: AfterReason, reveal: Reveal, settle: Settle, direct: Direct,
  remedialStart: RemedialStart, remedial: Remedial, remedialDone: RemedialDone, final: Final,
};
const NEEDS_STAGE = new Set(['numberSetup', 'board', 'cell', 'cellResult', 'review', 'eventIntro', 'eventPrep', 'event', 'eventResult', 'shop',
  'reasoning', 'afterReason', 'reveal', 'settle', 'direct', 'remedialStart', 'remedial', 'remedialDone']);

function Router() {
  const game = useGame();
  const { s } = game;
  useEffect(() => {
    // 測試用：網址加上 ?debug 時，可在主控台用 window.__mlab 操作遊戲狀態
    if (new URLSearchParams(window.location.search).has('debug')) window.__mlab = { ...game, data: { TOPICS, EVENTS } };
  });
  useEffect(() => {
    const mood = moodFor(s.screen);
    if (mood !== undefined) setMood(mood);
  }, [s.screen]);
  let Screen = SCREENS[s.screen] || Home;
  if (NEEDS_STAGE.has(s.screen) && !s.stages[s.stage]) Screen = Mission;
  return (
    <Stage>
      <Background />
      <Screen key={s.screen === 'remedial' ? 'remedial' : s.screen + JSON.stringify(s.params)} />
      <QueueModal />
    </Stage>
  );
}

export default function App() {
  const [language, selectLanguage] = useState(getLanguage);

  useEffect(() => { initAudio(); }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'en' ? 'The English Lab Mystery' : '英語實驗室密室命案';
  }, [language]);

  function toggleLanguage() {
    const next = language === 'en' ? 'zh-Hant' : 'en';
    setLanguage(next);
    selectLanguage(next);
  }

  return (
    <GameProvider>
      <Router />
      <MusicToggle />
      <button type="button" className="language-toggle" onClick={toggleLanguage}>
        <span lang={language === 'en' ? 'zh-Hant' : 'en'}>
          {language === 'en' ? '中文' : 'English'}
        </span>
      </button>
    </GameProvider>
  );
}
