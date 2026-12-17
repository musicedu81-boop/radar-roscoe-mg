import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";

// Identidade do Presságio 360 (design system do documento "Por que pesquisar em 2027")
export const COR = {
  navy: "#1A2A4A",
  navyProfundo: "#0B1530",
  dourado: "#B5A16A",
  douradoClaro: "#C9B77E", // dourado sobre azul
  douradoEscuro: "#806B37", // dourado sobre papel
  lima: "#7ED321", // sempre com texto navy ou como preenchimento
  papel: "#FBFAF7",
  branco: "#FFFFFF",
  borda: "#DAD7CB",
  texto: "#2c3a58",
  suave: "#4a5670",
  nota: "#F1EEE2",
  azulClaro: "#E9EEF6",
  douradoFundo: "#F3EDDC",
};

export const FONTE_TITULO = "Manrope";
export const FONTE_TEXTO = "DM Sans";

for (const [family, arquivo, weight] of [
  ["Manrope", "manrope-latin-400-normal", "400"],
  ["Manrope", "manrope-latin-700-normal", "700"],
  ["Manrope", "manrope-latin-800-normal", "800"],
  ["DM Sans", "dm-sans-latin-400-normal", "400"],
  ["DM Sans", "dm-sans-latin-500-normal", "500"],
  ["DM Sans", "dm-sans-latin-700-normal", "700"],
] as const) {
  loadFont({ family, url: staticFile(`pressagio/fonts/${arquivo}.woff2`), weight });
}

export const LARGURA = 1920;
export const ALTURA = 1080;
export const MARGEM = 96;
export const FPS = 30;
export const COMPASSO = 60; // 120 BPM: 2 s

export const EASE = {
  entrada: Easing.bezier(0.16, 1, 0.3, 1),
  suave: Easing.bezier(0.65, 0, 0.35, 1),
};
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
