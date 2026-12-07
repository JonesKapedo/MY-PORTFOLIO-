import { useCallback, useEffect, useRef, useState } from "react";
import { GearSystem } from "@/components/gear-system";
import { cn } from "@/lib/utils";

/**
 * Multi-layer CSS perspective mark:
 * - pointer tilt on the whole plane
 * - glow / depth / gears at different translateZ (parallax)
 */
export function InteractiveGear({
  className,
}: {
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  const onMove = useCallback((e: React.PointerEvent) => {
    if (reduced.current || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({
      x: +(py * -18).toFixed(2),
      y: +(px * 20).toFixed(2),
    });
  }, []);

  const onLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
  }, []);

  return (
    <div
      ref={ref}
      className={cn("gear-3d-stage", className)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-hidden
      style={{
        perspective: "900px",
        perspectiveOrigin: "50% 45%",
      }}
    >
      <div
        className="gear-3d-plane"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 0.35s ease-out",
        }}
      >
        <div
          className="gear-layer gear-layer-glow"
          style={{ transform: "translateZ(-40px)" }}
        />
        <div
          className="gear-layer gear-layer-floor"
          style={{ transform: "translateZ(-18px) rotateX(68deg)" }}
        />
        <div
          className="gear-layer gear-layer-mark"
          style={{
            transform: "translateZ(12px)",
            filter:
              "drop-shadow(0 18px 28px rgba(0,0,0,0.55)) drop-shadow(0 4px 8px rgba(0,0,0,0.35))",
          }}
        >
          <GearSystem className="gear-atmosphere-mark h-auto w-full" />
        </div>
        <div
          className="gear-layer gear-layer-rim"
          style={{ transform: "translateZ(28px)" }}
        />
      </div>
    </div>
  );
}
