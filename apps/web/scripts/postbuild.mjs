import { readFileSync, existsSync, writeFileSync, readdirSync, mkdirSync } from "fs";
import { join, dirname, relative } from "path";

const distDir = new URL("../.next", import.meta.url).pathname;
const serverDir = join(distDir, "server");
const standaloneRoot = join(distDir, "standalone");

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (entry.name.endsWith(".nft.json")) {
      files.push(full);
    }
  }
  return files;
}

for (const traceFile of walk(serverDir)) {
  const traceDir = dirname(traceFile);
  const trace = JSON.parse(readFileSync(traceFile, "utf8"));
  for (const relFile of trace.files) {
    if (!relFile.includes("_client-reference-manifest.js")) continue;

    // Create in server output if missing
    const absFile = join(traceDir, relFile);
    if (!existsSync(absFile)) {
      mkdirSync(dirname(absFile), { recursive: true });
      writeFileSync(absFile, "[]");
    }

    // Create in standalone output if missing
    const relativeToServer = relative(serverDir, absFile);
    const standaloneFile = join(standaloneRoot, "apps", "web", ".next", "server", relativeToServer);
    if (!existsSync(standaloneFile)) {
      mkdirSync(dirname(standaloneFile), { recursive: true });
      writeFileSync(standaloneFile, "[]");
    }
  }
}
