import Topbar from "./Topbar";
import Close from "./Close";

/** A plain text page: privacy policy and terms. Server component. */
export default function LegalPage({ title, updated = "14 December 2026", children }) {
  return (
    <>
      <Topbar />
      <main>
        <article className="story">
          <div className="plate legal">
            <h1 className="sc-display">{title}</h1>
            <p className="legal__meta">
              Mindsheep Marketing Australia, ABN 45 259 517 871. Last updated {updated}.
            </p>
            {children}
          </div>
        </article>
        <Close cta={null} />
      </main>
    </>
  );
}
