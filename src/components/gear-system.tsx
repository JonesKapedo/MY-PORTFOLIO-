import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

function gearPath(
  cx: number,
  cy: number,
  teeth: number,
  outerR: number,
  pitchR: number,
  rootR: number,
  holeR: number,
  rotationOffset = 0,
): string {
  const pts: string[] = [];
  const twoPi = Math.PI * 2;
  const samples = 12;

  for (let t = 0; t < teeth; t++) {
    const base = (t / teeth) * twoPi + rotationOffset;
    const step = twoPi / teeth;
    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      const ang = base + u * step;
      let r: number;
      if (u < 0.24 || u > 0.76) {
        r = rootR;
      } else if (u < 0.34) {
        const k = (u - 0.24) / 0.1;
        const ease = k * k * (3 - 2 * k);
        r = rootR + (outerR - rootR) * ease;
      } else if (u <= 0.66) {
        r = outerR;
      } else {
        const k = (u - 0.66) / 0.1;
        const ease = k * k * (3 - 2 * k);
        r = outerR - (outerR - rootR) * ease;
      }
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      pts.push(`${t === 0 && s === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
    }
  }
  pts.push("Z");
  const hole: string[] = [];
  for (let i = 0; i <= 32; i++) {
    const ang = (i / 32) * twoPi;
    hole.push(
      `${i === 0 ? "M" : "L"}${(cx + Math.cos(ang) * holeR).toFixed(2)},${(cy + Math.sin(ang) * holeR).toFixed(2)}`,
    );
  }
  hole.push("Z");
  return `${pts.join(" ")} ${hole.reverse().join(" ")}`;
}

/** Closed drive-belt path that wraps the three gear outer radii. */
function beltPath(
  gears: { cx: number; cy: number; o: number }[],
  clearance = 4.5,
): string {
  // Order gears roughly left-to-right / convex hull for a clean loop
  const ordered = [...gears].sort((a, b) => a.cx - b.cx || a.cy - b.cy);
  // Build a rounded envelope by sampling outward normals around each gear in hull order
  // Simple approach: convex-style tangent loop using expanded radii
  const pts: { x: number; y: number }[] = [];
  const expanded = ordered.map((g) => ({ ...g, r: g.o + clearance }));

  // Walk around each gear in angular sectors that face outward from the cluster centroid
  const cx = expanded.reduce((s, g) => s + g.cx, 0) / expanded.length;
  const cy = expanded.reduce((s, g) => s + g.cy, 0) / expanded.length;

  // Sort gears by angle around centroid for a stable loop
  const byAngle = [...expanded].sort(
    (a, b) => Math.atan2(a.cy - cy, a.cx - cx) - Math.atan2(b.cy - cy, b.cx - cx),
  );

  for (let i = 0; i < byAngle.length; i++) {
    const g = byAngle[i];
    const prev = byAngle[(i - 1 + byAngle.length) % byAngle.length];
    const next = byAngle[(i + 1) % byAngle.length];

    const aPrev = Math.atan2(prev.cy - g.cy, prev.cx - g.cx);
    const aNext = Math.atan2(next.cy - g.cy, next.cx - g.cx);

    // External arc from previous tangent direction to next
    let start = aPrev + Math.PI / 2;
    let end = aNext - Math.PI / 2;
    // Normalize sweep to go the long outer way
    let sweep = end - start;
    while (sweep <= 0.15) sweep += Math.PI * 2;
    while (sweep > Math.PI * 2) sweep -= Math.PI * 2;
    // Prefer the outward arc
    const mid = start + sweep / 2;
    const midX = g.cx + Math.cos(mid) * g.r;
    const midY = g.cy + Math.sin(mid) * g.r;
    const distMid = (midX - cx) ** 2 + (midY - cy) ** 2;
    const altStart = aPrev - Math.PI / 2;
    let altSweep = aNext + Math.PI / 2 - altStart;
    while (altSweep <= 0.15) altSweep += Math.PI * 2;
    const altMid = altStart + altSweep / 2;
    const altX = g.cx + Math.cos(altMid) * g.r;
    const altY = g.cy + Math.sin(altMid) * g.r;
    const distAlt = (altX - cx) ** 2 + (altY - cy) ** 2;

    const useStart = distAlt > distMid ? altStart : start;
    const useSweep = distAlt > distMid ? altSweep : sweep;

    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const ang = useStart + (useSweep * s) / steps;
      pts.push({
        x: g.cx + Math.cos(ang) * g.r,
        y: g.cy + Math.sin(ang) * g.r,
      });
    }
  }

  if (pts.length < 3) return "";
  const d = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
  return `${d} Z`;
}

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

function useInView<T extends Element>(rootMargin = "120px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.02 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}

type GearSystemProps = { className?: string };

/**
 * Interlocking gears with a drive belt — barely-moving industrial mark.
 * Animation pauses when off-screen, tab hidden, or reduced-motion is preferred.
 */
export function GearSystem({ className }: GearSystemProps) {
  const reducedMotion = usePrefersReducedMotion();
  const tabVisible = useTabVisible();
  const { ref, inView } = useInView<SVGSVGElement>();

  const animate = !reducedMotion && tabVisible && inView;

  const module = 6.6;
  const addendum = module * 0.64;
  const dedendum = module * 0.84;
  const backlash = module * 0.2;

  const n1 = 16;
  const n2 = 12;
  const n3 = 10;

  const p1 = (module * n1) / 2;
  const p2 = (module * n2) / 2;
  const p3 = (module * n3) / 2;

  const o1 = p1 + addendum;
  const o2 = p2 + addendum;
  const o3 = p3 + addendum;
  const r1 = Math.max(p1 - dedendum, module * 2);
  const r2 = Math.max(p2 - dedendum, module * 1.85);
  const r3 = Math.max(p3 - dedendum, module * 1.65);

  const g1 = { cx: 172, cy: 174, n: n1, p: p1, o: o1, r: r1, hole: 14 };
  const a12 = (-28 * Math.PI) / 180;
  const a13 = a12 + 4 * ((2 * Math.PI) / n1);
  const d12 = p1 + p2 + backlash;
  const d13 = p1 + p3 + backlash;

  const g2 = {
    cx: g1.cx + Math.cos(a12) * d12,
    cy: g1.cy + Math.sin(a12) * d12,
    n: n2,
    p: p2,
    o: o2,
    r: r2,
    hole: 11,
  };
  const g3 = {
    cx: g1.cx + Math.cos(a13) * d13,
    cy: g1.cy + Math.sin(a13) * d13,
    n: n3,
    p: p3,
    o: o3,
    r: r3,
    hole: 9,
  };

  const phase1 = a12;
  const phase2 = a12 + Math.PI - Math.PI / n2;
  const phase3 = a13 + Math.PI - Math.PI / n3;

  // Barely moves — full rotation takes ~3 minutes on the primary gear
  const t1 = 180;
  const t2 = (t1 * n2) / n1;
  const t3 = (t1 * n3) / n1;

  const pad = 28;
  const minX = Math.min(g1.cx - o1, g2.cx - o2, g3.cx - o3) - pad;
  const minY = Math.min(g1.cy - o1, g2.cy - o2, g3.cy - o3) - pad;
  const maxX = Math.max(g1.cx + o1, g2.cx + o2, g3.cx + o3) + pad;
  const maxY = Math.max(g1.cy + o1, g2.cy + o2, g3.cy + o3) + pad;

  const path1 = gearPath(g1.cx, g1.cy, g1.n, g1.o, g1.p, g1.r, g1.hole, phase1);
  const path2 = gearPath(g2.cx, g2.cy, g2.n, g2.o, g2.p, g2.r, g2.hole, phase2);
  const path3 = gearPath(g3.cx, g3.cy, g3.n, g3.o, g3.p, g3.r, g3.hole, phase3);
  const belt = beltPath(
    [
      { cx: g1.cx, cy: g1.cy, o: g1.o },
      { cx: g2.cx, cy: g2.cy, o: g2.o },
      { cx: g3.cx, cy: g3.cy, o: g3.o },
    ],
    5.2,
  );

  return (
    <svg
      ref={ref}
      viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
      className={cn("block", className)}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Interlocking machined gears with drive belt"
      data-motion={animate ? "live" : "paused"}
    >
      <defs>
        <linearGradient id="g-gold-brush" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff6d0" />
          <stop offset="28%" stopColor="#a88820" />
          <stop offset="62%" stopColor="#8a7018" />
          <stop offset="100%" stopColor="#2a2208" />
        </linearGradient>
        <linearGradient id="g-steel-brush" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#8b8b94" />
          <stop offset="65%" stopColor="#52525b" />
          <stop offset="100%" stopColor="#18181b" />
        </linearGradient>
        <linearGradient id="g-green-brush" x1="0%" y1="5%" x2="100%" y2="95%">
          <stop offset="0%" stopColor="#dcfce7" />
          <stop offset="45%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#022c16" />
        </linearGradient>
        <linearGradient id="belt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3f3f46" />
          <stop offset="40%" stopColor="#71717a" />
          <stop offset="70%" stopColor="#27272a" />
          <stop offset="100%" stopColor="#18181b" />
        </linearGradient>
        <filter id="g-ao" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#000" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Drive belt — sits under the gears like an engine serpentine belt */}
      {belt ? (
        <g aria-hidden>
          <path
            d={belt}
            fill="none"
            stroke="url(#belt-grad)"
            strokeWidth="7.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d={belt}
            fill="none"
            stroke="#a1a1aa"
            strokeWidth="1.15"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity="0.35"
          />
          <path
            d={belt}
            fill="none"
            stroke="#09090b"
            strokeWidth="0.7"
            strokeDasharray="3.5 5.5"
            strokeLinejoin="round"
            opacity="0.55"
          />
        </g>
      ) : null}

      {/* GOLD */}
      <g filter="url(#g-ao)">
        <path
          d={path1}
          fill="url(#g-gold-brush)"
          fillRule="evenodd"
          stroke="#c9a227"
          strokeWidth="0.9"
          strokeOpacity="0.5"
        >
          {animate ? (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from={`0 ${g1.cx} ${g1.cy}`}
              to={`360 ${g1.cx} ${g1.cy}`}
              dur={`${t1}s`}
              repeatCount="indefinite"
            />
          ) : null}
        </path>
        <circle cx={g1.cx} cy={g1.cy} r={g1.p * 0.26} fill="#1a1508" stroke="#c9a227" strokeWidth="1.2" />
        <circle cx={g1.cx} cy={g1.cy} r={5.5} fill="#0a0802" />
        <circle cx={g1.cx} cy={g1.cy} r={2.4} fill="#f7ecc0" opacity="0.95" />
      </g>

      {/* STEEL */}
      <g filter="url(#g-ao)">
        <path
          d={path2}
          fill="url(#g-steel-brush)"
          fillRule="evenodd"
          stroke="#a1a1aa"
          strokeWidth="0.85"
          strokeOpacity="0.45"
        >
          {animate ? (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from={`0 ${g2.cx} ${g2.cy}`}
              to={`-360 ${g2.cx} ${g2.cy}`}
              dur={`${t2}s`}
              repeatCount="indefinite"
            />
          ) : null}
        </path>
        <circle cx={g2.cx} cy={g2.cy} r={g2.p * 0.24} fill="#09090b" stroke="#a1a1aa" strokeWidth="1.1" />
        <circle cx={g2.cx} cy={g2.cy} r={4.2} fill="#09090b" />
        <circle cx={g2.cx} cy={g2.cy} r={1.7} fill="#fafafa" opacity="0.95" />
      </g>

      {/* GREEN */}
      <g filter="url(#g-ao)">
        <path
          d={path3}
          fill="url(#g-green-brush)"
          fillRule="evenodd"
          stroke="#14532d"
          strokeWidth="0.8"
        >
          {animate ? (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from={`0 ${g3.cx} ${g3.cy}`}
              to={`-360 ${g3.cx} ${g3.cy}`}
              dur={`${t3}s`}
              repeatCount="indefinite"
            />
          ) : null}
        </path>
        <circle cx={g3.cx} cy={g3.cy} r={g3.p * 0.22} fill="#011a0d" stroke="#166534" strokeWidth="1.1" />
        <circle cx={g3.cx} cy={g3.cy} r={3.5} fill="#011a0d" />
        <circle cx={g3.cx} cy={g3.cy} r={1.4} fill="#bbf7d0" opacity="0.95" />
      </g>
    </svg>
  );
}
