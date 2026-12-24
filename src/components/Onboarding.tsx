import { useState } from 'react';
import { THEME_CONFIG, THEME_ORDER, type Reward, type Theme } from '../types';

const FEATURES = [
  { icon: '✅', title: '완료하기', desc: '할 일을 끝내면 포인트를 받아요' },
  { icon: '✋', title: '참기', desc: '충동이 올 때 참으면 포인트를 받아요' },
  { icon: '🎁', title: '보상 받기', desc: '모은 포인트로 내가 정한 보상을 받아요' },
];

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="onboarding-progress">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`onboarding-progress-dot ${i < current ? 'filled' : ''}`} />
      ))}
    </div>
  );
}

function IntroStep({ onNext }: { onNext: () => void }) {
  return (
    <>
      <div className="onboarding-step-label">1 / 3</div>
      <h1 className="onboarding-title">투두 v2에 오신 걸 환영해요 👋</h1>
      <p className="onboarding-subtitle">
        해야 할 일은 완료하고, 참고 싶은 습관은 참아보세요. 둘 다 포인트가 되어 내가 정한
        보상으로 돌아와요.
      </p>

      <div className="intro-feature-list">
        {FEATURES.map((f) => (
          <div className="intro-feature" key={f.title}>
            <span className="intro-feature-icon">{f.icon}</span>
            <span className="intro-feature-text">
              <div className="intro-feature-title">{f.title}</div>
              <div className="intro-feature-desc">{f.desc}</div>
            </span>
          </div>
        ))}
      </div>

      <div className="onboarding-spacer" />

      <ProgressDots total={3} current={1} />
      <button className="btn-primary" type="button" onClick={onNext}>
        시작해볼까요
      </button>
    </>
  );
}

function ThemeStep({
  theme,
  onSelect,
  onNext,
  onBack,
}: {
  theme: Theme;
  onSelect: (t: Theme) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <>
      <div className="onboarding-step-label">2 / 3</div>
      <h1 className="onboarding-title">어떤 테마가 좋으세요?</h1>
      <p className="onboarding-subtitle">언제든 홈 화면 오른쪽 위 버튼으로 바꿀 수 있어요.</p>

      <div className="theme-option-list">
        {THEME_ORDER.map((key) => {
          const cfg = THEME_CONFIG[key];
          const selected = theme === key;
          return (
            <button
              key={key}
              type="button"
              className={`theme-option ${selected ? 'selected' : ''}`}
              onClick={() => onSelect(key)}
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

      <div className="onboarding-spacer" />

      <ProgressDots total={3} current={2} />
      <div className="modal-actions">
        <button className="btn-ghost" type="button" onClick={onBack}>
          이전
        </button>
        <button className="btn-primary" type="button" onClick={onNext}>
          다음
        </button>
      </div>
    </>
  );
}

function RewardStep({
  rewards,
  onAdd,
  onDelete,
  onBack,
  onFinish,
}: {
  rewards: Reward[];
  onAdd: (title: string, targetPoints: number) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  onFinish: () => void;
}) {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('500');

  const submit = () => {
    const trimmed = title.trim();
    const points = Number(target);
    if (!trimmed || !Number.isFinite(points) || points <= 0) return;
    onAdd(trimmed, Math.round(points));
    setTitle('');
    setTarget('500');
  };

  return (
    <>
      <div className="onboarding-step-label">3 / 3</div>
      <h1 className="onboarding-title">목표 보상을 정해볼까요?</h1>
      <p className="onboarding-subtitle">
        포인트를 모아서 받을 보상을 미리 정하면 완료할 때마다 더 힘이 나요. 최소 1개는 만들어주세요.
      </p>

      <div className="onboarding-reward-form">
        <input
          className="text-input"
          placeholder="예: 좋아하는 카페 가기"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <label className="field-label">목표 포인트</label>
        <input
          className="text-input"
          type="number"
          min={1}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <button className="btn-primary" type="button" onClick={submit} disabled={!title.trim()}>
          + 보상 추가
        </button>
      </div>

      {rewards.length > 0 && (
        <div className="onboarding-reward-list">
          {rewards.map((r) => (
            <div className="onboarding-reward-item" key={r.id}>
              <div>
                <div className="onboarding-reward-item-title">{r.title}</div>
                <div className="onboarding-reward-item-points">{r.targetPoints}p 목표</div>
              </div>
              <button className="todo-delete" onClick={() => onDelete(r.id)} aria-label="삭제" type="button">
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="onboarding-spacer" />

      <ProgressDots total={3} current={3} />
      <div className="modal-actions">
        <button className="btn-ghost" type="button" onClick={onBack}>
          이전
        </button>
        <button className="btn-primary" type="button" onClick={onFinish} disabled={rewards.length === 0}>
          시작하기
        </button>
      </div>
    </>
  );
}

export default function Onboarding({
  theme,
  onThemeChange,
  rewards,
  onAddReward,
  onDeleteReward,
  onFinish,
}: {
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  rewards: Reward[];
  onAddReward: (title: string, targetPoints: number) => void;
  onDeleteReward: (id: string) => void;
  onFinish: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  return (
    <div className="onboarding">
      {step === 1 && <IntroStep onNext={() => setStep(2)} />}
      {step === 2 && (
        <ThemeStep theme={theme} onSelect={onThemeChange} onNext={() => setStep(3)} onBack={() => setStep(1)} />
      )}
      {step === 3 && (
        <RewardStep
          rewards={rewards}
          onAdd={onAddReward}
          onDelete={onDeleteReward}
          onBack={() => setStep(2)}
          onFinish={onFinish}
        />
      )}
    </div>
  );
}
