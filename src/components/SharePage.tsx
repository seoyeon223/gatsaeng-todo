import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { isSupabaseConfigured, supabase, type SharedGoalRow } from '../lib/supabase';

type LoadState = 'loading' | 'not-found' | 'ready' | 'error';

export default function SharePage() {
  const { id } = useParams<{ id: string }>();
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [goal, setGoal] = useState<SharedGoalRow | null>(null);
  const [name, setName] = useState('');
  const [rewardText, setRewardText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !id) {
      setLoadState('error');
      return;
    }
    let cancelled = false;
    supabase
      .from('shared_goals')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setLoadState('not-found');
          return;
        }
        setGoal(data as SharedGoalRow);
        setLoadState('ready');
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const submit = async () => {
    if (!supabase || !goal || !rewardText.trim()) return;
    setSubmitting(true);
    const { data, error } = await supabase
      .from('shared_goals')
      .update({
        counterpart_name: name.trim() || null,
        counterpart_reward: rewardText.trim(),
        submitted_at: new Date().toISOString(),
      })
      .eq('id', goal.id)
      .select()
      .maybeSingle();
    setSubmitting(false);
    if (!error && data) {
      setGoal(data as SharedGoalRow);
    }
  };

  if (loadState === 'loading') {
    return (
      <div className="onboarding">
        <p className="onboarding-subtitle">불러오는 중...</p>
      </div>
    );
  }

  if (loadState === 'error') {
    return (
      <div className="onboarding">
        <h1 className="onboarding-title">아직 준비 중이에요</h1>
        <p className="onboarding-subtitle">
          이 공유 기능은 아직 설정이 끝나지 않았어요. 앱을 만든 사람에게 문의해주세요.
        </p>
      </div>
    );
  }

  if (loadState === 'not-found' || !goal) {
    return (
      <div className="onboarding">
        <h1 className="onboarding-title">링크를 찾을 수 없어요</h1>
        <p className="onboarding-subtitle">삭제되었거나 잘못된 링크예요.</p>
      </div>
    );
  }

  if (goal.achieved_at) {
    return (
      <div className="onboarding">
        <h1 className="onboarding-title">🎉 목표를 달성했어요!</h1>
        <p className="onboarding-subtitle">
          "{goal.title}" 목표 {goal.target_points}p를 달성했어요.
          {goal.counterpart_reward && ` 약속한 보상: ${goal.counterpart_reward}`}
        </p>
      </div>
    );
  }

  if (goal.submitted_at) {
    return (
      <div className="onboarding">
        <h1 className="onboarding-title">보상을 전달했어요 ✅</h1>
        <p className="onboarding-subtitle">
          "{goal.counterpart_reward}" — 목표를 달성하면 알려드릴게요.
        </p>
      </div>
    );
  }

  return (
    <div className="onboarding">
      <h1 className="onboarding-title">친구의 목표를 응원해주세요 👋</h1>
      <p className="onboarding-subtitle">
        "{goal.title}" ({goal.target_points}p) 목표를 달성하면 어떤 보상을 줄지 정해주세요. 앱
        설치 없이 여기서 바로 입력하면 돼요.
      </p>

      <label className="field-label">내 이름 (선택)</label>
      <input
        className="text-input"
        placeholder="예: 민지"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label className="field-label">어떤 보상을 줄까요?</label>
      <input
        className="text-input"
        placeholder="예: 치킨 사주기"
        value={rewardText}
        onChange={(e) => setRewardText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
      />

      <button className="btn-primary" type="button" onClick={submit} disabled={!rewardText.trim() || submitting}>
        {submitting ? '전달하는 중...' : '보상 정해주기'}
      </button>
    </div>
  );
}
