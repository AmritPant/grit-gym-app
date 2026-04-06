const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

function iconSvg(size) {
  const cx = size / 2;
  const cy = size / 2;

  // Barbell proportions scaled to size
  const barY = cy - size * 0.036;
  const barH = size * 0.072;
  const barX = size * 0.27;
  const barW = size * 0.46;

  const ipW = size * 0.058; // inner plate width
  const ipH = size * 0.30;
  const ipY = cy - ipH / 2;
  const opW = size * 0.075; // outer plate width
  const opH = size * 0.38;
  const opY = cy - opH / 2;
  const r = size * 0.018;

  const lOpX = size * 0.13;
  const lIpX = lOpX + opW;
  const rIpX = barX + barW;
  const rOpX = rIpX + ipW;

  const accent = '#D1FC00';
  const bg = '#0e0e0e';

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="${bg}"/>

  <!-- subtle diagonal accent lines -->
  <line x1="${size * 0.0}" y1="${size * 0.72}" x2="${size * 0.28}" y2="${size * 0.0}" stroke="${accent}" stroke-width="${size * 0.004}" opacity="0.07"/>
  <line x1="${size * 0.72}" y1="${size * 1.0}" x2="${size * 1.0}" y2="${size * 0.28}" stroke="${accent}" stroke-width="${size * 0.004}" opacity="0.07"/>

  <!-- Left outer plate -->
  <rect x="${lOpX}" y="${opY}" width="${opW}" height="${opH}" rx="${r}" fill="${accent}"/>
  <!-- Left inner plate -->
  <rect x="${lIpX}" y="${ipY}" width="${ipW}" height="${ipH}" rx="${r * 0.6}" fill="${accent}" opacity="0.85"/>
  <!-- Bar -->
  <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="${r * 0.5}" fill="${accent}"/>
  <!-- Right inner plate -->
  <rect x="${rIpX}" y="${ipY}" width="${ipW}" height="${ipH}" rx="${r * 0.6}" fill="${accent}" opacity="0.85"/>
  <!-- Right outer plate -->
  <rect x="${rOpX}" y="${opY}" width="${opW}" height="${opH}" rx="${r}" fill="${accent}"/>

  <!-- GRIT wordmark -->
  <text
    x="${cx}"
    y="${cy + size * 0.33}"
    font-family="Arial Black, Arial, Helvetica, sans-serif"
    font-size="${size * 0.115}"
    font-weight="900"
    fill="${accent}"
    text-anchor="middle"
    letter-spacing="${size * 0.022}"
  >GRIT</text>
</svg>`;
}

async function generate(filename, size) {
  const svg = Buffer.from(iconSvg(size));
  const outPath = path.join(assetsDir, filename);
  await sharp(svg).resize(size, size).png().toFile(outPath);
  console.log(`✓ ${filename} (${size}x${size})`);
}

(async () => {
  await generate('icon.png', 1024);
  await generate('adaptive-icon.png', 1024);
  await generate('splash-icon.png', 1024);
  await generate('favicon.png', 48);
  console.log('\nAll icons generated in /assets');
})();
