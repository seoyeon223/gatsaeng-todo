import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import './App.css';
import TabBar, { type TabKey } from './components/TabBar';
import HomeTab from './components/HomeTab';
import RestraintTab from './components/RestraintTab';
import RewardTab from './components/RewardTab';
import RecordTab from './components/RecordTab';
import StatsTab from './components/StatsTab';
import Fireworks from './components/Fireworks';
import PartyPopper from './components/PartyPopper';
import SparkleLayer from './components/SparkleLayer';
import Onboarding from './components/Onboarding';
import SettingsModal from './components/SettingsModal';
import { usePersistedState, secretToken, uid } from './lib/storage';
import { computeRestraintPoints, isWithinRestraintWindow, rollTodoCompletion } from './lib/points';
import { findNewlyAchievedReward, markAchievedRewards } from './lib/rewards';
import { initKakao, shareGoalLink } from './lib/kakao';
import { achieveSharedGoal, createSharedGoal, getSharedGoal, isSupabaseConfigured } from './lib/supabase';
import type { AppState, Reward, Resistance, Theme } from './types';

const REWARD_POLL_MS = 30_000;

// iOS 앱의 주소는 capacitor://localhost라서 친구가 열 수 없으므로 웹 주소로 링크를 만든다
const SHARE_ORIGIN = Capacitor.isNativePlatform() ? 'https://shopboost.dev' : window.location.origin;

export default function App() {
  const [state, setState] = usePersistedState();
  const [tab, setTab] = useState<TabKey>('home');
  const [celebrating, setCelebrating] = useState<{ key: string; headline: string; caption?: string } | null>(
    null
  );
  const [popper, setPopper] = useState<{ key: string; resistance: Resistance; points: number } | null>(
    null
  );
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    initKakao();
  }, []);

  useEffect(() => {
    if (!state.deviceToken) {
      setState((prev) => (prev.deviceToken ? prev : { ...prev, deviceToken: secretToken() }));
    }
  }, [state.deviceToken, setState]);

  // 상대방이 /share/:id 웹뷰에서 보상을 입력하면 내 앱에 반영
  const waitingGoalIds = state.rewards
    .filter((r) => r.sharedGoalId && !r.achievedAt && !r.counterpartReward)
    .map((r) => r.sharedGoalId)
    .join(',');

  useEffect(() => {
    if (!isSupabaseConfigured || !waitingGoalIds) return;
    let cancelled = false;
    const refresh = async () => {
      if (document.hidden) return;
      const goals = await Promise.all(waitingGoalIds.split(',').map(getSharedGoal));
      const submitted = new Map(goals.flatMap((g) => (g?.counterpart_reward ? [[g.id, g.counterpart_reward]] : [])));
      if (cancelled || submitted.size === 0) return;
      setState((prev) => ({
        ...prev,
        rewards: prev.rewards.map((r) => {
          const counterpartReward = r.sharedGoalId && submitted.get(r.sharedGoalId);
          return counterpartReward ? { ...r, counterpartReward } : r;
        }),
      }));
    };
    refresh();
    const timer = setInterval(refresh, REWARD_POLL_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [waitingGoalIds, setState]);

  const setTheme = (theme: Theme) => {
    setState((prev) => ({ ...prev, theme }));
  };

  const importState = (imported: AppState) => {
    setState(imported);
  };

  const shareReward = async (reward: Reward) => {
    if (!isSupabaseConfigured) {
      window.alert('공유 기능을 쓰려면 먼저 Supabase/카카오 설정이 필요해요.');
      return;
    }

    let sharedGoalId = reward.sharedGoalId;
    if (!sharedGoalId) {
      const sharedOwnerToken = secretToken();
      sharedGoalId = await createSharedGoal(sharedOwnerToken, reward.title, reward.targetPoints);
      if (!sharedGoalId) {
        window.alert('공유 링크를 만들지 못했어요. 잠시 후 다시 시도해주세요.');
        return;
      }
      setState((prev) => ({
        ...prev,
        rewards: prev.rewards.map((r) => (r.id === reward.id ? { ...r, sharedGoalId, sharedOwnerToken } : r)),
      }));
    }

    const link = `${SHARE_ORIGIN}/share/${sharedGoalId}`;
    const sent = shareGoalLink(
      link,
      `"${reward.title}" 목표를 응원해주세요!`,
      `${reward.targetPoints}p를 모으면 달성이에요. 어떤 보상을 줄지 정해주세요 🎁`
    );
    if (!sent) {
      try {
        await navigator.clipboard.writeText(link);
        window.alert('카카오톡 공유 설정이 안 되어 있어서 링크를 클립보드에 복사했어요.');
      } catch {
        window.alert(`카카오톡 공유 설정이 안 되어 있어요. 링크: ${link}`);
      }
    }
  };

  const addTodo = (title: string, resistance: Resistance) => {
    setState((prev) => ({
      ...prev,
      todos: [
        ...prev.todos,
        {
          id: uid(),
          title,
          resistance,
          createdAt: Date.now(),
          completedAt: null,
          points: null,
          bonusMultiplier: null,
        },
      ],
    }));
  };

  const completeTodo = (id: string) => {
    setState((prev) => {
      const todo = prev.todos.find((t) => t.id === id);
      if (!todo || todo.completedAt) return prev;

      const { points, bonusMultiplier } = rollTodoCompletion(todo.resistance);
      const now = Date.now();
      const newTotal = prev.totalPoints + points;

      const newlyAchieved = findNewlyAchievedReward(prev.rewards, newTotal);
      if (newlyAchieved?.sharedGoalId) {
        achieveSharedGoal(newlyAchieved.sharedGoalId, newlyAchieved.sharedOwnerToken ?? prev.deviceToken);
      }

      // 할 일 완료는 매번 화면 전체 암전 + 밤하늘 폭죽으로 화려하게 연출
      const celebrationData = newlyAchieved
        ? { key: uid(), headline: '🎉 목표 달성! 🎉', caption: newlyAchieved.title }
        : {
            key: uid(),
            headline: `+${points}p`,
            caption: bonusMultiplier ? `x${bonusMultiplier} 보너스! · ${todo.title}` : todo.title,
          };
      setCelebrating(celebrationData);
      setTimeout(() => setCelebrating((cur) => (cur?.key === celebrationData.key ? null : cur)), 2800);

      return {
        ...prev,
        totalPoints: newTotal,
        todos: prev.todos.map((t) =>
          t.id === id ? { ...t, completedAt: now, points, bonusMultiplier } : t
        ),
        events: [
          ...prev.events,
          {
            id: uid(),
            sourceType: 'todo',
            sourceId: id,
            title: todo.title,
            resistance: todo.resistance,
            points,
            bonusMultiplier,
            createdAt: now,
          },
        ],
        rewards: markAchievedRewards(prev.rewards, newTotal, now),
      };
    });
  };

  const editTodo = (id: string, title: string, resistance: Resistance) => {
    setState((prev) => ({
      ...prev,
      todos: prev.todos.map((t) => (t.id === id ? { ...t, title, resistance } : t)),
    }));
  };

  const deleteTodo = (id: string) => {
    setState((prev) => ({ ...prev, todos: prev.todos.filter((t) => t.id !== id) }));
  };

  const addHabit = (name: string, resistance: Resistance) => {
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        { id: uid(), name, resistance, createdAt: Date.now(), windowStartAt: null, triggerCountInWindow: 0 },
      ],
    }));
  };

  const editHabit = (id: string, name: string, resistance: Resistance) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, name, resistance } : h)),
    }));
  };

  const deleteHabit = (id: string) => {
    setState((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
  };

  const triggerRestraint = (id: string) => {
    setState((prev) => {
      const habit = prev.habits.find((h) => h.id === id);
      if (!habit) return prev;

      const now = Date.now();
      const inWindow = isWithinRestraintWindow(habit.windowStartAt, now);
      const nextIndex = inWindow ? habit.triggerCountInWindow + 1 : 1;
      const nextWindowStart = inWindow ? habit.windowStartAt : now;
      const points = computeRestraintPoints(habit.resistance, nextIndex);
      const newTotal = prev.totalPoints + points;

      const newlyAchieved = findNewlyAchievedReward(prev.rewards, newTotal);
      if (newlyAchieved?.sharedGoalId) {
        achieveSharedGoal(newlyAchieved.sharedGoalId, newlyAchieved.sharedOwnerToken ?? prev.deviceToken);
      }

      // 목표 달성 순간엔 밤하늘 폭죽이 우선, 그 외엔 매번 생일 폭죽(파티 팝퍼)으로 화려하게
      if (newlyAchieved) {
        const celebrationData = { key: uid(), headline: '🎉 목표 달성! 🎉', caption: newlyAchieved.title };
        setCelebrating(celebrationData);
        setTimeout(() => setCelebrating((cur) => (cur?.key === celebrationData.key ? null : cur)), 2800);
      } else {
        const popperData = { key: uid(), resistance: habit.resistance, points };
        setPopper(popperData);
        setTimeout(() => setPopper((cur) => (cur?.key === popperData.key ? null : cur)), 2100);
      }

      return {
        ...prev,
        totalPoints: newTotal,
        habits: prev.habits.map((h) =>
          h.id === id ? { ...h, windowStartAt: nextWindowStart, triggerCountInWindow: nextIndex } : h
        ),
        events: [
          ...prev.events,
          {
            id: uid(),
            sourceType: 'restraint',
            sourceId: id,
            title: habit.name,
            resistance: habit.resistance,
            points,
            bonusMultiplier: null,
            createdAt: now,
          },
        ],
        rewards: markAchievedRewards(prev.rewards, newTotal, now),
      };
    });
  };

  const addReward = (title: string, targetPoints: number) => {
    setState((prev) => ({
      ...prev,
      rewards: [
        ...prev.rewards,
        { id: uid(), title, targetPoints, achievedAt: null, sharedGoalId: null, counterpartReward: null },
      ],
    }));
  };

  const editReward = (id: string, title: string, targetPoints: number) => {
    setState((prev) => ({
      ...prev,
      rewards: prev.rewards.map((r) => (r.id === id ? { ...r, title, targetPoints } : r)),
    }));
  };

  const deleteReward = (id: string) => {
    setState((prev) => ({ ...prev, rewards: prev.rewards.filter((r) => r.id !== id) }));
  };

  const undoLastEvent = () => {
    setState((prev) => {
      if (prev.events.length === 0) return prev;
      const last = prev.events[prev.events.length - 1];
      const remainingEvents = prev.events.slice(0, -1);
      const newTotal = prev.totalPoints - last.points;
      const rewards = prev.rewards.map((r) =>
        r.achievedAt && r.targetPoints > newTotal ? { ...r, achievedAt: null } : r
      );

      if (last.sourceType === 'todo') {
        return {
          ...prev,
          totalPoints: newTotal,
          events: remainingEvents,
          rewards,
          todos: prev.todos.map((t) =>
            t.id === last.sourceId ? { ...t, completedAt: null, points: null, bonusMultiplier: null } : t
          ),
        };
      }

      return {
        ...prev,
        totalPoints: newTotal,
        events: remainingEvents,
        rewards,
        habits: prev.habits.map((h) => {
          if (h.id !== last.sourceId) return h;
          const wasFirstInWindow = h.triggerCountInWindow <= 1;
          return {
            ...h,
            triggerCountInWindow: wasFirstInWindow ? 0 : h.triggerCountInWindow - 1,
            windowStartAt: wasFirstInWindow ? null : h.windowStartAt,
          };
        }),
      };
    });
  };

  if (!state.onboarded) {
    return (
      <>
        {state.theme === 'princess' && <SparkleLayer />}
        <Onboarding
          theme={state.theme}
          onThemeChange={setTheme}
          rewards={state.rewards}
          onAddReward={addReward}
          onDeleteReward={deleteReward}
          onFinish={() => setState((prev) => ({ ...prev, onboarded: true }))}
        />
      </>
    );
  }

  return (
    <div className="app-shell">
      {state.theme === 'princess' && <SparkleLayer />}
      <header className="app-header">
        <span className="app-header-title">
          {state.theme === 'princess' && '👑 '}
          투두 v2
        </span>
        <button
          className="app-header-theme-btn"
          onClick={() => setSettingsOpen(true)}
          aria-label="설정"
          type="button"
        >
          ⚙️
        </button>
      </header>

      <main className="app-main">
        {tab === 'home' && (
          <HomeTab
            todos={state.todos}
            events={state.events}
            totalPoints={state.totalPoints}
            onAdd={addTodo}
            onEdit={editTodo}
            onComplete={completeTodo}
            onDelete={deleteTodo}
          />
        )}
        {tab === 'restraint' && (
          <RestraintTab
            habits={state.habits}
            onAdd={addHabit}
            onEdit={editHabit}
            onTrigger={triggerRestraint}
            onDelete={deleteHabit}
          />
        )}
        {tab === 'reward' && (
          <RewardTab
            rewards={state.rewards}
            totalPoints={state.totalPoints}
            onAdd={addReward}
            onEdit={editReward}
            onDelete={deleteReward}
            onShare={shareReward}
          />
        )}
        {tab === 'record' && <RecordTab events={state.events} onUndoLast={undoLastEvent} />}
        {tab === 'stats' && <StatsTab events={state.events} />}
      </main>

      <TabBar active={tab} onChange={setTab} />

      {popper && <PartyPopper resistance={popper.resistance} points={popper.points} />}
      {celebrating && <Fireworks headline={celebrating.headline} caption={celebrating.caption} />}

      {settingsOpen && (
        <SettingsModal
          state={state}
          onThemeChange={setTheme}
          onImportState={importState}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
