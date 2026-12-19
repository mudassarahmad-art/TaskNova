import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";

import ToolGrid from "../components/discovery/ToolGrid";

import {
  categories,
  searchTools,
  tools
} from "../data/tools";

export default function Explore() {
  const [params, setParams] = useSearchParams();

  const query = params.get("q") ?? "";

  const category = categories.find(
    item => item.id === params.get("category")
  );

  const availableCategories = categories.filter(item =>
    tools.some(tool => String(tool.category) === item.id)
  );

  const results = searchTools(query, category?.id);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    setParams(next, { replace: true });
  }

  return (
    <section className="container page">
      <div className="eyebrow">TOOL EXPLORER</div>

      <h1>What would you like to accomplish?</h1>

      <p className="page-intro">
        Search by tool, category or everyday problem.
      </p>

      <div className="search-box explorer-search">
        <Search size={22} />

        <input
          type="search"
          value={query}
          aria-label="Find a tool"
          placeholder="Try “remove duplicate lines”"
          onChange={event =>
            updateParam("q", event.target.value)
          }
        />
      </div>

      <div className="filters" aria-label="Tool categories">
        <button
          type="button"
          aria-pressed={!category}
          className={!category ? "chip selected" : "chip"}
          onClick={() => updateParam("category", "")}
        >
          All tools
        </button>

        {availableCategories.map(item => (
          <button
            key={item.id}
            type="button"
            aria-pressed={category?.id === item.id}
            className={
              category?.id === item.id
                ? "chip selected"
                : "chip"
            }
            onClick={() =>
              updateParam("category", item.id)
            }
          >
            {item.shortName}
          </button>
        ))}
      </div>

      <p className="result-count" aria-live="polite">
        {results.length}{" "}
        {results.length === 1 ? "tool" : "tools"} found
      </p>

      <ToolGrid items={results} />
    </section>
  );
}