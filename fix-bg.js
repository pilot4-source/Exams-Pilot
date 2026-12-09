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
  
  // Remove the glowing green blur orbs completely (often a self-closing div)
  data = data.replace(/<div[^>]*blur-\[100px\][^>]*\/>/g, '');
  data = data.replace(/<div[^>]*blur-\[120px\][^>]*\/>/g, '');

  // For certshow.tsx which has slightly different classes
  data = data.replace(/<div className="absolute[^"]*blur-\[100px\][^"]*" \/>/g, '');
  data = data.replace(/<div className="absolute[^"]*blur-\[120px\][^"]*" \/>/g, '');

  // Replace background gradients with slate-50 or white
  data = data.replace(/bg-gradient-to-b from-white via-\[#65be08\] to-white/g, 'bg-slate-50');
  data = data.replace(/bg-gradient-to-b from-\[#65be08\] via-white to-white/g, 'bg-slate-50');
  data = data.replace(/bg-gradient-to-b from-\[#65be08\] via-\[#65be08\] to-white/g, 'bg-slate-50');

  if (data !== original) {
    fs.writeFileSync(filepath, data, 'utf8');
    console.log('Fixed background in: ' + filepath);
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
