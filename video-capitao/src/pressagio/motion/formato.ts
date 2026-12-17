import { useVideoConfig } from "remotion";

// A mesma apresentação sai em 16:9 (1920x1080) e 9:16 (1080x1920). As cenas leem o formato
// aqui e recompõem o layout: no horizontal, lado a lado; no vertical, empilhado.
export type Formato = {
  vertical: boolean;
  largura: number;
  altura: number;
  margem: number;
  // Área de conteúdo (fora do HUD e da legenda)
  conteudo: { x0: number; x1: number; y0: number; y1: number };
  // Faixa da legenda da narração: nada importante aqui
  legenda: { y0: number; y1: number; centro: number };
  hudTopo: number; // HUD do topo vai de 0 até aqui
  hudBase: number; // HUD da base começa aqui
};

export const FORMATO_H: Formato = {
  vertical: false,
  largura: 1920,
  altura: 1080,
  margem: 96,
  conteudo: { x0: 96, x1: 1824, y0: 150, y1: 868 },
  legenda: { y0: 900, y1: 990, centro: 945 },
  hudTopo: 112,
  hudBase: 1010,
};

export const FORMATO_V: Formato = {
  vertical: true,
  largura: 1080,
  altura: 1920,
  margem: 72,
  conteudo: { x0: 72, x1: 1008, y0: 230, y1: 1440 },
  legenda: { y0: 1480, y1: 1700, centro: 1590 },
  hudTopo: 200,
  hudBase: 1740,
};

export const useFormato = (): Formato => {
  const { width, height } = useVideoConfig();
  return height > width ? FORMATO_V : FORMATO_H;
};

// Escolhe um valor por formato: v(horizontal, vertical)
export const useV = () => {
  const { vertical } = useFormato();
  return <T,>(horizontal: T, emVertical: T): T => (vertical ? emVertical : horizontal);
};
