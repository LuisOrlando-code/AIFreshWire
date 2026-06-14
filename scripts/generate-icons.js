/* eslint-disable @typescript-eslint/no-require-imports */
const sharp = require('sharp');
const pngToIco = require('png-to-ico').default;
const fs = require('fs');

async function generate() {
  const svgBuffer = fs.readFileSync('./public/favicon.svg');

  const sizes = [16, 32, 180, 192, 512];
  for (const size of sizes) {
    const filename = size === 180 ? 'apple-touch-icon.png' :
                     size === 192 ? 'icon-192.png' :
                     size === 512 ? 'icon-512.png' :
                     `favicon-${size}x${size}.png`;
    
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(`./public/${filename}`);
    console.log(`Generated ${filename}`);
  }

  // Generate ICO from 16 and 32
  const buf = await pngToIco(['./public/favicon-16x16.png', './public/favicon-32x32.png']);
  fs.writeFileSync('./public/favicon.ico', buf);
  console.log('Generated favicon.ico');
}

generate().catch(console.error);
