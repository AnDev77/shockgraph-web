import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { authPath } from "../auth/room-entry";
import { useSession } from "../auth/session";
import { authEnabled } from "../auth/api";
import { chatApi, chatEnabled, type RoomMessage } from "./api";
import type { RoomSymbol } from "../market/assets";
export function RoomConversation({ symbol }: { symbol: RoomSymbol }) {
  const { session } = useSession();
  const enabled = chatEnabled();
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(enabled);
  const [sending, setSending] = useState(false);
  const [readError, setReadError] = useState("");
  const [writeError, setWriteError] = useState("");
  const [reload, setReload] = useState(0);
  const lastId = useRef<number | null>(null);
  const pending = useRef<{ content: string; id: string } | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let busy = false;
    async function refresh() {
      if (busy) return;
      busy = true;
      try {
        const rows = await chatApi.list(symbol, lastId.current ?? undefined);
        if (!active) return;
        if (rows.length) {
          lastId.current = Math.max(
            lastId.current ?? 0,
            ...rows.map((row) => row.id),
          );
          setMessages((previous) => {
            const byId = new Map(previous.map((row) => [row.id, row]));
            for (const row of rows) byId.set(row.id, row);
            return [...byId.values()].sort((a, b) => a.id - b.id).slice(-100);
          });
        }
        setReadError("");
      } catch (reason) {
        if (active)
          setReadError(
            reason instanceof Error
              ? reason.message
              : "토론방 연결에 실패했습니다.",
          );
      } finally {
        busy = false;
        if (active) setLoading(false);
      }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [enabled, reload, symbol]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = content.trim();
    if (!session || !trimmed || trimmed.length > 1000 || sending) return;
    const request =
      pending.current?.content === trimmed
        ? pending.current
        : { content: trimmed, id: crypto.randomUUID() };
    pending.current = request;
    setSending(true);
    setWriteError("");
    try {
      const saved = await chatApi.post(
        symbol,
        trimmed,
        request.id,
        session.accessToken,
      );
      setMessages((previous) =>
        [...previous.filter((row) => row.id !== saved.id), saved]
          .sort((a, b) => a.id - b.id)
          .slice(-100),
      );
      // A write response says nothing about intervening messages from other users.
      // Only a completed list response may advance the read cursor.
      setContent("");
      pending.current = null;
    } catch (reason) {
      setWriteError(
        reason instanceof Error ? reason.message : "글을 보내지 못했습니다.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="conversation" aria-label={`${symbol} 메시지`}>
      <header className="conversation-heading">
        <h3>{symbol} 채팅</h3>
        <span>{enabled ? "공개 대화" : "연결 전"}</span>
      </header>
      <div className="conversation-thread" role="log" aria-live="polite">
        {!enabled && (
          <p className="conversation-status">지금은 채팅에 연결할 수 없어요.</p>
        )}
        {loading && <p>메시지를 불러오는 중입니다.</p>}
        {enabled && !loading && !readError && messages.length === 0 && (
          <div className="conversation-start">
            <p>아직 나눈 이야기가 없어요.</p>
            <span>오늘 보고 있는 소식이 있나요?</span>
          </div>
        )}
        {messages.map((row) => (
          <article className="room-message" key={row.id}>
            <div>
              <strong>회원 {row.authorId}</strong>
              <time dateTime={row.createdAt}>
                {new Date(row.createdAt).toLocaleString("ko-KR")}
              </time>
            </div>
            <p>{row.content}</p>
          </article>
        ))}
      </div>
      {readError && (
        <div className="room-error">
          <p role="status">{readError}</p>
          <button
            type="button"
            onClick={() => {
              setReadError("");
              setLoading(true);
              setReload((v) => v + 1);
            }}
          >
            목록 다시 불러오기
          </button>
        </div>
      )}
      {enabled && session ? (
        <form className="room-compose" onSubmit={(e) => void submit(e)}>
          <label htmlFor="room-content">의견 쓰기</label>
          <textarea
            id="room-content"
            value={content}
            maxLength={1000}
            disabled={sending}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder="보고 있는 소식이나 생각을 남겨주세요."
          />
          {writeError && (
            <p className="room-error" role="status">
              {writeError}
            </p>
          )}
          <div className="conversation-compose-footer">
            <span>{content.length}/1000</span>
            <button type="submit" disabled={sending || !content.trim()}>
              {sending ? "보내는 중" : "게시하기"}
            </button>
          </div>
        </form>
      ) : (
        <div className="conversation-signin">
          {enabled && authEnabled() ? (
            <p>
              글을 쓰려면 <Link to={authPath("login", symbol)}>로그인</Link>해
              주세요. 읽기는 누구나 가능합니다.
            </p>
          ) : (
            <p>글쓰기는 회원 연결 후 이용할 수 있어요.</p>
          )}
        </div>
      )}
    </section>
  );
}
