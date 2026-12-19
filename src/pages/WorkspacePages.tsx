import { Link } from "react-router-dom";

import {
  Award,
  Flame,
  Star,
  Zap,
  Trophy
} from "lucide-react";

import {
  currentStreak,
  useWorkspace
} from "../hooks/useWorkspace";

import { getTool, tools } from "../data/tools";

import ToolGrid from "../components/discovery/ToolGrid";

export function Missions() {
  const { state, toggleRewards } = useWorkspace();

  const distinct = Object.values(state.completions)
    .filter(count => (count ?? 0) > 0)
    .length;

  const completedTasks = Object.values(state.completions)
    .reduce<number>(
      (total, count) => total + (count ?? 0),
      0
    );

  const achievements = [
    {
      title: "First Launch",
      description: "Complete your first useful task.",
      value: completedTasks,
      goal: 1
    },
    {
      title: "Workshop Explorer",
      description: "Complete three different tools.",
      value: distinct,
      goal: 3
    },
    {
      title: "Consistent Creator",
      description: "Complete tasks on three consecutive days.",
      value: currentStreak(state),
      goal: 3
    },
    {
      title: "Text Specialist",
      description: "Clean text five times.",
      value: state.completions["text-cleaner"] ?? 0,
      goal: 5
    }
  ];

  return (
    <div className="container page">
      <div className="eyebrow">MISSION CONTROL</div>

      <h1>Small wins. Real progress.</h1>

      <p className="page-intro">
        Rewards are optional. Every available tool works
        without earning XP.
      </p>

      <div className="stats-grid">
        <article className="glass stat-card">
          <Zap />
          <strong>{state.xp}</strong>
          <span>Total XP</span>
        </article>

        <article className="glass stat-card">
          <Flame />
          <strong>{currentStreak(state)}</strong>
          <span>Current day streak</span>
        </article>

        <article className="glass stat-card">
          <Trophy />
          <strong>{completedTasks}</strong>
          <span>Completed output actions</span>
        </article>
      </div>

      <section className="section">
        <h2>Daily missions</h2>

        <div className="mission-list">
          {tools.map(tool => {
            const done = state.daily.includes(tool.id);

            return (
              <article
                key={tool.id}
                className="glass mission-row"
              >
                <div>
                  <h3>{tool.name}</h3>

                  <p>
                    {done
                      ? "Completed today"
                      : state.rewardsEnabled
                        ? `Complete an output action for ${tool.xp} XP.`
                        : "Complete an output action."}
                  </p>
                </div>

                <Link
                  to={`/tools/${tool.id}`}
                  className="button secondary"
                >
                  {done ? "Open again" : "Start"}
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section">
        <h2>Achievement challenges</h2>

        <div className="tool-grid">
          {achievements.map(item => (
            <article
              className="glass achievement"
              key={item.title}
            >
              <Award
                size={30}
                color={
                  item.value >= item.goal
                    ? "#ffcb7e"
                    : "#a8b2cf"
                }
              />

              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <progress
                aria-label={item.title}
                max={item.goal}
                value={Math.min(item.value, item.goal)}
              />

              <span>
                {Math.min(item.value, item.goal)} / {item.goal}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="section glass guide">
        <h2>Reward preferences</h2>

        <label className="repair-option">
          <input
            type="checkbox"
            checked={state.rewardsEnabled}
            onChange={toggleRewards}
          />

          Enable XP rewards and homepage missions
        </label>

        <p>
          Task counts remain in your local workspace even
          when XP rewards are disabled.
        </p>
      </section>
    </div>
  );
}

export function MySpace() {
  const { state, reset } = useWorkspace();

  const favorites = tools.filter(tool =>
    state.favorites.includes(tool.id)
  );

  const recent = state.recent
    .map(id => getTool(id))
    .filter(
      (item): item is NonNullable<typeof item> =>
        Boolean(item)
    );

  const frequent = [...tools]
    .filter(tool => (state.completions[tool.id] ?? 0) > 0)
    .sort(
      (a, b) =>
        (state.completions[b.id] ?? 0) -
        (state.completions[a.id] ?? 0)
    );

  return (
    <div className="container page">
      <div className="eyebrow">PERSONAL WORKSPACE</div>

      <h1>My Space</h1>

      <p className="page-intro">
        Your shortcuts and activity on this browser.
        Nothing automatically syncs to another device.
      </p>

      <section className="section">
        <h2>
          <Star size={23} />
          Favorite tools
        </h2>

        {favorites.length ? (
          <ToolGrid items={favorites} />
        ) : (
          <div className="glass empty-state">
            <p>
              Use the star on a tool card to save a shortcut.
            </p>

            <Link to="/explore" className="text-link">
              Discover tools
            </Link>
          </div>
        )}
      </section>

      <section className="section">
        <h2>Recent tools</h2>

        {recent.length ? (
          <ToolGrid items={recent} />
        ) : (
          <p>Your recently opened tools will appear here.</p>
        )}
      </section>

      {frequent.length > 0 && (
        <section className="section">
          <h2>Most used on this device</h2>

          <ToolGrid items={frequent} />
        </section>
      )}

      <section className="section glass guide">
        <h2>Local data controls</h2>

        <p>
          Clearing your workspace removes saved favorites,
          tool activity, reward progress and preferences.
          Downloaded documents are not affected.
        </p>

        <button
          type="button"
          className="button danger"
          onClick={() => {
            const confirmed = window.confirm(
              "Clear all TaskNova workspace preferences and progress on this browser?"
            );

            if (confirmed) reset();
          }}
        >
          Clear local workspace
        </button>
      </section>
    </div>
  );
}