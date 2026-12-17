import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, prog, Sfx, TituloCaixa, useF } from "../motion/Elementos";
import { Grao } from "../motion/Fundo";
import { useFormato } from "../motion/formato";
import { cena } from "../roteiro";
import { FundoRadar, LogoAnimado, Radar3D } from "./AberturaRadar3D";

// Cena 17 · Próximos passos e fechamento. f 0 a ~110: linha do tempo de contagem regressiva
// (horizontal no 16:9, vertical no 9:16) com três marcos que entram na fala; o progresso lima
// corre até o terceiro, "Onda 1 a campo". Depois a câmera mergulha no marco lima e a cena
// vira o espaço do radar da abertura (a câmera recua do alto para a perspectiva): marca
// Presságio 360 grande, "Onda 1 em campo · 25 a 30 de janeiro de 2027" e o crédito. O HUD
// some nos últimos 90 quadros; os últimos 30 escurecem para preto.
const INDICE = 16;
const { p } = cena(INDICE);
const DURACAO = 240;

const T = {
  titulo: 0,
  trilho: 8,
  marcos: [p("auditar,") - 8, p("contratar") - 8, p("25") - 8],
  mergulho: 110,
  radar: 106,
  marca: 120,
  onda: p("Onda") - 2,
  data: p("Onda") + 10,
  credito: 160,
  escuro: DURACAO - 30,
};

const MARCOS = [
  { rotulo: "Até", data: "23 dez 2026", acao: "Auditar a pesquisa do adversário" },
  { rotulo: "Até", data: "8, 12 e 22 jan 2027", acao: "Contrato, instituto e questionário", preteste: true },
  { rotulo: "Em campo", data: "25 a 30 jan 2027", acao: "Onda 1 a campo", lima: true },
];

const e = (f: number, a: number, d: number) => prog(f, a, d);

export const ProximosPassos: React.FC = () => (
  <Cena indice={INDICE} fundo={false}>
    <Conteudo />
  </Cena>
);

const Conteudo: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const V = F.vertical;
  const { x0, x1, y0 } = F.conteudo;

  // Geometria do trilho: posição (px) de cada marco
  const trilho = V
    ? { ini: 500, fim: 1380, eixo: 150, marcos: [550, 880, 1210] }
    : { ini: x0 + 44, fim: x1 - 44, eixo: 610, marcos: [196, 752, 1308] };
  const placa = V ? { x: x0, y: 452, l: x1 - x0, a: 968 } : { x: x0, y: 388, l: x1 - x0, a: 470 };
  const placaA = e(f, 4, 24);

  // Progresso lima: chega a cada marco quando ele entra
  const alvoProgresso = interpolate(
    f,
    [T.marcos[0], T.marcos[0] + 16, T.marcos[1], T.marcos[1] + 16, T.marcos[2], T.marcos[2] + 18],
    [trilho.ini, trilho.marcos[0], trilho.marcos[0], trilho.marcos[1], trilho.marcos[1], trilho.marcos[2]],
    { ...clamp, easing: EASE.suave },
  );
  const desenhaTrilho = interpolate(f, [T.trilho, T.trilho + 34], [0, 1], { ...clamp, easing: EASE.suave });

  // Mergulho no marco lima
  const zoom = interpolate(f, [T.mergulho, T.mergulho + 22], [0, 1], { ...clamp, easing: (t) => t * t });
  const m3 = V ? { x: trilho.eixo, y: trilho.marcos[2] } : { x: trilho.marcos[2], y: trilho.eixo };

  // Espaço do radar (fechamento)
  const radar = interpolate(f, [T.radar, T.radar + 40], [0, 1], { ...clamp, easing: EASE.suave });
  const recua = interpolate(f, [T.radar, DURACAO], [0, 1], { ...clamp, easing: EASE.entrada });
  const camAlto: [number, number, number] = [0, 15, 0.8];
  const camFinal: [number, number, number] = V ? [0, 7.2, 16.5] : [0, 5.3, 13.6];
  const cam: [number, number, number] = [
    Math.sin(f / 70) * 0.5 * recua,
    camAlto[1] + (camFinal[1] - camAlto[1]) * recua,
    camAlto[2] + (camFinal[2] - camAlto[2]) * recua,
  ];
  const alvoFinal = V ? 3.3 : 2.55;
  const pulso = (k: number) => (f - (T.onda + 4 + k * 22)) / 62;
  const escuro = interpolate(f, [T.escuro, DURACAO - 1], [0, 1], { ...clamp, easing: EASE.suave });
  const fechamento = e(f, T.marca - 4, 24);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.navyProfundo }}>
      {/* Fundo do conteúdo (linha do tempo) */}
      <FundoRadar centroY={V ? 55 : 50} />
      {f >= T.radar - 2 ? (
        <AbsoluteFill style={{ opacity: radar }}>
          <Radar3D
            camera={cam}
            alvo={[0, alvoFinal * recua, 0]}
            fov={V ? 48 : 40}
            revela={radar}
            angulo={0.6 - f * 0.045}
            feixe={radar}
            pulsos={[0, 1, 2, 3].map(pulso)}
            brilho={interpolate(f, [T.onda, T.onda + 6, T.onda + 40], [0, 1, 0], clamp)}
          />
        </AbsoluteFill>
      ) : null}

      {/* Linha do tempo */}
      {zoom < 1 ? (
        <AbsoluteFill
          style={{
            transformOrigin: `${m3.x}px ${m3.y}px`,
            scale: `${1 + zoom * 3.2}`,
            opacity: 1 - zoom,
            filter: zoom > 0.001 ? `blur(${zoom * 16}px)` : undefined,
          }}
        >
          <div style={{ position: "absolute", left: x0, top: y0 }}>
            <TituloCaixa ini={T.titulo} titulo="Próximos *passos*" sobre="Do plano à execução" tamanho={V ? 78 : 70} />
          </div>

          {/* Placa clara da linha do tempo */}
          <div
            style={{
              position: "absolute",
              left: placa.x,
              top: placa.y,
              width: placa.l,
              height: placa.a,
              borderRadius: 30,
              background: COR.papel,
              border: `2px solid ${COR.borda}`,
              boxShadow: "0 40px 80px rgba(2,6,20,0.55)",
              opacity: placaA,
              transform: `perspective(1800px) translateY(${(1 - placaA) * 80}px) rotateX(${(1 - placaA) * 16}deg)`,
              transformOrigin: "50% 100%",
            }}
          />

          {/* Trilho e progresso */}
          {V ? (
            <>
              <div style={{ position: "absolute", left: trilho.eixo - 2, top: trilho.ini, width: 4, height: (trilho.fim - trilho.ini) * desenhaTrilho, background: COR.borda, borderRadius: 2 }} />
              <div style={{ position: "absolute", left: trilho.eixo - 3, top: trilho.ini, width: 6, height: Math.max(0, alvoProgresso - trilho.ini), background: COR.lima, borderRadius: 3, boxShadow: "0 0 18px rgba(126,211,33,0.6)" }} />
            </>
          ) : (
            <>
              <div style={{ position: "absolute", top: trilho.eixo - 2, left: trilho.ini, height: 4, width: (trilho.fim - trilho.ini) * desenhaTrilho, background: COR.borda, borderRadius: 2 }} />
              <div style={{ position: "absolute", top: trilho.eixo - 3, left: trilho.ini, height: 6, width: Math.max(0, alvoProgresso - trilho.ini), background: COR.lima, borderRadius: 3, boxShadow: "0 0 18px rgba(126,211,33,0.6)" }} />
              {/* Marcas de semana no trilho */}
              {Array.from({ length: 25 }, (_, i) => (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: trilho.ini + ((trilho.fim - trilho.ini) * i) / 24,
                    top: trilho.eixo + 12,
                    width: 2,
                    height: i % 4 === 0 ? 14 : 8,
                    background: COR.suave,
                    opacity: 0.45 * e(f, T.trilho + i, 10),
                  }}
                />
              ))}
            </>
          )}
          {/* Cabeça do progresso */}
          {f > T.marcos[0] ? (
            <div
              style={{
                position: "absolute",
                left: (V ? trilho.eixo : alvoProgresso) - 9,
                top: (V ? alvoProgresso : trilho.eixo) - 9,
                width: 18,
                height: 18,
                borderRadius: 9,
                background: COR.lima,
                border: `3px solid ${COR.navy}`,
                boxSizing: "border-box",
                boxShadow: "0 0 18px 4px rgba(126,211,33,0.6)",
              }}
            />
          ) : null}

          {MARCOS.map((m, i) => (
            <Marco
              key={m.data}
              indice={i}
              x={V ? trilho.eixo : trilho.marcos[i]}
              y={V ? trilho.marcos[i] : trilho.eixo}
              vertical={V}
              largura={V ? x1 - trilho.eixo - 110 : 500}
              {...m}
            />
          ))}
        </AbsoluteFill>
      ) : null}

      {/* Fechamento: marca, Onda 1 em campo e crédito */}
      {f >= T.marca - 6 ? (
        <>
          <AbsoluteFill
            style={{
              background: V
                ? "radial-gradient(ellipse 95% 36% at 50% 34%, rgba(6,12,32,0.8) 0%, rgba(6,12,32,0.4) 60%, transparent 100%)"
                : "radial-gradient(ellipse 56% 46% at 50% 40%, rgba(6,12,32,0.82) 0%, rgba(6,12,32,0.4) 60%, transparent 100%)",
              opacity: fechamento,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: F.margem,
              right: F.margem,
              top: V ? 330 : 190,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: V ? 40 : 30,
            }}
          >
            <Marca f={f} tamanho={V ? 66 : 64} />
            <div
              style={{
                fontFamily: FONTE_TITULO,
                fontWeight: 800,
                fontSize: V ? 104 : 108,
                lineHeight: 1.04,
                letterSpacing: -2,
                textAlign: "center",
                color: COR.tinta,
                opacity: e(f, T.onda, 18),
                translate: `0px ${(1 - e(f, T.onda, 18)) * 40}px`,
                filter: f < T.onda + 18 ? `blur(${(1 - e(f, T.onda, 18)) * 8}px)` : undefined,
                marginTop: V ? 30 : 16,
              }}
            >
              Onda 1 <span style={{ color: COR.lima }}>em campo</span>
            </div>
            <div
              style={{
                fontFamily: FONTE_TEXTO,
                fontWeight: 700,
                fontSize: V ? 40 : 38,
                color: COR.navy,
                background: COR.branco,
                borderRadius: 999,
                borderLeft: `10px solid ${COR.lima}`,
                padding: V ? "16px 40px" : "14px 38px",
                textAlign: "center",
                opacity: e(f, T.data, 16),
                scale: `${0.85 + 0.15 * e(f, T.data, 16)}`,
                boxShadow: `0 20px 50px rgba(2,6,20,0.5), 0 0 ${40 * e(f, T.data, 16)}px rgba(255,255,255,0.25)`,
              }}
            >
              25 a 30 de janeiro de 2027
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: V ? "column" : "row",
                alignItems: "center",
                gap: V ? 8 : 18,
                marginTop: V ? 24 : 12,
                fontFamily: FONTE_TEXTO,
                fontWeight: 700,
                fontSize: V ? 30 : 26,
                letterSpacing: 5,
                textTransform: "uppercase",
                color: COR.tintaSuave,
                opacity: e(f, T.credito, 20),
                translate: `0px ${(1 - e(f, T.credito, 20)) * 18}px`,
              }}
            >
              <span style={{ color: COR.tinta }}>Plano Estratégico de Pesquisas</span>
              {V ? null : <span style={{ width: 10, height: 10, borderRadius: 5, background: COR.lima }} />}
              <span>Timóteo, MG</span>
            </div>
          </div>
        </>
      ) : null}

      <Grao opacidade={0.06} />
      <AbsoluteFill style={{ backgroundColor: "#000000", opacity: escuro, pointerEvents: "none" }} />

      <Sfx em={T.marcos[2]} som="tick" volume={0.14} />
      <Sfx em={T.mergulho} som="swoosh" volume={0.18} />
      <Sfx em={T.onda} som="impacto" volume={0.16} />
    </AbsoluteFill>
  );
};

// Marca grande do fechamento (logo que se monta e "PRESSÁGIO 360")
const Marca: React.FC<{ f: number; tamanho: number }> = ({ f, tamanho }) => {
  const a = e(f, T.marca + 6, 24);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: tamanho * 0.32 }}>
      <LogoAnimado f={f} ini={T.marca} tamanho={tamanho * 1.18} />
      <div
        style={{
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: tamanho,
          lineHeight: 1,
          whiteSpace: "nowrap",
          letterSpacing: `${0.02 + (1 - a) * 0.2}em`,
          opacity: a,
          color: COR.tinta,
        }}
      >
        PRESSÁGIO <span style={{ fontWeight: 400, color: COR.douradoClaro }}>360</span>
      </div>
    </div>
  );
};

// Marco da linha do tempo: nó no trilho, data acima (ou ao lado) e ação
const Marco: React.FC<{
  indice: number;
  x: number;
  y: number;
  vertical: boolean;
  largura: number;
  rotulo: string;
  data: string;
  acao: string;
  preteste?: boolean;
  lima?: boolean;
}> = ({ indice, x, y, vertical, largura, rotulo, data, acao, preteste, lima }) => {
  const f = useF();
  const ini = T.marcos[indice];
  const no = e(f, ini + 10, 14);
  const flash = interpolate(f, [ini + 12, ini + 16, ini + 42], [0, 1, 0], clamp);
  const topo = e(f, ini, 18);
  const baixo = e(f, ini + 6, 18);
  const cor = lima ? COR.navy : COR.douradoEscuro;
  const D = lima ? 34 : 26;

  const dataBloco = (
    <div style={{ opacity: topo, translate: vertical ? `${(1 - topo) * 30}px 0px` : `0px ${(1 - topo) * 30}px` }}>
      <div style={{ fontFamily: FONTE_TEXTO, fontWeight: 700, fontSize: 24, letterSpacing: 5, textTransform: "uppercase", color: cor }}>{rotulo}</div>
      <div
        style={{
          fontFamily: FONTE_TITULO,
          fontWeight: 800,
          fontSize: vertical ? (lima ? 56 : 48) : lima ? 62 : 52,
          lineHeight: 1.05,
          letterSpacing: -1,
          color: COR.navy,
          whiteSpace: "nowrap",
          marginTop: 4,
          background: lima ? `linear-gradient(${COR.lima}, ${COR.lima}) no-repeat 0 0 / ${e(f, ini + 10, 16) * 100}% 100%` : undefined,
          borderRadius: lima ? 12 : undefined,
          padding: lima ? "4px 14px 6px" : undefined,
          marginLeft: lima ? -14 : undefined,
        }}
      >
        {data}
      </div>
    </div>
  );

  const acaoBloco = (
    <div style={{ opacity: baixo, translate: vertical ? `${(1 - baixo) * 30}px 0px` : `0px ${(1 - baixo) * -24}px`, maxWidth: largura }}>
      <div
        style={{
          fontFamily: lima ? FONTE_TITULO : FONTE_TEXTO,
          fontWeight: lima ? 800 : 500,
          fontSize: lima ? (vertical ? 46 : 50) : vertical ? 36 : 38,
          lineHeight: 1.2,
          color: lima ? COR.navy : COR.texto,
        }}
      >
        {acao}
      </div>
      {preteste ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            gap: 8,
            marginTop: 12,
            fontFamily: FONTE_TEXTO,
            fontWeight: 700,
            fontSize: vertical ? 28 : 26,
            color: COR.douradoEscuro,
            background: COR.douradoFundo,
            border: `2px solid ${COR.borda}`,
            borderRadius: 999,
            padding: "6px 20px",
            opacity: e(f, ini + 14, 16),
          }}
        >
          Pré-teste com <Contador ini={ini + 14} valor={30} dur={26} style={{ fontFamily: FONTE_TITULO, fontWeight: 800, color: COR.navy }} /> entrevistas
        </div>
      ) : null}
    </div>
  );

  const pino = (
    <div
      style={{
        position: "absolute",
        left: x - D / 2,
        top: y - D / 2,
        width: D,
        height: D,
        borderRadius: "50%",
        background: lima ? COR.lima : COR.branco,
        border: `4px solid ${cor}`,
        boxSizing: "border-box",
        scale: `${no}`,
        boxShadow: `0 0 ${16 + 40 * flash}px rgba(126,211,33,${(lima ? 0.5 : 0.2) + 0.5 * flash})`,
      }}
    >
      {flash > 0 ? (
        <div style={{ position: "absolute", inset: -10 - 26 * (1 - flash), borderRadius: "50%", border: `2px solid rgba(126,211,33,${flash})` }} />
      ) : null}
    </div>
  );

  return vertical ? (
    <>
      {pino}
      <div style={{ position: "absolute", left: x + 56, top: y - 44, display: "flex", flexDirection: "column", gap: 14 }}>
        {dataBloco}
        {acaoBloco}
      </div>
    </>
  ) : (
    <>
      {pino}
      <div style={{ position: "absolute", left: x - 12, top: y - 36, translate: "0px -100%" }}>{dataBloco}</div>
      <div style={{ position: "absolute", left: x - 12, top: y + 46 }}>{acaoBloco}</div>
    </>
  );
};
