import {
  lazy,
  Suspense,
  useEffect
} from "react";

import {
  Route,
  Routes,
  useLocation
} from "react-router-dom";

import Shell from "./components/layout/Shell";

import Home from "./pages/Home";
import Explore from "./pages/Explore";

import {
  Missions,
  MySpace
} from "./pages/WorkspacePages";

import {
  About,
  Privacy,
  Terms,
  NotFound
} from "./pages/Information";

import { getTool } from "./data/tools";

const TextWorkspace = lazy(
  () => import("./tools/text/TextWorkspace")
);

const pageMetadata: Record<
  string,
  { title: string; description: string }
> = {
  "/": {
    title: "TaskNova — Your everyday digital workspace",
    description:
      "Discover free digital tools with local browser processing and optional productivity missions."
  },
  "/explore": {
    title: "Explore Free Digital Tools — TaskNova",
    description:
      "Find useful browser tools by category, name or the problem you need to solve."
  },
  "/missions": {
    title: "Productivity Missions — TaskNova",
    description:
      "Review local productivity challenges and your personal completion progress."
  },
  "/my-space": {
    title: "My Space — TaskNova",
    description:
      "Manage your favorite tools, recent activity and local preferences."
  },
  "/about": {
    title: "About TaskNova",
    description:
      "Learn about TaskNova's approach to useful digital workspaces and optional gamification."
  },
  "/privacy": {
    title: "Privacy — TaskNova",
    description:
      "Understand how TaskNova handles browser processing, local progress and downloads."
  },
  "/terms": {
    title: "Usage Terms — TaskNova",
    description:
      "Read the usage terms for TaskNova's browser utilities."
  }
};

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const match = pathname.match(/^\/tools\/([^/]+)$/);

    const tool = match ? getTool(match[1]) : undefined;

    const metadata = tool
      ? {
          title: `${tool.name} — Free Browser Tool | TaskNova`,
          description: `${tool.description} ${tool.guide}`
        }
      : pageMetadata[pathname];

    const title = metadata?.title ?? "Page not found — TaskNova";

    const description =
      metadata?.description ??
      "Find available tools in the TaskNova explorer.";

    document.title = title;

    function meta(
      attribute: "name" | "property",
      key: string,
      value: string
    ) {
      let element = document.head.querySelector<HTMLMetaElement>(
        `meta[${attribute}="${key}"]`
      );

      if (!element) {
        element = document.createElement("meta");

        element.setAttribute(attribute, key);

        document.head.appendChild(element);
      }

      element.content = value;
    }

    meta("name", "description", description);
    meta("property", "og:title", title);
    meta("property", "og:description", description);

    const privatePage =
      pathname === "/my-space" ||
      pathname === "/missions";

    meta(
      "name",
      "robots",
      metadata && !privatePage
        ? "index,follow"
        : "noindex,follow"
    );

    let canonical =
      document.head.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]'
      );

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";

      document.head.appendChild(canonical);
    }

    canonical.href = new URL(
      pathname,
      window.location.origin
    ).href;

    meta("property", "og:url", canonical.href);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <RouteMetadata />

      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />

          <Route path="explore" element={<Explore />} />

          <Route path="missions" element={<Missions />} />

          <Route path="my-space" element={<MySpace />} />

          <Route path="about" element={<About />} />

          <Route path="privacy" element={<Privacy />} />

          <Route path="terms" element={<Terms />} />

          <Route
            path="tools/:toolId"
            element={
              <Suspense
                fallback={
                  <div
                    className="container page"
                    role="status"
                  >
                    Opening workspace…
                  </div>
                }
              >
                <TextWorkspace />
              </Suspense>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}