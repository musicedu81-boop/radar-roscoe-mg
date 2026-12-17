import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, COR, EASE, FONTE_TEXTO, FONTE_TITULO, MARGEM } from "./marca";
import { CENAS, inicioLocal } from "./roteiro";

// Quadro local da cena (f = 0 no corte). Os componentes recebem `ini` em quadros da cena.
export const Desloca = createContext(0);
export const useF = () => useCurrentFrame() - useContext(Desloca);
export const prog = (f: number, ini: number, dur = 16) =>
  interpolate(f, [ini, ini + dur], [0, 1], { ...clamp, easing: EASE.entrada });

const ICONES = {
  lupa: (<><circle cx="14" cy="14" r="8" /><path d="M20 20L28 28" /></>),
  alerta: (<><path d="M16 4L29 27H3Z" /><path d="M16 13V20M16 24V24.5" /></>),
  relogio: (<><circle cx="16" cy="16" r="12" /><path d="M16 8V16L22 19" /></>),
  predio: (<><path d="M3 12L16 4L29 12Z" /><path d="M6 14V24M12 14V24M20 14V24M26 14V24M3 27H29" /></>),
  joinha: (<><path d="M4 14H9V28H4Z" /><path d="M9 14L14 4C17 4 18 6 17 9L16 13H26C28 13 29 15 28.5 17L26 26C25.5 27.5 24.5 28 23 28H9" /></>),
  documento: (<><path d="M7 3H20L26 9V29H7Z" /><path d="M20 3V9H26M11 15H22M11 20H22M11 25H18" /></>),
  alvo: (<><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="7" /><circle cx="16" cy="16" r="2" /></>),
  pessoas: (<><circle cx="12" cy="11" r="5" /><path d="M3 27C3 21 7 18 12 18C17 18 21 21 21 27" /><circle cx="23" cy="12" r="4" /><path d="M24 18C28 18 30 21 30 26" /></>),
  grafico: (<><path d="M4 4V28H28" /><path d="M9 22L14 15L19 19L26 8" /></>),
  check: (<path d="M5 17L13 25L28 7" />),
  jornal: (<><path d="M5 6H24V26H8A3 3 0 0 1 5 23Z" /><path d="M24 11H28V23A3 3 0 0 1 25 26M9 11H20M9 16H20M9 21H15" /></>),
  balao: (<path d="M4 6H28V22H14L8 28V22H4Z" />),
  mapa: (<><path d="M4 8L12 5L20 8L28 5V24L20 27L12 24L4 27Z" /><path d="M12 5V24M20 8V27" /></>),
  lampada: (<><path d="M16 3A9 9 0 0 0 11 20V23H21V20A9 9 0 0 0 16 3Z" /><path d="M12 27H20M13 30H19" /></>),
  cadeado: (<><rect x="6" y="14" width="20" height="14" rx="2" /><path d="M10 14V10A6 6 0 0 1 22 10V14" /></>),
  escudo: (<><path d="M16 3L27 7V16C27 22 22 27 16 29C10 27 5 22 5 16V7Z" /><path d="M11 16L15 20L22 12" /></>),
};
export type NomeIcone = keyof typeof ICONES;

export const Icone: React.FC<{ nome: NomeIcone; tamanho?: number; cor?: string }> = ({
  nome,
  tamanho = 56,
  cor = COR.navy,
}) => (
  <svg
    viewBox="0 0 32 32"
    width={tamanho}
    height={tamanho}
    fill="none"
    stroke={cor}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flex: "none" }}
  >
    {ICONES[nome]}
  </svg>
);

// Marca do Presságio 360 (SVG do documento)
export const Logo: React.FC<{ cor: string; acento?: string; tamanho: number }> = ({
  cor,
  acento = COR.dourado,
  tamanho,
}) => (
  <svg viewBox="0 0 280 300" width={(tamanho * 280) / 300} height={tamanho} style={{ flex: "none" }}>
    <path
      d="M0 0H150C230 0 280 50 280 125C280 190 240 235 180 248L170 207C215 197 235 165 235 125C235 80 205 45 150 45H0Z"
      fill={cor}
    />
    <rect x="13" y="130" width="39" height="170" fill={cor} />
    <rect x="110" y="98" width="30" height="172" fill={acento} />
  </svg>
);

// Curvas douradas discretas, como na capa do documento
export const Curvas: React.FC<{ cor: string; opacidade: number }> = ({ cor, opacidade }) => {
  const f = useF();
  const desenha = prog(f, 0, 90);
  return (
    <svg viewBox="0 0 1123 794" width={1920} height={1356} style={{ position: "absolute", left: 0, top: -140 }}>
      <g fill="none" stroke={cor} strokeOpacity={opacidade} strokeWidth={1.6}>
        {[
          "M520 794 C560 600 760 560 900 640 S1100 500 1123 380",
          "M480 794 C540 580 780 520 930 610 S1123 470 1123 330",
          "M440 794 C520 560 800 480 960 580 S1123 440 1123 280",
        ].map((d) => (
          <path key={d} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - desenha} />
        ))}
      </g>
    </svg>
  );
};

// Página de conteúdo: cabeçalho, rodapé e área útil (y 122 a 882). A legenda fica em y 905 a 985.
export const Pagina: React.FC<{ indice: number; secao: string; children: React.ReactNode }> = ({
  indice,
  secao,
  children,
}) => {
  const deslocamento = inicioLocal(indice);
  const f = useCurrentFrame() - deslocamento;
  const traco = prog(f, 0, 26);
  return (
    <Desloca.Provider value={deslocamento}>
      <AbsoluteFill style={{ background: COR.papel, fontFamily: FONTE_TEXTO, color: COR.navy }}>
        <Curvas cor={COR.dourado} opacidade={0.12} />
        <div
          style={{
            position: "absolute",
            left: MARGEM,
            right: MARGEM,
            top: 36,
            height: 52,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: FONTE_TITULO,
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: 0.5,
              opacity: prog(f, 0, 14),
            }}
          >
            <Logo cor={COR.navy} tamanho={38} />
            <div>
              PRESSÁGIO <span style={{ fontWeight: 400, color: COR.douradoEscuro }}>360</span>
            </div>
          </div>
          <div style={{ fontSize: 20, letterSpacing: 4, color: COR.suave, fontWeight: 500, paddingTop: 8, opacity: prog(f, 4, 14) }}>
            {secao}
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              height: 3,
              width: `${traco * 100}%`,
              background: COR.lima,
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: MARGEM,
            right: MARGEM,
            top: 122,
            height: 760,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          {children}
        </div>
        <div
          style={{
            position: "absolute",
            left: MARGEM,
            right: MARGEM,
            bottom: 30,
            height: 36,
            borderTop: "1px solid #E3E1D8",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 20,
            color: COR.suave,
          }}
        >
          <div>Documento de trabalho · Dezembro de 2026 · Uso interno</div>
          <div>
            {String(indice + 1).padStart(2, "0")} / {CENAS.length}
          </div>
        </div>
      </AbsoluteFill>
    </Desloca.Provider>
  );
};

// Pílulas de rótulo: fato, interpretação, recomendação, lima
export type TipoPilula = "fato" | "int" | "rec";
export const Pilula: React.FC<{ tipo: TipoPilula; children: React.ReactNode; tamanho?: number }> = ({
  tipo,
  children,
  tamanho = 16,
}) => {
  const estilos = {
    fato: { background: COR.azulClaro, color: COR.navy, border: `1.5px solid ${COR.navy}` },
    int: { background: COR.douradoFundo, color: COR.douradoEscuro, border: `1.5px solid ${COR.douradoEscuro}` },
    rec: { background: COR.lima, color: COR.navy, border: `1.5px solid ${COR.lima}` },
  }[tipo];
  return (
    <span
      style={{
        display: "inline-block",
        alignSelf: "flex-start",
        fontSize: tamanho,
        letterSpacing: 2.4,
        fontWeight: 700,
        padding: "5px 14px",
        borderRadius: 24,
        textTransform: "uppercase",
        ...estilos,
      }}
    >
      {children}
    </span>
  );
};

// Título de seção: o retângulo navy desliza da esquerda, a barra lima cresce, o texto sobe com fade
export const TituloSecao: React.FC<{
  eyebrow: string;
  titulo: string;
  tag?: { tipo: TipoPilula; texto: string };
}> = ({ eyebrow, titulo, tag }) => {
  const f = useF();
  const desliza = interpolate(f, [0, 18], [-104, 0], { ...clamp, easing: EASE.entrada });
  const barra = prog(f, 6, 14);
  const texto = prog(f, 12, 16);
  return (
    <div style={{ flex: "none", position: "relative", overflow: "hidden", height: 142, borderRadius: 16 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: COR.navy,
          borderRadius: 16,
          transform: `translateX(${desliza}%)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 14,
            background: COR.lima,
            transform: `scaleY(${barra})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 50,
            right: 50,
            top: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: texto,
            transform: `translateY(${(1 - texto) * 22}px)`,
          }}
        >
          <div>
            <div style={{ fontSize: 21, letterSpacing: 4.5, fontWeight: 700, color: COR.douradoClaro, textTransform: "uppercase" }}>
              {eyebrow}
            </div>
            <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 54, lineHeight: 1.08, letterSpacing: -1, color: COR.branco, marginTop: 6 }}>
              {titulo}
            </div>
          </div>
          {tag ? <Pilula tipo={tag.tipo} tamanho={18}>{tag.texto}</Pilula> : null}
        </div>
      </div>
    </div>
  );
};

// Entrada genérica de um bloco (fade e subida), no quadro `ini` da cena
export const Bloco: React.FC<{
  ini: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  dy?: number;
}> = ({ ini, children, style, dy = 30 }) => {
  const a = prog(useF(), ini, 18);
  return <div style={{ opacity: a, transform: `translateY(${(1 - a) * dy}px)`, ...style }}>{children}</div>;
};

export const Cartao: React.FC<{
  ini: number;
  nv?: boolean;
  icone?: NomeIcone;
  tag?: { tipo: TipoPilula; texto: string };
  titulo?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  tituloTamanho?: number;
  corpoTamanho?: number;
}> = ({ ini, nv, icone, tag, titulo, children, style, tituloTamanho = 32, corpoTamanho = 26 }) => (
  <Bloco
    ini={ini}
    style={{
      flex: 1,
      minWidth: 0,
      background: nv ? COR.navy : COR.branco,
      color: nv ? COR.branco : COR.navy,
      border: `1px solid ${nv ? COR.navy : COR.borda}`,
      borderRadius: 18,
      padding: "28px 32px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      gap: 12,
      boxShadow: "0 2px 6px rgba(26,42,74,0.07)",
      boxSizing: "border-box",
      ...style,
    }}
  >
    {icone ? <Icone nome={icone} tamanho={52} cor={nv ? COR.douradoClaro : COR.navy} /> : null}
    {tag ? <Pilula tipo={tag.tipo}>{tag.texto}</Pilula> : null}
    {titulo ? (
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: tituloTamanho, lineHeight: 1.2 }}>{titulo}</div>
    ) : null}
    {children ? (
      <div style={{ fontSize: corpoTamanho, lineHeight: 1.45, color: nv ? "#e9edf5" : COR.texto }}>{children}</div>
    ) : null}
  </Bloco>
);

export const Num: React.FC<{ n: number | string; lima?: boolean; tamanho?: number }> = ({ n, lima, tamanho = 46 }) => (
  <div
    style={{
      width: tamanho,
      height: tamanho,
      borderRadius: tamanho / 2,
      background: lima ? COR.lima : COR.navy,
      color: lima ? COR.navy : COR.branco,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONTE_TITULO,
      fontWeight: 800,
      fontSize: tamanho * 0.45,
      flex: "none",
    }}
  >
    {n}
  </div>
);

// Cartão com número ao lado do título (passos)
export const CartaoNum: React.FC<{
  ini: number;
  n: number | string;
  lima?: boolean;
  titulo: string;
  children: React.ReactNode;
  corpoTamanho?: number;
  style?: React.CSSProperties;
}> = ({ ini, n, lima, titulo, children, corpoTamanho = 26, style }) => (
  <Cartao ini={ini} style={style}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Num n={n} lima={lima} />
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 32, lineHeight: 1.15, color: COR.navy }}>{titulo}</div>
    </div>
    <div style={{ fontSize: corpoTamanho, lineHeight: 1.45, color: COR.texto }}>{children}</div>
  </Cartao>
);

export const Linha: React.FC = () => <div style={{ height: 4, background: COR.lima, borderRadius: 2, margin: "4px 0" }} />;

export const Nota: React.FC<{ ini: number; rotulo: string; children: React.ReactNode; tamanho?: number }> = ({
  ini,
  rotulo,
  children,
  tamanho = 24,
}) => (
  <Bloco
    ini={ini}
    dy={20}
    style={{
      flex: "none",
      marginTop: "auto",
      background: COR.nota,
      borderLeft: `8px solid ${COR.lima}`,
      borderRadius: 10,
      padding: "18px 28px",
      fontSize: tamanho,
      lineHeight: 1.45,
      color: COR.texto,
    }}
  >
    <b style={{ color: COR.navy }}>{rotulo}</b> {children}
  </Bloco>
);

// Tabela em grade: cabeçalho navy e linhas que entram uma a uma, com um realce que some
export const Tabela: React.FC<{
  colunas: { titulo: string; largura: string }[];
  linhas: string[][];
  inicios: number[];
  cabIni?: number;
  tamanho?: number;
  pad?: number;
}> = ({ colunas, linhas, inicios, cabIni = 8, tamanho = 26, pad = 16 }) => {
  const f = useF();
  const grade = colunas.map((c) => c.largura).join(" ");
  return (
    <div style={{ flex: "none", border: `1px solid ${COR.borda}`, borderRadius: 14, overflow: "hidden", background: COR.branco }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: grade,
          background: COR.navy,
          color: COR.branco,
          fontWeight: 700,
          fontSize: tamanho - 3,
          opacity: prog(f, cabIni, 14),
        }}
      >
        {colunas.map((c) => (
          <div key={c.titulo} style={{ padding: `${pad - 2}px 24px`, whiteSpace: "nowrap" }}>
            {c.titulo}
          </div>
        ))}
      </div>
      {linhas.map((linha, i) => {
        const a = prog(f, inicios[i], 16);
        const realce = interpolate(f, [inicios[i], inicios[i] + 10, inicios[i] + 46], [0, 1, 0], clamp);
        return (
          <div
            key={linha[0]}
            style={{
              display: "grid",
              gridTemplateColumns: grade,
              fontSize: tamanho,
              lineHeight: 1.35,
              borderBottom: i === linhas.length - 1 ? "none" : "1px solid #E3E1D8",
              background: `rgba(126,211,33,${0.2 * realce})`,
              opacity: a,
              transform: `translateX(${(1 - a) * -36}px)`,
            }}
          >
            {linha.map((cel, k) => (
              <div key={k} style={{ padding: `${pad}px 24px`, fontWeight: k === 0 ? 700 : 400, color: COR.navy }}>
                {cel}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export const Contador: React.FC<{ valor: number; ini: number; dur?: number; casas?: number }> = ({
  valor,
  ini,
  dur = 36,
  casas = 1,
}) => {
  const t = prog(useF(), ini, dur);
  return (
    <>
      {(valor * t).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}
    </>
  );
};
