import type { filament } from "@/features/catalog/materials";

const outlines = {
  round: "M11.8 1.5C15.4.7 18.9 2 20.5 5.5c1.4 2.9 2.8 5.6 2.1 9.1-.6 3.2-3.4 5.4-6.5 6.8-3.1 1.5-6.2 1-9.3-.1C3 20 1 16.8 1.6 12.7c.2-2.1.4-4.6 2-6.3 2.1-2.4 5-4.2 8.2-4.9Z",
  seed: "M19 1.6C22.8 3 23 9.5 20.6 14.5C18.4 19.2 12.5 23.7 7 22C2.1 20.5.5 15.9 2.4 11.6C4.8 6.3 13.7-.4 19 1.6Z",
  lobed: "M11 2.4C16.1-.9 21.4 2.5 21 7.6C20.8 10 23.9 11.6 23 15.3C22 19.5 18.3 19 16.2 21C12.7 24.3 8.2 23 6.2 20C4.7 18 1.4 18.3 1 14C.6 11.1 3 9.7 3 7.2C3 3.4 6.3 1.4 9.1 2.4Q10 2.9 11 2.4Z",
  pebble: "M1 12C1.6 6.6 5.2 3 10.4 3.4C15.4 3.8 22.3 6.1 23.2 11.7C24.2 17.6 18.2 20.1 13 20.7C7.7 21.3.1 19.8 1 12Z",
};

type Color = (typeof filament.colors)[number];
const shapes = {
  beige: "seed",
  "earth-brown": "lobed",
  "navy-blue": "pebble",
  black: "round",
} satisfies Record<Color["id"], keyof typeof outlines>;

export function OrganicDot({ tone, large = false }: { tone?: Color; large?: boolean }) {
  const outline = outlines[tone ? shapes[tone.id] : "round"];
  return (
    <svg
      aria-hidden
      className={large ? "mx-auto mb-3 w-full max-w-40" : "size-3 shrink-0"}
      viewBox={large ? "-1 -1 26 26" : "0 0 24 24"}
      fill={tone?.swatch ?? "currentColor"}
    >
      <path d={outline} />
      {large && (
        <g fill="none" stroke="var(--color-ivory)" strokeWidth="0.115" opacity="0.45">
          {[0.94, 0.89, 0.84].map((scale) => (
            <path key={scale} d={outline} transform={`translate(12 12) scale(${scale}) translate(-12 -12)`} />
          ))}
        </g>
      )}
    </svg>
  );
}
