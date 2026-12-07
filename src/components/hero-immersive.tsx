import { cn } from "@/lib/utils";

/** Soft, lively hero visual — replaces gear assembly. */
export function HeroImmersive({ className }: { className?: string }) {
  return (
    <div className={cn("hero-immersive", className)} aria-hidden>
      <div className="hero-immersive-glow" />
      <div className="hero-immersive-core">
        <p className="hero-immersive-kicker">AI &amp; Automation</p>
        <p className="hero-immersive-title">Systems that remove manual work</p>
        <div className="hero-immersive-meta">
          <span className="hero-immersive-chip">WhatsApp</span>
          <span className="hero-immersive-chip">Pipelines</span>
          <span className="hero-immersive-chip">Ops data</span>
        </div>
      </div>
    </div>
  );
}
