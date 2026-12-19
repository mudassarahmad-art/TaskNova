import { useState } from "react";

import type { CSSProperties } from "react";

import { Link } from "react-router-dom";

import { categories, tools } from "../../data/tools";

const positions = [
  { x: 18, y: 31 },
  { x: 61, y: 12 },
  { x: 85, y: 47 },
  { x: 63, y: 82 },
  { x: 17, y: 73 }
];

export default function NovaOrbit() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="orbit" aria-label="TaskNova universe">
      <svg
        viewBox="0 0 480 480"
        className="orbit-lines"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orbit-gradient">
            <stop stopColor="#9c7bff" stopOpacity=".7" />
            <stop
              offset="1"
              stopColor="#4bd9f4"
              stopOpacity=".2"
            />
          </linearGradient>

          <radialGradient id="nova-light">
            <stop stopColor="#7860f8" stopOpacity=".32" />
            <stop
              offset="1"
              stopColor="#7860f8"
              stopOpacity="0"
            />
          </radialGradient>
        </defs>

        <circle
          cx="240"
          cy="240"
          r="220"
          fill="url(#nova-light)"
        />

        <g fill="none" stroke="url(#orbit-gradient)">
          <circle
            cx="240"
            cy="240"
            r="178"
            strokeDasharray="3 8"
          />

          <ellipse
            cx="240"
            cy="240"
            rx="220"
            ry="102"
            transform="rotate(-29 240 240)"
          />

          <ellipse
            cx="240"
            cy="240"
            rx="205"
            ry="121"
            transform="rotate(32 240 240)"
          />

          <circle
            cx="240"
            cy="240"
            r="99"
            opacity=".45"
          />
        </g>

        {positions.map((position, index) => (
          <line
            key={categories[index].id}
            x1="240"
            y1="240"
            x2={position.x * 4.8}
            y2={position.y * 4.8}
            stroke={categories[index].color}
            strokeWidth="1.5"
            opacity={
              active === categories[index].id ? ".85" : ".1"
            }
          />
        ))}

        {Array.from({ length: 30 }, (_, index) => (
          <circle
            key={index}
            cx={24 + ((index * 103) % 430)}
            cy={32 + ((index * 71) % 410)}
            r={index % 4 === 0 ? 1.6 : 0.8}
            fill="#e4eaff"
            opacity=".47"
          />
        ))}
      </svg>

      <Link to="/explore" className="nova-core">
        <img
          src="/favicon.svg"
          width="75"
          height="75"
          alt=""
        />

        <span>Explore</span>
      </Link>

      {categories.map((category, index) => {
        const Icon = category.icon;
        const position = positions[index];

        const available = tools.some(
          tool => String(tool.category) === category.id
        );

        if (!available) {
          return (
            <div
              key={category.id}
              aria-hidden="true"
              className="orbit-marker"
              style={
                {
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                  "--accent": category.color
                } as CSSProperties
              }
            />
          );
        }

        return (
          <Link
            key={category.id}
            className="planet"
            to={`/explore?category=${category.id}`}
            style={
              {
                left: `${position.x}%`,
                top: `${position.y}%`,
                "--accent": category.color
              } as CSSProperties
            }
            onMouseEnter={() => setActive(category.id)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(category.id)}
            onBlur={() => setActive(null)}
          >
            <span className="planet-icon">
              <Icon size={25} />
            </span>

            <span className="planet-label">
              {category.shortName}
            </span>
          </Link>
        );
      })}
    </div>
  );
}