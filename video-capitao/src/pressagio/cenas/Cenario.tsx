import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Etiqueta, prog, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { Pilula } from "../ui";
import { useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 2 · Ponto de partida. Três peças em perspectiva, em sequência: (1) a pesquisa que
// circula, um documento claro que recebe os carimbos "Método?", "Amostra?", "Período?" (FATO);
// (2) a rejeição sentida, um medidor sem escala cujo ponteiro procura e não acha valor
// (INTERPRETAÇÃO); (3) a resposta: a Onda 1 cria a linha de base própria, linha lima que se
// desenha como eixo zero. A terceira ganha o destaque no fim.
const INDICE = 1;
const { p } = cena(INDICE);

const T = {
  titulo: 0,
  doc: p("pesquisa") - 8,
  carimbos: [p("circula") - 4, p("não") - 6, p("não") + 4],
  medidor: 45,
  base: p("Onda") - 6,
  ondaUm: p("1") - 4,
  linha: p("linha") - 8,
};

const e = (f: number, a: number, d: number) => prog(f, a, d);

// Painel de vidro que entra em 3D (mola), com foco controlado pela cena
const Painel: React.FC<{
  ini: number;
  foco: number; // 0..1
  destaque?: number; // 0..1: borda lima
  vertical: boolean;
  largura: number;
  altura: number;
  grafico: React.ReactNode;
  topo: React.ReactNode;
  titulo: string;
  sub?: string;
}> = ({ ini, foco, destaque = 0, vertical, largura, altura, grafico, topo, titulo, sub }) => {
  const f = useF();
  const m = useMola(ini, 15);
  const a = Math.min(1, m);
  const texto = e(f, ini + 10, 18);
  return (
    <div style={{ perspective: 1600, width: largura, height: altura, flex: "none" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: vertical ? "row" : "column",
          alignItems: vertical ? "center" : "stretch",
          gap: vertical ? 34 : 22,
          padding: vertical ? "26px 34px" : "30px 34px 34px",
          borderRadius: 26,
          background: COR.papel,
          border: `${destaque > 0 ? 4 : 2}px solid ${destaque > 0 ? `rgba(126,211,33,${0.5 + 0.5 * destaque})` : COR.borda}`,
          boxShadow: `0 34px 70px rgba(2,6,20,0.55)${destaque > 0 ? `, 0 0 ${60 * destaque}px rgba(126,211,33,${0.4 * destaque})` : ""}`,
          opacity: a,
          transform: `translateY(${(1 - m) * 120}px) rotateX(${(1 - m) * 28}deg) translateZ(${(1 - m) * -200 - (1 - foco) * 120}px)`,
          transformOrigin: "50% 100%",
        }}
      >
        <div
          style={{
            flex: vertical ? "none" : 1,
            width: vertical ? 380 : undefined,
            height: vertical ? "100%" : undefined,
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: COR.azulClaro,
            borderRadius: 18,
          }}
        >
          {grafico}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: vertical ? 1 : "none" }}>
          {topo}
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: vertical ? 42 : 38,
              lineHeight: 1.1,
              color: COR.navy,
              opacity: texto,
              translate: `0px ${(1 - texto) * 18}px`,
            }}
          >
            {titulo}
          </div>
          {sub ? (
            <div style={{ fontFamily: FONTE_TEXTO, fontSize: vertical ? 32 : 30, color: COR.suave, opacity: e(f, ini + 16, 18) }}>{sub}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

// Selo claro (sobre o painel branco), como no documento
const SeloClaro: React.FC<{ ini: number; tipo: "fato" | "int"; texto: string }> = ({ ini, tipo, texto }) => {
  const a = e(useF(), ini, 14);
  return (
    <div style={{ opacity: a, scale: `${0.85 + 0.15 * a}`, transformOrigin: "0% 50%", alignSelf: "flex-start" }}>
      <Pilula tipo={tipo} tamanho={20}>
        {texto}
      </Pilula>
    </div>
  );
};

// (1) Documento externo com carimbos
const Documento: React.FC<{ escala: number }> = ({ escala }) => {
  const f = useF();
  const giro = Math.sin(f / 50) * 3;
  return (
    <div style={{ position: "relative", width: 380 * escala, height: 250 * escala, perspective: 900 }}>
      <div
        style={{
          position: "absolute",
          left: 20 * escala,
          top: 0,
          width: 190 * escala,
          height: 248 * escala,
          background: COR.papel,
          borderRadius: 10 * escala,
          boxShadow: "0 18px 34px rgba(26,42,74,0.28)",
          border: `1.5px solid ${COR.borda}`,
          transform: `rotateY(${18 + giro}deg) rotateZ(-4deg)`,
          padding: 18 * escala,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 9 * escala,
        }}
      >
        <div style={{ height: 14 * escala, width: "70%", background: COR.navy, borderRadius: 3 }} />
        <div style={{ height: 3 * escala, width: "100%", background: COR.borda }} />
        {[92, 78, 96, 64, 88, 72, 58].map((w, i) => (
          <div key={i} style={{ height: 8 * escala, width: `${w}%`, background: "#D9D6CB", borderRadius: 2 }} />
        ))}
        <div
          style={{
            position: "absolute",
            right: 14 * escala,
            bottom: 6 * escala,
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: 96 * escala,
            color: "rgba(26,42,74,0.13)",
            lineHeight: 1,
          }}
        >
          ?
        </div>
      </div>
      {["Método?", "Amostra?", "Período?"].map((t, i) => {
        const ini = T.carimbos[i];
        const a = interpolate(f, [ini, ini + 7], [0, 1], { ...clamp, easing: EASE.entrada });
        const brilho = interpolate(f, [ini + 3, ini + 6, ini + 30], [0, 1, 0], clamp);
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: (150 + (i % 2) * 34) * escala,
              top: (22 + i * 74) * escala,
              rotate: `${[-8, 5, -4][i]}deg`,
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: 30 * escala,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: COR.alerta,
              border: `${3 * escala}px solid ${COR.alerta}`,
              borderRadius: 8 * escala,
              padding: `${4 * escala}px ${14 * escala}px`,
              background: COR.branco,
              opacity: a,
              scale: `${1.8 - 0.8 * a}`,
              boxShadow: `0 6px 14px rgba(26,42,74,0.18), 0 0 ${26 * brilho}px rgba(224,121,91,${0.6 * brilho})`,
            }}
          >
            {t}
          </div>
        );
      })}
    </div>
  );
};

// (2) Medidor sem escala: o ponteiro procura e não assenta
const Medidor: React.FC<{ escala: number }> = ({ escala }) => {
  const f = useF();
  const a = e(f, T.medidor + 4, 26);
  const angulo = -90 + a * 90 + Math.sin((f - T.medidor) / 11) * 58 * a;
  const L = 300 * escala;
  return (
    <svg viewBox="-160 -150 320 175" width={L} height={(L * 175) / 320} style={{ overflow: "visible" }}>
      <path d="M-130 0 A130 130 0 0 1 130 0" fill="none" stroke={COR.borda} strokeWidth={14} strokeLinecap="round" />
      <path
        d="M-130 0 A130 130 0 0 1 130 0"
        fill="none"
        stroke={COR.douradoEscuro}
        strokeWidth={3}
        strokeDasharray="3 13"
        pathLength={408}
        strokeDashoffset={0}
        opacity={a}
      />
      {Array.from({ length: 11 }, (_, i) => {
        const t = Math.PI - (i / 10) * Math.PI;
        return (
          <line
            key={i}
            x1={Math.cos(t) * 104}
            y1={-Math.sin(t) * 104}
            x2={Math.cos(t) * 116}
            y2={-Math.sin(t) * 116}
            stroke={COR.suave}
            strokeWidth={2}
            opacity={0.6 * a}
          />
        );
      })}
      <g transform={`rotate(${angulo})`} opacity={0.45 + 0.4 * a}>
        <line x1={0} y1={0} x2={0} y2={-104} stroke={COR.navy} strokeWidth={4} strokeLinecap="round" strokeDasharray="10 7" />
      </g>
      <circle r={10} fill={COR.navy} />
      <text
        x={0}
        y={-36}
        textAnchor="middle"
        fontFamily={FONTE_TITULO}
        fontWeight={800}
        fontSize={84}
        fill={COR.douradoEscuro}
        opacity={e(f, T.medidor + 14, 18)}
      >
        ?
      </text>
    </svg>
  );
};

// (3) Linha de base: eixo com as quatro ondas e a linha lima que nasce na Onda 1
const LinhaDeBase: React.FC<{ escala: number }> = ({ escala }) => {
  const f = useF();
  const eixo = e(f, T.base + 6, 22);
  const linha = interpolate(f, [T.linha, T.linha + 26], [0, 1], { ...clamp, easing: EASE.suave });
  const ponto = e(f, T.ondaUm, 14);
  const pulso = ((f - T.ondaUm) % 40) / 40;
  const W = 400;
  const xs = [40, 150, 260, 370];
  const y0 = 120;
  return (
    <svg viewBox={`0 0 ${W} 200`} width={W * escala} height={200 * escala} style={{ overflow: "visible" }}>
      <line x1={20} y1={20} x2={20} y2={175} stroke={COR.suave} strokeWidth={2} opacity={0.7 * eixo} />
      <line x1={20} y1={175} x2={20 + 370 * eixo} y2={175} stroke={COR.suave} strokeWidth={2} opacity={0.7} />
      {xs.map((x, i) => (
        <g key={x} opacity={eixo}>
          <line x1={x} y1={30} x2={x} y2={175} stroke={COR.suave} strokeWidth={1.5} strokeDasharray="4 8" opacity={i === 0 ? 0.8 : 0.4} />
          <text
            x={x}
            y={198}
            textAnchor="middle"
            fontFamily={FONTE_TEXTO}
            fontWeight={700}
            fontSize={22}
            letterSpacing={1}
            fill={i === 0 ? COR.navy : COR.suave}
          >
            {i === 0 ? "ONDA 1" : `${i + 1}`}
          </text>
        </g>
      ))}
      <line
        x1={xs[0]}
        y1={y0}
        x2={xs[0] + (xs[3] + 10 - xs[0]) * linha}
        y2={y0}
        stroke={COR.lima}
        strokeWidth={6}
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 8px rgba(126,211,33,0.7))" }}
      />
      <text x={xs[0] + 14} y={y0 - 18} fontFamily={FONTE_TEXTO} fontWeight={700} fontSize={20} letterSpacing={2} fill={COR.navy} opacity={e(f, T.linha + 10, 16)}>
        LINHA DE BASE
      </text>
      {f > T.ondaUm ? <circle cx={xs[0]} cy={y0} r={12 + pulso * 26} fill="none" stroke={COR.lima} strokeWidth={2} opacity={(1 - pulso) * 0.8} /> : null}
      <circle cx={xs[0]} cy={y0} r={12 * ponto} fill={COR.lima} stroke={COR.navy} strokeWidth={3 * ponto} />
    </svg>
  );
};

export const Cenario: React.FC = () => (
  <Cena indice={INDICE}>
    <Conteudo />
  </Cena>
);

const Conteudo: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const V = F.vertical;
  const { x0, x1, y0 } = F.conteudo;
  const largura = x1 - x0;

  // Foco: quando a resposta (Onda 1) entra, as duas primeiras recuam um pouco
  const recua = interpolate(f, [T.base, T.base + 16], [1, 0.72], { ...clamp, easing: EASE.suave });
  const destaque = e(f, T.linha, 20);

  const gap = V ? 30 : 54;
  const painelL = V ? largura : (largura - gap * 2) / 3;
  const painelA = V ? 300 : 530;
  const escala = V ? 0.9 : 1.18;
  const deriva = V ? 0 : interpolate(f, [0, 180], [-5, 3], clamp);

  return (
    <>
      <div style={{ position: "absolute", left: x0, top: y0 }}>
        <TituloCaixa ini={T.titulo} titulo="Ponto de *partida*" sobre="Cenário" tamanho={V ? 78 : 70} />
      </div>
      <div
        style={{
          position: "absolute",
          left: x0,
          top: V ? 452 : 336,
          width: largura,
          display: "flex",
          flexDirection: V ? "column" : "row",
          gap,
          transform: `perspective(2400px) rotateY(${deriva}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <Painel
          ini={T.doc}
          foco={recua}
          vertical={V}
          largura={painelL}
          altura={painelA}
          grafico={<Documento escala={escala} />}
          topo={<SeloClaro ini={T.doc + 8} tipo="fato" texto="Fato" />}
          titulo="Uma pesquisa que não é nossa"
        />
        <Painel
          ini={T.medidor}
          foco={recua}
          vertical={V}
          largura={painelL}
          altura={painelA}
          grafico={<Medidor escala={escala} />}
          topo={<SeloClaro ini={T.medidor + 8} tipo="int" texto="Interpretação" />}
          titulo="Rejeição sentida"
          sub="Ninguém mediu"
        />
        <Painel
          ini={T.base}
          foco={1}
          destaque={destaque}
          vertical={V}
          largura={painelL}
          altura={painelA}
          grafico={<LinhaDeBase escala={V ? escala : 1.1} />}
          topo={
            <Etiqueta ini={T.base + 8} tamanho={20}>
              A resposta
            </Etiqueta>
          }
          titulo="Onda 1 = linha de base própria"
        />
      </div>
      <Sfx em={T.carimbos[0]} som="tick" volume={0.14} />
      <Sfx em={T.linha} som="subida" volume={0.16} />
    </>
  );
};
