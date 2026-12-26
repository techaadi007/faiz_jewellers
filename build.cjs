// Build the static Vercel output from the existing storefront.
const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
fs.mkdirSync(output, { recursive: true });
const assets = ['premium.css', 'store-data.js', 'storefront.js', 'jewelry-placeholder.svg'];
for (const file of assets) fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
// Vercel serves index.html at the site root. Keep the existing main.html URL too.
for (const file of ['index.html', 'main.html']) {
  fs.copyFileSync(path.join(__dirname, 'main.html'), path.join(output, file));
}
console.log('Static storefront built in dist/');
