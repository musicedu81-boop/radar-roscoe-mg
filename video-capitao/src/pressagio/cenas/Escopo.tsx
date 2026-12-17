import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import type { NomeIcone } from "../motion/Elementos";
import { Cena, Icone, Logo, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 3 · Seis frentes de medição. Órbita em perspectiva em volta do núcleo (a marca, com
// radar): seis nós fantasmas aparecem no tempo musical e cada um acende quando a voz diz o
// nome, com um raio lima que liga o núcleo ao nó. O núcleo conta as frentes acesas (1 a 6).
// A órbita deriva devagar em profundidade (nós da frente maiores). Estado final: os 6 legíveis.
const INDICE = 2;
const { p } = cena(INDICE);

const FRENTES: { nome: string; sub?: string; icone: NomeIcone; palavra: string }[] = [
  { nome: "Prefeitura", sub: "instituição", icone: "predio", palavra: "Prefeitura," },
  { nome: "Prefeito", sub: "pessoa", icone: "pessoas", palavra: "prefeito," },
  { nome: "Secretarias", icone: "documento", palavra: "secretarias," },
  { nome: "Intenção de voto", icone: "check", palavra: "intenção" },
  { nome: "Câmara Municipal", icone: "balao", palavra: "Câmara" },
  { nome: "Reeleição", icone: "alvo", palavra: "reeleição." },
];
const ACENDE = FRENTES.map((fr) => p(fr.palavra) - 6);
const ANGULOS = [-120, -60, 0, 60, 120, 180].map((g) => (g * Math.PI) / 180);

const T = {
  titulo: 0,
  orbita: 6,
  nucleo: 12,
  fantasmas: 24,
  placa: 2,
};

// Placa clara com anéis suaves de radar, entra subindo em perspectiva
const Placa: React.FC<{ x: number; y: number; largura: number; altura: number; cx: number; cy: number }> = ({
  x,
  y,
  largura,
  altura,
  cx,
  cy,
}) => {
  const f = useF();
  const a = prog(f, T.placa, 24);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: largura, height: altura, perspective: 1800 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 30,
          background: COR.papel,
          border: `2px solid ${COR.borda}`,
          boxShadow: "0 40px 80px rgba(2,6,20,0.55)",
          overflow: "hidden",
          opacity: a,
          transform: `translateY(${(1 - a) * 90}px) rotateX(${(1 - a) * 18}deg)`,
          transformOrigin: "50% 100%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: cx - x - 900,
            top: cy - y - 900,
            width: 1800,
            height: 1800,
            borderRadius: "50%",
            background: `repeating-radial-gradient(circle, transparent 0px, transparent 118px, rgba(26,42,74,0.06) 119px, rgba(26,42,74,0.06) 121px)`,
          }}
        />
      </div>
    </div>
  );
};

export const Escopo: React.FC = () => (
  <Cena indice={INDICE}>
    <Conteudo />
  </Cena>
);

const Conteudo: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const V = F.vertical;
  const { x0, y0 } = F.conteudo;

  const cx = V ? F.largura / 2 : 970;
  const cy = V ? 905 : 600;
  const rx = V ? 300 : 560;
  const ry = V ? 392 : 226;
  const raioNucleo = V ? 132 : 128;
  const deriva = interpolate(f, [-6, 240], [0.16, -0.16]);

  const pos = ANGULOS.map((a0) => {
    const a = a0 + deriva;
    const prof = Math.sin(a); // 1 = frente (embaixo), -1 = fundo
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, prof, lado: Math.cos(a) };
  });

  const desenhaOrbita = interpolate(f, [T.orbita, T.orbita + 40], [0, 1], { ...clamp, easing: EASE.suave });
  const acesas = ACENDE.filter((a) => f >= a + 4).length;
  const nucleo = prog(f, T.nucleo, 24);
  const varre = f * 3.2;
  // Cometa lima que percorre a órbita
  const cometa = deriva + f * 0.028;

  return (
    <>
      <div style={{ position: "absolute", left: x0, top: y0, zIndex: 5 }}>
        <TituloCaixa ini={T.titulo} titulo="Seis frentes de *medição*" sobre="Escopo" tamanho={V ? 76 : 70} />
      </div>

      {/* Placa clara onde a órbita vive (contraste palco navy x painel branco) */}
      <Placa x={x0} y={V ? 452 : 334} largura={F.conteudo.x1 - x0} altura={V ? 960 : 532} cx={cx} cy={cy} />

      {/* Órbita, raios e cometa */}
      <svg width={F.largura} height={F.altura} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: prog(f, T.placa + 6, 16) }}>
        <ellipse cx={cx} cy={cy} rx={rx * 1.12} ry={ry * 1.12} fill="none" stroke={COR.navy} strokeOpacity={0.1} strokeWidth={1.5} />
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={COR.douradoEscuro}
          strokeOpacity={0.7}
          strokeWidth={2.5}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - desenhaOrbita}
        />
        <ellipse cx={cx} cy={cy} rx={rx * 0.82} ry={ry * 0.82} fill="none" stroke={COR.navy} strokeOpacity={0.18 * desenhaOrbita} strokeWidth={1.5} strokeDasharray="4 10" />
        {pos.map((ps, i) => {
          const a = prog(f, ACENDE[i], 16);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={cx + (ps.x - cx) * a}
              y2={cy + (ps.y - cy) * a}
              stroke="#5FA516"
              strokeWidth={3.5}
              strokeOpacity={0.9}
              strokeDasharray="2 9"
              strokeLinecap="round"
            />
          );
        })}
        <circle
          cx={cx + Math.cos(cometa) * rx}
          cy={cy + Math.sin(cometa) * ry}
          r={7}
          fill={COR.lima}
          opacity={desenhaOrbita}
          stroke={COR.navy}
          strokeWidth={2}
        />
      </svg>

      {/* Núcleo: marca sobre radar, com a contagem das frentes acesas */}
      <div
        style={{
          position: "absolute",
          left: cx - raioNucleo,
          top: cy - raioNucleo,
          width: raioNucleo * 2,
          height: raioNucleo * 2,
          borderRadius: "50%",
          opacity: nucleo,
          scale: `${0.6 + 0.4 * nucleo}`,
          background: `radial-gradient(circle, ${COR.navy} 0%, ${COR.navyProfundo} 70%)`,
          border: `2px solid ${COR.vidroBorda}`,
          boxShadow: `0 20px 50px rgba(11,21,48,0.45), inset 0 0 40px rgba(2,6,20,0.8)`,
          overflow: "hidden",
          zIndex: 2,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `conic-gradient(from ${varre}deg, rgba(126,211,33,0.32) 0deg, rgba(126,211,33,0) 70deg, transparent 360deg)`,
          }}
        />
        {[0.42, 0.7].map((k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: raioNucleo * (1 - k),
              top: raioNucleo * (1 - k),
              width: raioNucleo * 2 * k,
              height: raioNucleo * 2 * k,
              borderRadius: "50%",
              border: `1px solid rgba(201,183,126,0.25)`,
              boxSizing: "border-box",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
          }}
        >
          <Logo cor={COR.tinta} acento={COR.douradoClaro} tamanho={V ? 50 : 44} />
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, fontFamily: FONTE_TITULO, fontWeight: 800, lineHeight: 1 }}>
            <span style={{ fontSize: V ? 76 : 66, color: acesas > 0 ? COR.lima : COR.tintaSuave, fontVariantNumeric: "tabular-nums" }}>{acesas}</span>
            <span style={{ fontSize: V ? 30 : 26, color: COR.tintaSuave }}>/ 6</span>
          </div>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: COR.douradoClaro }}>FRENTES</div>
        </div>
      </div>

      {/* Nós */}
      {FRENTES.map((fr, i) => (
        <No key={fr.nome} indice={i} x={pos[i].x} y={pos[i].y} prof={pos[i].prof} lado={pos[i].lado} vertical={V} {...fr} />
      ))}

      <Sfx em={ACENDE[0]} som="tick" volume={0.12} />
      <Sfx em={ACENDE[3]} som="tick" volume={0.12} />
      <Sfx em={ACENDE[5]} som="subida" volume={0.15} />
    </>
  );
};

const No: React.FC<{
  indice: number;
  x: number;
  y: number;
  prof: number;
  lado: number;
  vertical: boolean;
  nome: string;
  sub?: string;
  icone: NomeIcone;
}> = ({ indice, x, y, prof, lado, vertical, nome, sub, icone }) => {
  const f = useF();
  const nasce = prog(f, T.fantasmas + indice * 5, 18);
  const ini = ACENDE[indice];
  const luz = prog(f, ini, 14);
  const flash = interpolate(f, [ini, ini + 5, ini + 30], [0, 1, 0], clamp);
  const texto = prog(f, ini + 4, 18);
  const escala = (0.9 + 0.1 * (prof + 1) / 2) * (0.7 + 0.3 * nasce);
  const D = vertical ? 104 : 80;
  const esquerda = !vertical && lado < -0.2;

  const circulo = (
    <div
      style={{
        position: "relative",
        width: D,
        height: D,
        flex: "none",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: luz > 0.5 ? COR.lima : COR.branco,
        border: `${luz > 0.5 ? 3 : 2}px solid ${luz > 0.5 ? COR.navy : COR.borda}`,
        boxShadow: `0 8px 18px rgba(26,42,74,0.18), 0 0 ${50 * flash + 14 * luz}px rgba(126,211,33,${0.15 + 0.6 * flash})`,
      }}
    >
      <Icone nome={icone} tamanho={D * 0.5} cor={luz > 0.5 ? COR.navyProfundo : COR.suave} />
      {flash > 0 ? (
        <div
          style={{
            position: "absolute",
            inset: -14 - 30 * (1 - flash),
            borderRadius: "50%",
            border: `2px solid rgba(126,211,33,${flash})`,
          }}
        />
      ) : null}
    </div>
  );

  const rotulo = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: vertical ? "center" : esquerda ? "flex-end" : "flex-start",
        textAlign: vertical ? "center" : esquerda ? "right" : "left",
        opacity: texto,
        translate: vertical ? `0px ${(1 - texto) * 14}px` : `${(1 - texto) * (esquerda ? 20 : -20)}px 0px`,
        width: vertical ? 280 : undefined,
      }}
    >
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: vertical ? 36 : 34, lineHeight: 1.08, color: COR.navy, whiteSpace: vertical ? "normal" : "nowrap" }}>
        {nome}
      </div>
      {sub ? (
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: COR.douradoEscuro, marginTop: 4 }}>
          {sub}
        </div>
      ) : null}
    </div>
  );

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 0,
        height: 0,
        zIndex: 3 + Math.round((prof + 1) * 5),
        opacity: nasce * (0.55 + 0.45 * Math.max(luz, (prof + 1) / 2)),
      }}
    >
      <div
        style={{
          position: "absolute",
          left: vertical ? -140 : esquerda ? undefined : -D / 2,
          right: esquerda ? -D / 2 : undefined,
          top: vertical ? -D / 2 : -D / 2,
          width: vertical ? 280 : undefined,
          display: "flex",
          flexDirection: vertical ? "column" : esquerda ? "row-reverse" : "row",
          alignItems: "center",
          gap: vertical ? 12 : 18,
          scale: `${escala}`,
          transformOrigin: vertical ? "50% 0%" : esquerda ? "100% 50%" : "0% 50%",
        }}
      >
        {circulo}
        {rotulo}
      </div>
    </div>
  );
};
