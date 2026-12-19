import type { CSSProperties } from "react";

import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";

import {
  getCategory,
  tools
} from "../../data/tools";

import { useWorkspace } from "../../hooks/useWorkspace";

type Tool = (typeof tools)[number];

export default function ToolGrid({
  items
}: {
  items: readonly Tool[];
}) {
  const { state, toggleFavorite } = useWorkspace();

  if (items.length === 0) {
    return (
      <div className="glass empty-state">
        <h3>No matching tools</h3>
        <p>
          Try a shorter phrase, such as “count words”
          or “clean text”.
        </p>
      </div>
    );
  }

  return (
    <div className="tool-grid">
      {items.map(tool => {
        const Icon = tool.icon;

        const category = getCategory(tool.category);

        const favorite = state.favorites.includes(tool.id);

        return (
          <article
            key={tool.id}
            className="tool-card glass"
            style={
              {
                "--accent": category.color
              } as CSSProperties
            }
          >
            <div className="row-between">
              <div className="tool-icon">
                <Icon size={25} />
              </div>

              <button
                type="button"
                className={
                  favorite
                    ? "icon-button favorite"
                    : "icon-button"
                }
                aria-label={
                  favorite
                    ? `Remove ${tool.name} from favorites`
                    : `Add ${tool.name} to favorites`
                }
                aria-pressed={favorite}
                onClick={() => toggleFavorite(tool.id)}
              >
                <Star
                  size={19}
                  fill={favorite ? "currentColor" : "none"}
                />
              </button>
            </div>

            <div>
              <p className="tool-category">
                {category.shortName}
              </p>

              <h3>{tool.name}</h3>

              <p>{tool.description}</p>
            </div>

            <div className="row-between">
              <Link
                to={`/tools/${tool.id}`}
                className="tool-link"
              >
                Open tool
                <ArrowUpRight size={17} />
              </Link>

              {state.rewardsEnabled && (
                <span className="reward">
                  {state.daily.includes(tool.id)
                    ? "Reward earned"
                    : `+${tool.xp} XP`}
                </span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}