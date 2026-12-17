import React from "react";
import { interpolate, spring } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Icone, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 8 · Segmentação. Três lajes 3D do mesmo tamanho (o tamanho real só se conhece na
// Onda 1) que se levantam do piso quando a voz diz A, B e C. Letra gigante, nome do público
// e a estratégia, que entra no verbo falado (fidelizar, converter, recuperar).
const INDICE = 7;
const { p } = cena(INDICE);

const PUBLICOS = [
  { letra: "A", nome: "Consolidados", estrategia: "Fidelizar", cor: COR.lima, ini: p("A") - 6, verbo: p("fidelizar") - 6 },
  { letra: "B", nome: "Indecisos", estrategia: "Converter com entrega e proximidade", cor: COR.douradoEscuro, ini: p("B") - 6, verbo: p("converter") - 6 },
  { letra: "C", nome: "Críticos", estrategia: "Recuperar quem rejeita por desempenho", cor: COR.alerta, ini: p("C") - 6, verbo: p("recuperar") - 6 },
];

const M = {
  titulo: 0,
  piso: 12,
  todos: p("desempenho") + 10, // os três voltam ao mesmo peso
  rodape: 150,
};

type Caixa = { x: number; y: number; w: number; h: number };
type Layout = { caixas: Caixa[]; horizontal: boolean; letra: number; nome: number; texto: number; rodape: { x: number; y: number; w: number } };

const layout = (F: Formato): Layout => {
  const { x0, x1 } = F.conteudo;
  if (F.vertical) {
    const h = 282;
    const vao = 26;
    return {
      caixas: [0, 1, 2].map((k) => ({ x: x0, y: 452 + k * (h + vao), w: x1 - x0, h })),
      horizontal: true,
      letra: 230,
      nome: 50,
      texto: 34,
      rodape: { x: x0, y: 1376, w: x1 - x0 },
    };
  }
  const vao = 40;
  const w = (x1 - x0 - vao * 2) / 3;
  return {
    caixas: [0, 1, 2].map((k) => ({ x: x0 + k * (w + vao), y: 328, w, h: 482 })),
    horizontal: false,
    letra: 240,
    nome: 46,
    texto: 34,
    rodape: { x: x0, y: 828, w: x1 - x0 },
  };
};

const PROF = 46; // profundidade da laje

const Laje: React.FC<{ k: number; L: Layout; c: Caixa; proximo?: number }> = ({ k, L, c, proximo }) => {
  const f = useF();
  const pub = PUBLICOS[k];
  const m = spring({ frame: f - pub.ini, fps: 30, config: { damping: 15, mass: 1, stiffness: 110 } });
  const a = Math.min(1, m * 1.4);
  const fimFoco = proximo ?? M.todos;
  const dim = proximo === undefined ? 0 : interpolate(f, [proximo, proximo + 12, M.todos, M.todos + 16], [0, 1, 1, 0], clamp);
  const foco = interpolate(f, [pub.ini + 8, pub.ini + 20, fimFoco, fimFoco + 12], [0, 1, 1, 0], clamp);
  const verbo = prog(f, pub.verbo, 16);
  const nome = prog(f, pub.ini + 8, 16);
  const flutua = Math.sin((f + k * 25) / 32) * 6 * prog(f, M.todos, 30);
  const face = (extra: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    background: `linear-gradient(180deg, #D3D9E3, #B9C2D0)`,
    boxSizing: "border-box",
    ...extra,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        width: c.w,
        height: c.h,
        transformStyle: "preserve-3d",
        transformOrigin: "50% 100%",
        transform: `translateY(${flutua}px) translateZ(${(1 - m) * 60 - 40 * dim}px) rotateX(${(1 - m) * -88}deg)`,
        opacity: a,
      }}
    >
      {/* faces de espessura: topo e laterais */}
      <div style={face({ left: 0, top: 0, width: c.w, height: PROF, transformOrigin: "50% 0%", transform: "rotateX(-90deg)", borderRadius: 6 })} />
      <div style={face({ left: 0, top: 0, width: PROF, height: c.h, transformOrigin: "0% 50%", transform: "rotateY(90deg)" })} />
      <div style={face({ left: c.w - PROF, top: 0, width: PROF, height: c.h, transformOrigin: "100% 50%", transform: "rotateY(-90deg)" })} />
      {/* frente */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 18,
          background: `linear-gradient(160deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
          border: `${2 + 2 * foco}px solid ${foco > 0.02 ? `rgba(126,211,33,${0.4 + 0.6 * foco})` : COR.borda}`,
          boxShadow: `0 40px 70px rgba(2,6,20,0.55), 0 0 ${44 * foco}px rgba(126,211,33,${0.4 * foco})`,
          overflow: "hidden",
          display: "flex",
          flexDirection: L.horizontal ? "row" : "column",
          alignItems: L.horizontal ? "center" : "stretch",
          padding: L.horizontal ? "0px 40px 0px 34px" : "30px 38px 36px",
          boxSizing: "border-box",
          gap: L.horizontal ? 30 : 0,
        }}
      >
        {/* brilho diagonal */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, transparent 30%, rgba(126,211,33,0.10) 45%, transparent 60%)`,
            translate: `${interpolate(f, [pub.ini + 6, pub.ini + 40], [-100, 100], clamp)}% 0px`,
          }}
        />
        <div
          style={{
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: L.letra,
            lineHeight: 0.86,
            letterSpacing: -6,
            color: pub.cor,
            textShadow: `0 10px 30px ${pub.cor}40`,
            width: L.horizontal ? 190 : undefined,
            flex: "none",
            textAlign: L.horizontal ? "center" : "left",
            marginBottom: L.horizontal ? 0 : 18,
            opacity: 1 - 0.55 * dim,
          }}
        >
          {pub.letra}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1, minWidth: 0, opacity: 1 - 0.5 * dim }}>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: L.nome,
              letterSpacing: -0.8,
              color: COR.navy,
              lineHeight: 1.05,
              opacity: nome,
              translate: `0px ${(1 - nome) * 20}px`,
            }}
          >
            {pub.nome}
          </div>
          <div style={{ width: 70 * verbo, height: 5, borderRadius: 3, background: COR.lima }} />
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              fontFamily: FONTE_TEXTO,
              fontWeight: 500,
              fontSize: L.texto,
              lineHeight: 1.25,
              color: COR.texto,
              opacity: verbo,
              translate: `0px ${(1 - verbo) * 22}px`,
            }}
          >
            <span style={{ color: COR.navy, fontWeight: 700, flex: "none" }}>→</span>
            <span>
              <span style={{ fontWeight: 700, color: COR.navyProfundo, background: COR.lima, borderRadius: 8, padding: "0px 10px", boxDecorationBreak: "clone" }}>
                {pub.estrategia.split(" ")[0]}
              </span>
              {pub.estrategia.includes(" ") ? ` ${pub.estrategia.split(" ").slice(1).join(" ")}` : ""}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Segmentacao: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const L = layout(F);
  const assenta = interpolate(f, [M.piso, M.piso + 60], [0, 1], { ...clamp, easing: EASE.entrada });
  const deriva = Math.sin(f / 80);
  const rx = -4 - 6 * (1 - assenta) + deriva * 0.8;
  const ry = F.vertical ? deriva * 1.2 : 6 * (1 - assenta) + deriva * 2;
  const rodape = prog(f, M.rodape, 18);
  const proximos = PUBLICOS.map((_, k) => PUBLICOS[k + 1]?.ini);
  const meio = L.caixas[1];

  return (
    <Cena indice={INDICE}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 1700,
          perspectiveOrigin: `50% ${F.vertical ? 24 : 18}%`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
            transformOrigin: `${meio.x + meio.w / 2}px ${meio.y + meio.h / 2}px`,
          }}
        >
          {PUBLICOS.map((_, k) => (
            <Laje key={k} k={k} L={L} c={L.caixas[k]} proximo={proximos[k]} />
          ))}
        </div>
      </div>

      {/* Rodapé: os blocos têm o mesmo tamanho porque o tamanho real vem da Onda 1 */}
      <div
        style={{
          position: "absolute",
          left: L.rodape.x,
          top: L.rodape.y,
          width: L.rodape.w,
          display: "flex",
          alignItems: "center",
          justifyContent: F.vertical ? "flex-start" : "center",
          gap: 16,
          opacity: rodape,
          translate: `0px ${(1 - rodape) * 14}px`,
          fontFamily: FONTE_TEXTO,
          fontWeight: 500,
          fontSize: 28,
          color: COR.tintaSuave,
        }}
      >
        <Icone nome="grafico" tamanho={34} cor={COR.douradoClaro} />
        <span>
          Tamanho de cada público: <span style={{ color: COR.douradoClaro, fontWeight: 700 }}>medido na Onda 1</span>
        </span>
      </div>

      <div style={{ position: "absolute", left: F.margem, top: F.conteudo.y0, maxWidth: F.conteudo.x1 - F.margem }}>
        <TituloCaixa ini={M.titulo} sobre="Segmentação" titulo="Três *públicos*" tamanho={F.vertical ? 76 : 70} />
      </div>

      {PUBLICOS.map((pub) => (
        <Sfx key={pub.letra} em={pub.ini} som="swoosh" volume={0.13} />
      ))}
    </Cena>
  );
};
