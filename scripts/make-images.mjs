// One-off image prep for speed (Dec 2026). Run: node scripts/make-images.mjs
// - Hero photos at 480 and 960 wide as plain .webp files, so Cloudflare can
//   cache them (/_next/image URLs have no extension and are not cached).
// - The sheep mark as a 60x60 PNG (the SVG wrapped a 45 KB embedded PNG).
// - The site icon at 64x64.
import sharp from "sharp";
import { statSync } from "node:fs";

const HERO = ["owner-exec-woman", "owner-coffee", "owner-shop", "owner-tradie"];
for (const name of HERO) {
  for (const w of [480, 960]) {
    const out = `public/people/hero/${name}-${w}.webp`;
    await sharp(`public/people/${name}.webp`).resize({ width: w, height: Math.round((w * 5) / 4), fit: "cover" }).webp({ quality: 72 }).toFile(out);
    console.log(out, statSync(out).size);
  }
}
await sharp("public/mindsheep-mark.svg", { density: 300 }).resize(60, 60).png({ compressionLevel: 9, palette: true }).toFile("public/mindsheep-mark.png");
console.log("public/mindsheep-mark.png", statSync("public/mindsheep-mark.png").size);
const icon = await sharp("app/icon.png").resize(64, 64).png({ compressionLevel: 9, palette: true }).toBuffer();
await sharp(icon).toFile("app/icon.png");
console.log("app/icon.png", statSync("app/icon.png").size);
