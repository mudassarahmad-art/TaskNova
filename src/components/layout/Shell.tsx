import { useEffect, useState } from "react";

import {
  Link,
  NavLink,
  Outlet,
  useLocation
} from "react-router-dom";

import {
  Menu,
  X,
  Zap,
  ShieldCheck
} from "lucide-react";

import { useWorkspace } from "../../hooks/useWorkspace";

const navigation = [
  { name: "Home", path: "/" },
  { name: "Explore", path: "/explore" },
  { name: "Missions", path: "/missions" },
  { name: "My Space", path: "/my-space" },
  { name: "About", path: "/about" }
];

export default function Shell() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { pathname } = useLocation();

  const { state, storageAvailable } = useWorkspace();

  useEffect(() => {
    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }, [pathname]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link
            className="brand"
            to="/"
            aria-label="TaskNova home"
          >
            <img
              src="/favicon.svg"
              width="39"
              height="39"
              alt=""
            />

            <span>
              Task<span className="brand-accent">Nova</span>
            </span>
          </Link>

          <nav
            id="main-navigation"
            aria-label="Main navigation"
            className={menuOpen ? "nav open" : "nav"}
          >
            {navigation.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            {state.rewardsEnabled && (
              <Link to="/missions" className="xp-pill">
                <Zap size={16} />
                {state.xp} XP
              </Link>
            )}

            <button
              type="button"
              className="icon-button mobile-menu"
              aria-label={
                menuOpen ? "Close navigation" : "Open navigation"
              }
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
              onClick={() => setMenuOpen(value => !value)}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {!storageAvailable && (
        <div className="container notice" role="status">
          Browser storage is unavailable. Your workspace will
          last for this session only.
        </div>
      )}

      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <Link to="/" className="brand">
              <img
                src="/favicon.svg"
                width="32"
                height="32"
                alt=""
              />
              TaskNova
            </Link>

            <p>
              Turn everyday digital problems into completed
              missions.
            </p>
          </div>

          <div className="footer-links">
            <Link to="/explore">Explore tools</Link>
            <Link to="/about">About</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>

          <div className="privacy-label">
            <ShieldCheck size={17} />
            Browser-based processing
          </div>
        </div>
      </footer>
    </>
  );
}