const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}

// Build CommonJS
console.log('Building CommonJS...');
execSync('tsc -p tsconfig.build.json --module commonjs --moduleResolution node --resolvePackageJsonExports false --outDir dist', {
  stdio: 'inherit',
});

// Build ESM to temp directory
console.log('Building ESM...');
execSync('tsc -p tsconfig.build.json --module ES2020 --moduleResolution node --resolvePackageJsonExports false --outDir dist-esm', {
  stdio: 'inherit',
});

// Rename .js to .mjs and update imports
function processESMFiles(dir) {
  const files = fs.readdirSync(dir);
  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      processESMFiles(filePath);
    } else if (file.endsWith('.js')) {
      const newPath = filePath.replace(/\.js$/, '.mjs');
      fs.renameSync(filePath, newPath);
      
      // Update imports in .mjs files
      let content = fs.readFileSync(newPath, 'utf8');
      // Replace relative imports from .js to .mjs
      content = content.replace(/from\s+['"](\.\/[^'"]+)\.js['"]/g, "from '$1.mjs'");
      fs.writeFileSync(newPath, content);
    }
  });
}

processESMFiles('dist-esm');

// Copy .mjs files to dist (preserving structure)
function copyMjsFiles(srcDir, destDir) {
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  
  const files = fs.readdirSync(srcDir);
  files.forEach((file) => {
    const srcPath = path.join(srcDir, file);
    const destPath = path.join(destDir, file);
    const stat = fs.statSync(srcPath);
    
    if (stat.isDirectory()) {
      copyMjsFiles(srcPath, destPath);
    } else if (file.endsWith('.mjs')) {
      fs.copyFileSync(srcPath, destPath);
    } else if (file.endsWith('.d.ts')) {
      // Only copy .d.ts files from ESM if they don't exist (CJS already has them)
      if (!fs.existsSync(destPath)) {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  });
}

copyMjsFiles('dist-esm', 'dist');

// Clean up temp directory
fs.rmSync('dist-esm', { recursive: true, force: true });

console.log('Build complete!');
