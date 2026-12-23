import { concepts } from "./studies";

// The three studies use the same fine line weight, with a different
// rotational rhythm for the spiral, folded edge and concentric rings.
export function ReliefPattern({ id, list }: { id: string; list: boolean }) {
  const study = concepts.findIndex((entry) => entry.id === id);
  const position = list
    ? "w-[min(43cqw,12rem)] -right-[min(25cqw,7rem)] -top-2 md:w-[23cqw] md:-right-[16.5cqw] md:top-1/2 md:-translate-y-1/2"
    : "w-[27%] right-0 top-4 min-[380px]:w-[34%] md:w-[38%]";
  return (
    <svg
      aria-hidden
      viewBox="-150 -150 300 300"
      fill="none"
      stroke="currentColor"
      strokeWidth={list ? 0.95 : 1.6}
      className={`pointer-events-none absolute -z-10 text-forest/25 ${position}`}
    >
      {study === 1 ? Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 22.5})`}
          d="M0 -19 C-3 -53 -26 -108 -24 -126 C-22 -151 22 -151 24 -126 C26 -108 3 -53 0 -19 M0 -32 Q-23 -136 0 -136 Q23 -136 0 -32"
        />
      )) : study === 2 ? Array.from({ length: list ? 26 : 13 }, (_, i) => (
        <ellipse key={i} rx={142 - i * (list ? 4.5 : 9)} ry={112 - i * (list ? 3.5 : 7)} transform={`rotate(${-26 + i * 1.8})`} />
      )) : Array.from({ length: list ? 40 : 24 }, (_, i) => (
        <path key={i} transform={`rotate(${i * (list ? 9 : 15)})`} d="M-14 12 C-51 -16 -12 -143 67 -116 C153 -86 99 18 26 18 Q-1 18 -14 12" />
      ))}
    </svg>
  );
}
