import { useState } from "react";
import { Link } from "react-router";
import { saveInsight, useSavedInsights, type ReadyBriefing } from "./storage";
export function SaveInsight({ briefing }: { briefing: ReadyBriefing }) {
  const saved = useSavedInsights();
  const [message, setMessage] = useState("");
  const existing = saved.items.find(
    (i) => JSON.stringify(i.briefing) === JSON.stringify(briefing),
  );
  return (
    <div className="insight-save">
      <div>
        {existing ? (
          <Link to={`/saved/${existing.id}`}>저장한 인사이트 보기 ↗</Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              try {
                saveInsight(briefing);
                setMessage("지금 읽은 내용을 저장했어요.");
              } catch (e) {
                setMessage(
                  e instanceof Error ? e.message : "저장하지 못했어요.",
                );
              }
            }}
          >
            인사이트 저장
          </button>
        )}
        <span>이 브라우저에 저장 · 요약이 바뀌어도 이 내용은 유지돼요.</span>
      </div>
      <p role="status">{message || saved.error}</p>
    </div>
  );
}
