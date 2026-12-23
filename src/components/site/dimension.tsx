import { useEffect, useRef } from "react";

const FLAKES = [6, 14, 22, 31, 40, 48, 57, 66, 74, 82, 11, 27, 44, 63, 78, 90, 18, 52];

export function DimensionField() {
  return (
    <div className="field" aria-hidden="true">
      {FLAKES.map((left, index) => (
        <span
          key={left}
          className="flake"
          style={{
            left: `${left}%`,
            animationDelay: `${-index * 1.4}s`,
            animationDuration: `${16 + (index % 5) * 3}s`,
            opacity: 0.18 + (index % 4) * 0.08,
          }}
        />
      ))}
    </div>
  );
}

export function PresenceTrace() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const svg = ref.current;
    if (!svg) return;
    const path = svg.querySelector("path");
    if (!path) return;

    const points: { x: number; y: number; t: number }[] = [];
    let raf = 0;

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      points.push({ x: event.clientX, y: event.clientY, t: performance.now() });
      if (points.length > 24) points.shift();
    };

    const tick = () => {
      const now = performance.now();
      while (points.length && now - points[0].t > 800) points.shift();
      path.setAttribute(
        "d",
        points.length < 2
          ? ""
          : points
              .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
              .join(" "),
      );
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <svg ref={ref} className="trace" aria-hidden="true">
      <path d="" />
    </svg>
  );
}
