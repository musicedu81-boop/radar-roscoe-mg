import React from "react";
import { interpolate, spring } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Etiqueta, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 4 · Dupla régua. Duas escalas de cinco segmentos num plano 3D. Cada régua se preenche
// da esquerda para a direita (Ótimo até Péssimo) quando a voz diz "Prefeitura" e "prefeito".
// Entre as duas, a Régua 3 (diferença). Em "Rejeição é Ruim mais Péssimo", os dois últimos
// segmentos das duas réguas acendem em alerta, o "+" aparece e o colchete fecha a soma.
const INDICE = 3;
const { p } = cena(INDICE);

const M = {
  titulo: 0,
  plano: 8, // o plano 3D se inclina para a cena
  r1: p("uma") - 6, // régua 1 entra; preenche até "Prefeitura"
  r1Enche: p("mede") - 2,
  r2: p("outra") - 6,
  r2Enche: p("mede", 1) - 2,
  r3: 120 - 15, // tempo musical, depois de "prefeito"
  rej: p("Rejeição") - 6,
  ruim: p("Ruim") - 5,
  mais: p("mais") - 4,
  pessimo: p("Péssimo") - 5,
};

const ESCALA = [
  { nome: "Ótimo", tipo: "ap" },
  { nome: "Bom", tipo: "ap" },
  { nome: "Regular", tipo: "neutro" },
  { nome: "Ruim", tipo: "rej" },
  { nome: "Péssimo", tipo: "rej" },
] as const;

type Layout = {
  regua: { x: number; largura: number; altura: number; vao: number };
  r1: number; // topo da régua 1
  r2: number;
  r3: number; // centro da linha da diferença
  rotulo: { modo: "lado" | "cima"; x: number; largura: number };
  colchete: number; // topo do colchete da rejeição
  fonte: number; // nome do segmento
};

const layout = (F: Formato): Layout => {
  const { x0, x1 } = F.conteudo;
  if (F.vertical) {
    return {
      regua: { x: x0, largura: x1 - x0, altura: 138, vao: 10 },
      r1: 690,
      r2: 1150,
      r3: 975,
      rotulo: { modo: "cima", x: x0, largura: x1 - x0 },
      colchete: 1312,
      fonte: 31,
    };
  }
  return {
    regua: { x: 470, largura: x1 - 16 - 470, altura: 122, vao: 14 },
    r1: 372,
    r2: 628,
    r3: 561,
    rotulo: { modo: "lado", x: x0, largura: 340 },
    colchete: 770,
    fonte: 38,
  };
};

const largSeg = (L: Layout) => (L.regua.largura - L.regua.vao * 4) / 5;
const xSeg = (L: Layout, k: number) => L.regua.x + k * (largSeg(L) + L.regua.vao);

// Um segmento da escala: trilho vazio que se preenche da esquerda para a direita
const Segmento: React.FC<{
  k: number;
  L: Layout;
  topo: number;
  enche: number; // 0 a 1
  alerta: number; // 0 a 1: acende em alerta (só Ruim e Péssimo)
}> = ({ k, L, topo, enche, alerta }) => {
  const s = ESCALA[k];
  const w = largSeg(L);
  const preench =
    s.tipo === "ap"
      ? k === 0
        ? COR.lima
        : "linear-gradient(180deg, #A4E25A, #86C93A)"
      : s.tipo === "neutro"
        ? "linear-gradient(180deg, rgba(255,255,255,0.26), rgba(255,255,255,0.16))"
        : k === 3
          ? `rgba(224,121,91,${0.26 + 0.3 * alerta})`
          : `rgba(224,121,91,${0.4 + 0.35 * alerta})`;
  const corTexto = s.tipo === "ap" ? COR.navyProfundo : COR.tinta;
  const borda = s.tipo === "rej" ? `rgba(224,121,91,${0.35 + 0.65 * alerta})` : "rgba(255,255,255,0.18)";
  return (
    <div
      style={{
        position: "absolute",
        left: xSeg(L, k),
        top: topo,
        width: w,
        height: L.regua.altura,
        borderRadius: 14,
        border: `2px solid ${borda}`,
        background: "rgba(8,16,42,0.55)",
        overflow: "hidden",
        boxShadow: alerta > 0 ? `0 0 ${36 * alerta}px rgba(224,121,91,${0.45 * alerta})` : "0 18px 36px rgba(2,6,20,0.45)",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Preenchimento que corre da esquerda */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: preench,
          transformOrigin: "0% 50%",
          scale: `${enche} 1`,
        }}
      />
      {/* Brilho na frente do preenchimento */}
      {enche > 0 && enche < 1 ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `calc(${enche * 100}% - 3px)`,
            width: 6,
            background: COR.branco,
            boxShadow: `0 0 18px ${COR.branco}`,
            opacity: 0.85,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: L.fonte,
          letterSpacing: -0.3,
          color: corTexto,
          opacity: interpolate(enche, [0.35, 0.9], [0, 1], clamp),
          translate: `0px ${(1 - interpolate(enche, [0.35, 1], [0, 1], clamp)) * 14}px`,
        }}
      >
        {s.nome}
      </div>
    </div>
  );
};

// Rótulo de cada régua: "RÉGUA 1" em dourado, nome grande e papel em tinta suave
const Rotulo: React.FC<{ L: Layout; topo: number; n: number; nome: string; papel: string; ini: number; altura: number }> = ({
  L,
  topo,
  n,
  nome,
  papel,
  ini,
  altura,
}) => {
  const f = useF();
  const a = prog(f, ini, 16);
  const cima = L.rotulo.modo === "cima";
  return (
    <div
      style={{
        position: "absolute",
        left: L.rotulo.x,
        width: L.rotulo.largura,
        top: cima ? topo - 104 : topo,
        height: cima ? 88 : altura,
        display: "flex",
        flexDirection: cima ? "row" : "column",
        alignItems: cima ? "baseline" : "flex-start",
        justifyContent: cima ? "flex-start" : "center",
        gap: cima ? 20 : 4,
        opacity: a,
        translate: `${(1 - a) * -30}px 0px`,
      }}
    >
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 22, letterSpacing: 5, color: COR.douradoClaro }}>
        RÉGUA {n}
      </div>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: cima ? 54 : 46, color: COR.tinta, lineHeight: 1.05 }}>
        {nome}
      </div>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: 28, color: COR.tintaSuave }}>{papel}</div>
    </div>
  );
};

// Linha da Régua 3: diferença entre as duas, sem valor (só a estrutura)
const Diferenca: React.FC<{ L: Layout }> = ({ L }) => {
  const f = useF();
  const a = prog(f, M.r3, 16);
  const seta = prog(f, M.r3 + 6, 22);
  const cx = L.regua.x + L.regua.largura / 2;
  const meia = L.regua.largura / 2;
  const y = L.r3;
  const pilula = 420;
  const cima = L.rotulo.modo === "cima";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      {/* Conectores das duas réguas até a diferença */}
      <div
        style={{
          position: "absolute",
          left: cx - 1.5,
          top: L.r1 + L.regua.altura,
          width: 3,
          height: (y - 28 - L.r1 - L.regua.altura) * prog(f, M.r3, 14),
          background: `repeating-linear-gradient(180deg, ${COR.douradoClaro} 0 8px, transparent 8px 14px)`,
          opacity: 0.7,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: cx - 1.5,
          top: y + 28 + (L.r2 - (cima ? 104 : 0) - y - 28) * (1 - prog(f, M.r3, 14)),
          width: 3,
          height: (L.r2 - (cima ? 104 : 0) - y - 28) * prog(f, M.r3, 14),
          background: `repeating-linear-gradient(180deg, ${COR.douradoClaro} 0 8px, transparent 8px 14px)`,
          opacity: 0.7,
        }}
      />
      {/* Trilho com setas para os dois lados */}
      {[-1, 1].map((lado) => (
        <div
          key={lado}
          style={{
            position: "absolute",
            top: y - 1.5,
            height: 3,
            left: lado < 0 ? cx - meia * seta : cx,
            width: meia * seta,
            background:
              lado < 0
                ? `linear-gradient(90deg, rgba(201,183,126,0.9), rgba(201,183,126,0.25))`
                : `linear-gradient(270deg, rgba(201,183,126,0.9), rgba(201,183,126,0.25))`,
          }}
        />
      ))}
      {[-1, 1].map((lado) => (
        <div
          key={`p${lado}`}
          style={{
            position: "absolute",
            top: y - 22,
            left: cx + lado * meia * seta - 22,
            width: 44,
            height: 44,
            borderRadius: 22,
            border: `2px solid ${COR.douradoClaro}`,
            background: COR.navyProfundo,
            color: COR.douradoClaro,
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: 30,
            lineHeight: "38px",
            textAlign: "center",
            opacity: seta,
          }}
        >
          {lado < 0 ? "−" : "+"}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: cx - pilula / 2,
          top: y - 28,
          width: pilula,
          height: 56,
          borderRadius: 28,
          background: COR.navy,
          border: `2px solid ${COR.vidroBorda}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          fontFamily: FONTE_TEXTO,
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: 2,
          color: COR.tinta,
          boxShadow: "0 12px 30px rgba(2,6,20,0.5)",
          scale: `${0.85 + 0.15 * a}`,
        }}
      >
        <span>Régua 2</span>
        <span style={{ color: COR.douradoClaro }}>−</span>
        <span>Régua 1</span>
      </div>
      {!cima ? (
        <div style={{ position: "absolute", left: L.rotulo.x, top: y - 46, opacity: prog(f, M.r3 + 4, 16) }}>
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 22, letterSpacing: 5, color: COR.douradoClaro }}>RÉGUA 3</div>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 40, color: COR.tintaSuave, lineHeight: 1.05 }}>Diferença</div>
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            left: L.rotulo.x,
            top: y - 76,
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: 5,
            color: COR.douradoClaro,
            opacity: prog(f, M.r3 + 4, 16),
          }}
        >
          RÉGUA 3 · DIFERENÇA
        </div>
      )}
    </div>
  );
};

// Moldura de alerta que abraça Ruim e Péssimo nas duas réguas, com o colchete da soma
const Rejeicao: React.FC<{ L: Layout }> = ({ L }) => {
  const f = useF();
  const desenha = prog(f, M.rej, 22);
  const fecha = prog(f, M.pessimo, 18);
  const x = xSeg(L, 3) - 12;
  const w = xSeg(L, 4) + largSeg(L) - x + 12;
  const cima = L.rotulo.modo === "cima";
  const topo = L.r1 - 14;
  const base = L.r2 + L.regua.altura + 14;
  const h = base - topo;
  const per = 2 * (w + h);
  const cx = x + w / 2;
  // "+" entre Ruim e Péssimo, em cada régua
  const mais = spring({ frame: f - M.mais, fps: 30, config: { damping: 11, stiffness: 160 } });
  return (
    <>
      <svg
        width={w + 8}
        height={h + 8}
        style={{ position: "absolute", left: x - 4, top: topo - 4, overflow: "visible" }}
      >
        <rect
          x={4}
          y={4}
          width={w}
          height={h}
          rx={22}
          fill={`rgba(224,121,91,${0.07 * desenha})`}
          stroke={COR.alerta}
          strokeWidth={3}
          strokeDasharray={per}
          strokeDashoffset={per * (1 - desenha)}
        />
      </svg>
      {[L.r1, L.r2].map((t) => (
        <div
          key={t}
          style={{
            position: "absolute",
            left: xSeg(L, 4) - L.regua.vao / 2 - 26,
            top: t + L.regua.altura / 2 - 26,
            width: 52,
            height: 52,
            borderRadius: 26,
            background: COR.alerta,
            color: COR.navyProfundo,
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: 40,
            lineHeight: "50px",
            textAlign: "center",
            scale: `${Math.max(0, mais)}`,
            boxShadow: "0 0 24px rgba(224,121,91,0.7)",
          }}
        >
          +
        </div>
      ))}
      {/* Colchete e rótulo */}
      <svg
        width={w}
        height={40}
        style={{ position: "absolute", left: x, top: L.colchete, overflow: "visible", opacity: fecha }}
      >
        <path
          d={`M2 2 V18 H${w / 2 - 14} L${w / 2} 34 L${w / 2 + 14} 18 H${w - 2} V2`}
          fill="none"
          stroke={COR.alerta}
          strokeWidth={3}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - fecha}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: cima ? x : cx - 300,
          width: cima ? w : 600,
          top: L.colchete + 54,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Etiqueta ini={M.pessimo + 2} variante="alerta" tamanho={cima ? 24 : 26} style={{ alignSelf: "center", background: "rgba(224,121,91,0.12)" }}>
          Rejeição automática
        </Etiqueta>
      </div>
    </>
  );
};

export const DuplaRegua: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const L = layout(F);

  // Plano 3D: entra inclinado e assenta; deriva lenta até o corte
  const assenta = interpolate(f, [M.plano, M.plano + 40], [0, 1], { ...clamp, easing: EASE.entrada });
  const deriva = Math.sin(f / 70);
  const rx = 26 * (1 - assenta) + 7 + deriva * 1.2;
  const ry = (F.vertical ? -4 : -12) * (1 - assenta) + (F.vertical ? 0 : -5) + deriva * 1.5;

  // Preenchimento de cada régua: 0 a 5 (um segmento por vez)
  const enche = (ini: number) => interpolate(f, [ini, ini + 26], [0, 5], { ...clamp, easing: EASE.suave });
  const e1 = enche(M.r1Enche);
  const e2 = enche(M.r2Enche);
  const alertaRuim = prog(f, M.ruim, 12);
  const alertaPessimo = prog(f, M.pessimo, 12);
  const entra1 = prog(f, M.r1, 18);
  const entra2 = prog(f, M.r2, 18);

  const regua = (topo: number, e: number, entra: number) => (
    <div style={{ position: "absolute", inset: 0, opacity: entra, translate: `0px ${(1 - entra) * 40}px` }}>
      {ESCALA.map((_, k) => (
        <Segmento
          key={k}
          k={k}
          L={L}
          topo={topo}
          enche={Math.max(0, Math.min(1, e - k))}
          alerta={k === 3 ? alertaRuim : k === 4 ? alertaPessimo : 0}
        />
      ))}
    </div>
  );

  return (
    <Cena indice={INDICE}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 1900,
          perspectiveOrigin: `50% ${F.vertical ? 45 : 40}%`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
            transformOrigin: `50% ${F.vertical ? 50 : 55}%`,
          }}
        >
          <Rotulo L={L} topo={L.r1} altura={L.regua.altura} n={1} nome="Prefeitura" papel="instituição" ini={M.r1} />
          <Rotulo L={L} topo={L.r2} altura={L.regua.altura} n={2} nome="Prefeito" papel="pessoa" ini={M.r2} />
          {regua(L.r1, e1, entra1)}
          {regua(L.r2, e2, entra2)}
          <Diferenca L={L} />
          <Rejeicao L={L} />
        </div>
      </div>

      <div style={{ position: "absolute", left: F.margem, top: F.conteudo.y0, maxWidth: F.conteudo.x1 - F.margem }}>
        <TituloCaixa
          ini={M.titulo}
          sobre="Instituição e pessoa"
          titulo="Duas réguas para o mesmo *mandato*"
          tamanho={F.vertical ? 66 : 62}
          largura={F.vertical ? 900 : undefined}
        />
      </div>

      <Sfx em={M.r1Enche} som="swoosh" volume={0.16} />
      <Sfx em={M.r2Enche} som="swoosh" volume={0.16} />
      <Sfx em={M.rej} som="tick" volume={0.18} />
    </Cena>
  );
};
