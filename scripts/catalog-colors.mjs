import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { filament } from "../src/features/catalog/materials.ts";
import { buildPalette } from "./palette-colors.mjs";

const root = "src/components/storefront/images";
const output = `${root}/tones`;
const width = 1122;
const height = 1402;

// Traced on the original studies, in source pixels. The contact shadows
// under each foot and the cast shadows on the right stay outside the mask.
const studies = {
  spiral: {
    original: "beige",
    beige: `M313 435 C362 411 466 402 552 402 C660 402 755 411 795 435
      C824 458 854 482 871 505 C895 538 913 572 920 605
      C932 640 934 675 933 710 C933 750 924 790 907 830
      C894 858 880 887 854 915 C837 932 821 948 795 965
      Q769 988 745 989 Q724 1003 690 1002 Q677 1011 630 1008
      Q610 1018 566 1012 Q543 1021 513 1011 Q483 1019 461 1009
      Q430 1015 414 1004 Q383 1006 368 995 Q340 992 330 982
      Q311 978 296 965 C277 948 260 932 245 915
      C221 887 206 858 194 830 C177 790 169 750 169 710
      C168 675 173 640 186 605 C197 572 211 538 239 505
      C256 482 275 458 313 435Z`,
    path: `M320 433 C390 389 725 391 798 438
      C887 513 934 595 934 706 C934 830 862 925 763 978
      Q708 1009 551 1016 Q379 1017 315 975
      C225 903 168 812 168 701 C168 600 222 510 320 433Z`,
  },
  folds: {
    original: "earth-brown",
    beige: `M322 492 Q329 459 425 461 Q465 463 497 455
      Q562 440 625 455 Q654 462 691 461 Q798 457 799 491
      Q871 501 877 519 C889 555 887 622 888 706
      C887 825 881 899 859 925 Q847 936 794 941
      Q784 988 698 975 Q660 971 624 986
      Q565 1006 502 981 Q477 974 432 981 Q349 986 334 945
      Q270 941 258 923 C231 877 227 760 228 670
      Q227 557 244 516 Q254 500 322 492Z`,
    path: `M324 491 Q329 454 461 461 C498 460 524 435 624 455
      C670 468 789 441 798 490 Q873 499 878 516
      C892 558 890 775 885 843 Q878 938 843 939
      L797 944 Q791 984 706 977 Q657 969 625 988
      Q560 1005 500 982 Q477 973 426 981 Q345 987 334 945
      Q265 941 258 925 C215 853 224 557 244 516 Q252 500 324 491Z`,
  },
  rings: {
    original: "navy-blue",
    beige: `M189 568 C245 506 870 506 932 568
      Q1004 636 949 704 Q986 770 928 826 Q947 919 827 942
      C714 980 414 989 268 944 Q169 907 191 828
      Q132 771 169 706 Q118 639 189 568Z`,
    path: `M186 567 C248 505 871 505 935 567
      Q1001 635 945 714 Q986 763 925 824 Q949 925 838 946
      C726 989 384 989 265 947 Q168 909 195 824
      Q130 767 175 710 Q116 643 186 567Z`,
  },
};

function silhouette(path, inset) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="black"/>
    <path d="${path}" fill="white" stroke="black" stroke-width="${2 * inset}" stroke-linejoin="round"/>
  </svg>`;
  return sharp(Buffer.from(svg)).greyscale();
}

async function maskFor(path) {
  const matte = silhouette(path, 7);
  const inside = await matte.clone().blur(1).raw().toBuffer();
  const soft = await matte.blur(15).raw().toBuffer();
  return inside.map((alpha, p) => Math.round(alpha * Math.max(0, (soft[p] - 127) / 128)));
}

// A broad feather on Arena leaves a dark strip of the original filament.
// Follow the photographed edge closely and soften only the contact area.
async function beigeMask(path, data, name) {
  const matte = silhouette(path, 1);
  const edge = await matte.clone().blur(0.55).raw().toBuffer();
  const base = await matte.blur(4).raw().toBuffer();
  return edge.map((alpha, p) => {
    const y = Math.floor(p / width);
    const x = p % width;
    // Espiral has a warmer shoulder. Use the red-blue difference to
    // distinguish the last few filament pixels from the studio backdrop.
    if (name === "spiral" && y >= 435 && y <= 960) {
      const inward = x < width / 2 ? 1 : -1;
      if (edge[p + 5 * inward] && !edge[p - 5 * inward]) {
        const warmth = data[3 * p] - data[3 * p + 2];
        const coverage = Math.min(255, Math.max(0, (warmth - 42) * 26));
        const blend = Math.min(1, (y - 435) / 10, (960 - y) / 45);
        alpha += (coverage - alpha) * blend;
      }
    }
    const contact = Math.min(1, Math.max(0, (y - 875) / 80));
    return Math.round(alpha * (1 - contact + contact * Math.max(0, (base[p] - 127) / 128)));
  });
}

// Paired samples just inside and outside the actual Arena silhouettes.
// Checking only unmasked pixels would miss an overly conservative mask.
const edgeSamples = {
  spiral: [[173, 700, 165], [931, 700, 937], [897, 845, 905]],
  folds: [[231, 700, 224], [884, 700, 891], [881, 820, 889]],
  rings: [[151, 645, 141], [968, 645, 978], [959, 760, 968]],
};

function light(data, i) {
  return data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
}

// This front-facing area is inside the body of every study. Avoid the
// interior, rim, contact shadow and background when measuring exposure.
function measure(data) {
  const samples = [];
  const sum = [0, 0, 0];
  for (let y = 650; y < 914; y += 2) {
    for (let x = 275; x < 838; x += 2) {
      const i = (width * y + x) * 3;
      samples.push(light(data, i));
      for (let c = 0; c < 3; c++) sum[c] += data[i + c];
    }
  }
  samples.sort((a, b) => a - b);
  const mean = sum.map((v) => v / samples.length);
  const levels = [0.1, 0.5, 0.9].map((q) => samples[Math.floor(samples.length * q)]);
  return { mean, levels };
}

function grade(data, mask, rgb) {
  const result = Buffer.from(data);
  const { levels: [low, mid, high] } = measure(data);
  // Normalize the spread of light on the ribs while retaining local
  // highlights and a small contribution from the original reflected light.
  const center = (low + high) * 0.4 + mid * 0.2;
  const spread = (high - low) / 2;
  const neutral = light(rgb, 0);
  const contrast = 0.16 + 10 / neutral;
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue;
    const i = 3 * p;
    const l = light(data, i);
    const t = (l - center) / spread;
    const exposure = 0.9 + contrast * t;
    const shadow = Math.min(1, l / low);
    for (let c = 0; c < 3; c++) {
      const base = rgb[c] * Math.max(0.25, exposure);
      const value = base * Math.pow(shadow, 0.42) + Math.max(0, t) * 3;
      const lit = value < 232 ? value : 255 - 23 * Math.exp((232 - value) / 23);
      const mixed = 0.83 * lit + 0.17 * data[i + c];
      result[i + c] = Math.round(data[i + c] + (mixed - data[i + c]) * mask[p] / 255);
    }
  }
  // Anchor the average front face slightly below the swatch to allow
  // for relief shadows. Taper the correction at both ends of the range.
  const { mean } = measure(result);
  const offset = mean.map((value, c) => rgb[c] * 0.9 - value);
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue;
    for (let c = 0; c < 3; c++) {
      const i = p * 3 + c;
      const weight = Math.min(1, result[i] / 16, (255 - result[i]) / 16);
      const corrected = result[i] + weight * offset[c] * mask[p] / 255;
      result[i] = Math.round(Math.max(0, Math.min(255, corrected)));
    }
  }
  return result;
}

// The original highlights on Arena approach ivory. Compress only the light
// above the midtone anchor and bring its hue back toward the filament.
function softenArenaHighlights(data, mask, rgb) {
  const swatchLight = light(rgb, 0);
  const anchor = 0.9 * swatchLight;
  const range = swatchLight * 0.32;
  const result = Buffer.from(data);
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue;
    const i = p * 3;
    const brightness = light(data, i);
    const excess = brightness - anchor;
    if (excess <= 0) continue;

    const target = anchor + excess / (1 + excess / range);
    const tint = Math.min(1, excess / range);
    for (let c = 0; c < 3; c++) {
      const original = data[i + c] / brightness;
      const pigment = rgb[c] / swatchLight;
      const value = Math.min(255, target * (original + tint * (pigment - original)));
      result[i + c] = Math.round(data[i + c] + (value - data[i + c]) * mask[p] / 255);
    }
  }
  return result;
}

const check = process.argv.includes("--check");
if (!check) await mkdir(output, { recursive: true });
await buildPalette(root, output, check);

for (const [name, { original, path, beige }] of Object.entries(studies)) {
  const standardMask = await maskFor(path);
  for (const { id, swatch } of filament.colors) {
    const file = id === original ? `${name}.webp` : `${name}-${id}.webp`;
    const { data, info } = await sharp(`${root}/${file}`).raw().toBuffer({ resolveWithObject: true });
    assert(info.width === width && info.height === height && info.channels === 3, file);
    const mask = id === "beige" ? await beigeMask(beige, data, name) : standardMask;
    if (id === "beige") {
      for (const [inside, y, outside] of edgeSamples[name]) {
        assert(mask[y * width + inside] >= 240, `Uncorrected edge in ${file} at row ${y}`);
        assert.equal(mask[y * width + outside], 0, `Background spill in ${file} at row ${y}`);
      }
    }
    const rgb = Buffer.from(swatch.slice(1), "hex");
    const graded = grade(data, mask, rgb);
    const corrected = id === "beige" ? softenArenaHighlights(graded, mask, rgb) : graded;
    const destination = `${output}/${file}`;
    const encoded = check ? await readFile(destination)
      : await sharp(corrected, { raw: { width, height, channels: 3 } }).webp({ lossless: true }).toBuffer();
    const decoded = await sharp(encoded).raw().toBuffer();
    const shadowLimit = id === "beige" ? 0.9 * light(rgb, 0) : -1;
    for (let p = 0; p < mask.length; p++) {
      if (mask[p] && light(graded, 3 * p) > shadowLimit) continue;
      const reference = mask[p] ? graded : data;
      for (let i = 3 * p; i < 3 * p + 3; i++) {
        if (decoded[i] !== reference[i]) throw new Error(`Background or shadow changed in ${file} at pixel ${p}`);
      }
    }
    assert(decoded.equals(corrected), `Regenerate ${file}`);
    const { mean } = measure(graded);
    assert(mean.every((value, c) => Math.abs(value - 0.9 * rgb[c]) < 2), `Color drift in ${file}`);
    const final = measure(decoded);
    if (id === "beige") {
      const { levels } = final;
      assert(levels[2] <= 1.07 * light(rgb, 0), `Overbright Arena highlights in ${file}`);
    }
    if (!check) await writeFile(destination, encoded);
    console.log(file, "background unchanged, mean RGB", final.mean.map(Math.round));
  }
}
