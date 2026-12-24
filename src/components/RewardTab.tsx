import { useState } from 'react';
import type { Reward } from '../types';

function RewardFormModal({
  reward,
  onAdd,
  onEdit,
  onClose,
}: {
  reward?: Reward;
  onAdd: (title: string, targetPoints: number) => void;
  onEdit: (id: string, title: string, targetPoints: number) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(reward?.title ?? '');
  const [target, setTarget] = useState(reward ? String(reward.targetPoints) : '500');
  const isEditing = !!reward;

  const submit = () => {
    const trimmed = title.trim();
    const points = Number(target);
    if (!trimmed || !Number.isFinite(points) || points <= 0) return;
    if (isEditing) {
      onEdit(reward.id, trimmed, Math.round(points));
    } else {
      onAdd(trimmed, Math.round(points));
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <h2>{isEditing ? '보상 수정' : '보상 만들기'}</h2>
        <input
          autoFocus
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
        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose} type="button">
            취소
          </button>
          <button className="btn-primary" onClick={submit} type="button" disabled={!title.trim()}>
            {isEditing ? '수정하기' : '만들기'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RewardTab({
  rewards,
  totalPoints,
  onAdd,
  onEdit,
  onDelete,
  onShare,
}: {
  rewards: Reward[];
  totalPoints: number;
  onAdd: (title: string, targetPoints: number) => void;
  onEdit: (id: string, title: string, targetPoints: number) => void;
  onDelete: (id: string) => void;
  onShare: (reward: Reward) => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);

  const active = rewards.filter((r) => !r.achievedAt);
  const achieved = rewards.filter((r) => r.achievedAt);

  const handleDelete = (r: Reward) => {
    if (window.confirm(`'${r.title}'을(를) 삭제할까요?`)) {
      onDelete(r.id);
    }
  };

  return (
    <div className="tab-panel">
      <h2 className="section-title">목표 보상</h2>

      <div className="reward-list">
        {active.length === 0 && achieved.length === 0 && (
          <div className="empty-state">
            아직 설정한 보상이 없어요.
            <br />
            목표 포인트와 보상을 정해보세요.
          </div>
        )}
        {active.map((r) => {
          const pct = Math.min(100, Math.round((totalPoints / r.targetPoints) * 100));
          return (
            <div className="reward-card" key={r.id}>
              <div className="reward-card-top">
                <button className="reward-title" onClick={() => setEditingReward(r)} type="button">
                  {r.title}
                </button>
                <button className="todo-delete" onClick={() => handleDelete(r)} aria-label="삭제">
                  ×
                </button>
              </div>
              <div className="reward-progress-track">
                <div className="reward-progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="reward-progress-label">
                {Math.min(totalPoints, r.targetPoints)} / {r.targetPoints}p ({pct}%)
              </div>
              {r.counterpartReward && (
                <div className="reward-counterpart">🎁 친구가 정한 보상: {r.counterpartReward}</div>
              )}
              <button className="reward-share-btn" type="button" onClick={() => onShare(r)}>
                {r.sharedGoalId ? '💬 공유 링크 다시 보내기' : '💬 카카오톡으로 공유하기'}
              </button>
            </div>
          );
        })}

        {achieved.length > 0 && (
          <>
            <h3 className="section-subtitle">달성한 보상</h3>
            {achieved.map((r) => (
              <div className="reward-card achieved" key={r.id}>
                <div className="reward-card-top">
                  <span className="reward-title">🎉 {r.title}</span>
                  <button className="todo-delete" onClick={() => handleDelete(r)} aria-label="삭제">
                    ×
                  </button>
                </div>
                <div className="reward-progress-label">
                  {r.targetPoints}p · {new Date(r.achievedAt!).toLocaleDateString('ko-KR')} 달성
                </div>
                {r.counterpartReward && (
                  <div className="reward-counterpart">🎁 약속한 보상: {r.counterpartReward}</div>
                )}
                {r.sharedGoalId && (
                  <button className="reward-share-btn" type="button" onClick={() => onShare(r)}>
                    💬 달성 소식 다시 공유하기
                  </button>
                )}
              </div>
            ))}
          </>
        )}
      </div>

      <button className="fab" onClick={() => setShowAdd(true)}>
        + 보상 만들기
      </button>

      {(showAdd || editingReward) && (
        <RewardFormModal
          reward={editingReward ?? undefined}
          onAdd={onAdd}
          onEdit={onEdit}
          onClose={() => {
            setShowAdd(false);
            setEditingReward(null);
          }}
        />
      )}
    </div>
  );
}
