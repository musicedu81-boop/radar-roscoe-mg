import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, Etiqueta, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";
import { MetodologiaPontos3D } from "./MetodologiaPontos3D";

// Cena 11 · Metodologia (three.js). "Como medimos": 1.000 pontos dispersos no espaço formam a
// esfera da amostra quando a voz diz "1.000"; em "cotas" a esfera se abre em quatro grupos
// (sexo, idade, escolaridade, região). Em "Margem" um anel lima envolve cada grupo e o número
// herói "±3,1 p.p." conta até o valor em "3,1". Dados da página 10 do documento.
const I = 10;
const c = cena(I);

const T = {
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
    const cy = 660;
    const dx = 225;
    const dy = 136;
    return {
      esfera: { centro: { x: cx, y: cy }, raio: 215 },
      grupos: [
        { centro: { x: cx - dx, y: cy - dy }, raio: 84 },
        { centro: { x: cx + dx, y: cy - dy }, raio: 84 },
        { centro: { x: cx - dx, y: cy + dy }, raio: 84 },
        { centro: { x: cx + dx, y: cy + dy }, raio: 84 },
      ],
      rotuloDy: 104,
      blocoA: { left: fmt.margem, top: 960, numero: 120 },
      blocoB: { left: fmt.margem, top: 1176, numero: 150 },
      tituloTam: 60,
    };
  }
  const cx = 520;
  const cy = 600;
  const dx = 190;
  const dy = 138;
  return {
    esfera: { centro: { x: cx, y: cy }, raio: 228 },
    grupos: [
      { centro: { x: cx - dx, y: cy - dy }, raio: 86 },
      { centro: { x: cx + dx, y: cy - dy }, raio: 86 },
      { centro: { x: cx - dx, y: cy + dy }, raio: 86 },
      { centro: { x: cx + dx, y: cy + dy }, raio: 86 },
    ],
    rotuloDy: 106,
    blocoA: { left: 1040, top: 190, numero: 150 },
    blocoB: { left: 1040, top: 500, numero: 180 },
    tituloTam: 64,
  };
};

export const Metodologia: React.FC = () => {
  const fmt = useFormato();
  const L = layout(fmt);
  const f = useF();
  const rotulos = (k: number) => prog(f, T.rotulos + k * 5, 14);
  const a = prog(f, T.mil, 16);
  const b = prog(f, T.margem, 18);
  const linha = prog(f, T.margem + 4, 22);
  const conf = prog(f, T.confianca, 16);
  return (
    <Cena indice={I}>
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
            color: COR.douradoClaro,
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
      {/* Bloco A: a amostra */}
      <div
        style={{
          position: "absolute",
          left: L.blocoA.left,
          top: L.blocoA.top,
          opacity: a,
          translate: `0px ${(1 - a) * 30}px`,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <Contador
            ini={T.mil}
            valor={1000}
            dur={30}
            style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: L.blocoA.numero, lineHeight: 0.92, letterSpacing: -L.blocoA.numero * 0.03, color: COR.tinta }}
          />
          <Etiqueta ini={T.cotas} variante="lima" tamanho={24} style={{ alignSelf: "center" }}>
            Com cotas
          </Etiqueta>
        </div>
        <div
          style={{
            fontFamily: FONTE_TEXTO,
            fontWeight: 500,
            fontSize: fmt.vertical ? 34 : 34,
            color: COR.tintaSuave,
            opacity: prog(f, T.texto, 16),
          }}
        >
          entrevistas domiciliares por onda
        </div>
      </div>
      {/* Bloco B: a margem de erro (herói) */}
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
        <div style={{ width: (fmt.vertical ? 400 : 640) * linha, height: 4, background: COR.lima, borderRadius: 2, marginBottom: 14 }} />
        <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 24, letterSpacing: 6, textTransform: "uppercase", color: COR.douradoClaro }}>
          Margem de erro estimada
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <Contador
            ini={T.conta}
            valor={3.1}
            casas={1}
            dur={36}
            prefixo="±"
            style={{
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: L.blocoB.numero,
              lineHeight: 0.95,
              letterSpacing: -L.blocoB.numero * 0.03,
              color: COR.lima,
              textShadow: `0 0 ${40 * interpolate(f, [T.conta + 24, T.conta + 36, T.conta + 80], [0, 1, 0.4], clamp)}px rgba(126,211,33,0.55)`,
            }}
          />
          <span style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: L.blocoB.numero * 0.36, color: COR.tinta }}>p.p.</span>
        </div>
        <div
          style={{
            fontFamily: FONTE_TEXTO,
            fontWeight: 500,
            fontSize: 30,
            color: COR.tintaSuave,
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
