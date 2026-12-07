import { Link } from "@tanstack/react-router";
import { COMPANY, NAV } from "@/lib/site";

const YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="relative z-10 shrink-0 border-t border-line/60 bg-canvas/50 backdrop-blur-sm">
      <div className="flex w-full flex-col gap-3 px-5 py-4 sm:px-8 lg:px-10 xl:px-14">
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
          <span className="text-line" aria-hidden>
            |
          </span>
          <Link to="/company" className="hover:text-fg">
            Company
          </Link>
          <Link to="/terms" className="hover:text-fg">
            Terms
          </Link>
          <Link to="/privacy" className="hover:text-fg">
            Privacy
          </Link>
          <a href={`mailto:${COMPANY.email}`} className="hover:text-fg">
            Contact
          </a>
        </nav>
        <p className="text-[11px] text-subtle">
          © {YEAR} {COMPANY.name}
          <span className="mx-2 text-line">·</span>
          <span className="text-accent">{COMPANY.subtitle}</span>
          <span className="mx-2 text-line">·</span>
          Scoped AI &amp; process automation for operators
        </p>
      </div>
    </footer>
  );
}
