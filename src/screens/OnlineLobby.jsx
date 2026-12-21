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
      <p style={{ lineHeight: 1.7, marginBottom: 20 }}>一人建立房間，把 4 位數房號告訴朋友；朋友加入後，按「開始雙人對戰」。雙方使用同一套題目，互相看得到進度，看不到對方的答案。</p>
      <div className="row gap16" style={{ alignItems: 'stretch' }}>
        <div className="card grow" style={{ padding: 18 }}>
          <div className="h2" style={{ fontSize: 20, marginBottom: 14 }}>建立房間</div>
          <button className="btn btn-dark btn-block" onClick={A.hostOnline}>產生房號</button>
          {online.id && <div style={{ marginTop: 14 }}><div className="small muted">你的房號（唸給朋友聽就可以）</div><div className="room-code">{online.id}</div>
            <button className="btn btn-line btn-sm" style={{ marginTop: 8 }} onClick={async () => { try { await navigator.clipboard.writeText(online.id); setCopied(true); } catch { /* 無法複製時直接看房號 */ } }}>{copied ? '已複製' : '複製房號'}</button></div>}
        </div>
        <div className="card grow" style={{ padding: 18 }}>
          <div className="h2" style={{ fontSize: 20, marginBottom: 14 }}>加入朋友房間</div>
          <input id="room-code" aria-label="房號" value={room} onChange={(e) => setRoom(e.target.value.replace(/\D/g, '').slice(0, 4))} onKeyDown={(e) => { if (e.key === 'Enter' && room.length === 4) A.joinOnline(room); }} placeholder="輸入 4 位數房號" inputMode="numeric" autoComplete="off" className="room-input" />
          <button className="btn btn-dark btn-block" disabled={room.length !== 4} onClick={() => A.joinOnline(room)}>加入房間</button>
        </div>
      </div>
      <div className="card" style={{ padding: '12px 16px', marginTop: 16 }}>連線狀態：{online.status === 'connected' ? '已連上朋友，可以開始' : online.status === 'waiting' ? '等朋友加入中' : online.status === 'connecting' ? '連線中' : online.status === 'reconnecting' ? '對手暫時離線，自動重新連線中' : online.status === 'error' ? '連線失敗' : online.status === 'disconnected' ? '對手離線' : '尚未連線'}{online.error && `・${online.error}`}</div>
      <div className="row gap12" style={{ justifyContent: 'flex-end', marginTop: 18 }}>
        <button className="btn btn-line" onClick={A.exitOnlineLobby}>{s.fullPreview ? '返回遊戲模式' : '返回首頁'}</button>
        <button className="btn btn-red" disabled={online.status !== 'connected'} onClick={A.startOnline}>開始雙人對戰</button>
      </div>
      <p className="small muted" style={{ marginTop: 14 }}>斷線時會自動重新連線；不小心關掉頁面的話，重新打開網站，在登入畫面按「繼續剛才的遊戲」即可回到同一場對戰。部分校園或公司網路可能阻擋瀏覽器直連。</p>
    </div>
  </div>;
}
