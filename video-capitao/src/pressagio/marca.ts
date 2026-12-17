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
  papel: "#D6DEEB", // painel claro das cenas de motion (cinza-azulado: menos branco que o #FBFAF7 do documento)
  branco: "#FFFFFF",
  borda: "#DAD7CB",
  texto: "#2c3a58",
  suave: "#4a5670",
  nota: "#F1EEE2",
  azulClaro: "#E9EEF6",
  douradoFundo: "#F3EDDC",
  // Motion (fundo escuro)
  noite: "#08102A", // borda da vinheta
  tinta: "#FFFFFF", // texto sobre navy
  tintaSuave: "#AEB8CC", // texto de apoio sobre navy
  vidro: "rgba(255,255,255,0.06)", // cartão translúcido sobre navy
  vidroBorda: "rgba(201,183,126,0.35)", // borda dourada do cartão translúcido
  alerta: "#E0795B", // só para "não", "risco" e "não fecha"
};

// Faixas da tela 16:9 (motion). Nada importante na faixa da legenda.
export const ZONA = {
  hudTopo: 112, // assinatura e logo, y 0 a 112
  conteudoTopo: 150,
  conteudoBase: 868, // área de conteúdo: x 96 a 1824, y 150 a 868
  legendaTopo: 900,
  legendaBase: 990, // legenda da narração: y 900 a 990
  hudBase: 1010, // seção e progresso, y 1010 a 1080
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
