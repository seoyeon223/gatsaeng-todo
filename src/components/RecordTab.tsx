import { RESISTANCE_CONFIG, type PointEvent } from '../types';

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

export default function RecordTab({
  events,
  onUndoLast,
}: {
  events: PointEvent[];
  onUndoLast: () => void;
}) {
  const latestEventId = events.length > 0 ? events[events.length - 1].id : null;
  const sorted = [...events].sort((a, b) => b.createdAt - a.createdAt);
  const groups = new Map<string, PointEvent[]>();
  for (const e of sorted) {
    const key = formatDate(e.createdAt);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(e);
  }

  return (
    <div className="tab-panel">
      <h2 className="section-title">기록</h2>
      {sorted.length === 0 && (
        <div className="empty-state">
          아직 기록이 없어요.
          <br />
          할 일을 완료하거나 충동을 참아보세요.
        </div>
      )}
      {[...groups.entries()].map(([date, items]) => (
        <div key={date} className="record-group">
          <div className="record-date">{date}</div>
          {items.map((e) => {
            const cfg = RESISTANCE_CONFIG[e.resistance];
            const isLatest = e.id === latestEventId;
            return (
              <div className="record-item" key={e.id}>
                <span className="record-grade-dot" style={{ background: cfg.color }} />
                <div className="record-item-body">
                  <div className="record-item-title">
                    {e.sourceType === 'restraint' ? '✋ ' : '✅ '}
                    {e.title}
                  </div>
                  <div className="record-item-time">{formatTime(e.createdAt)}</div>
                </div>
                {isLatest && (
                  <button className="record-undo-btn" onClick={onUndoLast} type="button">
                    되돌리기
                  </button>
                )}
                <div className="record-item-points">
                  +{e.points}p
                  {e.bonusMultiplier && <span className="record-bonus-tag">x{e.bonusMultiplier}</span>}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
