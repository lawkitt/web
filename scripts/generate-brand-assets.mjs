// Deterministic technical exports from the user-supplied brand assets.
import { folios } from "./folios.mjs";

import sharp from "sharp";
import { readFile, mkdir, writeFile } from "node:fs/promises";
await mkdir("public/social", { recursive: true });
await writeFile("public/folios.svg", folios);
await sharp("logo-black-bg.png")
  .resize(32, 32)
  .png()
  .toFile("public/favicon-32x32.png");
await sharp("logo-black-bg.png")
  .resize(180, 180)
  .png()
  .toFile("public/apple-touch-icon.png");
const wordmark = (await readFile("lawkitt-white-vector.svg", "utf8"))
  .replace(/<\?xml[^>]*>/g, "")
  .replace(
    /<svg[^>]*>/,
    '<svg x="513" y="76" width="174" height="47" viewBox="0 0 954 256">',
  );
const escapeXml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
for (const [name, title, subtitle, label] of [
  ["lawkitt", "Free, open-source tools", "for legal work.", "lawkitt.com"],
  [
    "mdoc",
    "Give AI the facts.",
    "Leave the names out.",
    "mdoc   ·   Mac and Windows",
  ],
]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><radialGradient id="glow"><stop stop-color="#1e2d50"/><stop offset="1" stop-color="#090b10"/></radialGradient></defs>
  <rect width="1200" height="630" fill="#090b10"/>
  <ellipse cx="600" cy="470" rx="720" ry="440" fill="url(#glow)"/>
  ${folios.replace("<svg ", '<svg x="-90" y="46" width="1380" height="630" ')}
  ${wordmark}
  <g text-anchor="middle">
   <text x="600" y="290" fill="#f5f6fb" font-family="Arial, sans-serif" font-size="78" letter-spacing="-3">${escapeXml(title)}</text>
   <text x="600" y="390" fill="#aabfff" font-family="Georgia, serif" font-size="86" font-style="italic" letter-spacing="-3">${escapeXml(subtitle)}</text>
   <text x="600" y="528" fill="#ccd4e3" font-family="Arial, sans-serif" font-size="28">${escapeXml(label)}</text>
  </g>
</svg>`;
  await writeFile(`public/social/${name}.svg`, svg);
  await sharp(Buffer.from(svg)).png().toFile(`public/social/${name}.png`);
}
console.log("Exported Lawkitt icons and social cards.");
