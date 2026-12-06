import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

type AnimatedTurbineProps = {
  className?: string;
  id?: string;
  decorative?: boolean;
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function useTabVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  return visible;
}

function useInView<T extends Element>(rootMargin = "100px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}

/**
 * Premium turbine mark — dual-speed spokes, soft bloom.
 * Animations pause when off-screen, tab hidden, or user prefers reduced motion.
 */
export function AnimatedTurbine({
  className,
  id = "turbine",
  decorative = true,
}: AnimatedTurbineProps) {
  const glowId = `${id}-glow`;
  const coreId = `${id}-core`;
  const bloomId = `${id}-bloom`;

  const reducedMotion = usePrefersReducedMotion();
  const tabVisible = useTabVisible();
  const { ref, inView } = useInView<SVGSVGElement>();
  const animate = !reducedMotion && tabVisible && inView;

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 200"
      className={cn("block text-accent", className)}
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? "presentation" : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : "GREAT TURBINEZ"}
      data-motion={animate ? "live" : "paused"}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#c9a227" stopOpacity="0.42" />
          <stop offset="45%" stopColor="#c9a227" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#050505" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={coreId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f0d56a" stopOpacity="1" />
          <stop offset="70%" stopColor="#c9a227" stopOpacity="1" />
          <stop offset="100%" stopColor="#8a6e12" stopOpacity="1" />
        </radialGradient>
        {/* Lighter bloom — only when animating */}
        {animate ? (
          <filter id={bloomId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        ) : null}
      </defs>

      <circle cx="100" cy="100" r="100" fill="#050505" />
      <circle cx="100" cy="100" r="100" fill={`url(#${glowId})`} />

      {/* Outer blade set */}
      <g
        className={animate ? "turbine-spin-slow" : undefined}
        style={animate ? undefined : { transformOrigin: "100px 100px" }}
        filter={animate ? `url(#${bloomId})` : undefined}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const r = (deg * Math.PI) / 180;
          return (
            <line
              key={`o-${deg}`}
              x1={100 + Math.cos(r) * 14}
              y1={100 + Math.sin(r) * 14}
              x2={100 + Math.cos(r) * 78}
              y2={100 + Math.sin(r) * 78}
              stroke="#c9a227"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.55"
            />
          );
        })}
      </g>

      {/* Inner blade set — counter */}
      <g className={animate ? "turbine-spin-slower" : undefined}>
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => {
          const r = (deg * Math.PI) / 180;
          return (
            <line
              key={`i-${deg}`}
              x1={100 + Math.cos(r) * 10}
              y1={100 + Math.sin(r) * 10}
              x2={100 + Math.cos(r) * 48}
              y2={100 + Math.sin(r) * 48}
              stroke="#c9a227"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.32"
            />
          );
        })}
      </g>

      <circle cx="100" cy="100" r="22" fill="#c9a227" opacity="0.1" />
      <circle
        className={animate ? "pulse-core" : undefined}
        cx="100"
        cy="100"
        r="8"
        fill={`url(#${coreId})`}
        filter={animate ? `url(#${bloomId})` : undefined}
      />
    </svg>
  );
}
