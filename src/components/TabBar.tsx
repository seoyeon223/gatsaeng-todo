export type TabKey = 'home' | 'restraint' | 'reward' | 'record' | 'stats';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'home', label: '할 일', icon: '✓' },
  { key: 'restraint', label: '참기', icon: '✋' },
  { key: 'reward', label: '보상', icon: '🎁' },
  { key: 'record', label: '기록', icon: '📜' },
  { key: 'stats', label: '통계', icon: '📊' },
];

export default function TabBar({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  return (
    <nav className="tab-bar">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          className={`tab-bar-btn ${active === tab.key ? 'active' : ''}`}
          onClick={() => onChange(tab.key)}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
