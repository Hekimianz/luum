// Approximate listing colors. Availability belongs to individual variants.
export const filament = {
  manufacturer: "ELEGOO",
  material: "PLA",
  finish: "Matte",
  diameterMm: 1.75,
  toleranceMm: 0.02,
  nominalSpoolGrams: 1000,
  colors: [
    { id: "beige", name: "Arena", manufacturerName: "Beige", swatch: "#D9C5AA" },
    { id: "earth-brown", name: "Raíz", manufacturerName: "Marrón tierra", swatch: "#795747" },
    { id: "navy-blue", name: "Cenote", manufacturerName: "Azul marino", swatch: "#31405E" },
    { id: "black", name: "Obsidiana", manufacturerName: "Negro", swatch: "#202023" },
  ],
} as const;
