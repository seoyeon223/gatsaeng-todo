import { RESISTANCE_CONFIG, RESISTANCE_ORDER, type PointEvent } from '../types';
import {
  computeGradeTotals,
  computeHourlyRestraintCounts,
  computeSummary,
  computeWeekdayBreakdown,
} from '../lib/stats';

const HOUR_AXIS_TICKS = [0, 6, 12, 18];

function WeekdayChart({ events }: { events: PointEvent[] }) {
  const buckets = computeWeekdayBreakdown(events);
  const maxTotal = Math.max(1, ...buckets.map((b) => b.total));

  return (
    <div className="stat-card">
      <div className="stat-card-title">요일별 완료 패턴</div>
      <div className="weekday-chart">
        {buckets.map((b) => (
          <div className="weekday-col" key={b.day}>
            <div className="weekday-col-count">{b.total > 0 ? b.total : ''}</div>
            <div className="weekday-col-track">
              <div
                className="weekday-col-bar"
                style={{ height: `${Math.max(2, (b.total / maxTotal) * 100)}%` }}
              >
                {RESISTANCE_ORDER.slice()
                  .reverse()
                  .map((grade) => {
                    const count = b[grade];
                    if (count === 0) return null;
                    const pct = (count / b.total) * 100;
                    return (
                      <div
                        key={grade}
                        className="weekday-col-segment"
                        style={{ height: `${pct}%`, background: RESISTANCE_CONFIG[grade].color }}
                      />
                    );
                  })}
              </div>
            </div>
            <div className="weekday-col-label">{b.day}</div>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        {RESISTANCE_ORDER.map((grade) => (
          <div className="chart-legend-item" key={grade}>
            <span className="chart-legend-dot" style={{ background: RESISTANCE_CONFIG[grade].color }} />
            {RESISTANCE_CONFIG[grade].label}
          </div>
        ))}
      </div>
    </div>
  );
}

function HourlyChart({ events }: { events: PointEvent[] }) {
  const hours = computeHourlyRestraintCounts(events);
  const maxCount = Math.max(1, ...hours);
  const peakHour = hours.indexOf(Math.max(...hours));
  const hasData = hours.some((h) => h > 0);

  return (
    <div className="stat-card">
      <div className="stat-card-title">자주 참는 시간대</div>
      {hasData && (
        <div className="stat-card-hint">
          {peakHour}시 대에 가장 많이 참았어요
        </div>
      )}
      <div className="hourly-chart">
        {hours.map((count, hour) => (
          <div className="hourly-col" key={hour}>
            <div
              className="hourly-col-bar"
              style={{ height: `${count > 0 ? Math.max(6, (count / maxCount) * 100) : 0}%` }}
            />
          </div>
        ))}
      </div>
      <div className="hourly-axis">
        {HOUR_AXIS_TICKS.map((h) => (
          <span key={h}>{h}시</span>
        ))}
        <span>24시</span>
      </div>
    </div>
  );
}

function GradeBreakdown({ events }: { events: PointEvent[] }) {
  const totals = computeGradeTotals(events);
  const max = Math.max(1, totals.normal, totals.rare, totals.gold);

  return (
    <div className="stat-card">
      <div className="stat-card-title">등급별 완료 분포</div>
      <div className="grade-breakdown">
        {RESISTANCE_ORDER.map((grade) => {
          const cfg = RESISTANCE_CONFIG[grade];
          const count = totals[grade];
          const pct = (count / max) * 100;
          return (
            <div className="grade-breakdown-row" key={grade}>
              <span className="grade-breakdown-label">{cfg.label}</span>
              <div className="grade-breakdown-track">
                <div
                  className="grade-breakdown-fill"
                  style={{ width: `${pct}%`, background: cfg.color }}
                />
              </div>
              <span className="grade-breakdown-count">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function StatsTab({ events }: { events: PointEvent[] }) {
  const summary = computeSummary(events);

  if (events.length === 0) {
    return (
      <div className="tab-panel">
        <h2 className="section-title">통계</h2>
        <div className="empty-state">
          아직 쌓인 기록이 없어요.
          <br />
          할 일을 완료하거나 충동을 참아보면 여기에 패턴이 보여요.
        </div>
      </div>
    );
  }

  return (
    <div className="tab-panel">
      <h2 className="section-title">통계</h2>

      <div className="summary-grid">
        <div className="summary-tile">
          <div className="summary-tile-value">{summary.totalCompletions}</div>
          <div className="summary-tile-label">완료한 일</div>
        </div>
        <div className="summary-tile">
          <div className="summary-tile-value">{summary.totalRestraints}</div>
          <div className="summary-tile-label">참은 횟수</div>
        </div>
        <div className="summary-tile">
          <div className="summary-tile-value">{summary.totalPoints}p</div>
          <div className="summary-tile-label">누적 포인트</div>
        </div>
        <div className="summary-tile">
          <div className="summary-tile-value">{Math.round(summary.bonusRate * 100)}%</div>
          <div className="summary-tile-label">보너스 적중률</div>
        </div>
      </div>

      <WeekdayChart events={events} />
      <HourlyChart events={events} />
      <GradeBreakdown events={events} />
    </div>
  );
}
