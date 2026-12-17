import React from "react";
import { COR, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, Etiqueta, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";
import { MetodologiaPontos3D } from "./MetodologiaPontos3D";

// Cena 11 · Metodologia (three.js). "Como medimos": 1.000 pontos dispersos no palco escuro
// pousam num painel branco e formam a esfera da amostra quando a voz diz "1.000"; em "cotas" a
// esfera se abre em quatro grupos (sexo, idade, escolaridade, região). Em "Margem" um anel lima
// envolve cada grupo e o número herói "±3,1 p.p." conta até o valor em "3,1".
// Dados da página 10 do documento.
const I = 10;
const c = cena(I);

const T = {
  painel: -6,
  forma: c.p("1.000") - 14,
  mil: c.p("1.000") - 6,
  texto: c.p("entrevistas") - 6,
  cotas: c.p("cotas") - 8,
  rotulos: c.p("cotas") + 4,
  margem: c.p("Margem") - 6,
  anel: c.p("cotas") + 34,
  conta: c.p("Margem") - 2,
  confianca: c.p("pontos") - 8,
};

const COTAS = ["Sexo", "Idade", "Escolaridade", "Região"];

const layout = (fmt: Formato) => {
  if (fmt.vertical) {
    const cx = fmt.largura / 2;
    const cy = 650;
    const dx = 222;
    const dy = 124;
    return {
      painel: { left: fmt.conteudo.x0, top: 410, width: fmt.conteudo.x1 - fmt.conteudo.x0, height: 1030 },
      esfera: { centro: { x: cx, y: cy }, raio: 205 },
      grupos: [
        { centro: { x: cx - dx, y: cy - dy }, raio: 78 },
        { centro: { x: cx + dx, y: cy - dy }, raio: 78 },
        { centro: { x: cx - dx, y: cy + dy }, raio: 78 },
        { centro: { x: cx + dx, y: cy + dy }, raio: 78 },
      ],
      rotuloDy: 94,
      blocoA: { left: 120, top: 950, numero: 112, claro: true },
      blocoB: { left: 120, top: 1150, numero: 150 },
      divisor: { left: 120, top: 925, width: 840, height: 2 },
      tituloTam: 60,
    };
  }
  const cx = 520;
  const cy = 594;
  const dx = 196;
  const dy = 122;
  return {
    painel: { left: fmt.conteudo.x0, top: 324, width: fmt.conteudo.x1 - fmt.conteudo.x0, height: fmt.conteudo.y1 - 324 },
    esfera: { centro: { x: cx, y: cy }, raio: 215 },
    grupos: [
      { centro: { x: cx - dx, y: cy - dy }, raio: 76 },
      { centro: { x: cx + dx, y: cy - dy }, raio: 76 },
      { centro: { x: cx - dx, y: cy + dy }, raio: 76 },
      { centro: { x: cx + dx, y: cy + dy }, raio: 76 },
    ],
    rotuloDy: 92,
    blocoA: { left: 900, top: 152, numero: 108, claro: false },
    blocoB: { left: 1060, top: 452, numero: 190 },
    divisor: { left: 980, top: 370, width: 2, height: 450 },
    tituloTam: 64,
  };
};

export const Metodologia: React.FC = () => {
  const fmt = useFormato();
  const L = layout(fmt);
  const f = useF();
  const rotulos = (k: number) => prog(f, T.rotulos + k * 5, 14);
  const painel = prog(f, T.painel, 24);
  const a = prog(f, T.mil, 16);
  const b = prog(f, T.margem, 18);
  const linha = prog(f, T.conta + 26, 18);
  const conf = prog(f, T.confianca, 16);
  const claro = L.blocoA.claro;
  return (
    <Cena indice={I}>
      {/* Painel branco: a amostra e a margem ficam sobre ele */}
      <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
        <div
          style={{
            position: "absolute",
            ...L.painel,
            borderRadius: 28,
            background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
            boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
            opacity: painel,
            transformOrigin: "50% 100%",
            transform: `rotateX(${(1 - painel) * 24}deg) translateY(${(1 - painel) * 50}px)`,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 36, width: 8, height: 90, borderRadius: "0 4px 4px 0", background: COR.lima }} />
          {/* Grade fina de papel milimetrado sob a nuvem */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "linear-gradient(rgba(26,42,74,0.05) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(26,42,74,0.05) 1.5px, transparent 1.5px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(circle at 25% 50%, black 0%, transparent 60%)",
              WebkitMaskImage: "radial-gradient(circle at 25% 50%, black 0%, transparent 60%)",
            }}
          />
        </div>
      </div>
      <div style={{ position: "absolute", ...L.divisor, background: "rgba(26,42,74,0.12)", opacity: b }} />
      <MetodologiaPontos3D
        f={f}
        esfera={L.esfera}
        grupos={L.grupos}
        forma={T.forma}
        divide={[T.cotas, T.cotas + 5, T.cotas + 10, T.cotas + 15]}
        margem={T.anel}
      />
      {/* Rótulos das cotas, sob cada grupo */}
      {L.grupos.map((g, k) => (
        <div
          key={COTAS[k]}
          style={{
            position: "absolute",
            left: g.centro.x - 150,
            top: g.centro.y + L.rotuloDy - 6,
            width: 300,
            textAlign: "center",
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: fmt.vertical ? 26 : 24,
            letterSpacing: 5,
            textTransform: "uppercase",
            color: COR.navy,
            opacity: rotulos(k),
            translate: `0px ${(1 - rotulos(k)) * 14}px`,
          }}
        >
          {COTAS[k]}
        </div>
      ))}
      <TituloCaixa
        ini={0}
        sobre="Metodologia · rigor e margem"
        titulo="Como *medimos*"
        tamanho={L.tituloTam}
        style={{ position: "absolute", left: fmt.margem, top: fmt.conteudo.y0 }}
      />
      {/* Bloco A: a amostra (no palco escuro no horizontal, no painel no vertical) */}
      <div
        style={{
          position: "absolute",
          left: L.blocoA.left,
          top: L.blocoA.top,
          opacity: a,
          translate: `0px ${(1 - a) * 30}px`,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Contador
            ini={T.mil}
            valor={1000}
            dur={30}
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: L.blocoA.numero,
              lineHeight: 0.92,
              letterSpacing: -L.blocoA.numero * 0.03,
              color: claro ? COR.navy : COR.tinta,
            }}
          />
          <Etiqueta ini={T.cotas} variante="lima" tamanho={24} style={{ alignSelf: "center" }}>
            Com cotas
          </Etiqueta>
        </div>
        <div
          style={{
            fontFamily: FONTE_TEXTO,
            fontWeight: 500,
            fontSize: 32,
            color: claro ? COR.texto : COR.tintaSuave,
            opacity: prog(f, T.texto, 16),
          }}
        >
          entrevistas domiciliares por onda
        </div>
      </div>
      {/* Bloco B: a margem de erro (herói), sobre o painel branco */}
      <div
        style={{
          position: "absolute",
          left: L.blocoB.left,
          top: L.blocoB.top,
          opacity: b,
          translate: `0px ${(1 - b) * 40}px`,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: COR.douradoEscuro }}>
          Margem de erro estimada
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, position: "relative" }}>
          {/* Marca lima sob o número, que se desenha quando ele pousa */}
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: -L.blocoB.numero * 0.02,
              width: `${linha * 100}%`,
              height: Math.round(L.blocoB.numero * 0.08),
              background: COR.lima,
              borderRadius: 6,
            }}
          />
          <Contador
            ini={T.conta}
            valor={3.1}
            casas={1}
            dur={36}
            prefixo="±"
            style={{
              position: "relative",
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: L.blocoB.numero,
              lineHeight: 0.95,
              letterSpacing: -L.blocoB.numero * 0.03,
              color: COR.navy,
            }}
          />
          <span style={{ position: "relative", fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: L.blocoB.numero * 0.36, color: COR.navy, paddingRight: 12 }}>p.p.</span>
        </div>
        <div
          style={{
            fontFamily: FONTE_TEXTO,
            fontWeight: 500,
            fontSize: 30,
            marginTop: 12,
            color: COR.texto,
            opacity: conf,
            translate: `0px ${(1 - conf) * 16}px`,
          }}
        >
          95% de confiança · n = 1.000
        </div>
      </div>
      <Sfx em={T.cotas - 2} som="swoosh" volume={0.18} />
      <Sfx em={T.conta + 30} som="tick" />
    </Cena>
  );
};
