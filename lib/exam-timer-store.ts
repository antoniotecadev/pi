import { useEffect, useState, useSyncExternalStore } from 'react';

export type PsychQuestion = {
  id: string;
  pergunta: string;
  opcoes: { id: string; texto: string }[];
  correta: string;
};

export type ExamTimerState = {
  isOpen: boolean;
  isRunning: boolean;
  isMinimizedBar: boolean;
  durationMinutes: number;
  targetQuestions: number;
  timeLeft: number;
  soundEnabled: boolean;
  showCompletionModal: boolean;
  showPsychTest: boolean;
  testType: 'psicotecnico' | 'trilha';
  psychQuestions: PsychQuestion[];
  psychAnswers: Record<string, string>;
  psychIndex: number;
  psychTimeLeft: number;
  psychLoading: boolean;
  psychFinished: boolean;
  psychScore: number;
  psychError: string | null;
};

const defaults: ExamTimerState = {
  isOpen: false,
  isRunning: false,
  isMinimizedBar: false,
  durationMinutes: 30,
  targetQuestions: 20,
  timeLeft: 30 * 60,
  soundEnabled: true,
  showCompletionModal: false,
  showPsychTest: false,
  testType: 'psicotecnico',
  psychQuestions: [],
  psychAnswers: {},
  psychIndex: 0,
  psychTimeLeft: 20 * 60,
  psychLoading: false,
  psychFinished: false,
  psychScore: 0,
  psychError: null,
};

let state: ExamTimerState = defaults;
const listeners = new Set<() => void>();

export const examTimerStore = {
  getSnapshot(): ExamTimerState {
    return state;
  },
  set(patch: Partial<ExamTimerState>) {
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useExamTimer() {
  return useSyncExternalStore(examTimerStore.subscribe, examTimerStore.getSnapshot, examTimerStore.getSnapshot);
}

function getSavedTimerState() {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem('preparacao_exam_timer');
    if (!saved) return null;
    return JSON.parse(saved) as {
      endTime?: number;
      timeLeft?: number;
      durationMinutes?: number;
      targetQuestions?: number;
      isRunning?: boolean;
      soundEnabled?: boolean;
    };
  } catch {
    return null;
  }
}

let effectsClaimed = false;
export function claimEffectsOwner() {
  if (effectsClaimed) return false;
  effectsClaimed = true;
  const saved = getSavedTimerState();
  if (saved) {
    const remaining = saved.endTime && saved.isRunning ? saved.endTime - Math.floor(Date.now() / 1000) : null;
    examTimerStore.set({
      durationMinutes: saved.durationMinutes || 30,
      targetQuestions: saved.targetQuestions || 20,
      soundEnabled: saved.soundEnabled ?? true,
      timeLeft: remaining !== null ? (remaining > 0 ? remaining : 0) : (saved.timeLeft !== undefined ? saved.timeLeft : 30 * 60),
      isRunning: remaining !== null ? remaining > 0 : false,
      showCompletionModal: remaining !== null ? remaining <= 0 : false,
    });
  }
  return true;
}

let lastRegisteredInstance = -1;
const registeredInstances = new Set<number>();
let activeInstance = -1;
const activeListeners = new Set<() => void>();

function notifyActive() {
  for (const listener of activeListeners) listener();
}

function subscribeActive(listener: () => void) {
  activeListeners.add(listener);
  return () => {
    activeListeners.delete(listener);
  };
}

function getActiveInstance() {
  return activeInstance;
}

function registerTimerInstance(id: number) {
  registeredInstances.add(id);
  activeInstance = id;
  notifyActive();
}

function unregisterTimerInstance(id: number) {
  registeredInstances.delete(id);
  if (id === activeInstance) {
    activeInstance = registeredInstances.size > 0 ? Math.max(...registeredInstances) : -1;
    notifyActive();
  }
}

export function useExamTimerOwner() {
  const [myId] = useState(() => {
    lastRegisteredInstance += 1;
    return lastRegisteredInstance;
  });
  const active = useSyncExternalStore(subscribeActive, getActiveInstance, () => -1);
  useEffect(() => {
    registerTimerInstance(myId);
    return () => unregisterTimerInstance(myId);
  }, [myId]);
  return active === myId;
}
