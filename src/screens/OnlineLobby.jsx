import React, { useState } from 'react';
import { useGame } from '../store.jsx';

export default function OnlineLobby() {
  const { s, A, online } = useGame();
  const [room, setRoom] = useState('');
  const [copied, setCopied] = useState(false);
  return <div className="screen">
    <div className="panel" style={{ position: 'absolute', left: 190, top: 75, width: 900, padding: '30px 42px' }}>
      <div className="kicker">雙人連線・各自一張盤面</div>
      <div className="h1" style={{ margin: '10px 0 14px' }}>和朋友一起調查</div>
      <p style={{ lineHeight: 1.7, marginBottom: 20 }}>一人建立房間，把房間代碼傳給朋友；朋友加入後，按「開始雙人對戰」。雙方使用同一套題目，互相看得到進度，看不到對方的答案。</p>
      <div className="row gap16" style={{ alignItems: 'stretch' }}>
        <div className="card grow" style={{ padding: 18 }}>
          <div className="h2" style={{ fontSize: 20, marginBottom: 14 }}>建立房間</div>
          <button className="btn btn-dark btn-block" onClick={A.hostOnline}>產生房間代碼</button>
          {online.id && <div style={{ marginTop: 14 }}><div className="small muted">你的房間代碼</div><div style={{ fontSize: 19, fontWeight: 800, overflowWrap: 'anywhere' }}>{online.id}</div>
            <button className="btn btn-line btn-sm" style={{ marginTop: 8 }} onClick={async () => { await navigator.clipboard.writeText(online.id); setCopied(true); }}>{copied ? '已複製' : '複製代碼'}</button></div>}
        </div>
        <div className="card grow" style={{ padding: 18 }}>
          <div className="h2" style={{ fontSize: 20, marginBottom: 14 }}>加入朋友房間</div>
          <input aria-label="房間代碼" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="貼上朋友的房間代碼" style={{ width: '100%', height: 44, padding: '0 10px', border: '1px solid var(--line)', borderRadius: 4, marginBottom: 10 }} />
          <button className="btn btn-dark btn-block" disabled={!room.trim()} onClick={() => A.joinOnline(room)}>加入房間</button>
        </div>
      </div>
      <div className="card" style={{ padding: '12px 16px', marginTop: 16 }}>連線狀態：{online.status === 'connected' ? '已連上朋友，可以開始' : online.status === 'waiting' ? '等朋友加入中' : online.status === 'connecting' ? '連線中' : online.status === 'disconnected' ? '對手離線' : '尚未連線'}{online.error && `・${online.error}`}</div>
      <div className="row gap12" style={{ justifyContent: 'flex-end', marginTop: 18 }}>
        <button className="btn btn-line" onClick={() => A.go(s.fullPreview ? 'modeSelect' : 'home')}>{s.fullPreview ? '返回遊戲模式' : '返回首頁'}</button>
        <button className="btn btn-red" disabled={online.status !== 'connected'} onClick={A.startOnline}>開始雙人對戰</button>
      </div>
      <p className="small muted" style={{ marginTop: 14 }}>雙方須保持頁面開啟。部分校園或公司網路可能阻擋瀏覽器直連；斷線時目前無法恢復同一場對戰。</p>
    </div>
  </div>;
}
