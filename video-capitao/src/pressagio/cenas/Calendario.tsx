import React from "react";
import { interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, prog, Sfx, TituloCaixa, useF, useMola } from "../motion/Elementos";
import { Fundo } from "../motion/Fundo";
import { Formato, useFormato } from "../motion/formato";
import { cena } from "../roteiro";

// Cor de cada onda no calendário: [base da barra, topo da barra]
const CORES_ONDA: [string, string][] = [
  ["#1A2A4A", "#3A5C99"], // Onda 1: navy
  ["#3A5C99", "#7F9BD0"], // Onda 2: azul médio
  ["#806B37", "#C9B77E"], // Onda 3: dourado
  ["#5FA316", "#7ED321"], // Onda 4: lima
];

// Cena 9 · Calendário. "Quatro ondas em treze meses": a linha do tempo de jan 2027 a jan 2028
// num painel branco sobre o palco navy, com um piso em perspectiva. As quatro ondas entram em
// ordem, cada uma na data falada: um pilar navy sobe da data e o cartão da onda se levanta na
// ponta. Em "1.000" as três primeiras contam as entrevistas; em "1.200" o pilar lima da Onda 4
// cresce e conta. No horizontal o tempo corre para a direita e os pilares sobem; no vertical o
// tempo desce pela espinha e os pilares crescem para a direita.
const I = 8;
const c = cena(I);

const T = {
  painel: -6,
  linha: 2,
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
    const sx = 262;
    const y0 = 470;
    const y1 = 1392;
    return {
      vertical: true,
      ponto: (mes: number) => ({ x: sx, y: y0 + (mes / 13) * (y1 - y0) }),
      ini: y0,
      fim: y1,
      sx,
      foco: 0,
      l1000: 128,
      l1200: 154,
      xCartao: 440,
      cartao: { largura: fmt.conteudo.x1 - 24 - 440, altura: 180 },
      painel: { left: fmt.conteudo.x0, top: 410, width: fmt.conteudo.x1 - fmt.conteudo.x0, height: 1030 },
      tituloTam: 60,
    };
  }
  const x0 = 250;
  const x1 = fmt.largura - 250;
  const foco = 776;
  return {
    vertical: false,
    ponto: (mes: number) => ({ x: x0 + (mes / 13) * (x1 - x0), y: foco }),
    ini: x0,
    fim: x1,
    sx: 0,
    foco,
    l1000: 186,
    l1200: 222,
    xCartao: 0,
    cartao: { largura: 340, altura: 190 },
    painel: { left: fmt.conteudo.x0, top: 318, width: fmt.conteudo.x1 - fmt.conteudo.x0, height: fmt.conteudo.y1 - 318 },
    tituloTam: 64,
  };
};
type Geo = ReturnType<typeof geometria>;

// Painel branco que entra inclinado e assenta; o piso em perspectiva fica recortado nele
const Painel: React.FC<{ geo: Geo; fmt: Formato }> = ({ geo, fmt }) => {
  const f = useF();
  const a = prog(f, T.painel, 24);
  const p = geo.painel;
  const passo = (geo.fim - geo.ini) / 13;
  const recorte = `inset(${p.top}px ${fmt.largura - p.left - p.width}px ${fmt.altura - p.top - p.height}px ${p.left}px round 28px)`;
  const grade: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(rgba(26,42,74,0.55) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(26,42,74,0.55) 1.5px, transparent 1.5px)",
    backgroundSize: `${passo}px ${passo}px`,
    opacity: 0.16 * prog(f, T.linha, 30),
  };
  return (
    <>
      <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
        <div
          style={{
            position: "absolute",
            ...p,
            borderRadius: 28,
            background: `linear-gradient(170deg, ${COR.branco} 0%, ${COR.papel} 100%)`,
            boxShadow: "0 40px 90px rgba(2,6,20,0.55)",
            opacity: a,
            transformOrigin: "50% 100%",
            transform: `rotateX(${(1 - a) * 24}deg) translateY(${(1 - a) * 50}px)`,
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 36, width: 8, height: 90, borderRadius: "0 4px 4px 0", background: COR.lima }} />
        </div>
      </div>
      {/* Piso (horizontal) ou parede (vertical) em perspectiva, dentro do painel */}
      <div style={{ position: "absolute", inset: 0, clipPath: recorte, opacity: a }}>
        {geo.vertical ? (
          <div style={{ position: "absolute", inset: 0, perspective: 1500, perspectiveOrigin: `${geo.sx}px 50%` }}>
            <div
              style={{
                position: "absolute",
                left: geo.sx,
                top: geo.ini - 140,
                width: fmt.largura,
                height: geo.fim - geo.ini + 280,
                transformOrigin: "0px 50%",
                transform: "rotateY(42deg)",
                backgroundPosition: "0px 140px",
                maskImage: "linear-gradient(90deg, black 0%, transparent 80%)",
                WebkitMaskImage: "linear-gradient(90deg, black 0%, transparent 80%)",
                ...grade,
              }}
            />
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, perspective: 1300, perspectiveOrigin: "50% 300px" }}>
            <div
              style={{
                position: "absolute",
                left: geo.ini - 300,
                top: geo.foco - 460,
                width: geo.fim - geo.ini + 600,
                height: 560,
                transformOrigin: "50% 460px",
                transform: "rotateX(66deg)",
                backgroundPosition: "300px 460px",
                maskImage: "radial-gradient(ellipse 52% 75% at 50% 82%, black 30%, transparent 100%)",
                WebkitMaskImage: "radial-gradient(ellipse 52% 75% at 50% 82%, black 30%, transparent 100%)",
                ...grade,
              }}
            />
          </div>
        )}
      </div>
    </>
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
  const linhaEstilo: React.CSSProperties = {
    position: "absolute",
    borderRadius: 3,
    background: `linear-gradient(${geo.vertical ? 180 : 90}deg, ${COR.navy}, ${COR.navy} 70%, ${COR.lima})`,
  };
  return (
    <>
      {geo.vertical ? (
        <div style={{ ...linhaEstilo, left: geo.sx - 3, top: geo.ini, width: 6, height: comp * desenha }} />
      ) : (
        <div style={{ ...linhaEstilo, left: geo.ini, top: geo.foco - 3, width: comp * desenha, height: 6 }} />
      )}
      {/* Pulso de luz lima que corre pela linha (o tempo passando) */}
      {desenha >= 1 ? (
        <div
          style={{
            position: "absolute",
            ...(geo.vertical
              ? { left: geo.sx - 3, top: geo.ini + Math.max(0, pulso), width: 6, height: Math.max(0, Math.min(200, comp - Math.max(0, pulso), pulso + 200)) }
              : { left: geo.ini + Math.max(0, pulso), top: geo.foco - 3, height: 6, width: Math.max(0, Math.min(200, comp - Math.max(0, pulso), pulso + 200)) }),
            background: `linear-gradient(${geo.vertical ? 180 : 90}deg, rgba(126,211,33,0), ${COR.lima}, rgba(126,211,33,0))`,
          }}
        />
      ) : null}
      {MESES.map((m, k) => {
        const aparece = interpolate(desenha, [k / 13, k / 13 + 0.12], [0, 1], clamp);
        const luz = aceso(k);
        const inicio = geo.ponto(k);
        const meio = geo.ponto(k + 0.5);
        return (
          <React.Fragment key={k}>
            <div
              style={{
                position: "absolute",
                left: geo.vertical ? inicio.x - 14 : inicio.x - 1,
                top: geo.vertical ? inicio.y - 1 : inicio.y - 14,
                width: geo.vertical ? 28 : 2,
                height: geo.vertical ? 2 : 28,
                background: k === 0 || k === 12 ? COR.navy : "rgba(26,42,74,0.3)",
                opacity: aparece,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: geo.vertical ? geo.sx - 160 : meio.x - 50,
                top: geo.vertical ? meio.y - 16 : geo.foco + 16,
                width: geo.vertical ? 132 : 100,
                display: "flex",
                flexDirection: "column",
                alignItems: geo.vertical ? "flex-end" : "center",
                fontFamily: FONTE_TEXTO,
                fontWeight: 700,
                fontSize: geo.vertical ? 26 : 22,
                lineHeight: "32px",
                letterSpacing: 3,
                color: luz > 0.5 ? COR.navy : COR.suave,
                opacity: aparece * (0.7 + 0.3 * luz),
                translate: `0px ${(1 - aparece) * 10}px`,
              }}
            >
              {m}
              {/* Mês com onda: traço lima sob o rótulo */}
              <div style={{ width: 34 * luz, height: 4, borderRadius: 2, background: COR.lima, marginTop: -2, marginRight: geo.vertical ? 3 : 0 }} />
            </div>
          </React.Fragment>
        );
      })}
      {/* Anos: 2027 no começo, 2028 no último janeiro */}
      {[
        { ano: "2027", mes: 0, cor: COR.navy },
        { ano: "2028", mes: 12, cor: COR.lima },
      ].map((a, k) => {
        const pt = geo.ponto(a.mes + 0.5);
        const aparece = prog(f, T.linha + 6 + k * 24, 16);
        return (
          <div
            key={a.ano}
            style={{
              position: "absolute",
              left: geo.vertical ? 96 : geo.ponto(a.mes).x - 6,
              top: geo.vertical ? pt.y - 16 : geo.foco + 46,
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: 24,
              lineHeight: "32px",
              letterSpacing: 2,
              color: COR.navy,
              opacity: aparece,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {geo.vertical ? null : <span style={{ width: 5, height: 22, background: a.cor, borderRadius: 2 }} />}
            {a.ano}
          </div>
        );
      })}
    </>
  );
};

// Uma onda: pilar, anel na base e cartão branco na ponta
const Onda: React.FC<{ k: number; geo: Geo }> = ({ k, geo }) => {
  const f = useF();
  const o = ONDAS[k];
  const lima = k === 3;
  const sobe = useMola(T.ondas[k], 13);
  const cresce = lima ? prog(f, T.conta4, 26) : 0;
  const comp = Math.max(0, sobe) * (geo.l1000 + (geo.l1200 - geo.l1000) * cresce);
  const base = geo.ponto(o.mes);
  const anel = interpolate(f, [T.ondas[k] + 4, T.ondas[k] + 30], [0, 1], clamp);
  const cartao = useMola(T.ondas[k] + 6, 14);
  const a = Math.min(1, cartao);
  const iniConta = lima ? T.conta4 : T.conta + k * 4;
  const numero = prog(f, iniConta - 4, 12);
  const brilho = interpolate(f, [iniConta, iniConta + 8, iniConta + 40], [0, 1, 0.3], clamp);
  if (f < T.ondas[k] - 2) {
    return null;
  }
  const ponta = geo.vertical ? { x: base.x + comp, y: base.y } : { x: base.x, y: base.y - comp };
  const { largura, altura } = geo.cartao;
  const cartaoPos = geo.vertical
    ? { left: geo.xCartao, top: base.y - altura / 2 }
    : { left: base.x - largura / 2, top: base.y - geo.l1000 - (lima ? geo.l1200 - geo.l1000 : 0) * cresce - 16 - altura };
  const pilar: React.CSSProperties = geo.vertical
    ? { left: base.x, top: base.y - 11, width: comp, height: 22 }
    : { left: base.x - 11, top: base.y - comp, width: 22, height: comp };
  // Uma cor por onda (pedido do cliente): navy, azul médio, dourado e lima
  const [corBase, corTopo] = CORES_ONDA[k];
  const corPilar = `linear-gradient(${geo.vertical ? 90 : 0}deg, ${corBase} 0%, ${corBase} 45%, ${corTopo} 100%)`;
  return (
    <>
      <div
        style={{
          position: "absolute",
          ...pilar,
          borderRadius: 5,
          background: corPilar,
          boxShadow: `0 0 ${10 + 18 * brilho}px ${lima ? "rgba(126,211,33,0.6)" : "rgba(26,42,74,0.25)"}`,
        }}
      />
      {/* Nó na linha e anel que se abre ao pousar */}
      <div
        style={{
          position: "absolute",
          left: base.x - 14,
          top: base.y - 14,
          width: 28,
          height: 28,
          borderRadius: 999,
          background: corBase,
          border: `4px solid ${COR.branco}`,
          boxSizing: "border-box",
          boxShadow: `0 0 0 2px ${corBase}, 0 6px 14px rgba(26,42,74,0.3)`,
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
            border: `3px solid ${lima ? COR.lima : COR.navy}`,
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
          background: lima ? COR.lima : COR.douradoEscuro,
          border: `3px solid ${COR.branco}`,
          boxSizing: "border-box",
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
            width: Math.max(0, geo.xCartao - ponta.x),
            height: 2,
            background: lima ? COR.lima : "rgba(26,42,74,0.35)",
            opacity: a,
          }}
        />
      ) : null}
      <div style={{ position: "absolute", ...cartaoPos, width: largura, height: altura, perspective: 900 }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            boxSizing: "border-box",
            borderRadius: 20,
            padding: geo.vertical ? "20px 30px" : "20px 28px",
            background: COR.branco,
            border: lima ? `3px solid ${COR.lima}` : `1.5px solid ${COR.borda}`,
            boxShadow: `0 20px 44px rgba(26,42,74,0.2)${brilho > 0 || lima ? `, 0 0 ${lima ? 26 + 20 * brilho : 26 * brilho}px rgba(126,211,33,${lima ? 0.35 + 0.3 * brilho : 0.4 * brilho})` : ""}`,
            opacity: a,
            transformOrigin: geo.vertical ? "0% 50%" : "50% 100%",
            transform: geo.vertical
              ? `rotateY(${(1 - cartao) * -60}deg) translateX(${(1 - cartao) * -40}px)`
              : `rotateX(${(1 - cartao) * 70}deg) translateY(${(1 - cartao) * 30}px)`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex" }}>
            <span
              style={{
                fontFamily: FONTE_TEXTO,
                fontWeight: 700,
                fontSize: geo.vertical ? 22 : 20,
                letterSpacing: 5,
                textTransform: "uppercase",
                color: lima ? COR.navyProfundo : COR.douradoEscuro,
                background: lima ? COR.lima : "transparent",
                borderRadius: 999,
                padding: lima ? "3px 12px" : 0,
                marginLeft: lima ? -4 : 0,
              }}
            >
              {o.nome}
            </span>
          </div>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: geo.vertical ? 46 : 42, lineHeight: 1, color: COR.navy, letterSpacing: -0.5 }}>
            {o.datas}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, opacity: numero, translate: `0px ${(1 - numero) * 12}px` }}>
            <Contador
              ini={iniConta}
              valor={o.n}
              dur={lima ? 26 : 30}
              style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: geo.vertical ? 50 : 46, lineHeight: 1, color: COR.navy }}
            />
            <span style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, fontSize: geo.vertical ? 26 : 24, color: COR.suave }}>entrevistas</span>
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
  // Câmera: o conteúdo do painel aproxima levemente e desliza no sentido do tempo, sem parar
  const aproxima = interpolate(f, [-6, 120], [1.03, 1], { ...clamp, easing: EASE.suave });
  const desliza = interpolate(f, [-6, 240], [12, -12], clamp);
  return (
    <Cena indice={I} fundo={false}>
      <Fundo grade={false} />
      <Painel geo={geo} fmt={fmt} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: geo.vertical ? "50% 55%" : "50% 62%",
          transform: `${geo.vertical ? `translateY(${desliza}px)` : `translateX(${desliza}px)`} scale(${aproxima})`,
        }}
      >
        <Eixo geo={geo} />
        {ONDAS.map((o, k) => (
          <Onda key={o.nome} k={k} geo={geo} />
        ))}
      </div>
      <TituloCaixa
        ini={0}
        sobre="Calendário · jan 2027 a jan 2028"
        titulo="Quatro ondas em treze *meses*"
        tamanho={geo.tituloTam}
        style={{ position: "absolute", left: fmt.margem, top: fmt.conteudo.y0, maxWidth: fmt.conteudo.x1 - fmt.margem }}
      />
      <Sfx em={T.conta - 10} som="tick" />
      <Sfx em={T.ondas[3] - 4} som="subida" />
      <Sfx em={T.conta4 + 30} som="tick" volume={0.18} />
    </Cena>
  );
};
