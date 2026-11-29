/**
 * Moves `dist/assets/node_modules` to `dist/assets/vendor` and rewrites bundle
 * references. Many static hosts skip folders named node_modules, which would
 * break the icon font and navigation images in production.
 */
const fs = require("fs");
const path = require("path");

const dist = path.join(__dirname, "..", "dist");
const from = path.join(dist, "assets", "node_modules");
const to = path.join(dist, "assets", "vendor");

if (fs.existsSync(from)) {
  fs.rmSync(to, { recursive: true, force: true });
  fs.renameSync(from, to);
}

let rewritten = 0;
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(js|html|css|json)$/.test(entry.name)) {
      const text = fs.readFileSync(full, "utf8");
      if (text.includes("/assets/node_modules/")) {
        fs.writeFileSync(full, text.split("/assets/node_modules/").join("/assets/vendor/"));
        rewritten += 1;
      }
    }
  }
})(dist);

console.log(`postexport: vendor assets relocated, ${rewritten} file(s) rewritten.`);
