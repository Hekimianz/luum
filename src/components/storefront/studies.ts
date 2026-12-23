import type { Design } from "@/features/catalog/catalog";
import { filament } from "@/features/catalog/materials";
import folds from "./images/tones/folds.webp";
import rings from "./images/tones/rings.webp";
import spiral from "./images/tones/spiral.webp";
import spiralBrown from "./images/tones/spiral-earth-brown.webp";
import spiralNavy from "./images/tones/spiral-navy-blue.webp";
import spiralBlack from "./images/tones/spiral-black.webp";
import foldsBeige from "./images/tones/folds-beige.webp";
import foldsNavy from "./images/tones/folds-navy-blue.webp";
import foldsBlack from "./images/tones/folds-black.webp";
import ringsBeige from "./images/tones/rings-beige.webp";
import ringsBrown from "./images/tones/rings-earth-brown.webp";
import ringsBlack from "./images/tones/rings-black.webp";

type ColorId = (typeof filament.colors)[number]["id"];

export const toneStudy = {
  title: "Espiral",
  previewCentavos: 59000,
  summary: "Relieves diagonales que giran desde la base hasta el borde.",
  images: { beige: spiral, "earth-brown": spiralBrown, "navy-blue": spiralNavy, black: spiralBlack },
  alt: "Maceta redondeada con relieves que giran en diagonal",
  color: "beige",
  note: "Las hojas de una roseta crecen alrededor de un centro. Tomamos ese giro y lo llevamos de la base al borde de la maceta. La luz dibuja una curva distinta en cada relieve.",
} as const;

const studies = [
  toneStudy,
  {
    title: "Pliegues",
    previewCentavos: 45000,
    summary: "Un borde ondulado que se prolonga en pliegues verticales.",
    images: { beige: foldsBeige, "earth-brown": folds, "navy-blue": foldsNavy, black: foldsBlack },
    alt: "Maceta cilíndrica de contorno ondulado",
    color: "earth-brown",
    note: "Vista desde arriba, la boca de la maceta recuerda el contorno de una flor. De frente, los pétalos se convierten en pliegues que bajan en línea recta hasta la base.",
  },
  {
    title: "Anillos",
    previewCentavos: 52000,
    summary: "Tres anillos redondeados dan forma a una pieza baja y ancha.",
    images: { beige: ringsBeige, "earth-brown": ringsBrown, "navy-blue": rings, black: ringsBlack },
    alt: "Maceta baja y ancha formada por tres anillos redondeados",
    color: "navy-blue",
    note: "Una gota cae y los círculos se abren en el agua. Imaginamos esas ondas una sobre otra, con una línea de sombra entre cada par de anillos.",
  },
] satisfies {
  title: string;
  previewCentavos: number;
  summary: string;
  images: Record<ColorId, typeof spiral>;
  alt: string;
  color: ColorId;
  note: string;
}[];

function buildStudies(shop: boolean): Design[] {
  return studies.map(({ title, summary, note, images, alt, color, previewCentavos }) => ({
    id: title,
    title,
    summary,
    note,
    collection: null,
    // Keep the original editorial cover first, regardless of swatch order.
    options: filament.colors
      .map((tone) => ({
        tone,
        image: images[tone.id],
        alt,
        price: shop ? previewCentavos : null,
        size: null,
      }))
      .sort((a, b) => Number(b.tone.id === color) - Number(a.tone.id === color)),
  }));
}

export const concepts = buildStudies(false);
export const shopPreview = buildStudies(true);
