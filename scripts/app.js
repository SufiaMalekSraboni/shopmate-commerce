// scripts/generate-product-images.mjs
import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "apps/storefront/public/products");
const force = process.argv.includes("--force");

const products = [
  ["KS-OBS-01", "headphones", "#475569"],
  ["KS-OBS-SLV", "headphones", "#c3c9d2"],
  ["VA-STORM-M", "jacket", "#1e2f57"],
  ["MX-KEY-RGB", "keyboard", "#3b3f46"],
  ["EDC-SLING-8L", "sling", "#1f2228"],
  ["ZN-DESK-BAM", "desk", "#c99a5b"],
  ["AERO-RUN-BLK", "sneakers", "#1f2228"],
  ["AERO-RUN-CBL", "sneakers", "#1f4fd1"],
  ["TS-FLASK-32", "flask", "#64748b"],
  ["HB-LIGHT-4K", "lamp", "#26282c"],
];

function mix(hex, target, amount) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${channels.map((c) => Math.round(c + (target - c) * amount)).join(",")})`;
}

function keys(light) {
  let out = "";
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      if (row === 4 && col > 4 && col < 10) continue;
      const width = row === 4 && col === 4 ? 326 : 46;
      out += `<rect x="${213 + col * 56}" y="${464 + row * 56}" width="${width}" height="46" rx="9" fill="${light}"/>`;
    }
  }
  return out;
}

const shapes = {
  headphones: (d) => `
    <path d="M335 660V560a265 265 0 0 1 530 0v100" fill="none" stroke="url(#body)" stroke-width="54"/>
    <rect x="375" y="620" width="60" height="210" rx="28" fill="${d}"/>
    <rect x="765" y="620" width="60" height="210" rx="28" fill="${d}"/>
    <rect x="265" y="595" width="135" height="260" rx="62" fill="url(#body)"/>
    <rect x="800" y="595" width="135" height="260" rx="62" fill="url(#body)"/>`,
  jacket: (d, l) => `
    <path d="M470 300L600 360 730 300 860 370 960 760 850 800 800 580 810 920H390L400 580 350 800 240 760 340 370Z" fill="url(#body)"/>
    <path d="M470 300Q600 180 730 300L600 390Z" fill="${d}"/>
    <path d="M600 390V920M450 700l80 90M750 700l-80 90" fill="none" stroke="${l}" stroke-width="9" stroke-linecap="round"/>`,
  keyboard: (d, l) => `
    <rect x="180" y="438" width="840" height="350" rx="36" fill="${d}"/>
    <rect x="180" y="430" width="840" height="340" rx="36" fill="url(#body)"/>${keys(l)}`,
  sling: (d, l) => `
    <path d="M380 560C290 190 910 190 820 560" fill="none" stroke="${d}" stroke-width="42"/>
    <rect x="310" y="480" width="580" height="370" rx="115" fill="url(#body)"/>
    <rect x="385" y="640" width="430" height="155" rx="52" fill="${d}"/>
    <path d="M410 575H790M440 675H760" stroke="${l}" stroke-width="9" stroke-linecap="round"/>`,
  desk: (d) => `
    <path d="M322 510V850M878 510V850" stroke="#30343b" stroke-width="46"/>
    <path d="M240 855H404M796 855H960" stroke="#30343b" stroke-width="30" stroke-linecap="round"/>
    <rect x="190" y="490" width="820" height="30" rx="10" fill="${d}"/>
    <rect x="190" y="460" width="820" height="44" rx="14" fill="url(#body)"/>
    <rect x="740" y="520" width="90" height="22" rx="8" fill="#30343b"/>`,
  sneakers: (d, l) => `
    <path d="M250 750L270 490Q345 550 420 495L520 420Q640 555 780 605 960 640 965 750Z" fill="url(#body)"/>
    <path d="M270 490Q345 550 420 495L450 473 465 750H250Z" fill="${d}"/>
    <path d="M500 505l65-42M550 550l62-44M605 588l58-44M660 620l50-40" stroke="#f1f5f9" stroke-width="15" stroke-linecap="round"/>
    <path d="M500 700Q640 720 720 640" fill="none" stroke="${l}" stroke-width="20" stroke-linecap="round"/>
    <rect x="235" y="735" width="745" height="72" rx="36" fill="#f8fafc"/>
    <path d="M270 792H945" stroke="${d}" stroke-width="14" stroke-linecap="round"/>`,
  flask: (d, l) => `
    <rect x="515" y="340" width="170" height="100" fill="${d}"/>
    <rect x="495" y="250" width="210" height="110" rx="26" fill="#30343b"/>
    <rect x="460" y="400" width="280" height="530" rx="58" fill="url(#body)"/>
    <rect x="500" y="455" width="24" height="410" rx="12" fill="${l}" opacity=".6"/>`,
  lamp: (d) => `
    <path d="M590 455L850 520 930 850H500Z" fill="#fde68a" opacity=".55"/>
    <path d="M480 870L400 600 660 370" fill="none" stroke="url(#body)" stroke-width="30" stroke-linejoin="round"/>
    <circle cx="400" cy="600" r="30" fill="${d}"/>
    <path d="M650 330L850 440 850 525 580 455Z" fill="url(#body)"/>
    <ellipse cx="480" cy="885" rx="165" ry="34" fill="${d}"/>`,
};

function render(kind, color) {
  const dark = mix(color, 0, 0.38);
  const light = mix(color, 255, 0.32);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
    <defs>
      <linearGradient id="bg" x2="0" y2="1"><stop stop-color="#f5f7fc"/><stop offset="1" stop-color="#cbd3e4"/></linearGradient>
      <linearGradient id="body" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <radialGradient id="shadow"><stop stop-color="#1e293b" stop-opacity=".38"/><stop offset="1" stop-color="#1e293b" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1200" height="1200" fill="url(#bg)"/>
    <ellipse cx="600" cy="925" rx="430" ry="65" fill="url(#shadow)"/>
    ${shapes[kind](dark, light)}
  </svg>`;
}

await mkdir(outDir, { recursive: true });

for (const [sku, kind, color] of products) {
  const file = path.join(outDir, `${sku.toLowerCase()}.webp`);
  const exists = await access(file).then(() => true, () => false);
  if (exists && !force) {
    console.log(`kept     ${path.relative(root, file)}`);
    continue;
  }
  await sharp(Buffer.from(render(kind, color))).webp({ quality: 88 }).toFile(file);
  console.log(`created  ${path.relative(root, file)}`);
}