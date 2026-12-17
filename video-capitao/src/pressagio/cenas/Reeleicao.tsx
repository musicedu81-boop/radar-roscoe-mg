import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Cena, Icone, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { useFormato } from "../motion/formato";

// Cena 14 · Reeleição. Escada 3D (CSS, preserve-3d) de três degraus que sobem do chão na fala:
// 2027 · 1º semestre · Medir e corrigir; 2027 · 2º semestre · Construir a narrativa; 2028 ·
// Chegar pronto (Onda 4 em janeiro). O piso do degrau atual brilha em lima e a câmera sobe junto.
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

type Geo = {
  W: number;
  D: number;
  H: number[];
  fonte: number;
  ox: number;
  oy: number;
  plinto: number;
};

// Um degrau: bloco maciço com frente (texto), topo (piso) e lateral esquerda (espelho)
const Degrau: React.FC<{ k: number; g: Geo; atual: number }> = ({
  k,
  g,
  atual,
}) => {
  const f = useF();
  const sobe = prog(f, T.degraus[k], 30);
  if (sobe <= 0) {
    return null;
  }
  const H = g.H[k] * (0.04 + 0.96 * sobe);
  const x = k * g.W;
  const { W, D } = g;
  const ativo = atual === k ? 1 : 0;
  const brilho = interpolate(
    f,
    [T.degraus[k], T.degraus[k] + 8, T.degraus[k] + 40],
    [0, 1, 0.35],
    clamp,
  );
  const texto = prog(f, T.textos[k], 18);
  const rotulo = prog(f, T.degraus[k] + 12, 16);
  const face: React.CSSProperties = {
    position: "absolute",
    backfaceVisibility: "visible",
    boxSizing: "border-box",
  };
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
          background: "linear-gradient(180deg, #D9D4C4 0%, #C4BEAB 100%)",
          borderTop: `3px solid ${COR.douradoEscuro}`,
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
          background: "linear-gradient(180deg, #B9B29C 0%, #A39C86 100%)",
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
            ? `radial-gradient(ellipse at 50% 50%, rgba(126,211,33,0.9) 0%, #E4F6CC 38%, #FFFFFF 70%)`
            : `linear-gradient(135deg, ${COR.branco} 0%, ${COR.nota} 100%)`,
          border: `3px solid ${ativo ? COR.lima : COR.douradoEscuro}`,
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
          background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 70%, #F1EEE2 100%)`,
          borderTop: `6px solid ${ativo ? COR.lima : COR.douradoEscuro}`,
          borderLeft: `1px solid ${COR.borda}`,
          borderRight: `1px solid ${COR.borda}`,
          padding: `${g.fonte * 0.55}px ${g.fonte * 0.6}px`,
          overflow: "hidden",
          boxShadow: `inset 0 0 ${60 * brilho}px rgba(126,211,33,${0.3 * brilho})`,
        }}
      >
        <div
          style={{
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: g.fonte * 0.5,
            letterSpacing: g.fonte * 0.08,
            color: COR.douradoEscuro,
            textTransform: "uppercase",
            opacity: rotulo,
            whiteSpace: "nowrap",
          }}
        >
          {DEGRAUS[k].quando}
        </div>
        <div
          style={{
            overflow: "hidden",
            marginTop: g.fonte * 0.25,
            paddingBottom: 6,
          }}
        >
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: g.fonte,
              lineHeight: 1.06,
              letterSpacing: -g.fonte * 0.02,
              color: COR.navy,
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

export const Reeleicao: React.FC = () => {
  const f = useF();
  const fmt = useFormato();
  const { vertical, conteudo } = fmt;
  const larguraUtil = conteudo.x1 - conteudo.x0;

  const g: Geo = vertical
    ? {
        W: 272,
        D: 300,
        H: [350, 560, 770],
        fonte: 40,
        ox: 110,
        oy: 1206,
        plinto: 34,
      }
    : { W: 440, D: 430, H: [170, 235, 350], fonte: 50, ox: 330, oy: 576, plinto: 64 };

  // Degrau atual e câmera que sobe: o palco desce e a inclinação aumenta a cada degrau
  const atual = T.degraus.reduce((acc, t, k) => (f >= t + 6 ? k : acc), 0);
  const passos = T.degraus.map((t) => prog(f, t, 40));
  const subida = passos[0] * 0 + passos[1] * 0.5 + passos[2] * 0.5;
  const desce = interpolate(subida, [0, 1], vertical ? [60, 0] : [20, 0]);
  const olha = interpolate(subida, [0, 1], [-10, -18]);
  const gira = 14 - 3 * subida + Math.sin(f / 80) * 1.2;
  const nota = prog(f, T.nota, 18);
  const plinto = prog(f, -4, 24);

  return (
    <Cena indice={I}>
      <div
        style={{
          position: "absolute",
          left: conteudo.x0,
          top: conteudo.y0,
          width: larguraUtil,
          display: "flex",
        }}
      >
        <TituloCaixa
          ini={T.titulo}
          sobre="Posicionamento"
          titulo="Do mandato para a *reeleição*"
          tamanho={vertical ? 56 : 62}
        />
      </div>

      {/* Palco 3D da escada */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: fmt.largura,
          height: fmt.altura,
          perspective: vertical ? 2400 : 2200,
          perspectiveOrigin: vertical ? "50% 30%" : "40% 20%",
        }}
      >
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
          {/* Plinto claro sob a escada: piso e borda frontal */}
          <div
            style={{
              position: "absolute",
              left: -g.plinto,
              width: g.W * 3 + g.plinto * 2,
              top: -(g.D / 2 + g.plinto),
              height: g.D + g.plinto * 2,
              transform: "rotateX(90deg)",
              background: `linear-gradient(180deg, ${COR.nota} 0%, ${COR.papel} 100%)`,
              border: `2px solid ${COR.douradoEscuro}`,
              boxSizing: "border-box",
              opacity: plinto,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -g.plinto,
              width: g.W * 3 + g.plinto * 2,
              top: 0,
              height: vertical ? 26 : 48,
              transform: `translateZ(${g.D / 2 + g.plinto}px)`,
              background: `linear-gradient(180deg, ${COR.branco} 0%, ${COR.papel} 70%, ${COR.borda} 100%)`,
              borderTop: `3px solid ${COR.lima}`,
              boxSizing: "border-box",
              opacity: plinto,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              fontFamily: FONTE_TEXTO,
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: 1,
              color: COR.navy,
            }}
          >
            {/* No horizontal, a data da propaganda fica gravada na borda do plinto */}
            {vertical ? null : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  opacity: nota,
                }}
              >
                <Icone nome="relogio" tamanho={26} cor={COR.douradoEscuro} />
                Propaganda a partir de 16 de agosto de 2028
              </div>
            )}
          </div>
          {/* Sombra de contato no chão */}
          <div
            style={{
              position: "absolute",
              left: -g.D * 0.4,
              top: -g.D,
              width: g.W * 3 + g.D * 0.8,
              height: g.D * 2,
              transform: "rotateX(90deg)",
              background:
                "radial-gradient(ellipse at 50% 50%, rgba(26,42,74,0.28) 0%, rgba(26,42,74,0) 70%)",
              opacity: passos[0],
            }}
          />
          {[0, 1, 2].map((k) => (
            <Degrau key={k} k={k} g={g} atual={atual} />
          ))}
        </div>
      </div>

      {/* Nota discreta: quando começa a propaganda (no vertical, cartão claro abaixo da escada) */}
      {vertical ? (
        <div
          style={{
            position: "absolute",
            left: conteudo.x0,
            width: vertical ? larguraUtil : undefined,
            boxSizing: "border-box",
            top: vertical ? 1316 : 334,
            display: "flex",
            alignItems: "center",
            justifyContent: vertical ? "center" : "flex-start",
            gap: 14,
            padding: vertical ? "40px 28px" : "14px 26px",
            borderRadius: vertical ? 22 : 999,
            background: COR.papel,
            borderLeft: `8px solid ${COR.lima}`,
            boxShadow: "0 20px 44px rgba(2,6,20,0.45)",
            fontFamily: FONTE_TEXTO,
            fontWeight: 600,
            fontSize: vertical ? 32 : 28,
            color: COR.navy,
            opacity: nota,
            translate: `0px ${(1 - nota) * 16}px`,
          }}
        >
          <Icone
            nome="relogio"
            tamanho={vertical ? 36 : 32}
            cor={COR.douradoEscuro}
          />
          Propaganda a partir de 16 de agosto de 2028
        </div>
      ) : null}

      <Sfx em={T.degraus[1]} som="subida" volume={0.14} />
      <Sfx em={T.degraus[2]} som="subida" volume={0.16} />
    </Cena>
  );
};
