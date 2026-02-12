const fs = require("fs");
const path = require("path");

const outDir = path.join(process.cwd(), "out");
const publicDir = path.join(process.cwd(), "public");

if (!fs.existsSync(outDir)) {
  console.error("Folder 'out' not found. Run 'next build' first.");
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
copyRecursive(outDir, publicDir);
console.log("Copied out/ to public/");
