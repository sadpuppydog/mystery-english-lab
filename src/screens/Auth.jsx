import React, { useState } from 'react';
import { useGame, readSession } from '../store.jsx';
import { GAME_SUB } from '../data/story.js';

// 只要輸入暱稱就能開始；暱稱會記在這台電腦，下次自動帶入
const NAME_KEY = 'mlab:nickname';
const lastName = () => { try { return localStorage.getItem(NAME_KEY) || ''; } catch { return ''; } };
const rememberName = (name) => { try { localStorage.setItem(NAME_KEY, name); } catch { /* 無法記住時略過 */ } };

export default function Auth() {
  const { A } = useGame();
  const [name, setName] = useState(lastName);
  const [error, setError] = useState('');

  const start = (e) => {
    e.preventDefault();
    const nick = name.trim();
    if (!nick) { setError('請輸入暱稱'); return; }
    if (nick.length > 12) { setError('暱稱最多 12 個字'); return; }
    rememberName(nick);
    A.login({ account: 'guest', name: nick, guest: true });
  };

  return (
    <div className="screen">
      <div style={{ position: 'absolute', left: 90, top: 238, width: 540 }}>
        <div className="serif auth-title">英語實驗室<br />密室命案</div>
        <div className="auth-subtitle">{GAME_SUB}</div>
        <div className="auth-rule" />
        <p className="auth-copy">用臺灣節慶與民俗知識找出真相。<br />完成 Bingo 挑戰，查出犯案方式與真正的兇手。</p>
      </div>

      <div className="panel auth-panel" style={{ position: 'absolute', left: 720, top: 190, width: 470, padding: '30px 35px 34px' }}>
        <div className="h2" style={{ marginBottom: 6 }}>偵探報到</div>
        <p className="small muted" style={{ marginBottom: 18 }}>輸入暱稱就能開始調查，雙人連線時對手會看到這個名字。</p>
        <ResumeCard />
        <form onSubmit={start}>
          <div className={`field ${error ? 'err' : ''}`}>
            <label htmlFor="nickname">暱稱</label>
            <input id="nickname" value={name} maxLength={12} placeholder="例如：小偵探" autoFocus autoComplete="nickname"
              onChange={(e) => { setName(e.target.value); setError(''); }} />
            {error && <span className="msg">{error}</span>}
          </div>
          <button className="btn btn-dark btn-block" type="submit" style={{ marginTop: 6 }}>進入調查</button>
        </form>
      </div>
    </div>
  );
}

// 上次沒結束的遊戲（訪客或雙人連線）：關掉分頁、重新整理後可以接著玩
function ResumeCard() {
  const { A } = useGame();
  const [saved, setSaved] = useState(readSession);
  if (!saved || saved.state.screen === 'final') return null;
  const st = saved.state;
  const online = st.onlineMode && saved.room;
  const mode = online ? `雙人連線・房號 ${saved.room.room}` : st.duelMode ? '雙人・對電腦' : '單人調查';
  return (
    <div className="resume-card">
      <div className="grow">
        <div className="resume-title">上次的調查還沒結束</div>
        <div className="small">{mode}｜第 {st.stage} 關</div>
      </div>
      <button type="button" className="btn btn-red btn-sm" onClick={A.resumeSession} title={online ? '會自動用同一個房號重新連上對手' : undefined}>繼續剛才的遊戲</button>
      <button type="button" className="btn btn-line btn-sm" onClick={() => { A.discardSession(); setSaved(null); }}>放棄</button>
    </div>
  );
}
