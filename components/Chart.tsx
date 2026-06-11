import type { ChartPoint } from "@/lib/types";

// 의존성 없는 경량 SVG 라인 차트. (AI 생성 예시 추세 — 실제 시세 아님)
export default function Chart({ points }: { points: ChartPoint[] }) {
  if (!points || points.length < 2) {
    return <p style={{ color: "#777", fontSize: 13 }}>차트 데이터 확인 불가</p>;
  }
  const W = 820, H = 240, padX = 8, padY = 16;
  const xs = points.map((_, i) => i);
  const ys = points.map((p) => p.value);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const spanY = maxY - minY || 1;
  const px = (i: number) => padX + (i / (xs.length - 1)) * (W - padX * 2);
  const py = (v: number) => padY + (1 - (v - minY) / spanY) * (H - padY * 2);
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${px(i).toFixed(1)},${py(p.value).toFixed(1)}`).join(" ");
  const area = `${line} L${px(xs.length - 1).toFixed(1)},${H - padY} L${px(0).toFixed(1)},${H - padY} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label="AI 생성 예시 추세">
      <path d={area} fill="#ffbc0022" />
      <path d={line} fill="none" stroke="#ffbc00" strokeWidth={2.5} strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={px(i)} cy={py(p.value)} r={2.5} fill="#1a1a1a" />
      ))}
    </svg>
  );
}
