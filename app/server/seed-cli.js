// npm run seed : efface la base et crée le restaurant fictif de la démo.
import fs from "node:fs";
import path from "node:path";

const dir = process.env.DATA_DIR || path.resolve("data");
if (process.env.NODE_ENV === "production" && !process.argv.includes("--force")) {
  console.error("Refusé en production (ajoutez --force pour effacer la base).");
  process.exit(1);
}
for (const f of ["rush.db", "rush.db-wal", "rush.db-shm"]) fs.rmSync(path.join(dir, f), { force: true });
fs.rmSync(path.join(dir, "files"), { recursive: true, force: true });
const { installFeatures } = await import("./features.js");
installFeatures();
const { seedDemo } = await import("./seed.js");
seedDemo();
