import type { QuizGraphSpec } from "@/lib/db/schema";

const WIDTH = 420;
const HEIGHT = 260;
const PAD = { top: 14, right: 16, bottom: 42, left: 48 };

function ticks(max: number, step: number): number[] {
  const out: number[] = [];
  for (let v = 0; v <= max + 1e-9; v += step) {
    out.push(Number(v.toFixed(6)));
  }
  return out;
}

/** Plain SVG distance–time graph for quiz questions (no chart library needed). */
export function DistanceTimeGraph({ spec }: { spec: QuizGraphSpec }) {
  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const x = (v: number) => PAD.left + (v / spec.xMax) * plotW;
  const y = (v: number) => PAD.top + plotH - (v / spec.yMax) * plotH;

  const xTicks = ticks(spec.xMax, spec.xStep);
  const yTicks = ticks(spec.yMax, spec.yStep);
  const xLabelEvery = xTicks.length > 10 ? 2 : 1;
  const path = spec.points
    .map(([px, py], i) => `${i === 0 ? "M" : "L"}${x(px)},${y(py)}`)
    .join(" ");

  return (
    <figure className="rounded-2xl border border-white/10 bg-slate-950/80 p-3">
      <svg
        aria-label={`${spec.yLabel} against ${spec.xLabel}`}
        className="h-auto w-full max-w-xl"
        role="img"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        {xTicks.map((t) => (
          <line
            key={`gx-${t}`}
            stroke="rgba(148,163,184,0.18)"
            strokeWidth={1}
            x1={x(t)}
            x2={x(t)}
            y1={PAD.top}
            y2={PAD.top + plotH}
          />
        ))}
        {yTicks.map((t) => (
          <line
            key={`gy-${t}`}
            stroke="rgba(148,163,184,0.18)"
            strokeWidth={1}
            x1={PAD.left}
            x2={PAD.left + plotW}
            y1={y(t)}
            y2={y(t)}
          />
        ))}

        <line
          stroke="#94a3b8"
          strokeWidth={1.5}
          x1={PAD.left}
          x2={PAD.left + plotW}
          y1={PAD.top + plotH}
          y2={PAD.top + plotH}
        />
        <line
          stroke="#94a3b8"
          strokeWidth={1.5}
          x1={PAD.left}
          x2={PAD.left}
          y1={PAD.top}
          y2={PAD.top + plotH}
        />

        {xTicks.map((t, i) =>
          i % xLabelEvery === 0 ? (
            <text
              fill="#cbd5e1"
              fontSize={10}
              key={`lx-${t}`}
              textAnchor="middle"
              x={x(t)}
              y={PAD.top + plotH + 14}
            >
              {t}
            </text>
          ) : null
        )}
        {yTicks.map((t) => (
          <text
            dominantBaseline="middle"
            fill="#cbd5e1"
            fontSize={10}
            key={`ly-${t}`}
            textAnchor="end"
            x={PAD.left - 6}
            y={y(t)}
          >
            {t}
          </text>
        ))}

        <text
          fill="#e2e8f0"
          fontSize={11}
          fontWeight={600}
          textAnchor="middle"
          x={PAD.left + plotW / 2}
          y={HEIGHT - 6}
        >
          {spec.xLabel}
        </text>
        <text
          fill="#e2e8f0"
          fontSize={11}
          fontWeight={600}
          textAnchor="middle"
          transform={`translate(12 ${PAD.top + plotH / 2}) rotate(-90)`}
        >
          {spec.yLabel}
        </text>

        <path
          d={path}
          fill="none"
          stroke="#34d399"
          strokeLinejoin="round"
          strokeWidth={2.5}
        />
        {spec.points.map(([px, py]) => (
          <circle
            cx={x(px)}
            cy={y(py)}
            fill="#34d399"
            key={`pt-${px}-${py}`}
            r={3.5}
          />
        ))}
      </svg>
    </figure>
  );
}
