import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { applyResult, newProgress, type Progress } from "./data";

const KEY = "pbd-progress-v1";
type Store = {
  progress: Progress;
  ready: boolean;
  createProfile: (name: string) => void;
  finishLevel: (level: number, correct: number, total: number) => ReturnType<typeof applyResult>;
  reset: () => void;
};
const Ctx = createContext<Store | null>(null);

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return newProgress();
    return { ...newProgress(), ...(JSON.parse(raw) as Partial<Progress>) };
  } catch {
    return newProgress();
  }
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(newProgress);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setProgress(loadProgress());
    setReady(true);
  }, []);
  const save = useCallback((p: Progress) => {
    setProgress(p);
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* penyimpanan penuh atau diblokir */
    }
  }, []);
  const store: Store = {
    progress,
    ready,
    createProfile: (name) => save({ ...loadProgress(), name: name.trim().slice(0, 20) }),
    finishLevel: (level, correct, total) => {
      const result = applyResult(loadProgress(), level, correct, total);
      save(result.progress);
      return result;
    },
    reset: () => save(newProgress()),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useProgress di luar ProgressProvider");
  return s;
}
