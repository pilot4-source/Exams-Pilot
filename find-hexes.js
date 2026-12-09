const fs = require('fs');
const path = require('path');

const hexRegex = /#[0-9a-fA-F]{6}/g;
const uniqueHexes = new Set();

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    const stats = fs.statSync(filepath);
    if (stats.isDirectory()) {
      walk(filepath);
    } else if (stats.isFile() && (filepath.endsWith('.tsx') || filepath.endsWith('.ts') || filepath.endsWith('.css'))) {
      const data = fs.readFileSync(filepath, 'utf8');
      let match;
      while ((match = hexRegex.exec(data)) !== null) {
        uniqueHexes.add(match[0].toLowerCase());
      }
    }
  }
}

const targetDirs = [
  path.join(__dirname, 'app'),
  path.join(__dirname, 'components'),
  path.join(__dirname, 'componentpop')
];

targetDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    walk(dir);
  }
});

console.log(Array.from(uniqueHexes));
