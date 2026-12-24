import { useState } from 'react';
import type { Habit, Resistance } from '../types';
import AddHabitForm from './AddHabitForm';
import HabitCard from './HabitCard';

export default function RestraintTab({
  habits,
  onAdd,
  onEdit,
  onTrigger,
  onDelete,
}: {
  habits: Habit[];
  onAdd: (name: string, resistance: Resistance) => void;
  onEdit: (id: string, name: string, resistance: Resistance) => void;
  onTrigger: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  return (
    <div className="tab-panel">
      <h2 className="section-title">참기</h2>
      <p className="onboarding-subtitle" style={{ margin: 0 }}>
        충동이 올 때 참기 버튼을 눌러보세요. 참을지 말지 증명하는 게 아니라, 충동과 행동 사이의
        틈을 알아차리는 연습이에요.
      </p>

      <div className="todo-list">
        {habits.length === 0 && (
          <div className="empty-state">
            아직 등록된 습관이 없어요.
            <br />
            참고 싶은 습관을 하나 등록해보세요.
          </div>
        )}
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onTrigger={onTrigger}
            onEdit={setEditingHabit}
            onDelete={onDelete}
          />
        ))}
      </div>

      <button className="fab" onClick={() => setShowAdd(true)}>
        + 습관 등록
      </button>

      {(showAdd || editingHabit) && (
        <AddHabitForm
          habit={editingHabit ?? undefined}
          onAdd={onAdd}
          onEdit={onEdit}
          onClose={() => {
            setShowAdd(false);
            setEditingHabit(null);
          }}
        />
      )}
    </div>
  );
}
