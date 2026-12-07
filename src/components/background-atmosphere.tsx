import { useRouterState } from "@tanstack/react-router";

/**
 * Minimal global field — soft orbs only, no mesh / grain chrome.
 */
export function BackgroundAtmosphere() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isIntro = pathname === "/";

  return (
    <div
      className="bg"bg-atmosphere"}
      data-shell={isIntro ? "intro" : "inner"}
      aria-hidden
    >
      <div className="bg-canvas-base" />
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      <div className="bg-vignette" />
    </div>
  );
}
