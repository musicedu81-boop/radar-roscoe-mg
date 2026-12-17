import { Audio } from "@remotion/media";
import React, { useContext } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { inicioLocal } from "../roteiro";
import { Desloca, prog, useF } from "../ui";
import { Fundo } from "./Fundo";

export { Icone, Logo, prog, useF } from "../ui";
export type { NomeIcone } from "../ui";

// Moldura de toda cena: f = 0 no corte (useF() dentro dela), fundo navy padrão.
// `fundo={false}` quando a cena desenha o próprio fundo (ex.: palco 3D com espaço próprio).
export const Cena: React.FC<{ indice: number; fundo?: boolean; children: React.ReactNode }> = ({
  indice,
  fundo = true,
  children,
}) => (
  <Desloca.Provider value={inicioLocal(indice)}>
    <AbsoluteFill style={{ fontFamily: FONTE_TEXTO, color: COR.tinta, overflow: "hidden" }}>
      {fundo ? <Fundo /> : null}
      {children}
    </AbsoluteFill>
  </Desloca.Provider>
);

// Mola padrão dos cartões (0 → 1, pode passar um pouco de 1)
export const useMola = (ini: number, amortecimento = 14) => {
  const f = useF();
  const { fps } = useVideoConfig();
  return spring({ frame: f - ini, fps, config: { damping: amortecimento, mass: 0.9, stiffness: 120 } });
};

// Título grande: Manrope 800. A palavra-chave entre *asteriscos* sai em dourado claro com
// sublinhado lima que se desenha. Cada palavra sobe com máscara e desfoque.
export const Titulo: React.FC<{
  ini: number;
  children: string;
  tamanho?: number;
  alinhar?: "left" | "center";
  cor?: string;
  style?: React.CSSProperties;
}> = ({ ini, children, tamanho = 96, alinhar = "left", cor = COR.tinta, style }) => {
  const f = useF();
  const partes = children.split(/(\*[^*]+\*)/).filter(Boolean);
  let k = 0;
  return (
    <div
      style={{
        fontFamily: FONTE_TITULO,
        fontWeight: 800,
        fontSize: tamanho,
        lineHeight: 1.04,
        letterSpacing: -tamanho * 0.025,
        color: cor,
        textAlign: alinhar,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: alinhar === "center" ? "center" : "flex-start",
        columnGap: tamanho * 0.26,
        ...style,
      }}
    >
      {partes.flatMap((parte, pi) => {
        const chave = parte.startsWith("*");
        const texto = chave ? parte.slice(1, -1) : parte;
        return texto
          .split(" ")
          .filter(Boolean)
          .map((palavra, wi) => {
            const a = prog(f, ini + k++ * 3, 18);
            const linha = chave ? prog(f, ini + k * 3 + 8, 20) : 0;
            return (
              <span key={`${pi}-${wi}`} style={{ display: "inline-block", overflow: "hidden", paddingBottom: tamanho * 0.08 }}>
                <span
                  style={{
                    display: "inline-block",
                    translate: `0px ${(1 - a) * tamanho * 0.9}px`,
                    filter: `blur(${(1 - a) * 8}px)`,
                    opacity: a,
                    color: chave ? COR.douradoClaro : undefined,
                    position: "relative",
                  }}
                >
                  {palavra}
                  {chave ? (
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        bottom: -tamanho * 0.04,
                        height: Math.max(4, tamanho * 0.06),
                        width: `${linha * 100}%`,
                        background: COR.lima,
                        borderRadius: 4,
                      }}
                    />
                  ) : null}
                </span>
              </span>
            );
          });
      })}
    </div>
  );
};

// Sobretítulo em caixa alta espaçada, dourado
export const Sobretitulo: React.FC<{ ini: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  ini,
  children,
  style,
}) => {
  const f = useF();
  const a = prog(f, ini, 16);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        fontFamily: FONTE_TEXTO,
        fontWeight: 700,
        fontSize: 24,
        letterSpacing: 6,
        textTransform: "uppercase",
        color: COR.douradoClaro,
        opacity: a,
        translate: `${(1 - a) * -24}px 0px`,
        ...style,
      }}
    >
      <span style={{ width: 44 * a, height: 4, background: COR.lima, borderRadius: 2 }} />
      {children}
    </div>
  );
};

// Texto de apoio: DM Sans, entra subindo. Mínimo 28 px na tela.
export const Texto: React.FC<{
  ini: number;
  children: React.ReactNode;
  tamanho?: number;
  cor?: string;
  peso?: number;
  style?: React.CSSProperties;
}> = ({ ini, children, tamanho = 34, cor = COR.tintaSuave, peso = 500, style }) => {
  const f = useF();
  const a = prog(f, ini, 18);
  return (
    <div
      style={{
        fontFamily: FONTE_TEXTO,
        fontSize: tamanho,
        fontWeight: peso,
        lineHeight: 1.35,
        color: cor,
        opacity: a,
        translate: `0px ${(1 - a) * 26}px`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Etiqueta (pílula). lima = fundo lima e texto navy; contorno = borda dourada.
export const Etiqueta: React.FC<{
  ini: number;
  children: React.ReactNode;
  variante?: "lima" | "contorno" | "alerta";
  tamanho?: number;
  style?: React.CSSProperties;
}> = ({ ini, children, variante = "lima", tamanho = 24, style }) => {
  const f = useF();
  const a = prog(f, ini, 14);
  const cores =
    variante === "lima"
      ? { background: COR.lima, color: COR.navyProfundo, border: `2px solid ${COR.lima}` }
      : variante === "alerta"
        ? { background: "transparent", color: COR.alerta, border: `2px solid ${COR.alerta}` }
        : { background: "rgba(201,183,126,0.08)", color: COR.douradoClaro, border: `2px solid ${COR.vidroBorda}` };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        alignSelf: "flex-start",
        fontFamily: FONTE_TEXTO,
        fontWeight: 700,
        fontSize: tamanho,
        letterSpacing: tamanho * 0.12,
        textTransform: "uppercase",
        padding: `${tamanho * 0.3}px ${tamanho * 0.75}px`,
        borderRadius: 999,
        opacity: a,
        scale: `${0.85 + 0.15 * a}`,
        ...cores,
        ...style,
      }}
    >
      {children}
    </span>
  );
};

// Selo de tipo de informação, como no documento: FATO, INTERPRETAÇÃO, RECOMENDAÇÃO
export const Selo: React.FC<{ ini: number; tipo: "fato" | "int" | "rec"; tamanho?: number }> = ({ ini, tipo, tamanho = 18 }) => {
  const nome = { fato: "Fato", int: "Interpretação", rec: "Recomendação" }[tipo];
  return (
    <Etiqueta ini={ini} variante={tipo === "rec" ? "lima" : "contorno"} tamanho={tamanho}>
      {nome}
    </Etiqueta>
  );
};

// Número que conta até o valor, no formato brasileiro (1.000; 3,1)
export const Contador: React.FC<{
  ini: number;
  valor: number;
  dur?: number;
  casas?: number;
  prefixo?: string;
  sufixo?: string;
  style?: React.CSSProperties;
}> = ({ ini, valor, dur = 36, casas = 0, prefixo = "", sufixo = "", style }) => {
  const f = useF();
  const v = interpolate(f, [ini, ini + dur], [0, valor], { ...clamp, easing: EASE.entrada });
  const texto = v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
  return (
    <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>
      {prefixo}
      {texto}
      {sufixo}
    </span>
  );
};

// Cartão que entra em 3D (gira em Y e avança). variante "vidro" (translúcido, borda dourada)
// ou "claro" (branco com texto navy, para o dado principal).
export const Cartao3D: React.FC<{
  ini: number;
  children: React.ReactNode;
  variante?: "vidro" | "claro" | "lima";
  de?: "esquerda" | "direita" | "baixo";
  destaque?: number; // 0 a 1: borda lima e brilho
  style?: React.CSSProperties;
}> = ({ ini, children, variante = "vidro", de = "baixo", destaque = 0, style }) => {
  const m = useMola(ini);
  const a = Math.min(1, m);
  const giro = de === "esquerda" ? -38 : de === "direita" ? 38 : 0;
  const inclina = de === "baixo" ? 34 : 0;
  const fundo =
    variante === "claro" ? COR.branco : variante === "lima" ? COR.lima : `linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))`;
  const corTexto = variante === "vidro" ? COR.tinta : COR.navyProfundo;
  const borda = destaque > 0 ? `rgba(126,211,33,${0.35 + 0.65 * destaque})` : variante === "vidro" ? COR.vidroBorda : "transparent";
  return (
    <div style={{ perspective: 1400, display: "flex", ...style }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          padding: "30px 34px",
          borderRadius: 22,
          background: fundo,
          color: corTexto,
          border: `2px solid ${borda}`,
          boxShadow: `0 30px 60px rgba(2,6,20,0.45)${destaque > 0 ? `, 0 0 ${40 * destaque}px rgba(126,211,33,${0.35 * destaque})` : ""}`,
          opacity: a,
          transform: `rotateY(${(1 - m) * giro}deg) rotateX(${(1 - m) * inclina}deg) translateZ(${(1 - m) * -220}px)`,
          transformOrigin: de === "esquerda" ? "0% 50%" : de === "direita" ? "100% 50%" : "50% 100%",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Linha lima que se desenha (divisor, sublinhado)
export const LinhaLima: React.FC<{ ini: number; largura?: number | string; espessura?: number; dur?: number }> = ({
  ini,
  largura = "100%",
  espessura = 4,
  dur = 22,
}) => {
  const f = useF();
  return (
    <div style={{ width: largura, height: espessura }}>
      <div style={{ width: `${prog(f, ini, dur) * 100}%`, height: "100%", background: COR.lima, borderRadius: espessura }} />
    </div>
  );
};

// Efeito sonoro curto, em quadro local da cena. tick (0,2), swoosh (0,25), subida (0,25), impacto (0,3).
// No máximo 3 por cena, nunca em cima de palavra importante.
export const Sfx: React.FC<{ em: number; som: "tick" | "swoosh" | "subida" | "impacto"; volume?: number }> = ({
  em,
  som,
  volume = 0.22,
}) => {
  const { fps } = useVideoConfig();
  const desloca = useContext(Desloca);
  return (
    <Sequence from={Math.max(0, em + desloca)} durationInFrames={60} premountFor={fps}>
      <Audio src={staticFile(`apresentacao/sfx-${som}.wav`)} volume={volume} />
    </Sequence>
  );
};

// Título no retângulo azul com barra verde (design system Presságio): o retângulo desliza da
// esquerda, a barra lima cresce de baixo para cima e o texto sobe. Obrigatório como título de
// cada cena de conteúdo. `*palavra*` sai em dourado claro.
export const TituloCaixa: React.FC<{
  ini: number;
  titulo: string;
  sobre?: string; // sobretítulo em caixa alta (dourado)
  tamanho?: number;
  largura?: number | string; // padrão: ajusta ao texto
  style?: React.CSSProperties;
}> = ({ ini, titulo, sobre, tamanho = 72, largura, style }) => {
  const f = useF();
  const caixa = prog(f, ini, 20);
  const barra = prog(f, ini + 8, 18);
  const texto = prog(f, ini + 10, 18);
  const partes = titulo.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <div
      style={{
        position: "relative",
        alignSelf: "flex-start",
        width: largura,
        maxWidth: "100%",
        background: COR.navy,
        borderRadius: 18,
        border: `1.5px solid ${COR.vidroBorda}`,
        boxShadow: "0 24px 50px rgba(2,6,20,0.5)",
        padding: `${tamanho * 0.36}px ${tamanho * 0.6}px ${tamanho * 0.4}px ${tamanho * 0.6 + 14}px`,
        overflow: "hidden",
        translate: `${(1 - caixa) * -110}% 0px`,
        opacity: Math.min(1, caixa * 2),
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 12,
          background: COR.lima,
          transformOrigin: "50% 100%",
          scale: `1 ${barra}`,
        }}
      />
      {sobre ? (
        <div
          style={{
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: Math.max(18, tamanho * 0.3),
            letterSpacing: Math.max(4, tamanho * 0.08),
            textTransform: "uppercase",
            color: COR.douradoClaro,
            marginBottom: tamanho * 0.12,
            opacity: texto,
          }}
        >
          {sobre}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: tamanho,
          lineHeight: 1.08,
          letterSpacing: -tamanho * 0.02,
          color: COR.tinta,
          opacity: texto,
          translate: `0px ${(1 - texto) * tamanho * 0.5}px`,
        }}
      >
        {partes.map((parte, i) =>
          parte.startsWith("*") ? (
            <span key={i} style={{ color: COR.douradoClaro }}>
              {parte.slice(1, -1)}
            </span>
          ) : (
            <React.Fragment key={i}>{parte}</React.Fragment>
          ),
        )}
      </div>
    </div>
  );
};
