import { useRef, useState } from 'react';
import { downloadBackup, parseBackupText } from '../lib/backup';
import { THEME_CONFIG, THEME_ORDER, type AppState, type Theme } from '../types';

export default function SettingsModal({
  state,
  onThemeChange,
  onImportState,
  onClose,
}: {
  state: AppState;
  onThemeChange: (t: Theme) => void;
  onImportState: (s: AppState) => void;
  onClose: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ type: 'ok' | 'error'; message: string } | null>(null);

  const handleExport = () => {
    downloadBackup(state);
    setStatus({ type: 'ok', message: '백업 파일을 저장했어요.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const imported = parseBackupText(text);
      const confirmed = window.confirm(
        '지금 기기에 있는 모든 기록이 백업 파일 내용으로 덮어씌워져요. 계속할까요?'
      );
      if (!confirmed) return;
      onImportState(imported);
      setStatus({ type: 'ok', message: '백업을 불러왔어요.' });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : '파일을 읽을 수 없어요.' });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <h2>설정</h2>

        <div className="settings-section-label">테마</div>
        <div className="theme-option-list">
          {THEME_ORDER.map((key) => {
            const cfg = THEME_CONFIG[key];
            const selected = state.theme === key;
            return (
              <button
                key={key}
                type="button"
                className={`theme-option ${selected ? 'selected' : ''}`}
                onClick={() => onThemeChange(key)}
              >
                <span className="theme-swatch">
                  {cfg.swatch.map((c, i) => (
                    <span key={i} className="theme-swatch-dot" style={{ background: c }} />
                  ))}
                </span>
                <span className="theme-option-text">
                  <div className="theme-option-label">{cfg.label}</div>
                  <div className="theme-option-desc">{cfg.description}</div>
                </span>
                <span className="theme-option-check">{selected ? '✓' : ''}</span>
              </button>
            );
          })}
        </div>

        <div className="settings-section-label">데이터 백업</div>
        <p className="settings-hint">
          모든 기록은 이 기기 브라우저에만 저장돼요. 브라우저 데이터를 지우거나 기기를 바꾸기 전에
          백업해두는 걸 추천해요.
        </p>
        <div className="modal-actions">
          <button className="btn-ghost" type="button" onClick={() => fileInputRef.current?.click()}>
            가져오기
          </button>
          <button className="btn-primary" type="button" onClick={handleExport}>
            내보내기
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        {status && <div className={`settings-status ${status.type}`}>{status.message}</div>}
      </div>
    </div>
  );
}
