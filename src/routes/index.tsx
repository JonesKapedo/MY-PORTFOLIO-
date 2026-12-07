import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { InteractiveGear } from "@/components/interactive-gear";
import { FunnelClose, PageFrame } from "@/components/page-frame";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { tactileClick } from "@/lib/tactile";
import {
  COMPANY,
  ENGAGEMENT_STEPS,
  PROJECTS,
} from "@/lib/site";

export const Route = createFileRoute("/")({
  component: IntroPage,
  head: () => ({
    meta: [
      {
        title: `AI & Automation for operators — ${COMPANY.name}`,
      },
      {
        name: "description",
        content:
          "Scoped AI and process automation for growing operators. Clear proposals, controlled delivery, measurable outcomes. GREAT TURBINEZ.",
      },
    ],
  }),
});

const METRICS = [
  { value: "−6 days", label: "Month-end close" },
  { value: "On-call", label: "Night desk load" },
  { value: "↓ Waste", label: "First season" },
] as const;

const PATHS = [
  {
    step: "01",
    title: "Name the operational problem",
    body: "WhatsApp overload, lost enquiries, repeated data entry, and slow reporting.",
    to: "/concerns" as const,
    cta: "Browse problems",
  },
  {
    step: "02",
    title: "Review automation services",
    body: "Delivery model, scope boundaries, and indicative investment ranges.",
    to: "/services" as const,
    cta: "View services",
  },
  {
    step: "03",
    title: "See installed results",
    body: "Selected engagements: situation, solution, and observed outcomes.",
    to: "/work" as const,
    cta: "View work",
  },
] as const;

const CHAPTERS = [
  { href: "#problem", label: "01 Challenge" },
  { href: "#paths", label: "02 Paths" },
  { href: "#method", label: "03 Engagement" },
  { href: "#proof", label: "04 Results" },
  { href: "#ask", label: "05 Brief" },
] as const;

function IntroPage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [chaptersOn, setChaptersOn] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? el.scrollTop / max : 0);
      setChaptersOn(el.scrollTop > 80);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <PageFrame
      ref={scrollRef}
      className="page-enter !overflow-x-hidden !overflow-y-auto overscroll-contain !py-0 pt-2 pb-10 sm:pt-4 sm:pb-12"
    >
      <div className="flex w-full min-w-0 max-w-full flex-col">
        {/* HERO — work first, brand second */}
        <section className="title-zone relative min-w-0 max-w-full border-b border-line/20 pb-10 pt-2 sm:pb-12 lg:pb-14">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <span className="hero-gold-rule" aria-hidden />
            <p className="type-label text-subtle">
              Accepting new engagements · response {COMPANY.responseSla}
            </p>
            <span className="hidden text-line sm:inline" aria-hidden>
              ·
            </span>
            <p className="type-label text-muted/80">{COMPANY.name}</p>
          </div>

          <div className="mt-8 grid min-w-0 items-center gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">
            <div className="min-w-0">
              <p className="type-label tracking-[0.22em] text-accent">
                AI &amp; Automation
              </p>
              <h1 className="type-display mt-3 max-w-xl text-[1.85rem] leading-[1.12] sm:text-4xl lg:text-[2.75rem]">
                Scoped automation that removes expensive manual work — one process at a time.
              </h1>
              <p className="type-body mt-5 max-w-lg text-base text-muted sm:text-lg">
                We design and implement high-ROI operational systems for growing
                businesses: WhatsApp, leads, data entry, reporting, and ops
                handoffs. Written proposal first. Deposit only after you approve.
              </p>

              <ul className="metric-rail metric-rail-3d mt-8 max-w-xl">
                {METRICS.map((m) => (
                  <li key={m.label} className="metric-item metric-item-3d">
                    <span className="metric-value">{m.value}</span>
                    <span className="metric-label">{m.label}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
                <Button
                  asChild
                  size="lg"
                  className="clip-corner w-full shadow-[var(--shadow-btn-accent)] sm:w-auto"
                >
                  <Link to="/brief" onClick={() => tactileClick()}>
                    Request a private brief
                    <ArrowRight className="size-4 opacity-80" />
                  </Link>
                </Button>
                <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
                  <Link
                    to="/services"
                    className="type-label text-subtle transition-colors hover:text-accent"
                  >
                    Services →
                  </Link>
                  <Link
                    to="/work"
                    className="type-label text-subtle transition-colors hover:text-accent"
                  >
                    Work →
                  </Link>
                  <Link
                    to="/concerns"
                    className="type-label text-subtle transition-colors hover:text-accent"
                  >
                    Problems →
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:max-w-none lg:justify-self-end">
              <InteractiveGear className="w-full" />
              <p className="mt-3 text-center text-[10px] tracking-[0.18em] text-subtle uppercase">
                Process systems · built for operators
              </p>
            </div>
          </div>
        </section>

        <div
          className={`chapter-sticky sticky top-0 z-30 -mx-4 max-w-[100vw] transition-opacity duration-300 sm:-mx-8 md:-mx-10 lg:-mx-12 xl:-mx-16 2xl:-mx-20 ${
            chaptersOn ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <div
            className="scroll-progress"
            style={{ transform: `scaleX(${progress})` }}
            aria-hidden
          />
          <nav
            className="flex gap-4 overflow-x-auto px-4 py-2.5 sm:gap-5 sm:px-8 md:px-10 lg:px-12 xl:px-16 2xl:px-20"
            aria-label="Sections"
          >
            {CHAPTERS.map((c) => (
              <a key={c.href} href={c.href} className="chapter-link shrink-0">
                {c.label}
              </a>
            ))}
          </nav>
        </div>

        <ScrollReveal
          as="section"
          id="problem"
          className="section-block grid min-w-0 max-w-full scroll-mt-12 gap-4 border-b border-line/35 sm:gap-5 lg:grid-cols-[minmax(0,0.26fr)_minmax(0,0.74fr)] lg:gap-8"
        >
          <div className="section-index-stage min-w-0">
            <span className="section-index section-index-3d">01</span>
            <p className="type-label mt-1 text-accent">Challenge</p>
          </div>
          <div className="min-w-0">
            <h2 className="type-display text-xl sm:text-2xl lg:text-[2.35rem]">
              Too much of the business still runs on manual work.
            </h2>
            <p className="type-body mt-3 max-w-2xl">
              The same WhatsApp replies. Enquiries that never become jobs. Data
              retyped between systems you already pay for. Performance visible
              only at month-end. These are operational costs — not culture. We
              address one process at a time, with a written proposal and deposit
              only after your approval.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal
          as="section"
          id="paths"
          className="section-block min-w-0 max-w-full scroll-mt-12 border-b border-line/35"
        >
          <div className="mb-5 flex min-w-0 flex-wrap items-end justify-between gap-3 sm:mb-6">
            <div className="section-index-stage min-w-0">
              <span className="section-index section-index-3d">02</span>
              <p className="type-label mt-1 text-accent">How to proceed</p>
              <h2 className="type-display mt-1.5 text-xl sm:text-2xl lg:text-3xl">
                Three clear entry points
              </h2>
            </div>
            <p className="type-label text-subtle">Each path ends in a private brief</p>
          </div>
          <div className="path-grid-3d stagger-children grid w-full min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PATHS.map((p) => (
              <Link
                key={p.step}
                to={p.to}
                onClick={() => tactileClick()}
                className="path-tile path-tile-3d group flex min-w-0 flex-col p-4 sm:p-5"
              >
                <span className="type-label text-accent">{p.step}</span>
                <h3 className="type-title mt-2 group-hover:text-accent">
                  {p.title}
                </h3>
                <p className="type-body mt-2 flex-1">{p.body}</p>
                <span className="type-label mt-5 inline-flex items-center gap-1.5 text-accent">
                  {p.cta}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal
          as="section"
          id="method"
          className="section-block min-w-0 max-w-full scroll-mt-12 border-b border-line/35"
        >
          <div className="mb-5 grid min-w-0 gap-3 sm:mb-6 lg:grid-cols-[minmax(0,0.26fr)_minmax(0,0.74fr)] lg:gap-8">
            <div className="section-index-stage">
              <span className="section-index section-index-3d">03</span>
              <p className="type-label mt-1 text-accent">Engagement model</p>
            </div>
            <h2 className="type-display text-xl sm:text-2xl lg:text-3xl">
              Brief · fit · proposal · deposit · build · handoff
            </h2>
          </div>
          <ol className="process-rail process-rail-3d">
            {ENGAGEMENT_STEPS.map((step, i) => (
              <li key={step} className="process-step process-step-3d">
                <span className="type-label text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-1 text-sm font-semibold tracking-tight">{step}</p>
              </li>
            ))}
          </ol>
          <p className="type-label mt-4 text-subtle">
            No deposit is requested until the written proposal is approved
          </p>
        </ScrollReveal>

        <ScrollReveal
          as="section"
          id="proof"
          className="section-block min-w-0 max-w-full scroll-mt-12 border-b border-line/35"
        >
          <div className="mb-5 flex min-w-0 flex-wrap items-end justify-between gap-3 sm:mb-6">
            <div className="section-index-stage min-w-0">
              <span className="section-index section-index-3d">04</span>
              <p className="type-label mt-1 text-accent">Selected results</p>
              <h2 className="type-display mt-1.5 text-xl sm:text-2xl lg:text-3xl">
                Outcomes delivered in the field
              </h2>
            </div>
            <Link to="/work" className="type-label text-accent hover:opacity-80">
              View full case file →
            </Link>
          </div>
          <div className="proof-grid-3d stagger-children grid w-full min-w-0 gap-3 sm:grid-cols-2">
            {PROJECTS.slice(0, 4).map((p) => (
              <article
                key={p.id}
                className="proof-tile proof-tile-3d min-w-0 px-4 py-4 sm:px-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={p.status === "Live" ? "live" : "default"}>
                    {p.status}
                  </Badge>
                  <span className="type-label text-subtle">{p.sector}</span>
                </div>
                <h3 className="mt-2 text-sm font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm font-medium text-accent">{p.outcome}</p>
              </article>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal
          as="section"
          id="ask"
          className="section-block min-w-0 max-w-full scroll-mt-12 !border-0"
        >
          <div className="section-index-stage mb-4 sm:mb-5">
            <span className="section-index section-index-3d">05</span>
            <p className="type-label mt-1 text-accent">Next step</p>
          </div>
          <div className="funnel-3d-stage min-w-0 max-w-full">
            <FunnelClose
              title="Begin with one high-value process"
              body={`Submit a private brief. We respond ${COMPANY.responseSla}. Implementation begins only after you approve written scope.`}
              primary={
                <Button
                  asChild
                  size="lg"
                  className="clip-corner w-full bg-accent-fg text-accent shadow-lg hover:bg-accent-fg/90 sm:w-auto"
                >
                  <Link to="/brief" onClick={() => tactileClick()}>
                    Request a private brief
                    <ArrowRight className="size-4 opacity-80" />
                  </Link>
                </Button>
              }
              secondary={
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="w-full text-accent-fg hover:bg-accent-fg/10 sm:w-auto"
                >
                  <Link to="/concerns">I have a specific operational issue</Link>
                </Button>
              }
            />
          </div>
        </ScrollReveal>
      </div>
    </PageFrame>
  );
}
