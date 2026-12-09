const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    const stats = fs.statSync(filepath);
    if (stats.isDirectory()) {
      walk(filepath, callback);
    } else if (stats.isFile() && (filepath.endsWith('.tsx') || filepath.endsWith('.ts'))) {
      callback(filepath);
    }
  }
}

function processFile(filepath) {
  let data = fs.readFileSync(filepath, 'utf8');
  let original = data;
  
  // Regex to add prefetch={true} to <Link> if it doesn't already have it
  // This is a naive replacement but works for most cases
  data = data.replace(/<Link\s+href=/g, '<Link prefetch={true} href=');
  data = data.replace(/<Link\s+className=/g, '<Link prefetch={true} className=');
  
  // Fix double prefetch if it happened
  data = data.replace(/<Link prefetch=\{true\} prefetch=\{true\}/g, '<Link prefetch={true}');

  if (data !== original) {
    fs.writeFileSync(filepath, data, 'utf8');
    console.log('Updated Links in: ' + filepath);
  }
}

const targetDirs = [
  path.join(__dirname, 'app'),
  path.join(__dirname, 'components'),
  path.join(__dirname, 'componentpop')
];

targetDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    walk(dir, processFile);
  }
});
