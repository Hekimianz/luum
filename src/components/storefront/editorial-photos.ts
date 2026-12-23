import type { ProductPhoto } from "@/features/catalog/catalog";
import spiralTexture from "./images/details/spiral-texture.webp";
import spiralInterior from "./images/details/spiral-interior.webp";
import foldsTexture from "./images/details/folds-texture.webp";
import foldsInterior from "./images/details/folds-interior.webp";
import ringsTexture from "./images/details/rings-texture.webp";
import ringsInterior from "./images/details/rings-interior.webp";

export type GalleryPhoto = ProductPhoto & { label: string };

const photos: Record<string, GalleryPhoto[]> = {
  Espiral: [
    { label: "Textura", image: spiralTexture, alt: "Detalle de los relieves diagonales junto al borde de Espiral" },
    { label: "Ambiente", image: spiralInterior, alt: "Espiral con un filodendro sobre una mesa de piedra" },
  ],
  Pliegues: [
    { label: "Textura", image: foldsTexture, alt: "Detalle de las capas en el borde ondulado de Pliegues" },
    { label: "Ambiente", image: foldsInterior, alt: "Pliegues con una peperomia en una repisa de madera" },
  ],
  Anillos: [
    { label: "Textura", image: ringsTexture, alt: "Detalle de las capas en el borde redondeado de Anillos" },
    { label: "Ambiente", image: ringsInterior, alt: "Anillos con un helecho junto a una ventana" },
  ],
};

export function editorialPhotos(id: string, finish: string) {
  return photos[id]?.map(({ image, label, alt }) => ({
    image, label: `${label} · ${finish}`, alt: `${alt} en tono ${finish}`,
  })) ?? [];
}
