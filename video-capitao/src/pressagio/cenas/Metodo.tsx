import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 7 · Método de trabalho. Anel de 90 dias em perspectiva: 90 marcas se acendem em
// "Ciclos de 90 dias" enquanto o centro conta até 90; o arco lima corre de nó em nó em
// "medir, entender, agir e provar" e fecha o ciclo. Depois, um cometa segue girando.
// A frase-regra entra palavra por palavra, na fala: "Relatório sem plano é planilha."
const INDICE = 6;
const { p } = cena(INDICE);

const NOS = [
  { nome: "Medir", palavra: "medir" },
  { nome: "Entender", palavra: "entender" },
  { nome: "Agir", palavra: "agir" },
  { nome: "Provar", palavra: "provar" },
];

const M = {
  titulo: 0,
  intro: 15,
  marcas: p("Ciclos") - 6,
  conta: p("90") - 6,
  nos: NOS.map((n) => p(n.palavra) - 6),
  fecha: p("provar") + 9,
  frase: ["Relatório", "sem", "plano", "é", "planilha"].map((w) => p(w) - 5),
};

type Layout = {
  cx: number;
  cy: number;
  r: number;
  no: number; // diâmetro do nó
  rotulo: number; // tamanho do rótulo
  lateralAbaixo: boolean; // rótulos dos nós laterais abaixo do nó
  baseAoLado: boolean; // rótulo do nó de baixo à direita (longe da legenda)
  intro: { x: number; y: number; w: number };
  frase: { x: number; y: number; w: number; tamanho: number };
  painel: { x: number; y: number; w: number; h: number }; // painel claro do anel
  cartao?: { x: number; y: number; w: number; h: number }; // cartão claro da regra (horizontal)
};

const layout = (F: Formato): Layout =>
  F.vertical
    ? {
        cx: 540,
        cy: 900,
        r: 214,
        no: 86,
        rotulo: 38,
        lateralAbaixo: false,
        baseAoLado: false,
        intro: { x: F.conteudo.x0, y: 440, w: F.conteudo.x1 - F.conteudo.x0 },
        frase: { x: F.conteudo.x0 + 44, y: 1240, w: F.conteudo.x1 - F.conteudo.x0 - 88, tamanho: 62 },
        painel: { x: F.conteudo.x0, y: 548, w: F.conteudo.x1 - F.conteudo.x0, h: 892 },
      }
    : {
        cx: 1330,
        cy: 506,
        r: 210,
        no: 88,
        rotulo: 44,
        lateralAbaixo: false,
        baseAoLado: false,
        intro: { x: F.conteudo.x0, y: 356, w: 640 },
        frase: { x: F.conteudo.x0 + 44, y: 500, w: 640, tamanho: 68 },
        painel: { x: 846, y: 150, w: F.conteudo.x1 - 14 - 846, h: 712 },
        cartao: { x: F.conteudo.x0, y: 466, w: 724, h: 296 },
      };

// Fração do arco: chega a cada nó quando a voz diz o verbo e fecha depois de "provar"
const fracArco = (f: number) =>
  interpolate(f, [M.nos[0], M.nos[1], M.nos[2], M.nos[3], M.fecha], [0, 0.25, 0.5, 0.75, 1], {
    ...clamp,
    easing: EASE.suave,
  });

const Anel: React.FC<{ L: Layout }> = ({ L }) => {
  const f = useF();
  const surge = prog(f, M.marcas - 4, 20);
  const varre = interpolate(f, [M.marcas, M.marcas + 36], [0, 1], { ...clamp, easing: EASE.entrada });
  const arco = fracArco(f);
  const lado = (L.r + 60) * 2;
  const c = lado / 2;
  const circ = 2 * Math.PI * L.r;
  const cometa = interpolate(f, [M.fecha, M.fecha + 8], [0, 1], clamp);
  const angCometa = -90 + (f - M.fecha) * 2.6;
  return (
    <svg
      width={lado}
      height={lado}
      viewBox={`0 0 ${lado} ${lado}`}
      style={{ position: "absolute", left: L.cx - c, top: L.cy - c, overflow: "visible" }}
    >
      {/* trilho */}
      <circle cx={c} cy={c} r={L.r} fill="none" stroke="rgba(26,42,74,0.1)" strokeWidth={10} opacity={surge} />
      {/* 90 marcas, uma por dia */}
      {Array.from({ length: 90 }, (_, k) => {
        const fr = k / 90;
        if (fr > varre) return null;
        const a = (fr * 360 - 90) * (Math.PI / 180);
        const r1 = L.r + 22;
        const r2 = L.r + (k % 15 === 0 ? 42 : 32);
        const acesa = fr <= arco;
        return (
          <line
            key={k}
            x1={c + r1 * Math.cos(a)}
            y1={c + r1 * Math.sin(a)}
            x2={c + r2 * Math.cos(a)}
            y2={c + r2 * Math.sin(a)}
            stroke={acesa ? COR.lima : COR.douradoEscuro}
            strokeOpacity={acesa ? 1 : 0.45}
            strokeWidth={k % 15 === 0 ? 3 : 2}
            strokeLinecap="round"
          />
        );
      })}
      {/* arco lima */}
      <circle
        cx={c}
        cy={c}
        r={L.r}
        fill="none"
        stroke={COR.lima}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={`${circ * arco} ${circ}`}
        transform={`rotate(-90 ${c} ${c})`}
        style={{ filter: "drop-shadow(0 3px 8px rgba(126,211,33,0.45))" }}
      />
      {/* cometa que segue girando depois que o ciclo fecha */}
      {cometa > 0 ? (
        <g opacity={cometa}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = ((angCometa - i * 4) * Math.PI) / 180;
            return (
              <circle
                key={i}
                cx={c + L.r * Math.cos(a)}
                cy={c + L.r * Math.sin(a)}
                r={9 - i * 1.3}
                fill={COR.navy}
                opacity={1 - i * 0.16}
              />
            );
          })}
        </g>
      ) : null}
    </svg>
  );
};

const No: React.FC<{ L: Layout; k: number }> = ({ L, k }) => {
  const f = useF();
  const ang = (k * 90 - 90) * (Math.PI / 180);
  const x = L.cx + L.r * Math.cos(ang);
  const y = L.cy + L.r * Math.sin(ang);
  const vaga = prog(f, M.marcas + 6 + k * 4, 14);
  const acende = prog(f, M.nos[k], 12);
  const pulso = interpolate(f, [M.nos[k], M.nos[k] + 24], [0, 1], clamp);
  const d = L.no;
  // posição do rótulo
  const gap = 22;
  let pos: React.CSSProperties;
  if (k === 0) pos = { left: x, top: y - d / 2 - gap, translate: "-50% -100%" };
  else if (k === 2 && L.baseAoLado) pos = { left: x + d / 2 + gap, top: y, translate: "0% -50%" };
  else if (k === 2) pos = { left: x, top: y + d / 2 + gap - 6, translate: "-50% 0%" };
  else if (L.lateralAbaixo) pos = { left: x, top: y + d / 2 + 14, translate: "-50% 0%" };
  else if (k === 1) pos = { left: x + d / 2 + gap, top: y, translate: "0% -50%" };
  else pos = { left: x - d / 2 - gap, top: y, translate: "-100% -50%" };
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - d / 2,
          top: y - d / 2,
          width: d,
          height: d,
          borderRadius: "50%",
          scale: `${(0.6 + 0.4 * vaga) * (1 + 0.12 * acende * (1 - pulso))}`,
          opacity: vaga,
          background: acende > 0.5 ? COR.lima : COR.branco,
          border: `3px solid ${acende > 0.5 ? COR.lima : COR.douradoEscuro}`,
          boxShadow: `0 0 ${30 * acende}px rgba(126,211,33,${0.5 * acende}), 0 10px 22px rgba(11,21,48,0.18)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: d * 0.42,
          color: acende > 0.5 ? COR.navyProfundo : COR.douradoEscuro,
        }}
      >
        {k + 1}
      </div>
      {/* anel de pulso no instante em que acende */}
      <div
        style={{
          position: "absolute",
          left: x - d / 2,
          top: y - d / 2,
          width: d,
          height: d,
          borderRadius: "50%",
          border: `2px solid ${COR.lima}`,
          scale: `${1 + pulso * 0.9}`,
          opacity: acende * (1 - pulso),
        }}
      />
      <div
        style={{
          position: "absolute",
          ...pos,
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: L.rotulo,
          letterSpacing: -0.5,
          whiteSpace: "nowrap",
          color: acende > 0.5 ? COR.navy : COR.suave,
          opacity: 0.45 * vaga + 0.55 * acende,
        }}
      >
        {NOS[k].nome}
      </div>
    </>
  );
};

// Frase-regra: cada palavra sobe por trás de uma máscara quando a voz a diz
const Frase: React.FC<{ L: Layout }> = ({ L }) => {
  const f = useF();
  const palavras = ["Relatório", "sem", "plano", "é", "planilha."];
  const t = L.frase.tamanho;
  const regra = prog(f, M.frase[0] - 2, 14);
  return (
    <div style={{ position: "absolute", left: L.frase.x, top: L.frase.y, width: L.frase.w }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: FONTE_TEXTO,
          fontWeight: 700,
          fontSize: 22,
          letterSpacing: 6,
          color: COR.douradoEscuro,
          opacity: regra,
          marginBottom: 14,
        }}
      >
        <span style={{ width: 44 * regra, height: 4, background: COR.lima, borderRadius: 2 }} />
        REGRA
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          columnGap: t * 0.26,
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: t,
          lineHeight: 1.06,
          letterSpacing: -t * 0.025,
        }}
      >
        {palavras.map((w, i) => {
          const a = prog(f, M.frase[i], 14);
          const chave = i === palavras.length - 1;
          const linha = chave ? prog(f, M.frase[i] + 10, 18) : 0;
          return (
            <span key={w} style={{ display: "inline-block", overflow: "hidden", paddingBottom: t * 0.12 }}>
              <span
                style={{
                  display: "inline-block",
                  position: "relative",
                  translate: `0px ${(1 - a) * t}px`,
                  opacity: a,
                  color: chave ? COR.douradoEscuro : COR.navy,
                }}
              >
                {w}
                {chave ? (
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: -t * 0.02,
                      height: Math.max(5, t * 0.07),
                      width: `${linha * 92}%`,
                      background: COR.lima,
                      borderRadius: 4,
                    }}
                  />
                ) : null}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Metodo: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const L = layout(F);
  const assenta = interpolate(f, [0, 50], [0, 1], { ...clamp, easing: EASE.entrada });
  const deriva = Math.sin(f / 70);
  const rx = 30 * (1 - assenta) + (F.vertical ? 5 : 8) + deriva * 1.2;
  const ry = (F.vertical ? 0 : -16) * (1 - assenta) + (F.vertical ? 0 : -5) + deriva * 1.5;
  const centro = prog(f, M.conta, 14);
  const painel = prog(f, M.marcas - 10, 20);
  const cartao = prog(f, M.frase[0] - 4, 14);
  const intro = prog(f, M.intro, 18);
  // a introdução cede lugar à regra no horizontal (mesma coluna)
  const introSai = F.vertical ? 1 : interpolate(f, [M.frase[0] - 10, M.frase[0]], [1, 0.35], clamp);

  return (
    <Cena indice={INDICE}>
      <div style={{ position: "absolute", inset: 0, perspective: 1900, perspectiveOrigin: `${(L.cx / F.largura) * 100}% 45%` }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
            transformOrigin: `${L.cx}px ${L.cy}px`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: L.painel.x,
              top: L.painel.y,
              width: L.painel.w,
              height: L.painel.h,
              borderRadius: 28,
              background: `radial-gradient(ellipse at 50% 40%, ${COR.branco} 0%, ${COR.papel} 100%)`,
              boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
              opacity: painel,
              transform: `translateY(${(1 - painel) * 60}px)`,
            }}
          />
          <Anel L={L} />
          {NOS.map((_, k) => (
            <No key={k} L={L} k={k} />
          ))}
          {/* centro: 90 dias */}
          <div
            style={{
              position: "absolute",
              left: L.cx,
              top: L.cy,
              translate: "-50% -50%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              opacity: centro,
              scale: `${0.85 + 0.15 * centro}`,
            }}
          >
            <Contador
              ini={M.conta}
              valor={90}
              dur={26}
              style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 150, lineHeight: 0.95, color: COR.navy, letterSpacing: -4 }}
            />
            <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 26, letterSpacing: 10, color: COR.douradoEscuro, marginTop: 6, paddingLeft: 10 }}>
              DIAS
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: L.intro.x,
          top: L.intro.y,
          width: L.intro.w,
          fontFamily: FONTE_TEXTO,
          fontWeight: 500,
          fontSize: F.vertical ? 36 : 34,
          lineHeight: 1.3,
          color: COR.tintaSuave,
          opacity: intro * introSai,
          translate: `0px ${(1 - intro) * 20}px`,
        }}
      >
        Cada onda fecha um ciclo. A pesquisa só vale quando muda uma <span style={{ color: COR.lima, fontWeight: 700 }}>decisão</span>.
      </div>
      {L.cartao ? (
        <div
          style={{
            position: "absolute",
            left: L.cartao.x,
            top: L.cartao.y,
            width: L.cartao.w,
            height: L.cartao.h,
            borderRadius: 26,
            background: COR.branco,
            borderLeft: `12px solid ${COR.lima}`,
            boxShadow: "0 34px 70px rgba(2,6,20,0.55)",
            opacity: cartao,
            transform: `perspective(1400px) rotateY(${(1 - cartao) * 30}deg) translateX(${(1 - cartao) * -40}px)`,
            transformOrigin: "0% 50%",
          }}
        />
      ) : null}
      <Frase L={L} />

      <div style={{ position: "absolute", left: F.margem, top: F.conteudo.y0, maxWidth: F.conteudo.x1 - F.margem }}>
        <TituloCaixa ini={M.titulo} sobre="Método de trabalho" titulo="Do dado à *decisão*" tamanho={F.vertical ? 72 : 66} />
      </div>

      <Sfx em={M.marcas} som="subida" volume={0.14} />
      <Sfx em={M.nos[0]} som="tick" volume={0.16} />
      <Sfx em={M.fecha} som="swoosh" volume={0.14} />
    </Cena>
  );
};
