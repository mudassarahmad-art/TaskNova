import { Link } from "react-router-dom";

export function About() {
  return (
    <article className="container page prose-page">
      <div className="eyebrow">ABOUT TASKNOVA</div>

      <h1>Useful tools without unnecessary friction.</h1>

      <p>
        TaskNova is a browser-based digital workspace designed
        to make everyday tasks easier to complete.
      </p>

      <h2>Why missions?</h2>

      <p>
        A mission is simply a useful task with a clear result.
        Rewards acknowledge progress, but they never lock tools
        or require gameplay.
      </p>

      <h2>Built for accessibility</h2>

      <p>
        The design uses conventional controls alongside
        optional creative interactions. Keyboard access and
        reduced-motion preferences are part of the development
        requirements.
      </p>

      <Link to="/explore" className="button primary">
        Explore tools
      </Link>
    </article>
  );
}

export function Privacy() {
  return (
    <article className="container page prose-page">
      <div className="eyebrow">PRIVACY</div>

      <h1>Understand what stays on your device.</h1>

      <h2>Tool inputs</h2>

      <p>
        The current text tools process content inside the
        browser. Their implementation does not send pasted
        text to an external processing service.
      </p>

      <h2>Local browser storage</h2>

      <p>
        TaskNova saves tool identifiers, favorites, completion
        counts, reward settings and activity dates using
        browser storage. It does not save the text you paste
        into the tools.
      </p>

      <h2>Downloads and clipboard</h2>

      <p>
        Downloaded files are handled by your browser and
        operating system. Copied text may remain in your
        device's clipboard history.
      </p>

      <h2>Hosting</h2>

      <p>
        Loading the website requires a connection to its
        hosting provider. Hosting infrastructure may process
        standard network information such as your IP address.
      </p>

      <h2>Your controls</h2>

      <p>
        You can clear locally saved progress from My Space
        or through your browser's storage settings.
      </p>

      <Link to="/my-space" className="text-link">
        Manage local data
      </Link>
    </article>
  );
}

export function Terms() {
  return (
    <article className="container page prose-page">
      <div className="eyebrow">USAGE TERMS</div>

      <h1>Use TaskNova responsibly.</h1>

      <p>
        TaskNova provides browser-based utilities to assist
        with everyday work.
      </p>

      <h2>Review your results</h2>

      <p>
        Automated processing may produce unexpected results.
        Review your output and retain original copies of
        important information.
      </p>

      <h2>Your content</h2>

      <p>
        You are responsible for having permission to process
        the information you enter.
      </p>

      <h2>Availability</h2>

      <p>
        Tools and features may change. Local workspace
        information may be lost if browser storage is cleared.
      </p>
    </article>
  );
}

export function NotFound() {
  return (
    <div className="container page empty-state">
      <div className="eyebrow">404</div>

      <h1>This destination is not available.</h1>

      <p>
        Return to the explorer to find an available tool.
      </p>

      <Link to="/explore" className="button primary">
        Explore tools
      </Link>
    </div>
  );
}