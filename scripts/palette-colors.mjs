import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { filament } from "../src/features/catalog/materials.ts";

// This close-up has a continuous rim, with only studio paper above it.
// Find the first warm highlight or dark shoulder in each column.
function traceRim(data, width) {
  const edge = [];
  for (let x = 0; x < width; x++) {
    let y = 190;
    for (; y < 400; y++) {
      const i = 3 * (width * y + x);
      const red = data[i];
      if (red - data[i + 2] > 30 || red > 225 || red < 199) break;
    }
    assert(y < 400 && (!x || Math.abs(edge[x - 1] - y) <= 2), `Unexpected rim at x=${x}`);
    edge.push(y);
  }
  // Estimate subpixel coverage along the nearly horizontal lip. Use a
  // narrower neighborhood where the lip meets the sloping shoulders.
  return edge.map((y, x) => {
    const radius = Math.min(y < 255 ? 16 : 4, x, width - 1 - x);
    let sum = 0;
    for (let j = x - radius; j <= x + radius; j++) sum += edge[j];
    return sum / (2 * radius + 1);
  });
}

export async function buildPalette(root, output, check) {
  const { data, info } = await sharp(`${root}/spiral-palette.webp`).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  assert(width === 1254 && height === 1254 && channels === 3);
  const edge = traceRim(data, width);

  for (const { id, swatch } of filament.colors) {
    const rgb = Buffer.from(swatch.slice(1), "hex");
    const pixels = Buffer.from(data);
    const contrast = 0.15 + 10 / (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]);
    // The front of this study averages 167 in sRGB, with the main shadows
    // and highlights about 47 levels away. Match the catalog's face exposure.
    const anchor = id === "beige" ? 0.865 : 0.9;
    for (let x = 0; x < width; x++) {
      for (let y = Math.floor(edge[x]); y < height; y++) {
        const i = 3 * (y * width + x);
        const light = data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
        const exposure = Math.max(0.18, anchor + contrast * (light - 167) / 47);
        const coverage = Math.min(1, (y + 1 - edge[x]) / 1.6);
        for (let c = 0; c < 3; c++) {
          const value = rgb[c] * exposure;
          const lit = value < 230 ? value : 255 - 25 * Math.exp((230 - value) / 25);
          pixels[i + c] = Math.round(data[i + c] + coverage * (lit - data[i + c]));
        }
      }
    }
    const path = `${output}/palette-${id}.webp`;
    const image = sharp(pixels, { raw: { width, height, channels } });
    const encoded = await image.webp({ quality: 96, smartSubsample: true }).toBuffer();
    if (check) assert(encoded.equals(await readFile(path)), `Regenerate ${path}`);
    else await writeFile(path, encoded);
    console.log(path, width, height, encoded.length, "bytes");
  }
}
