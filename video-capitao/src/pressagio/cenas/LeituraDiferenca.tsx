import React from "react";
import { interpolate, spring } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Icone, NomeIcone, prog, Selo, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 5 · Leitura da diferença. Matriz 2x2 num plano 3D: eixo horizontal = Prefeitura,
// eixo vertical = prefeito. Os quatro quadrantes vazios se desenham em "combinação"; cada um
// acende quando a voz diz o verbo (aproximar, corrigir, proteger, investigar). Marcadores lima
// deslizam nos eixos para mostrar qual combinação está sendo lida.
const INDICE = 4;
const { p } = cena(INDICE);

type Quadrante = {
  col: 0 | 1; // 0 = Prefeitura baixa, 1 = Prefeitura alta
  lin: 0 | 1; // 0 = prefeito alto (em cima), 1 = prefeito baixo
  tag: string;
  verbo: string;
  detalhe?: string;
  icone: NomeIcone;
  cor: string;
  ini: number;
};

const QUADRANTES: Quadrante[] = [
  { col: 1, lin: 1, tag: "Prefeitura acima", verbo: "Aproximar", detalhe: "o prefeito das entregas", icone: "pessoas", cor: COR.lima, ini: p("aproximar") - 6 },
  { col: 0, lin: 0, tag: "Prefeito acima", verbo: "Corrigir", detalhe: "a secretaria mais fraca", icone: "alvo", cor: COR.lima, ini: p("corrigir") - 6 },
  { col: 1, lin: 0, tag: "Dois em alta", verbo: "Proteger", detalhe: "e comunicar", icone: "escudo", cor: COR.lima, ini: p("proteger") - 6 },
  { col: 0, lin: 1, tag: "Dois em baixa", verbo: "Investigar", detalhe: "com grupo focal", icone: "lupa", cor: COR.douradoClaro, ini: p("investigar") - 6 },
];

const M = {
  titulo: 0,
  eixos: 12,
  celulas: p("combinação") - 6,
  selo: 30,
  fim: p("focal") + 12, // todos voltam ao mesmo peso
};

type Layout = {
  x: number; // área da matriz
  y: number;
  w: number;
  h: number;
  vao: number;
  verbo: number;
  detalhe: number;
  icone: number;
  empilha: boolean; // conteúdo da célula empilhado (vertical)
  painel: { x: number; y: number; w: number; h: number }; // painel claro sob a matriz
};

const layout = (F: Formato): Layout =>
  F.vertical
    ? {
        x: 178,
        y: 590,
        w: F.conteudo.x1 - 36 - 178,
        h: 730,
        vao: 18,
        verbo: 50,
        detalhe: 30,
        icone: 50,
        empilha: true,
        painel: { x: F.conteudo.x0, y: 530, w: F.conteudo.x1 - F.conteudo.x0, h: 910 },
      }
    : {
        x: 430,
        y: 350,
        w: F.conteudo.x1 - 44 - 430,
        h: 436,
        vao: 20,
        verbo: 58,
        detalhe: 30,
        icone: 58,
        empilha: false,
        painel: { x: 290, y: 318, w: F.conteudo.x1 - 290, h: 548 },
      };

const Celula: React.FC<{ q: Quadrante; L: Layout; proximo?: number }> = ({ q, L, proximo }) => {
  const f = useF();
  const cw = (L.w - L.vao) / 2;
  const ch = (L.h - L.vao) / 2;
  const x = L.x + q.col * (cw + L.vao);
  const y = L.y + q.lin * (ch + L.vao);
  // Vaga tracejada (antes de acender)
  const k = QUADRANTES.indexOf(q);
  const vaga = prog(f, M.celulas + k * 4, 14);
  // Acende: vira de baixo para cima
  const m = spring({ frame: f - q.ini, fps: 30, config: { damping: 14, mass: 0.9, stiffness: 130 } });
  const a = Math.min(1, m);
  // Foco: brilho lima até a próxima célula acender
  const foco =
    proximo === undefined
      ? interpolate(f, [q.ini, q.ini + 8, M.fim, M.fim + 14], [0, 1, 1, 0], clamp)
      : interpolate(f, [q.ini, q.ini + 8, proximo, proximo + 12], [0, 1, 1, 0], clamp);
  const t = (d: number) => prog(f, q.ini + d, 14);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: cw,
          height: ch,
          borderRadius: 20,
          border: "2px dashed rgba(26,42,74,0.22)",
          opacity: vaga * (1 - a),
          scale: `${0.94 + 0.06 * vaga}`,
        }}
      />
      <div style={{ position: "absolute", left: x, top: y, width: cw, height: ch, perspective: 1200 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 20,
            background: COR.branco,
            border: `${2 + foco}px solid ${foco > 0.01 ? `rgba(126,211,33,${0.4 + 0.6 * foco})` : COR.borda}`,
            boxShadow: `0 14px 30px rgba(11,21,48,0.14), 0 0 ${34 * foco}px rgba(126,211,33,${0.4 * foco})`,
            opacity: a,
            transform: `rotateX(${(1 - m) * (q.lin === 0 ? 60 : -60)}deg) translateZ(${(1 - m) * -160}px)`,
            transformOrigin: q.lin === 0 ? "50% 100%" : "50% 0%",
            padding: L.empilha ? "30px 30px 30px 40px" : "30px 40px 30px 52px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: L.empilha ? "flex-end" : "center",
            gap: 6,
            overflow: "hidden",
          }}
        >
          {/* faixa de ação à esquerda (lima = ação; dourado = investigar) */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 12,
              background: q.cor === COR.lima ? COR.lima : COR.dourado,
              transformOrigin: "50% 100%",
              scale: `1 ${t(0)}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: L.empilha ? 26 : 40,
              top: L.empilha ? 26 : "50%",
              translate: L.empilha ? "0px 0px" : "0px -50%",
              opacity: 0.25 + 0.75 * t(6),
              scale: `${0.7 + 0.3 * t(6)}`,
            }}
          >
            <div
              style={{
                width: L.icone * 1.6,
                height: L.icone * 1.6,
                borderRadius: "50%",
                background: q.cor === COR.lima ? COR.lima : COR.douradoFundo,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icone nome={q.icone} tamanho={L.icone} cor={COR.navy} />
            </div>
          </div>
          <div
            style={{
              fontFamily: FONTE_TEXTO,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: COR.douradoEscuro,
              opacity: t(2),
            }}
          >
            {q.tag}
          </div>
          <div
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: L.verbo,
              lineHeight: 1.05,
              letterSpacing: -L.verbo * 0.02,
              color: COR.navy,
              opacity: t(4),
              translate: `0px ${(1 - t(4)) * 24}px`,
            }}
          >
            {q.verbo}
          </div>
          {q.detalhe ? (
            <div
              style={{
                fontFamily: FONTE_TEXTO,
                fontWeight: 500,
                fontSize: L.detalhe,
                lineHeight: 1.2,
                color: COR.suave,
                opacity: t(8),
                translate: `0px ${(1 - t(8)) * 18}px`,
                maxWidth: L.empilha ? undefined : "78%",
              }}
            >
              {q.detalhe}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
};

// Eixos com seta, rótulo e marcador lima que desliza até a metade lida
const Eixos: React.FC<{ L: Layout; vertical: boolean }> = ({ L, vertical }) => {
  const f = useF();
  const cresce = prog(f, M.eixos, 22);
  const rotulo = prog(f, M.eixos + 10, 16);
  const ativo = QUADRANTES.reduce((acc, q, i) => (f >= q.ini ? i : acc), -1);
  const some = interpolate(f, [M.fim, M.fim + 14], [1, 0], clamp);
  const aparece = ativo < 0 ? 0 : prog(f, QUADRANTES[0].ini, 10) * some;
  // posição suave do marcador (0 = baixa, 1 = alta)
  const alvoCol = (i: number) => QUADRANTES[Math.max(0, i)].col;
  const alvoLin = (i: number) => 1 - QUADRANTES[Math.max(0, i)].lin;
  const suaviza = (fn: (i: number) => number) => {
    let v = fn(0);
    QUADRANTES.forEach((q, i) => {
      if (i === 0) return;
      v = interpolate(f, [q.ini, q.ini + 12], [v, fn(i)], { ...clamp, easing: EASE.entrada });
    });
    return v;
  };
  const mx = suaviza(alvoCol);
  const my = suaviza(alvoLin);
  const ex = L.x - (vertical ? 34 : 40); // eixo vertical
  const ey = L.y + L.h + (vertical ? 30 : 28); // eixo horizontal
  const cw = (L.w - L.vao) / 2;
  const ch = (L.h - L.vao) / 2;
  const rotuloEstilo: React.CSSProperties = {
    fontFamily: FONTE_TEXTO,
    fontWeight: 700,
    fontSize: 22,
    letterSpacing: 5,
    color: COR.suave,
    opacity: rotulo,
    whiteSpace: "nowrap",
  };
  return (
    <>
      {/* eixo vertical: prefeito */}
      <div
        style={{
          position: "absolute",
          left: ex - 1.5,
          top: L.y + L.h * (1 - cresce),
          width: 3,
          height: L.h * cresce,
          background: `linear-gradient(0deg, rgba(74,86,112,0.25), ${COR.suave})`,
        }}
      />
      <svg width={24} height={16} style={{ position: "absolute", left: ex - 12, top: L.y - 14, opacity: cresce }}>
        <path d="M2 14 L12 2 L22 14" fill="none" stroke={COR.suave} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div
        style={{
          ...rotuloEstilo,
          position: "absolute",
          left: ex - 22,
          top: L.y + L.h / 2,
          transformOrigin: "0% 0%",
          transform: "rotate(-90deg) translate(-50%, -100%)",
        }}
      >
        PREFEITO
      </div>
      {/* eixo horizontal: Prefeitura */}
      <div
        style={{
          position: "absolute",
          left: L.x,
          top: ey - 1.5,
          width: L.w * cresce,
          height: 3,
          background: `linear-gradient(90deg, rgba(74,86,112,0.25), ${COR.suave})`,
        }}
      />
      <svg width={16} height={24} style={{ position: "absolute", left: L.x + L.w - 2, top: ey - 12, opacity: cresce }}>
        <path d="M2 2 L14 12 L2 22" fill="none" stroke={COR.suave} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ ...rotuloEstilo, position: "absolute", left: L.x + L.w / 2, top: ey + 14, translate: "-50% 0px" }}>
        PREFEITURA
      </div>
      {/* marcadores lima */}
      <div
        style={{
          position: "absolute",
          left: ex - 7,
          top: L.y + (1 - my) * (ch + L.vao) + ch * 0.15,
          width: 14,
          height: ch * 0.7,
          borderRadius: 7,
          background: COR.lima,
          boxShadow: `0 0 18px ${COR.lima}`,
          opacity: aparece,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: ey - 7,
          left: L.x + mx * (cw + L.vao) + cw * 0.15,
          height: 14,
          width: cw * 0.7,
          borderRadius: 7,
          background: COR.lima,
          boxShadow: `0 0 18px ${COR.lima}`,
          opacity: aparece,
        }}
      />
    </>
  );
};

export const LeituraDiferenca: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const L = layout(F);
  const assenta = interpolate(f, [M.eixos, M.eixos + 50], [0, 1], { ...clamp, easing: EASE.entrada });
  const deriva = Math.sin(f / 75);
  const rx = 22 * (1 - assenta) + (F.vertical ? 4 : 5) + deriva;
  const ry = (F.vertical ? 0 : -8) * (1 - assenta) + (F.vertical ? 0 : -4) + deriva * 1.6;
  // ordem de acendimento: cada célula sabe quando a próxima acende
  const proximos = QUADRANTES.map((_, i) => QUADRANTES[i + 1]?.ini);

  return (
    <Cena indice={INDICE}>
      <div style={{ position: "absolute", inset: 0, perspective: 2000, perspectiveOrigin: "55% 50%" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
            transformOrigin: `${(L.x + L.w / 2) / F.largura * 100}% ${(L.y + L.h / 2) / F.altura * 100}%`,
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
              background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
              boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
              opacity: prog(f, M.eixos - 6, 20),
              transform: `translateY(${(1 - prog(f, M.eixos - 6, 20)) * 60}px)`,
            }}
          />
          <Eixos L={L} vertical={F.vertical} />
          {QUADRANTES.map((q, i) => (
            <Celula key={q.verbo} q={q} L={L} proximo={proximos[i]} />
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", left: F.margem, top: F.conteudo.y0, maxWidth: F.conteudo.x1 - F.margem }}>
        <TituloCaixa
          ini={M.titulo}
          sobre="Leitura da diferença"
          titulo="Cada combinação pede uma *ação*"
          tamanho={F.vertical ? 66 : 62}
          largura={F.vertical ? 900 : undefined}
        />
      </div>
      <div
        style={{
          position: "absolute",
          right: F.largura - F.conteudo.x1,
          top: F.vertical ? 480 : F.conteudo.y0 + 14,
          display: "flex",
        }}
      >
        <Selo ini={M.selo} tipo="int" tamanho={20} />
      </div>

      <Sfx em={M.eixos} som="swoosh" volume={0.16} />
      <Sfx em={QUADRANTES[0].ini} som="tick" volume={0.18} />
      <Sfx em={QUADRANTES[3].ini} som="tick" volume={0.18} />
    </Cena>
  );
};
