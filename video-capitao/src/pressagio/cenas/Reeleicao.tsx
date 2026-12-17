import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Cena, Icone, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { useFormato } from "../motion/formato";

// Cena 14 · Reeleição. Escada 3D (CSS, preserve-3d) de três degraus que sobem do chão na fala:
// 2027 · 1º semestre · Medir e corrigir; 2027 · 2º semestre · Construir a narrativa; 2028 ·
// Chegar pronto (Onda 4 em janeiro). Um farol lima marca o degrau atual e a câmera sobe junto.
// Detalhe discreto no fim: a propaganda só começa em 16 de agosto de 2028.
const I = 13;
const c = cena(I);

const T = {
  titulo: 0,
  degraus: [c.p("2027") - 8, c.p("construir") - 8, c.p("2028") - 8],
  textos: [c.p("medir") - 6, c.p("construir") - 4, c.p("chegar") - 6],
  onda4: 180,
  nota: 196,
};

const DEGRAUS = [
  { quando: "2027 · 1º semestre", acao: "Medir e corrigir" },
  { quando: "2027 · 2º semestre", acao: "Construir a narrativa" },
  { quando: "2028", acao: "Chegar pronto" },
];

type Geo = { W: number; D: number; H: number[]; fonte: number; ox: number; oy: number };

// Um degrau: bloco maciço com frente (texto), topo (piso) e lateral esquerda (espelho)
const Degrau: React.FC<{ k: number; g: Geo; atual: number }> = ({ k, g, atual }) => {
  const f = useF();
  const sobe = prog(f, T.degraus[k], 30);
  if (sobe <= 0) {
    return null;
  }
  const H = g.H[k] * (0.04 + 0.96 * sobe);
  const x = k * g.W;
  const { W, D } = g;
  const ativo = atual === k ? 1 : 0;
  const brilho = interpolate(f, [T.degraus[k], T.degraus[k] + 8, T.degraus[k] + 40], [0, 1, 0.35], clamp);
  const texto = prog(f, T.textos[k], 18);
  const rotulo = prog(f, T.degraus[k] + 12, 16);
  const face: React.CSSProperties = { position: "absolute", backfaceVisibility: "visible", boxSizing: "border-box" };
  return (
    <>
      {/* Espelho (lateral esquerda) */}
      <div
        style={{
          ...face,
          left: x - D / 2,
          top: -H,
          width: D,
          height: H,
          transform: "rotateY(-90deg)",
          background: "linear-gradient(180deg, #2A3D66 0%, #15223F 100%)",
          borderTop: `3px solid rgba(201,183,126,0.7)`,
        }}
      />
      {/* Lateral direita (só o último degrau a mostra) */}
      <div
        style={{
          ...face,
          left: x + W - D / 2,
          top: -H,
          width: D,
          height: H,
          transform: "rotateY(90deg)",
          background: "linear-gradient(180deg, #1C2C50 0%, #0E1834 100%)",
        }}
      />
      {/* Piso (topo) */}
      <div
        style={{
          ...face,
          left: x,
          top: -H - D / 2,
          width: W,
          height: D,
          transform: "rotateX(90deg)",
          background: ativo
            ? `radial-gradient(ellipse at 50% 50%, rgba(126,211,33,0.75) 0%, rgba(126,211,33,0.25) 55%, rgba(60,90,60,0.6) 100%)`
            : "linear-gradient(135deg, #3A4C72 0%, #24365C 100%)",
          border: `2px solid ${ativo ? COR.lima : "rgba(201,183,126,0.55)"}`,
          boxShadow: ativo ? "0 0 60px rgba(126,211,33,0.6)" : "none",
        }}
      />
      {/* Frente com o texto */}
      <div
        style={{
          ...face,
          left: x,
          top: -H,
          width: W,
          height: H,
          transform: `translateZ(${D / 2}px)`,
          background: `linear-gradient(170deg, rgba(36,55,94,0.98) 0%, rgba(14,25,52,0.98) 100%)`,
          borderTop: `4px solid ${ativo ? COR.lima : COR.douradoClaro}`,
          borderLeft: "1px solid rgba(201,183,126,0.25)",
          borderRight: "1px solid rgba(201,183,126,0.25)",
          padding: `${g.fonte * 0.55}px ${g.fonte * 0.6}px`,
          overflow: "hidden",
          boxShadow: `inset 0 0 ${80 * brilho}px rgba(126,211,33,${0.35 * brilho})`,
        }}
      >
        <div
          style={{
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: g.fonte * 0.5,
            letterSpacing: g.fonte * 0.08,
            color: COR.douradoClaro,
            textTransform: "uppercase",
            opacity: rotulo,
            whiteSpace: "nowrap",
          }}
        >
          {DEGRAUS[k].quando}
        </div>
        <div style={{ overflow: "hidden", marginTop: g.fonte * 0.25, paddingBottom: 6 }}>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: g.fonte,
              lineHeight: 1.06,
              letterSpacing: -g.fonte * 0.02,
              color: COR.tinta,
              translate: `0px ${(1 - texto) * 110}%`,
              opacity: texto,
            }}
          >
            {DEGRAUS[k].acao}
          </div>
        </div>
        {k === 2 ? <Onda4 fonte={g.fonte} /> : null}
      </div>
    </>
  );
};

const Onda4: React.FC<{ fonte: number }> = ({ fonte }) => {
  const f = useF();
  const a = prog(f, T.onda4, 14);
  return (
    <div
      style={{
        display: "inline-flex",
        marginTop: fonte * 0.35,
        background: COR.lima,
        color: COR.navyProfundo,
        fontFamily: FONTE_TEXTO,
        fontWeight: 700,
        fontSize: fonte * 0.46,
        letterSpacing: 2,
        textTransform: "uppercase",
        padding: `${fonte * 0.12}px ${fonte * 0.32}px`,
        borderRadius: 999,
        opacity: a,
        scale: `${0.8 + 0.2 * a}`,
        transformOrigin: "0% 50%",
        whiteSpace: "nowrap",
      }}
    >
      Onda 4 em janeiro
    </div>
  );
};

// Farol lima: feixe vertical que pula para o degrau atual
const Farol: React.FC<{ g: Geo; posicao: number; topo: number }> = ({ g, posicao, topo }) => {
  const f = useF();
  const a = prog(f, T.degraus[0] + 20, 20);
  const pulsa = 0.75 + 0.25 * Math.sin(f / 6);
  const alto = 120;
  return (
    <div
      style={{
        position: "absolute",
        left: posicao * g.W + g.W / 2 - 40,
        top: -topo - alto,
        width: 80,
        height: alto,
        opacity: a,
        background: `linear-gradient(0deg, rgba(126,211,33,${0.55 * pulsa}) 0%, rgba(126,211,33,0) 100%)`,
        clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)",
        filter: "blur(2px)",
      }}
    >
      <div style={{ position: "absolute", left: 38, top: 0, width: 4, height: alto, background: `linear-gradient(0deg, ${COR.lima}, rgba(126,211,33,0))` }} />
    </div>
  );
};

export const Reeleicao: React.FC = () => {
  const f = useF();
  const fmt = useFormato();
  const { vertical, conteudo } = fmt;
  const larguraUtil = conteudo.x1 - conteudo.x0;

  const g: Geo = vertical
    ? { W: 270, D: 180, H: [260, 450, 640], fonte: 40, ox: 96, oy: 1250 }
    : { W: 420, D: 230, H: [210, 330, 450], fonte: 50, ox: 420, oy: 712 };

  // Degrau atual e câmera que sobe: o palco desce e a inclinação aumenta a cada degrau
  const atual = T.degraus.reduce((acc, t, k) => (f >= t + 6 ? k : acc), 0);
  const passos = T.degraus.map((t) => prog(f, t, 40));
  const subida = passos[0] * 0 + passos[1] * 0.5 + passos[2] * 0.5;
  const desce = interpolate(subida, [0, 1], vertical ? [60, 0] : [20, 0]);
  const olha = interpolate(subida, [0, 1], [-10, -18]);
  const gira = 17 - 3 * subida + Math.sin(f / 80) * 1.2;
  // Farol: posição e altura interpolam entre degraus
  const posicao = interpolate(f, [T.degraus[1], T.degraus[1] + 18, T.degraus[2], T.degraus[2] + 18], [0, 1, 1, 2], { ...clamp, easing: EASE.suave });
  const topo = interpolate(posicao, [0, 1, 2], g.H);
  const nota = prog(f, T.nota, 18);

  return (
    <Cena indice={I}>
      <div style={{ position: "absolute", left: conteudo.x0, top: conteudo.y0, width: larguraUtil, display: "flex" }}>
        <TituloCaixa ini={T.titulo} sobre="Posicionamento" titulo="Do mandato para a *reeleição*" tamanho={vertical ? 64 : 70} />
      </div>

      {/* Palco 3D da escada */}
      <div style={{ position: "absolute", left: 0, top: 0, width: fmt.largura, height: fmt.altura, perspective: vertical ? 2400 : 2200, perspectiveOrigin: vertical ? "50% 30%" : "40% 20%" }}>
        <div
          style={{
            position: "absolute",
            left: g.ox,
            top: g.oy - desce,
            width: 0,
            height: 0,
            transformStyle: "preserve-3d",
            transform: `rotateX(${olha}deg) rotateY(${gira}deg)`,
            transformOrigin: `${(g.W * 3) / 2}px 0px`,
          }}
        >
          {/* Sombra de contato no chão */}
          <div
            style={{
              position: "absolute",
              left: -g.D * 0.4,
              top: -g.D,
              width: g.W * 3 + g.D * 0.8,
              height: g.D * 2,
              transform: "rotateX(90deg)",
              background: "radial-gradient(ellipse at 50% 50%, rgba(2,6,20,0.7) 0%, rgba(2,6,20,0) 70%)",
              opacity: passos[0],
            }}
          />
          {[0, 1, 2].map((k) => (
            <Degrau key={k} k={k} g={g} atual={atual} />
          ))}
          <Farol g={g} posicao={posicao} topo={topo} />
        </div>
      </div>

      {/* Nota discreta: quando começa a propaganda */}
      <div
        style={{
          position: "absolute",
          left: conteudo.x0 + 6,
          top: vertical ? 1396 : 336,
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: FONTE_TEXTO,
          fontWeight: 500,
          fontSize: vertical ? 32 : 28,
          color: COR.tintaSuave,
          opacity: nota,
          translate: `0px ${(1 - nota) * 16}px`,
        }}
      >
        <Icone nome="relogio" tamanho={vertical ? 36 : 32} cor={COR.douradoClaro} />
        Propaganda a partir de 16 de agosto de 2028
      </div>

      <Sfx em={T.degraus[1]} som="subida" volume={0.14} />
      <Sfx em={T.degraus[2]} som="subida" volume={0.16} />
    </Cena>
  );
};
