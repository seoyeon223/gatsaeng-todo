import { INITIAL_STATE, type AppState } from '../types';

interface BackupFile {
  app: 'todo-v2';
  exportedAt: number;
  state: AppState;
}

export function downloadBackup(state: AppState) {
  const payload: BackupFile = { app: 'todo-v2', exportedAt: Date.now(), state };
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);

  const a = document.createElement('a');
  a.href = url;
  a.download = `todo-v2-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupText(text: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('파일을 읽을 수 없어요. JSON 백업 파일이 맞는지 확인해주세요.');
  }

  const raw =
    parsed && typeof parsed === 'object' && 'state' in (parsed as Record<string, unknown>)
      ? (parsed as BackupFile).state
      : (parsed as AppState);

  if (
    !raw ||
    typeof raw !== 'object' ||
    !Array.isArray(raw.todos) ||
    !Array.isArray(raw.habits) ||
    !Array.isArray(raw.rewards) ||
    !Array.isArray(raw.events)
  ) {
    throw new Error('올바른 백업 파일이 아니에요.');
  }

  return { ...INITIAL_STATE, ...raw };
}
