// Construit public/app.js (application) et ../demo/demo.js (démo autonome pour GitHub Pages).
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const demoOut = path.resolve(here, "../demo");
const common = { bundle: true, format: "esm", target: "es2022", minify: true, legalComments: "eof", logLevel: "warning" };

await esbuild.build({ ...common, entryPoints: [path.join(here, "client/app.js")], outfile: path.join(here, "public/app.js") });

const demoPlatform = {
  name: "demo-platform",
  setup(b) {
    b.onResolve({ filter: /^\.\/platform\.js$/ }, (a) => (a.importer.includes(`${path.sep}server${path.sep}`) ? { path: path.join(here, "demo/platform.js") } : undefined));
    b.onResolve({ filter: /^(node:)?(fs|path|url|crypto)$/ }, () => ({ path: "empty", namespace: "empty" }));
    b.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "export default {}" }));
  },
};
await esbuild.build({ ...common, entryPoints: [path.join(here, "demo/main.js")], outfile: path.join(demoOut, "demo.js"), plugins: [demoPlatform], platform: "browser", define: { "process.env.NODE_ENV": '"production"' }, external: [] });
fs.copyFileSync(path.join(here, "node_modules/sql.js/dist/sql-wasm.wasm"), path.join(demoOut, "sql-wasm.wasm"));
for (const f of ["style.css", "icon.svg", "icon-192.png", "icon-512.png"]) fs.copyFileSync(path.join(here, "public", f), path.join(demoOut, f));
console.log("Build OK");
