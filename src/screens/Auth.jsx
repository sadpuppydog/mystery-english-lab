import React, { useState } from 'react';
import { useGame, readSession } from '../store.jsx';
import { GAME_SUB } from '../data/story.js';

// 只要輸入暱稱就能開始。輸入的暱稱和這台電腦上「沒結束的遊戲」相同時，才詢問要不要接著玩；
// 第一次玩的人（或換了暱稱的人）直接開始，不會看到別人的進度。
export default function Auth() {
  const { A } = useGame();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [resume, setResume] = useState(null);

  const start = (e) => {
    e.preventDefault();
    const nick = name.trim();
    if (!nick) { setError('請輸入暱稱'); return; }
    if (nick.length > 12) { setError('暱稱最多 12 個字'); return; }
    const saved = readSession();
    if (saved && saved.state.screen !== 'final' && saved.state.user?.name === nick) { setResume(saved); return; }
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
        {resume ? <ResumeChoice saved={resume} onFresh={() => { A.discardSession(); A.login({ account: 'guest', name: name.trim(), guest: true }); }} /> : <>
          <div className="h2" style={{ marginBottom: 6 }}>偵探報到</div>
          <p className="small muted" style={{ marginBottom: 18 }}>輸入暱稱就能開始調查，雙人連線時對手會看到這個名字。</p>
          <form onSubmit={start}>
            <div className={`field ${error ? 'err' : ''}`}>
              <label htmlFor="nickname">暱稱</label>
              <input id="nickname" value={name} maxLength={12} placeholder="例如：小偵探" autoFocus autoComplete="off"
                onChange={(e) => { setName(e.target.value); setError(''); }} />
              {error && <span className="msg">{error}</span>}
            </div>
            <button className="btn btn-dark btn-block" type="submit" style={{ marginTop: 6 }}>進入調查</button>
          </form>
        </>}
      </div>
    </div>
  );
}

// 同一位玩家回來時：接著玩或重新開始
function ResumeChoice({ saved, onFresh }) {
  const { A } = useGame();
  const st = saved.state;
  const online = st.onlineMode && saved.room;
  const mode = online ? `雙人連線・房號 ${saved.room.room}` : st.duelMode ? '雙人・對電腦' : '單人調查';
  return (
    <div>
      <div className="h2" style={{ marginBottom: 6 }}>歡迎回來，{st.user?.name}</div>
      <p className="small muted" style={{ marginBottom: 14 }}>你上次的調查還沒結束。</p>
      <div className="card" style={{ padding: '12px 16px', marginBottom: 18 }}>{mode}｜第 {st.stage} 關{online && <div className="small muted" style={{ marginTop: 4 }}>會自動用同一個房號重新連上對手。</div>}</div>
      <button type="button" className="btn btn-red btn-block" onClick={A.resumeSession}>繼續剛才的遊戲</button>
      <button type="button" className="btn btn-line btn-block btn-sm" style={{ marginTop: 10 }} onClick={onFresh}>重新開始</button>
    </div>
  );
}
