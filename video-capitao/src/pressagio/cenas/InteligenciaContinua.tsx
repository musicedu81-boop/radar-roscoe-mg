import React from "react";
import { interpolate, random } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Cena, Icone, NomeIcone, prog, Sfx, Titulo, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { useFormato } from "../motion/formato";

// Cena 15 · Inteligência contínua. Um radar grande varre a cidade entre as ondas; cada sinal
// (Clipping diário, Demandas das secretarias, Votação de 2024 por zona, Grupos focais) acende
// exatamente quando o feixe passa por ele, no instante em que a voz o nomeia, e entra na lista
// com um conector. No fim, a regra do documento em destaque sobre o radar esmaecido:
// "A pesquisa mede o quê. O grupo focal explica o porquê."
const I = 14;
const c = cena(I);

const T = {
  titulo: 0,
  radar: 0,
  sinais: [c.p("clipping") - 6, c.p("demandas") - 6, c.p("votação") - 6, c.p("grupos") - 6],
  regra: 165,
  regra2: 180,
};

const SINAIS: { nome: string; icone: NomeIcone; raio: number }[] = [
  { nome: "Clipping diário", icone: "jornal", raio: 0.62 },
  { nome: "Demandas das secretarias", icone: "predio", raio: 0.8 },
  { nome: "Votação de 2024 por zona", icone: "mapa", raio: 0.45 },
  { nome: "Grupos focais", icone: "pessoas", raio: 0.7 },
];

// Feixe: ângulo em graus (0 = para cima), girando no sentido anti-horário. Cada sinal fica no
// ângulo em que o feixe passa no quadro da sua palavra: os quatro caem na metade esquerda, de
// cima para baixo, na ordem da lista.
const VEL = 1.6;
const A0 = 430;
const anguloFeixe = (f: number) => A0 - f * VEL;
const anguloSinal = (k: number) => anguloFeixe(T.sinais[k] + 6);
const atras = (feixe: number, alvo: number) => (((alvo - feixe) % 360) + 360) % 360; // graus desde a passagem

const pos = (cx: number, cy: number, r: number, graus: number) => {
  const a = ((graus - 90) * Math.PI) / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
};

const PONTOS = Array.from({ length: 34 }, (_, i) => ({
  ang: random(`ic-ang-${i}`) * 360,
  r: 0.15 + 0.8 * Math.sqrt(random(`ic-r-${i}`)),
  tam: 2 + random(`ic-t-${i}`) * 3,
}));

type Geo = { cx: number; cy: number; R: number };

const RadarGrande: React.FC<{ g: Geo }> = ({ g }) => {
  const f = useF();
  const surge = prog(f, T.radar, 34);
  const feixe = anguloFeixe(f);
  const { cx, cy, R } = g;
  return (
    <div style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, opacity: surge, scale: `${0.85 + 0.15 * surge}` }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(36,55,94,0.75) 0%, rgba(11,21,48,0.9) 70%, rgba(11,21,48,0.95) 100%)",
          border: `2px solid ${COR.vidroBorda}`,
          boxShadow: "0 40px 90px rgba(2,6,20,0.55), inset 0 0 80px rgba(2,6,20,0.6)",
        }}
      />
      <svg viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} width={R * 2} height={R * 2} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {[0.25, 0.5, 0.75, 1].map((k) => (
          <circle key={k} r={R * k - 1} fill="none" stroke={COR.douradoClaro} strokeOpacity={k === 1 ? 0.5 : 0.2} strokeWidth={k === 1 ? 2 : 1.4} />
        ))}
        <path d={`M ${-R} 0 H ${R} M 0 ${-R} V ${R}`} stroke={COR.douradoClaro} strokeOpacity={0.14} strokeWidth={1.2} />
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i / 72) * Math.PI * 2;
          const longo = i % 6 === 0;
          const r1 = R - (longo ? 22 : 12);
          return (
            <line
              key={i}
              x1={Math.cos(a) * r1}
              y1={Math.sin(a) * r1}
              x2={Math.cos(a) * (R - 4)}
              y2={Math.sin(a) * (R - 4)}
              stroke={COR.douradoClaro}
              strokeOpacity={longo ? 0.6 : 0.3}
              strokeWidth={longo ? 2.4 : 1.4}
            />
          );
        })}
        {/* Pontos de fundo que brilham quando o feixe passa */}
        {PONTOS.map((p, i) => {
          const d = atras(feixe, p.ang);
          const b = Math.exp(-d / 50);
          const q = pos(0, 0, p.r * R, p.ang);
          return <circle key={i} cx={q.x} cy={q.y} r={p.tam} fill={COR.douradoClaro} opacity={0.15 + 0.6 * b} />;
        })}
      </svg>
      {/* Feixe de varredura */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `conic-gradient(from ${feixe}deg, rgba(126,211,33,0.34) 0deg, rgba(126,211,33,0.08) 36deg, rgba(126,211,33,0) 75deg, transparent 360deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: R - 1.5,
          top: 0,
          width: 3,
          height: R,
          transformOrigin: "50% 100%",
          rotate: `${feixe}deg`,
          background: `linear-gradient(0deg, rgba(126,211,33,0.2), ${COR.lima})`,
          boxShadow: "0 0 14px rgba(126,211,33,0.8)",
        }}
      />
      <div style={{ position: "absolute", left: R - 9, top: R - 9, width: 18, height: 18, borderRadius: "50%", background: COR.lima, boxShadow: "0 0 20px rgba(126,211,33,0.9)" }} />
      {SINAIS.map((s, k) => (
        <Sinal key={s.nome} k={k} R={R} feixe={feixe} />
      ))}
    </div>
  );
};

const Sinal: React.FC<{ k: number; R: number; feixe: number }> = ({ k, R, feixe }) => {
  const f = useF();
  const t = T.sinais[k];
  if (f < t + 4) {
    return null;
  }
  const q = pos(R, R, SINAIS[k].raio * R, anguloSinal(k));
  const d = atras(feixe, anguloSinal(k));
  const brilho = Math.exp(-d / 70);
  const onda = (d % 360) / 70;
  const m = Math.min(1, molaSimples(f - t - 4));
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: q.x - 30,
          top: q.y - 30,
          width: 60,
          height: 60,
          borderRadius: "50%",
          border: `3px solid ${COR.lima}`,
          scale: `${0.4 + 1.6 * Math.min(1, onda)}`,
          opacity: Math.max(0, 1 - onda) * 0.85,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: q.x - 13,
          top: q.y - 13,
          width: 26,
          height: 26,
          borderRadius: "50%",
          background: COR.lima,
          border: `3px solid ${COR.branco}`,
          boxSizing: "border-box",
          boxShadow: `0 0 ${16 + 30 * brilho}px rgba(126,211,33,${0.6 + 0.4 * brilho})`,
          scale: `${m}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: q.x + 18,
          top: q.y - 34,
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: 24,
          color: COR.lima,
          opacity: m,
        }}
      >
        {String(k + 1).padStart(2, "0")}
      </div>
    </>
  );
};

// Mola simples sem hook (usada dentro do mapa de sinais)
const molaSimples = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-x / 5) * Math.cos(x / 4.5));

const Item: React.FC<{ k: number; tamanho: number }> = ({ k, tamanho }) => {
  const f = useF();
  const t = T.sinais[k];
  const m = useMola(t + 2, 13);
  const a = Math.min(1, m);
  const icone = tamanho * 1.7;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: f < t ? 0 : a, translate: `${(1 - a) * -40}px 0px` }}>
      <div
        style={{
          width: icone,
          height: icone,
          flex: "none",
          borderRadius: "50%",
          border: `2.5px solid ${COR.lima}`,
          background: "rgba(126,211,33,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 ${24 * (1 - prog(f, t + 4, 30))}px rgba(126,211,33,0.7)`,
        }}
      >
        <Icone nome={SINAIS[k].icone} tamanho={icone * 0.52} cor={COR.lima} />
      </div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: tamanho * 0.55, letterSpacing: 3, color: COR.douradoClaro }}>
        {String(k + 1).padStart(2, "0")}
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: tamanho, letterSpacing: -0.5, color: COR.tinta, whiteSpace: "nowrap" }}>
        {SINAIS[k].nome}
      </div>
    </div>
  );
};

export const InteligenciaContinua: React.FC = () => {
  const f = useF();
  const fmt = useFormato();
  const { vertical, conteudo } = fmt;
  const larguraUtil = conteudo.x1 - conteudo.x0;

  const g: Geo = vertical ? { cx: fmt.largura / 2, cy: 780, R: 330 } : { cx: 1378, cy: 520, R: 318 };
  const lista = vertical ? { x: conteudo.x0 + 10, y: 1150, passo: 74, tamanho: 38 } : { x: conteudo.x0, y: 372, passo: 104, tamanho: 40 };

  // Na regra final o radar e a lista esmaecem e recuam
  const regra = interpolate(f, [T.regra - 8, T.regra + 14], [0, 1], { ...clamp, easing: EASE.suave });
  const painel = prog(f, T.regra - 4, 18);
  const xAncora = lista.x + 760;

  return (
    <Cena indice={I}>
      <div style={{ position: "absolute", left: conteudo.x0, top: conteudo.y0, width: larguraUtil, display: "flex" }}>
        <TituloCaixa ini={T.titulo} sobre="Entre uma onda e outra" titulo="Um *radar* contínuo" tamanho={vertical ? 64 : 70} />
      </div>

      <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.7 * regra, filter: `blur(${4 * regra}px)`, scale: `${1 - 0.04 * regra}` }}>
        <RadarGrande g={g} />

        {/* Conectores lista → sinal (só no horizontal: a lista fica ao lado do radar) */}
        {!vertical ? (
          <svg width={fmt.largura} height={fmt.altura} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {SINAIS.map((s, k) => {
              const t = T.sinais[k];
              const d = prog(f, t + 4, 16);
              if (d <= 0) {
                return null;
              }
              const y0 = lista.y + k * lista.passo + lista.tamanho * 0.85;
              const alvo = pos(g.cx, g.cy, s.raio * g.R, anguloSinal(k));
              const x1 = xAncora + (alvo.x - 16 - xAncora) * d;
              const y1 = y0 + (alvo.y - y0) * d;
              return (
                <g key={s.nome}>
                  <circle cx={xAncora} cy={y0} r={5} fill={COR.douradoClaro} />
                  <line x1={xAncora} y1={y0} x2={x1} y2={y1} stroke={COR.douradoClaro} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="6 7" />
                </g>
              );
            })}
          </svg>
        ) : null}

        <div style={{ position: "absolute", left: lista.x, top: lista.y, display: "flex", flexDirection: "column", gap: lista.passo - lista.tamanho * 1.7 }}>
          {SINAIS.map((s, k) => (
            <Item key={s.nome} k={k} tamanho={lista.tamanho} />
          ))}
        </div>
      </div>

      {/* Regra do documento, em destaque */}
      {f >= T.regra - 6 ? (
        <div
          style={{
            position: "absolute",
            left: conteudo.x0 + (vertical ? 0 : 150),
            width: larguraUtil - (vertical ? 0 : 300),
            top: vertical ? 650 : 380,
            padding: vertical ? "56px 40px" : "56px 60px",
            boxSizing: "border-box",
            borderRadius: 28,
            background: "linear-gradient(160deg, rgba(26,42,74,0.92), rgba(11,21,48,0.92))",
            border: `2px solid ${COR.vidroBorda}`,
            boxShadow: "0 40px 100px rgba(2,6,20,0.6)",
            opacity: painel,
            scale: `${0.94 + 0.06 * painel}`,
            display: "flex",
            flexDirection: "column",
            gap: vertical ? 22 : 16,
            alignItems: "center",
          }}
        >
          <Titulo ini={T.regra} tamanho={vertical ? 64 : 74} alinhar="center">
            {"A pesquisa mede o *quê.*"}
          </Titulo>
          <Titulo ini={T.regra2} tamanho={vertical ? 64 : 74} alinhar="center">
            {"O grupo focal explica o *porquê.*"}
          </Titulo>
        </div>
      ) : null}

      <Sfx em={T.sinais[0] - 2} som="tick" volume={0.12} />
      <Sfx em={T.regra - 6} som="impacto" volume={0.14} />
    </Cena>
  );
};
