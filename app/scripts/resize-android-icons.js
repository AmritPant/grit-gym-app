const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');
const androidResDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');

async function resizeAndroidIcons() {
  const sizes = {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
  };

  const sourceIcon = path.join(assetsDir, 'icon.png');

  for (const [folder, size] of Object.entries(sizes)) {
    const folderPath = path.join(androidResDir, folder);
    if (!fs.existsSync(folderPath)) fs.mkdirSync(folderPath, { recursive: true });

    // Generate square icon (ic_launcher.png)
    await sharp(sourceIcon)
      .resize(size, size, { fit: 'cover' })
      .png()
      .toFile(path.join(folderPath, 'ic_launcher.png'));

    // Generate round icon (ic_launcher_round.png) - create circular mask
    const rounded = await sharp(sourceIcon)
      .resize(size, size, { fit: 'cover' })
      .png()
      .toBuffer();

    // Create a circular version
    const circle = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="black"/></svg>`
    );

    await sharp(rounded)
      .composite([{
        input: circle,
        blend: 'dest-in'
      }])
      .png()
      .toFile(path.join(folderPath, 'ic_launcher_round.png'));

    console.log(`✓ ${folder}/ic_launcher.png (${size}x${size})`);
    console.log(`✓ ${folder}/ic_launcher_round.png (${size}x${size})`);
  }
}

resizeAndroidIcons().catch(console.error);
