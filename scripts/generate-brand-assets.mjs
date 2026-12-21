// Deterministic technical exports from the user-supplied brand assets.
import sharp from "sharp";
import { readFile, mkdir, writeFile } from "node:fs/promises";
await mkdir("public/social", { recursive: true });
await sharp("logo-black-bg.png")
  .resize(32, 32)
  .png()
  .toFile("public/favicon-32x32.png");
await sharp("logo-black-bg.png")
  .resize(180, 180)
  .png()
  .toFile("public/apple-touch-icon.png");
const wordmark = (await readFile("lawkitt-white-vector.svg", "utf8"))
  .replace("#FFFFFF", "#171717")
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
  ["lawkitt", "Open-source tools", "for lawyers using AI.", "lawkitt.com"],
  [
    "mdoc",
    "Give AI the facts.",
    "Leave the names out.",
    "mdoc   ·   Mac and Windows",
  ],
]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="ground" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fbfbfb"/><stop offset="1" stop-color="#eff0f1"/></linearGradient>
    <g id="letter">
      <rect x="18" y="15" width="245" height="345" rx="5" fill="white" stroke="#dfdfe0" transform="rotate(5 120 170)"/>
      <rect width="245" height="345" rx="5" fill="white" stroke="#d8d8d9"/>
      <path stroke="#dfdfe0" stroke-width="6" stroke-dasharray="23 4 41 4 13 4" d="M26 74h193M26 90h193M26 106h168M26 165h193M26 181h174M26 237h193M26 253h178M26 269h193M26 285h146"/>
    </g>
  </defs>
  <rect width="1200" height="630" fill="url(#ground)"/>
  <g font-family="Arial, sans-serif" fill="#1f2225">
   <g transform="translate(-95 200) rotate(-12)">
    <use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="#letter"/><g text-anchor="end" font-size="16">
    <text x="218" y="45" font-weight="bold">Marsh &amp; Cole</text>
    <text x="218" y="141">Brightwater Foods</text><text x="218" y="216">Priya Raman</text>
    </g>
   </g>
   <g transform="translate(1050 148) rotate(12)">
    <use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="#letter"/><text x="27" y="45" font-size="16" font-weight="bold">Summary</text>
    <g fill="#1d4ed8" font-size="15" font-family="monospace"><text x="27" y="141">ORG_2</text><text x="27" y="216">PERSON_2</text></g>
   </g>
   ${wordmark}
   <g text-anchor="middle">
    <g font-size="76" font-weight="bold" letter-spacing="-3">
     <text x="600" y="292">${escapeXml(title)}</text>
     <text x="600" y="377">${escapeXml(subtitle)}</text>
    </g>
    <text x="600" y="510" fill="#5c5e62" font-size="28">${escapeXml(label)}</text>
   </g>
  </g>
</svg>`;
  await writeFile(`public/social/${name}.svg`, svg);
  await sharp(Buffer.from(svg)).png().toFile(`public/social/${name}.png`);
}
console.log("Exported Lawkitt icons and social cards.");
