import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { applyResult, newProgress, withProfile, type Progress } from "./data";
import { AVATAR_IDS } from "./avatars";
import { setMuted as setSfxMuted } from "./sound";

const KEY = "pbd-progress-v1";
type Store = {
  progress: Progress;
  ready: boolean;
  createProfile: (name: string, avatar?: string) => void;
  updateProfile: (name: string, avatar: string) => void;
  finishLevel: (level: number, correct: number, total: number) => ReturnType<typeof applyResult>;
  reset: () => void;
  markExplored: (level: number) => void;
  setMuted: (muted: boolean) => void;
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
  useEffect(() => setSfxMuted(progress.muted), [progress.muted]);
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
    createProfile: (name, avatar) => {
      const p = loadProgress();
      save(withProfile(p, name, avatar ?? p.avatar, AVATAR_IDS));
    },
    updateProfile: (name, avatar) => save(withProfile(loadProgress(), name, avatar, AVATAR_IDS)),
    finishLevel: (level, correct, total) => {
      const result = applyResult(loadProgress(), level, correct, total);
      save(result.progress);
      return result;
    },
    reset: () => save(newProgress()),
    markExplored: (level) => {
      const p = loadProgress();
      if (!p.explored.includes(level)) save({ ...p, explored: [...p.explored, level].sort((a, b) => a - b) });
    },
    setMuted: (muted) => save({ ...loadProgress(), muted }),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useProgress di luar ProgressProvider");
  return s;
}
