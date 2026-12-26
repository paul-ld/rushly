// Construit public/app.js (application).
import * as esbuild from "esbuild";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
await esbuild.build({
  bundle: true, format: "esm", target: "es2022", minify: true, legalComments: "eof", logLevel: "warning",
  entryPoints: [path.join(here, "client/app.js")], outfile: path.join(here, "public/app.js"),
});
console.log("Build OK");
