import { useState } from "react";

import type { FormEvent } from "react";

import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ArrowRight,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  UserRoundCheck
} from "lucide-react";

import NovaOrbit from "../components/discovery/NovaOrbit";
import ToolGrid from "../components/discovery/ToolGrid";

import {
  getTool,
  searchTools,
  tools
} from "../data/tools";

import { useWorkspace } from "../hooks/useWorkspace";

export default function Home() {
  const [query, setQuery] = useState("");

  const navigate = useNavigate();

  const { state } = useWorkspace();

  const results = query.trim()
    ? searchTools(query).slice(0, 5)
    : [];

  const recent = state.recent
    .map(id => getTool(id))
    .filter(
      (item): item is NonNullable<typeof item> =>
        Boolean(item)
    );

  function handleSearch(event: FormEvent) {
    event.preventDefault();

    navigate(
      `/explore?q=${encodeURIComponent(query.trim())}`
    );
  }

  return (
    <div className="container">
      <section className="hero">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="eyebrow">
            <Sparkles size={16} />
            THE ELEMENT OF PRODUCTIVITY
          </div>

          <h1>
            Your everyday problems.
            <span className="gradient-text">
              One powerful universe.
            </span>
          </h1>

          <p className="hero-description">
            Create, convert, organize and improve. Explore
            free digital tools designed to make everyday work
            easier.
          </p>

          <div className="search-wrap">
            <form
              className="search-box"
              onSubmit={handleSearch}
              role="search"
            >
              <Search size={23} aria-hidden="true" />

              <input
                type="search"
                aria-label="Search Solvium tools"
                value={query}
                placeholder="What do you need to solve?"
                onChange={event => setQuery(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Escape") {
                    setQuery("");
                  }
                }}
              />

              <button
                type="submit"
                className="search-submit"
                aria-label="Search"
              >
                <ArrowRight size={21} />
              </button>
            </form>

            {query.trim() && (
              <div className="search-results glass">
                {results.length > 0 ? (
                  results.map(tool => (
                    <Link
                      key={tool.id}
                      to={`/tools/${tool.id}`}
                    >
                      <tool.icon size={18} />
                      {tool.name}
                    </Link>
                  ))
                ) : (
                  <p>No matching tools. Try “text”.</p>
                )}
              </div>
            )}
          </div>

          <div className="hero-benefits">
            <span>
              <CheckCircle2 size={16} />
              Free to use
            </span>

            <span>
              <UserRoundCheck size={16} />
              No account
            </span>

            <span>
              <ShieldCheck size={16} />
              Local processing
            </span>
          </div>
        </motion.div>

        <NovaOrbit />
      </section>

      {state.rewardsEnabled && (
        <section className="daily-banner glass">
          <div className="daily-icon">
            <Target size={27} />
          </div>

          <div className="daily-copy">
            <div className="eyebrow">DAILY MISSION</div>

            <h2>
              {state.daily.length
                ? "Mission accomplished"
                : "Complete one useful task"}
            </h2>

            <p>
              {state.daily.length
                ? "You've completed a task today. Explore another tool whenever you need it."
                : "Copy or download a result from any available tool."}
            </p>
          </div>

          <Link className="button secondary" to="/missions">
            View missions
            <ArrowRight size={17} />
          </Link>
        </section>
      )}

      {recent.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">WELCOME BACK</div>
              <h2>Pick up where you left off</h2>
            </div>
          </div>

          <ToolGrid items={recent} />
        </section>
      )}

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">DISCOVER</div>
            <h2>Featured tools</h2>
          </div>

          <Link className="text-link" to="/explore">
            Explore all
            <ArrowRight size={17} />
          </Link>
        </div>

        <ToolGrid items={tools} />
      </section>

      <section className="section">
        <div className="eyebrow">HOW IT WORKS</div>

        <h2>From problem to finished task.</h2>

        <div className="steps-grid">
          {[
            {
              title: "Find your tool",
              text: "Search for the task you need to complete."
            },
            {
              title: "Work in your browser",
              text: "Use a focused workspace and inspect the result."
            },
            {
              title: "Take your result",
              text: "Copy or download the output. No account required."
            }
          ].map((step, index) => (
            <article className="step" key={step.title}>
              <span>0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section glass privacy-panel">
        <ShieldCheck size={34} />

        <div>
          <h2>Your work belongs to you.</h2>

          <p>
            The current tools process information locally in
            your browser. Solvium does not need your document
            contents to remember your favorite tools.
          </p>

          <Link className="text-link" to="/privacy">
            Read the privacy explanation
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}