function Rosette() {
  return (
    <>
      {[13, 9, 6, 4].map((count, ring) => (
        <g key={count} transform={`rotate(${ring * 16}) scale(${0.63 ** ring})`}>
          {Array.from({ length: count }, (_, i) => (
            <g key={i} transform={`rotate(${360 * i / count})`}>
              <path d="M-8 -24 Q-17 -39 1 -55 Q4 -47 9 -42 Q16 -32 8 -21 Q2 -13 -8 -24Z" fill="var(--paper)" />
              <path d="M1 -51 C-5 -39 6 -35 5 -24 M0 -45 Q3 -39 7 -36 M-6 -28 Q-8 -35 -5 -41" strokeWidth=".85" />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

function Bloom() {
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`rotate(${36 * i + 8})`}>
          <path d="M-3 -10 C-11 -24 -22 -43 -10 -50 Q-5 -54 -1 -51 Q4 -56 10 -51 Q21 -45 13 -31 Q6 -18 3 -10Z" fill="var(--paper)" />
          <path d="M0 -12 Q-6 -34 -2 -47 M3 -17 Q14 -42 6 -46 M-6 -24 Q-13 -39 -9 -45 M2 -33 Q4 -43 2 -48" strokeWidth=".85" />
        </g>
      ))}
      <circle r="11" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 30})`} d="M0 -8l1 3" />
      ))}
      <circle r="2" />
    </>
  );
}

function Ripples() {
  return (
    <g transform="rotate(-9)">
      <path d="M5 -47 C5 -34 -10 -25 -10 -14 A14 14 0 0 0 18 -14 C18 -26 7 -35 5 -47Z" />
      <path d="M-5 -12 Q-4 -6 3 -5 M-6 -16l1 -3 M11 -24q6 12 0 15" />
      <ellipse cy="19" rx="54" ry="20" />
      <ellipse cy="18" rx="39" ry="14" />
      <ellipse cy="17" rx="23" ry="8" />
      <ellipse cy="16" rx="9" ry="3" />
      <path d="M-41 23Q-33 32 -8 33M8 44Q29 43 43 36M-54 9Q-46 1 -25 -3M13 8Q29 10 30 16M-19 20Q-12 26 -1 26" />
    </g>
  );
}

export function DesignSketch({ id, className }: { id: string; className: string }) {
  const art = id === "Espiral" ? <Rosette /> : id === "Pliegues" ? <Bloom /> : id === "Anillos" ? <Ripples /> : null;
  if (!art) return null;
  return (
    <svg aria-hidden className={className} viewBox="-58 -58 116 116" fill="none" stroke="currentColor"
      strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {art}
    </svg>
  );
}
