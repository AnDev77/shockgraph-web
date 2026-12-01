import { Link } from "react-router";
export function ChatPage() {
  return (
    <div className="desk-page">
      <h1>시장 채팅</h1>
      <p className="desk-muted">참여할 채팅방을 선택하세요.</p>
      <div className="desk-room-list">
        <Link to="/rooms/QQQ">
          <strong>QQQ</strong>
          <span>나스닥 100 ETF</span>
          <span>→</span>
        </Link>
        <Link to="/rooms/SPY">
          <strong>SPY</strong>
          <span>S&amp;P 500 ETF</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );
}
