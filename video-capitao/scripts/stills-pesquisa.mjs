// Stills de conferência da apresentação Presságio 360 (um bundle, vários quadros globais).
// Vertical: COMP=PesquisaPressagioVertical. Uso: REMOTION_BROWSER=<chromium> node scripts/stills-pesquisa.mjs <pasta-saida> <quadro> [quadro...]
// Gera <pasta-saida>/f<quadro>.png em 1920x1080. Folha de contato: ffmpeg ... xstack ou tile.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [saida, ...resto] = process.argv.slice(2);
const quadros = resto.map(Number);
const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/index.ts") });
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? "PesquisaPressagio", browserExecutable });
for (const frame of quadros) {
  await renderStill({
    serveUrl,
    composition,
    frame,
    output: path.join(saida, `f${String(frame).padStart(5, "0")}.png`),
    browserExecutable,
    chromiumOptions: { gl: "swangle" },
  });
  console.log("ok", frame);
}
