const fs = require("fs");
const path = require("path");

const publicDir = path.join(process.cwd(), "public");
const publicSrcDir = path.join(process.cwd(), "public-src");

if (!fs.existsSync(publicSrcDir)) {
  console.error("Folder 'public-src' not found.");
  process.exit(1);
}

function clearDir(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach((item) => {
    const fullPath = path.join(dir, item);
    fs.rmSync(fullPath, { recursive: true });
  });
}

function copyRecursive(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  fs.readdirSync(src).forEach((item) => {
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    if (fs.statSync(srcPath).isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  });
}

clearDir(publicDir);
copyRecursive(publicSrcDir, publicDir);
console.log("Restored public/ from public-src/");
