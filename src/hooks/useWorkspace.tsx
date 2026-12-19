import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import type { ReactNode } from "react";

import { getTool } from "../data/tools";
import type { ToolId } from "../data/tools";

const STORAGE_KEY = "tasknova.workspace.v1";

interface WorkspaceState {
  favorites: ToolId[];
  recent: ToolId[];
  completions: Partial<Record<ToolId, number>>;
  daily: ToolId[];
  dailyDate: string;
  lastActiveDate: string;
  streak: number;
  xp: number;
  rewardsEnabled: boolean;
}

function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function emptyWorkspace(): WorkspaceState {
  return {
    favorites: [],
    recent: [],
    completions: {},
    daily: [],
    dailyDate: localDate(),
    lastActiveDate: "",
    streak: 0,
    xp: 0,
    rewardsEnabled: true
  };
}

function validIds(value: unknown): ToolId[] {
  if (!Array.isArray(value)) return [];

  return [
    ...new Set(
      value.filter(
        (id): id is ToolId =>
          typeof id === "string" && Boolean(getTool(id))
      )
    )
  ];
}

function safeCount(value: unknown): number {
  return typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0
    ? value
    : 0;
}

function readWorkspace(): WorkspaceState {
  const fallback = emptyWorkspace();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return fallback;

    const saved = JSON.parse(raw);

    if (!saved || typeof saved !== "object") {
      return fallback;
    }

    const completions: WorkspaceState["completions"] = {};

    for (const [id, count] of Object.entries(
      saved.completions ?? {}
    )) {
      const tool = getTool(id);

      if (tool) {
        completions[tool.id] = safeCount(count);
      }
    }

    return {
      ...fallback,
      favorites: validIds(saved.favorites),
      recent: validIds(saved.recent).slice(0, 6),
      completions,
      daily:
        saved.dailyDate === localDate()
          ? validIds(saved.daily)
          : [],
      dailyDate: localDate(),
      lastActiveDate:
        typeof saved.lastActiveDate === "string"
          ? saved.lastActiveDate
          : "",
      streak: safeCount(saved.streak),
      xp: safeCount(saved.xp),
      rewardsEnabled: saved.rewardsEnabled !== false
    };
  } catch {
    return fallback;
  }
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  storageAvailable: boolean;
  openTool: (id: ToolId) => void;
  complete: (id: ToolId) => void;
  toggleFavorite: (id: ToolId) => void;
  toggleRewards: () => void;
  reset: () => void;
}

const WorkspaceContext =
  createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  children
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState(readWorkspace);

  const [storageAvailable, setStorageAvailable] =
    useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state)
      );

      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [state]);

  useEffect(() => {
    const refreshDay = () => {
      const today = localDate();

      setState(previous =>
        previous.dailyDate === today
          ? previous
          : {
              ...previous,
              daily: [],
              dailyDate: today
            }
      );
    };

    const timer = window.setInterval(refreshDay, 60000);

    window.addEventListener("focus", refreshDay);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshDay);
    };
  }, []);

  function openTool(id: ToolId) {
    setState(previous => {
      if (previous.recent[0] === id) return previous;

      return {
        ...previous,
        recent: [
          id,
          ...previous.recent.filter(item => item !== id)
        ].slice(0, 6)
      };
    });
  }

  function toggleFavorite(id: ToolId) {
    setState(previous => ({
      ...previous,
      favorites: previous.favorites.includes(id)
        ? previous.favorites.filter(item => item !== id)
        : [...previous.favorites, id]
    }));
  }

  function complete(id: ToolId) {
    const tool = getTool(id);

    if (!tool) return;

    const today = localDate();

    const yesterdayDate = new Date();

    yesterdayDate.setDate(yesterdayDate.getDate() - 1);

    const yesterday = localDate(yesterdayDate);

    setState(previous => {
      const daily =
        previous.dailyDate === today
          ? previous.daily
          : [];

      const alreadyRewarded = daily.includes(id);

      const streak =
        previous.lastActiveDate === today
          ? previous.streak
          : previous.lastActiveDate === yesterday
            ? previous.streak + 1
            : 1;

      return {
        ...previous,
        xp:
          previous.xp +
          (
            previous.rewardsEnabled && !alreadyRewarded
              ? tool.xp
              : 0
          ),
        daily: alreadyRewarded
          ? daily
          : [...daily, id],
        dailyDate: today,
        lastActiveDate: today,
        streak,
        completions: {
          ...previous.completions,
          [id]: (previous.completions[id] ?? 0) + 1
        }
      };
    });
  }

  function toggleRewards() {
    setState(previous => ({
      ...previous,
      rewardsEnabled: !previous.rewardsEnabled
    }));
  }

  function reset() {
    setState(emptyWorkspace());

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      setStorageAvailable(false);
    }
  }

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        storageAvailable,
        openTool,
        complete,
        toggleFavorite,
        toggleRewards,
        reset
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error(
      "useWorkspace must be used inside WorkspaceProvider."
    );
  }

  return context;
}

export function currentStreak(state: WorkspaceState) {
  const yesterday = new Date();

  yesterday.setDate(yesterday.getDate() - 1);

  return state.lastActiveDate === localDate() ||
    state.lastActiveDate === localDate(yesterday)
    ? state.streak
    : 0;
}