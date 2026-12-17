import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { Cena, Contador, Sfx, Titulo, useF } from "../motion/Elementos";
import { Grao } from "../motion/Fundo";
import { useFormato } from "../motion/formato";
import { cena } from "../roteiro";
import { Clarao, FundoRadar, LogoAnimado, Radar3D } from "./AberturaRadar3D";

// Cena 1 · Abertura (capa, sem HUD). Espaço navy com o radar 3D da marca: os anéis surgem da
// escuridão, o feixe lima gira e acende os pontos. A marca se monta grande no centro e sobe
// para o alto quando a voz pergunta "Por que pesquisar em 2027?". Em "Quatro", quatro ondas
// saem do centro do radar e "4 ondas" conta; em "medir" os três verbos do plano entram; em
// "Timóteo" o crédito. No fim, a câmera mergulha no radar e há um clarão suave no corte.
const INDICE = 0;
const { p } = cena(INDICE);
const DURACAO = 240;

const T = {
  marca: 2,
  sobe: 18, // a marca sobe para o alto enquanto o título entra
  titulo: p("Por") - 6,
  ano: p("2027?"),
  quatro: p("Quatro") - 6,
  medir: p("medir") - 6,
  timoteo: p("Timóteo") - 6,
  mergulho: 200,
};

const VERBOS: [string, string][] = [
  ["Medir", "o governo"],
  ["Corrigir", "a rejeição"],
  ["Posicionar", "a reeleição"],
];

const e = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: EASE.entrada });

// Marca: logo que se monta e "PRESSÁGIO 360" com reflexo dourado que atravessa o texto
const Marca: React.FC<{ f: number; tamanho: number }> = ({ f, tamanho }) => {
  const a = e(f, T.marca + 8, T.marca + 30);
  const reflexo = interpolate(f, [T.marca + 26, T.marca + 64], [-30, 130], clamp);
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
          letterSpacing: `${0.02 + (1 - a) * 0.22}em`,
          opacity: a,
          filter: a < 1 ? `blur(${(1 - a) * 8}px)` : undefined,
          backgroundImage: `linear-gradient(100deg, ${COR.tinta} ${reflexo - 14}%, #FFF6D8 ${reflexo - 3}%, ${COR.douradoClaro} ${reflexo}%, #FFF6D8 ${reflexo + 3}%, ${COR.tinta} ${reflexo + 14}%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        PRESSÁGIO <span style={{ fontWeight: 400 }}>360</span>
      </div>
    </div>
  );
};

export const Abertura: React.FC = () => (
  <Cena indice={INDICE} fundo={false}>
    <Conteudo />
  </Cena>
);

const Conteudo: React.FC = () => {
  const f = useF();
  const F = useFormato();
  const V = F.vertical;

  // Câmera: dolly lento e leve órbita; no último compasso mergulha no centro do radar
  const mergulho = interpolate(f, [T.mergulho, DURACAO], [0, 1], { ...clamp, easing: (t) => t * t * t });
  const dolly = interpolate(f, [-6, T.mergulho], [0, 1], { ...clamp, easing: EASE.suave });
  const base: [number, number, number] = V ? [0, 7.4 - dolly * 0.6, 17.5 - dolly * 2.2] : [0, 5.4 - dolly * 0.3, 14.5 - dolly * 1.3];
  const orbita = Math.sin(f / 80) * 0.7;
  const cam: [number, number, number] = [
    orbita * (1 - mergulho),
    base[1] + (1.1 - base[1]) * mergulho,
    base[2] + (0.6 - base[2]) * mergulho,
  ];
  const alvoBase: [number, number, number] = V ? [0, 4.1, 0] : [0, 2.55, 0];
  const alvo: [number, number, number] = [0, alvoBase[1] * (1 - mergulho), -2 * mergulho];

  const pulso = (k: number) => (f - (T.quatro + 6 + k * 9)) / 50;
  const brilho = Math.max(
    interpolate(f, [T.ano - 2, T.ano + 4, T.ano + 30], [0, 1, 0], clamp),
    interpolate(f, [T.quatro + 6, T.quatro + 12, T.quatro + 60], [0, 0.8, 0], clamp),
  );

  // Marca: grande no centro, depois sobe para o alto
  const sobe = e(f, T.sobe, T.sobe + 28);
  const marcaTam = V ? 64 : 58;
  const marcaY = interpolate(sobe, [0, 1], [F.altura * (V ? 0.36 : 0.4), V ? 262 : 168]);
  const marcaEscala = interpolate(sobe, [0, 1], [V ? 1.3 : 1.9, 1]);

  // Saída: o conteúdo cresce, desfoca e some enquanto a câmera mergulha
  const saida = interpolate(f, [T.mergulho + 4, DURACAO - 8], [0, 1], { ...clamp, easing: EASE.suave });
  const escuro = interpolate(f, [-6, 26], [1, 0], { ...clamp, easing: EASE.suave });

  const credito = e(f, T.timoteo, T.timoteo + 18);
  const pilulas = e(f, T.quatro, T.quatro + 16);
  const periodo = e(f, T.quatro + 8, T.quatro + 24);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.navyProfundo }}>
      <FundoRadar centroY={V ? 70 : 72} />
      <Radar3D
        camera={cam}
        alvo={alvo}
        fov={V ? 48 : 40}
        revela={interpolate(f, [-6, 48], [0, 1], { ...clamp, easing: EASE.suave })}
        angulo={1.4 - f * 0.05}
        feixe={interpolate(f, [8, 40], [0, 1], clamp)}
        pulsos={[0, 1, 2, 3].map(pulso)}
        brilho={brilho}
      />

      {/* Sombra atrás da coluna de texto, para leitura sobre o radar */}
      <AbsoluteFill
        style={{
          background: V
            ? "radial-gradient(ellipse 95% 42% at 50% 40%, rgba(6,12,32,0.78) 0%, rgba(6,12,32,0.45) 55%, transparent 100%)"
            : "radial-gradient(ellipse 58% 52% at 50% 44%, rgba(6,12,32,0.8) 0%, rgba(6,12,32,0.42) 55%, transparent 100%)",
          opacity: e(f, 10, 40) * (1 - saida),
        }}
      />

      <AbsoluteFill
        style={{
          transformOrigin: "50% 60%",
          scale: `${1 + saida * 0.7}`,
          opacity: 1 - saida,
          filter: saida > 0.001 ? `blur(${saida * 14}px)` : undefined,
        }}
      >
        {/* Marca */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: marcaY,
            translate: "-50% -50%",
            scale: `${marcaEscala}`,
          }}
        >
          <Marca f={f} tamanho={marcaTam} />
        </div>

        {/* Título herói, ondas, verbos e crédito em coluna centrada */}
        <div
          style={{
            position: "absolute",
            left: F.margem,
            right: F.margem,
            top: V ? 372 : 236,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: V ? 34 : 26,
          }}
        >
          <Titulo ini={T.titulo} tamanho={V ? 136 : 124} alinhar="center" style={{ maxWidth: V ? 760 : 1180 }}>
            Por que pesquisar em *2027*
          </Titulo>

          {/* 4 ondas · jan 2027 a jan 2028 */}
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", justifyContent: "center", marginTop: V ? 6 : 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                background: COR.lima,
                color: COR.navyProfundo,
                borderRadius: 999,
                padding: V ? "12px 34px" : "10px 30px",
                fontFamily: FONTE_TITULO,
                fontWeight: 800,
                fontSize: V ? 46 : 40,
                opacity: pilulas,
                scale: `${0.8 + 0.2 * pilulas}`,
                boxShadow: `0 0 ${40 * pilulas}px rgba(126,211,33,0.35)`,
              }}
            >
              <Contador ini={T.quatro + 4} valor={4} dur={22} />
              <span>ondas</span>
            </div>
            <div
              style={{
                fontFamily: FONTE_TEXTO,
                fontWeight: 700,
                fontSize: V ? 36 : 32,
                letterSpacing: 3,
                textTransform: "uppercase",
                color: COR.navy,
                border: `2px solid ${COR.branco}`,
                background: COR.branco,
                boxShadow: "0 16px 40px rgba(2,6,20,0.45)",
                borderRadius: 999,
                padding: V ? "14px 30px" : "12px 28px",
                opacity: periodo,
                translate: `${(1 - periodo) * 30}px 0px`,
              }}
            >
              jan 2027 a jan 2028
            </div>
          </div>

          {/* Medir · Corrigir · Posicionar */}
          <div
            style={{
              display: "flex",
              flexDirection: V ? "column" : "row",
              alignItems: "center",
              gap: V ? 10 : 30,
              marginTop: V ? 18 : 14,
            }}
          >
            {VERBOS.map(([verbo, resto], i) => {
              const a = e(f, T.medir + i * 9, T.medir + i * 9 + 18);
              return (
                <React.Fragment key={verbo}>
                  {i > 0 && !V ? (
                    <div style={{ width: 12, height: 12, rotate: "45deg", background: COR.douradoClaro, opacity: a }} />
                  ) : null}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 12,
                      fontSize: V ? 52 : 42,
                      opacity: a,
                      translate: `0px ${(1 - a) * 30}px`,
                      filter: a < 1 ? `blur(${(1 - a) * 6}px)` : undefined,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span style={{ fontFamily: FONTE_TITULO, fontWeight: 800, color: COR.lima }}>{verbo}</span>
                    <span style={{ fontFamily: FONTE_TEXTO, fontWeight: 500, color: COR.tinta }}>{resto}</span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Crédito */}
          <div
            style={{
              display: "flex",
              flexDirection: V ? "column" : "row",
              alignItems: "center",
              gap: V ? 6 : 18,
              marginTop: V ? 26 : 16,
              fontFamily: FONTE_TEXTO,
              fontWeight: 700,
              fontSize: V ? 32 : 28,
              letterSpacing: V ? 4 : 5,
              textTransform: "uppercase",
              color: COR.tintaSuave,
              opacity: credito,
              translate: `0px ${(1 - credito) * 20}px`,
            }}
          >
            <span style={{ color: COR.tinta }}>Timóteo, MG</span>
            {V ? null : <span style={{ width: 10, height: 10, borderRadius: 5, background: COR.lima, scale: `${credito}` }} />}
            <span>Prefeito Capitão Vítor Prado</span>
          </div>
        </div>
      </AbsoluteFill>

      <Grao opacidade={0.06} />
      <AbsoluteFill style={{ backgroundColor: "#000000", opacity: escuro, pointerEvents: "none" }} />
      <Clarao opacidade={interpolate(f, [DURACAO - 18, DURACAO - 1], [0, 0.95], { ...clamp, easing: EASE.suave })} centroY={V ? 62 : 58} />

      <Sfx em={T.marca + 4} som="swoosh" volume={0.16} />
      <Sfx em={T.quatro + 4} som="tick" volume={0.16} />
      <Sfx em={T.mergulho} som="subida" volume={0.2} />
    </AbsoluteFill>
  );
};
