import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, prog, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { Fundo } from "../motion/Fundo";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cena 9 · Calendário. "Quatro ondas em treze meses": uma linha do tempo de jan 2027 a jan 2028
// sobre um plano em perspectiva. As quatro ondas entram em ordem, cada uma na data falada: um
// pilar de luz sobe da data e o cartão da onda se levanta na ponta. Em "1.000" as três primeiras
// contam as entrevistas; em "1.200" o pilar da Onda 4 (lima) cresce e conta. No horizontal o
// tempo corre da esquerda para a direita e os pilares sobem; no vertical o tempo desce pela
// espinha e os pilares crescem para a direita.
const I = 8;
const c = cena(I);

const T = {
  plano: -6,
  linha: 0,
  ondas: [c.p("Janeiro", 0) - 6, c.p("maio") - 6, c.p("setembro") - 6, c.p("Janeiro", 1) - 6],
  conta: c.p("1.000") - 6,
  conta4: c.p("1.200") - 6,
};

const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ", "JAN"];

// Dados do documento (página 08). Posição = mês + fração do meio da janela de campo.
const ONDAS = [
  { nome: "Onda 1", datas: "25 a 30 jan", mes: 0 + 27.5 / 31, n: 1000 },
  { nome: "Onda 2", datas: "17 a 22 mai", mes: 4 + 19.5 / 31, n: 1000 },
  { nome: "Onda 3", datas: "20 a 25 set", mes: 8 + 22.5 / 30, n: 1000 },
  { nome: "Onda 4", datas: "3 a 8 jan", mes: 12 + 5.5 / 31, n: 1200 },
];

// Geometria por formato. "eixo" é a linha do tempo; os pilares saem perpendiculares a ela.
const geometria = (fmt: Formato) => {
  if (fmt.vertical) {
    const sx = 250;
    const y0 = 450;
    const y1 = 1400;
    return {
      vertical: true,
      ponto: (mes: number) => ({ x: sx, y: y0 + (mes / 13) * (y1 - y0) }),
      ini: y0,
      fim: y1,
      sx,
      foco: 0,
      l1000: 140,
      l1200: 168,
      cartao: { largura: fmt.conteudo.x1 - 440, altura: 182 },
      titulo: { x: fmt.margem, y: fmt.conteudo.y0, tamanho: 60 },
      escala: 1.08,
    };
  }
  const x0 = 220;
  const x1 = fmt.largura - 220;
  const foco = 784;
  return {
    vertical: false,
    ponto: (mes: number) => ({ x: x0 + (mes / 13) * (x1 - x0), y: foco }),
    ini: x0,
    fim: x1,
    sx: 0,
    foco,
    l1000: 206,
    l1200: 248,
    cartao: { largura: 340, altura: 204 },
    titulo: { x: fmt.margem, y: fmt.conteudo.y0, tamanho: 64 },
    escala: 1,
  };
};
type Geo = ReturnType<typeof geometria>;

// Piso (horizontal) ou parede (vertical) em perspectiva: grade dourada discreta sob a linha
const Plano: React.FC<{ geo: Geo; fmt: Formato }> = ({ geo, fmt }) => {
  const f = useF();
  const aparece = prog(f, T.plano, 30);
  const grade: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(rgba(201,183,126,0.5) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(201,183,126,0.5) 1.5px, transparent 1.5px)",
    opacity: 0.3 * aparece,
  };
  if (geo.vertical) {
    const passo = (geo.fim - geo.ini) / 13;
    return (
      <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: `${geo.sx}px 50%` }}>
        <div
          style={{
            position: "absolute",
            left: geo.sx,
            top: geo.ini - 120,
            width: fmt.largura,
            height: geo.fim - geo.ini + 240,
            transformOrigin: "0px 50%",
            transform: `rotateY(${interpolate(aparece, [0, 1], [70, 38])}deg)`,
            backgroundSize: `${passo}px ${passo}px`,
            backgroundPosition: `0px 120px`,
            maskImage: "linear-gradient(90deg, black 0%, transparent 85%), linear-gradient(180deg, transparent, black 12%, black 88%, transparent)",
            maskComposite: "intersect",
            WebkitMaskImage: "linear-gradient(180deg, transparent, black 12%, black 88%, transparent)",
            ...grade,
          }}
        />
      </div>
    );
  }
  const passo = (geo.fim - geo.ini) / 13;
  const largura = geo.fim - geo.ini + 400;
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1300, perspectiveOrigin: `50% 280px` }}>
      <div
        style={{
          position: "absolute",
          left: geo.ini - 200,
          top: geo.foco - 460,
          width: largura,
          height: 560,
          transformOrigin: "50% 460px",
          transform: `rotateX(${interpolate(aparece, [0, 1], [84, 66])}deg)`,
          backgroundSize: `${passo}px ${passo}px`,
          backgroundPosition: `200px 460px`,
          maskImage: "radial-gradient(ellipse 50% 70% at 50% 82%, black 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 50% 70% at 50% 82%, black 30%, transparent 100%)",
          ...grade,
        }}
      />
    </div>
  );
};

// A linha do tempo: espinha que se desenha, marcas de mês, rótulos dos meses e dos anos
const Eixo: React.FC<{ geo: Geo }> = ({ geo }) => {
  const f = useF();
  const desenha = interpolate(f, [T.linha, T.linha + 34], [0, 1], { ...clamp, easing: EASE.suave });
  const comp = geo.fim - geo.ini;
  const pulso = ((f * 9) % (comp + 400)) - 200;
  const aceso = (mes: number) => {
    const k = ONDAS.findIndex((o) => Math.floor(o.mes) === mes);
    return k === -1 ? 0 : prog(f, T.ondas[k], 12);
  };
  const corDoMes = (mes: number) => (mes === 12 ? COR.lima : COR.douradoClaro);
  const linhaEstilo: React.CSSProperties = {
    position: "absolute",
    borderRadius: 3,
    background: `linear-gradient(${geo.vertical ? 180 : 90}deg, ${COR.douradoClaro}, ${COR.lima})`,
    boxShadow: "0 0 18px rgba(126,211,33,0.45)",
  };
  return (
    <>
      {geo.vertical ? (
        <div style={{ ...linhaEstilo, left: geo.sx - 3, top: geo.ini, width: 6, height: comp * desenha }} />
      ) : (
        <div style={{ ...linhaEstilo, left: geo.ini, top: geo.foco - 3, width: comp * desenha, height: 6 }} />
      )}
      {/* Pulso de luz que corre pela linha (o tempo passando) */}
      {desenha >= 1 ? (
        <div
          style={{
            position: "absolute",
            ...(geo.vertical
              ? { left: geo.sx - 3, top: geo.ini + Math.max(0, pulso), width: 6, height: Math.max(0, Math.min(200, comp - Math.max(0, pulso), pulso + 200)) }
              : { left: geo.ini + Math.max(0, pulso), top: geo.foco - 3, height: 6, width: Math.max(0, Math.min(200, comp - Math.max(0, pulso), pulso + 200)) }),
            background: `linear-gradient(${geo.vertical ? 180 : 90}deg, rgba(255,255,255,0), rgba(255,255,255,0.9), rgba(255,255,255,0))`,
          }}
        />
      ) : null}
      {MESES.map((m, k) => {
        const aparece = interpolate(desenha, [k / 13, k / 13 + 0.12], [0, 1], clamp);
        const luz = aceso(k);
        const inicio = geo.ponto(k);
        const meio = geo.ponto(k + 0.5);
        const cor = luz > 0 ? corDoMes(k) : COR.tintaSuave;
        return (
          <React.Fragment key={k}>
            {/* Marca do início do mês */}
            <div
              style={{
                position: "absolute",
                left: geo.vertical ? inicio.x - 14 : inicio.x - 1,
                top: geo.vertical ? inicio.y - 1 : inicio.y - 14,
                width: geo.vertical ? 28 : 2,
                height: geo.vertical ? 2 : 28,
                background: k === 0 || k === 12 ? COR.douradoClaro : "rgba(201,183,126,0.45)",
                opacity: aparece,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: geo.vertical ? geo.sx - 160 : meio.x - 50,
                top: geo.vertical ? meio.y - 16 : geo.foco + 20,
                width: geo.vertical ? 136 : 100,
                textAlign: geo.vertical ? "right" : "center",
                fontFamily: FONTE_TEXTO,
                fontWeight: 700,
                fontSize: geo.vertical ? 26 : 22,
                lineHeight: "32px",
                letterSpacing: 3,
                color: cor,
                opacity: aparece * (0.75 + 0.25 * luz),
                translate: `0px ${(1 - aparece) * 10}px`,
                textShadow: luz > 0 ? `0 0 ${16 * luz}px ${corDoMes(k)}` : undefined,
              }}
            >
              {m}
            </div>
          </React.Fragment>
        );
      })}
      {/* Anos: 2027 no começo, 2028 no último janeiro */}
      {[
        { ano: "2027", mes: 0, cor: COR.douradoClaro },
        { ano: "2028", mes: 12, cor: COR.lima },
      ].map((a, k) => {
        const pt = geo.ponto(a.mes + 0.5);
        const aparece = prog(f, T.linha + 6 + k * 24, 16);
        return (
          <div
            key={a.ano}
            style={{
              position: "absolute",
              left: geo.vertical ? 72 : geo.ponto(a.mes).x - 6,
              top: geo.vertical ? pt.y - 16 : geo.foco + 52,
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: geo.vertical ? 24 : 24,
              lineHeight: "32px",
              letterSpacing: 2,
              color: a.cor,
              opacity: aparece,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {geo.vertical ? null : <span style={{ width: 4, height: 22, background: a.cor, borderRadius: 2 }} />}
            {a.ano}
          </div>
        );
      })}
    </>
  );
};

// Uma onda: pilar de luz, anel na base e cartão na ponta
const Onda: React.FC<{ k: number; geo: Geo }> = ({ k, geo }) => {
  const f = useF();
  const o = ONDAS[k];
  const lima = k === 3;
  const cor = lima ? COR.lima : COR.douradoClaro;
  const sobe = useMola(T.ondas[k], 13);
  const cresce = lima ? prog(f, T.conta4, 26) : 0;
  const comp = Math.max(0, sobe) * (geo.l1000 + (geo.l1200 - geo.l1000) * cresce);
  const base = geo.ponto(o.mes);
  const anel = interpolate(f, [T.ondas[k] + 4, T.ondas[k] + 30], [0, 1], clamp);
  const cartao = useMola(T.ondas[k] + 6, 14);
  const a = Math.min(1, cartao);
  const iniConta = lima ? T.conta4 : T.conta + k * 4;
  const numero = prog(f, iniConta - 4, 12);
  const brilho = interpolate(f, [iniConta, iniConta + 8, iniConta + 40], [0, 1, 0.25], clamp);
  if (f < T.ondas[k] - 2) {
    return null;
  }
  const ponta = geo.vertical ? { x: base.x + comp, y: base.y } : { x: base.x, y: base.y - comp };
  const { largura, altura } = geo.cartao;
  const cartaoPos = geo.vertical
    ? { left: 440, top: base.y - altura / 2 }
    : { left: base.x - largura / 2, top: base.y - geo.l1000 - (lima ? geo.l1200 - geo.l1000 : 0) * cresce - 16 - altura };
  const pilar: React.CSSProperties = geo.vertical
    ? { left: base.x, top: base.y - 4, width: comp, height: 8 }
    : { left: base.x - 4, top: base.y - comp, width: 8, height: comp };
  return (
    <>
      {/* Brilho largo do pilar */}
      <div
        style={{
          position: "absolute",
          ...(geo.vertical
            ? { left: base.x, top: base.y - 30, width: comp, height: 60 }
            : { left: base.x - 30, top: base.y - comp, width: 60, height: comp }),
          background: `linear-gradient(${geo.vertical ? 180 : 90}deg, transparent, ${lima ? "rgba(126,211,33,0.28)" : "rgba(201,183,126,0.22)"}, transparent)`,
          filter: "blur(4px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          ...pilar,
          borderRadius: 4,
          background: `linear-gradient(${geo.vertical ? 270 : 0}deg, ${cor} 0%, rgba(255,255,255,0.95) 100%)`,
          boxShadow: `0 0 ${18 + 20 * brilho}px ${lima ? "rgba(126,211,33,0.7)" : "rgba(201,183,126,0.6)"}`,
        }}
      />
      {/* Nó na linha e anel que se abre ao pousar */}
      <div
        style={{
          position: "absolute",
          left: base.x - 13,
          top: base.y - 13,
          width: 26,
          height: 26,
          borderRadius: 999,
          background: cor,
          border: `3px solid ${COR.branco}`,
          boxSizing: "border-box",
          boxShadow: `0 0 20px ${cor}`,
        }}
      />
      {anel > 0 && anel < 1 ? (
        <div
          style={{
            position: "absolute",
            left: base.x - 40,
            top: base.y - (geo.vertical ? 40 : 14),
            width: 80,
            height: geo.vertical ? 80 : 28,
            borderRadius: "50%",
            border: `3px solid ${cor}`,
            scale: `${1 + 1.4 * anel}`,
            opacity: 1 - anel,
          }}
        />
      ) : null}
      {/* Ponta do pilar */}
      <div
        style={{
          position: "absolute",
          left: ponta.x - 9,
          top: ponta.y - 9,
          width: 18,
          height: 18,
          borderRadius: 999,
          background: COR.branco,
          boxShadow: `0 0 22px ${cor}`,
          opacity: Math.min(1, sobe * 2),
        }}
      />
      {/* Conector até o cartão no vertical */}
      {geo.vertical ? (
        <div
          style={{
            position: "absolute",
            left: ponta.x,
            top: base.y - 1,
            width: Math.max(0, 440 - ponta.x),
            height: 2,
            background: `linear-gradient(90deg, ${cor}, rgba(201,183,126,0.2))`,
            opacity: a,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          ...cartaoPos,
          width: largura,
          height: altura,
          perspective: 900,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            boxSizing: "border-box",
            borderRadius: 20,
            padding: geo.vertical ? "22px 30px" : "22px 28px",
            background: "linear-gradient(160deg, rgba(36,55,94,0.92), rgba(11,21,48,0.92))",
            border: `2px solid ${lima ? COR.lima : COR.vidroBorda}`,
            boxShadow: `0 26px 50px rgba(2,6,20,0.55)${lima || brilho > 0 ? `, 0 0 ${lima ? 34 : 30 * brilho}px rgba(${lima ? "126,211,33" : "201,183,126"},${lima ? 0.35 + 0.3 * brilho : 0.35 * brilho})` : ""}`,
            opacity: a,
            transformOrigin: geo.vertical ? "0% 50%" : "50% 100%",
            transform: geo.vertical
              ? `rotateY(${(1 - cartao) * -60}deg) translateX(${(1 - cartao) * -40}px)`
              : `rotateX(${(1 - cartao) * 70}deg) translateY(${(1 - cartao) * 30}px)`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: geo.vertical ? 24 : 22, letterSpacing: 5, textTransform: "uppercase", color: cor }}>
            {o.nome}
          </div>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: geo.vertical ? 46 : 44, lineHeight: 1, color: COR.tinta, letterSpacing: -0.5 }}>
            {o.datas}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, opacity: numero, translate: `0px ${(1 - numero) * 12}px` }}>
            <Contador
              ini={iniConta}
              valor={o.n}
              dur={lima ? 26 : 30}
              style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: geo.vertical ? 52 : 48, lineHeight: 1, color: lima ? COR.lima : COR.douradoClaro }}
            />
            <span style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: geo.vertical ? 26 : 24, color: COR.tintaSuave }}>entrevistas</span>
          </div>
        </div>
      </div>
    </>
  );
};

export const Calendario: React.FC = () => {
  const fmt = useFormato();
  const geo = geometria(fmt);
  const f = useF();
  // Câmera: aproxima levemente e desliza no sentido do tempo, sem parar
  const aproxima = interpolate(f, [-6, 120], [1.05, 1], { ...clamp, easing: EASE.suave });
  const desliza = interpolate(f, [-6, 240], [22, -22], clamp);
  return (
    <Cena indice={I} fundo={false}>
      <Fundo grade={false} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: geo.vertical ? "50% 55%" : "50% 62%",
          transform: `${geo.vertical ? `translateY(${desliza}px)` : `translateX(${desliza}px)`} scale(${aproxima})`,
        }}
      >
        <Plano geo={geo} fmt={fmt} />
        <Eixo geo={geo} />
        {ONDAS.map((o, k) => (
          <Onda key={o.nome} k={k} geo={geo} />
        ))}
      </div>
      <TituloCaixa
        ini={0}
        sobre="Calendário · jan 2027 a jan 2028"
        titulo="Quatro ondas em treze *meses*"
        tamanho={geo.titulo.tamanho}
        style={{ position: "absolute", left: geo.titulo.x, top: geo.titulo.y, maxWidth: fmt.conteudo.x1 - geo.titulo.x }}
      />
      <Sfx em={T.conta - 10} som="tick" />
      <Sfx em={T.ondas[3] - 4} som="subida" />
      <Sfx em={T.conta4 + 30} som="tick" volume={0.18} />
    </Cena>
  );
};
