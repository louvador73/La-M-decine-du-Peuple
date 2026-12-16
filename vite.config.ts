import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// Fichiers annexes de pdf.js (16/12) : décodeurs d'images JPEG 2000 / JBIG2 (wasm), polices standard et CMaps.
// Sans eux, les images JPEG 2000 des diaporamas restent blanches et les polices non incorporées sont mal dessinées.
// Servis sous /pdfjs/ (développement) et copiés dans dist/pdfjs/ (production), toujours à la version installée.
const PDFJS_DIRS = ["wasm", "standard_fonts", "cmaps"];
function pdfjsAssets(): Plugin {
  const root = resolve(__dirname, "node_modules/pdfjs-dist");
  return {
    name: "pdfjs-assets",
    configureServer(server) {
      server.middlewares.use("/pdfjs/", (req, res, next) => {
        const rel = decodeURIComponent((req.url ?? "").split("?")[0]).replace(/^\/+/, "");
        if (!PDFJS_DIRS.some((d) => rel.startsWith(d + "/")) || rel.includes("..")) return next();
        try {
          const data = readFileSync(join(root, rel));
          res.setHeader("Content-Type", rel.endsWith(".wasm") ? "application/wasm" : "application/octet-stream");
          res.end(data);
        } catch { next(); }
      });
    },
    generateBundle() {
      for (const dir of PDFJS_DIRS) {
        for (const f of readdirSync(join(root, dir))) {
          if (f.startsWith("LICENSE")) continue;
          this.emitFile({ type: "asset", fileName: `pdfjs/${dir}/${f}`, source: readFileSync(join(root, dir, f)) });
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), pdfjsAssets()],
});
