/**
 * ScrollRoadmap — fixed left-rail scroll progress line
 *
 * Sits fixed on the left side of the viewport.
 * As you scroll: the teal snake path draws itself downward.
 * A pulsing lead dot rides the tip.
 */
import React, { useEffect, useRef } from 'react';
import './ScrollRoadmap.css';

// Path in a 0–20 wide × 0–100 tall viewBox.
// Snakes left/right within a narrow column.
const PATH_D = `
  M 10 0
  C 16 10, 4 20, 10 30
  C 16 40, 4 50, 10 60
  C 16 70, 4 80, 10 90
  L 10 100
`;

const ScrollRoadmap: React.FC = () => {
  const svgRef  = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef  = useRef<HTMLDivElement>(null);
  const rafRef  = useRef<number>(0);

  useEffect(() => {
    const path = pathRef.current;
    const svg  = svgRef.current;
    if (!path || !svg) return;

    const length = path.getTotalLength();
    path.style.strokeDasharray  = `${length}`;
    path.style.strokeDashoffset = `${length}`;

    const update = () => {
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const pct   = Math.min(scrollTop / maxScroll, 1);
      const drawn = length * pct;

      path.style.strokeDashoffset = `${length - drawn}`;

      // Move the lead dot
      if (dotRef.current) {
        const pt = path.getPointAtLength(Math.max(drawn - 0.5, 0));
        // SVG viewBox is 0-20 wide, 0-100 tall. Map to 36px wide, 100vh tall.
        const svgW  = svg.clientWidth  || 36;
        const svgH  = svg.clientHeight || window.innerHeight;
        const px = (pt.x / 20) * svgW;
        const py = (pt.y / 100) * svgH;
        dotRef.current.style.transform = `translate(${px}px, ${py}px)`;
        dotRef.current.style.opacity = drawn > 2 ? '1' : '0';
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="sr-rail" aria-hidden="true">
      <svg
        ref={svgRef}
        className="sr-svg"
        viewBox="0 0 20 100"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ghost — full future route, clearly visible */}
        <path
          d={PATH_D}
          fill="none"
          stroke="#006D77"
          strokeOpacity="0.22"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Animated drawn path — solid teal */}
        <path
          ref={pathRef}
          d={PATH_D}
          fill="none"
          stroke="#006D77"
          strokeOpacity="0.85"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Lead dot */}
      <div ref={dotRef} className="sr-dot" style={{ opacity: 0 }}>
        <div className="sr-dot__glow" />
        <div className="sr-dot__core" />
      </div>
    </div>
  );
};

export default ScrollRoadmap;

