import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const assets = readdirSync("dist/assets")
  .filter((file) => /\.(css|js)$/.test(file))
  .sort()
  .map((file) => {
    const data = readFileSync(`dist/assets/${file}`);
    return { file, bytes: data.length, gzipBytes: gzipSync(data).length };
  });
writeFileSync(
  "dist/bundle-metrics.json",
  JSON.stringify({ builtAt: new Date().toISOString(), assets }, null, 2) + "\n",
);
console.log(JSON.stringify(assets));
