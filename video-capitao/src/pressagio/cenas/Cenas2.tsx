import React from "react";
import { COR, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Bloco, Cartao, CartaoNum, Contador, Icone, Linha, Nota, Pagina, prog, Tabela, TituloSecao, useF } from "../ui";

const forte = (t: string) => <b>{t}</b>;

// Cena 7 · Método de trabalho
export const Cena07: React.FC = () => {
  const { p } = cena(6);
  return (
    <Pagina indice={6} secao="06 · MÉTODO DE TRABALHO">
      <TituloSecao eyebrow="Do dado à decisão" titulo="Da pesquisa para a ação" />
      <Bloco ini={14} style={{ fontSize: 30, lineHeight: 1.4, color: COR.texto, flex: "none" }}>
        Cada onda fecha um ciclo de 90 dias. A pesquisa só vale quando muda uma decisão.
      </Bloco>
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        <CartaoNum ini={p("medir") - 6} n={1} titulo="Medir" corpoTamanho={26}>
          Uma onda de pesquisa, sempre com o mesmo método e o mesmo núcleo de perguntas.
        </CartaoNum>
        <CartaoNum ini={p("entender") - 6} n={2} titulo="Entender" corpoTamanho={26}>
          Separar quem apoia, quem está indeciso e quem rejeita, por região e perfil.
        </CartaoNum>
        <CartaoNum ini={p("agir") - 6} n={3} titulo="Agir" corpoTamanho={26}>
          Atacar os pontos mais fracos e reforçar os mais fortes em um ciclo de 90 dias.
        </CartaoNum>
        <CartaoNum ini={p("provar") - 6} n={4} lima titulo="Provar" corpoTamanho={26}>
          Mostrar na onda seguinte que o número mexeu, ou ajustar a rota.
        </CartaoNum>
      </div>
      <Nota ini={p("Relatório") - 8} rotulo="Regra:">
        toda onda termina com um plano de ação com prazo e responsável. Relatório sem plano é planilha.
      </Nota>
    </Pagina>
  );
};

// Cena 8 · Segmentação
export const Cena08: React.FC = () => {
  const { p } = cena(7);
  const publico = (letra: string, titulo: string, corpo: string, estrategia: React.ReactNode, ini: number) => (
    <Cartao ini={ini} titulo={titulo} corpoTamanho={26}>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 104, lineHeight: 1, letterSpacing: -2, color: COR.navy, marginBottom: 6 }}>
        {letra}
      </div>
      {corpo}
      <Linha />
      <span style={{ fontSize: 24, color: COR.suave }}>{estrategia}</span>
    </Cartao>
  );
  return (
    <Pagina indice={7} secao="07 · SEGMENTAÇÃO">
      <TituloSecao eyebrow="Três públicos" titulo="Quem apoia, quem decide e quem rejeita" />
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        {publico("A", "Consolidados", "Já aprovam o mandato e tendem a votar no prefeito.", <>{forte("Estratégia:")} fidelizar e não perder.</>, p("consolidados") - 10)}
        {publico("B", "Indecisos", "Ainda não decidiram e respondem a resultado visível e presença.", <>{forte("Estratégia:")} converter com entrega e proximidade.</>, p("indecisos") - 10)}
        {publico("C", "Críticos", "Rejeitam hoje. Parte não muda de posição.", <>{forte("Estratégia:")} recuperar quem rejeita por desempenho. Quem rejeita por já ter outro lado não é prioridade.</>, p("críticos") - 10)}
      </div>
      <Nota ini={p("desempenho") + 12} rotulo="Base:">
        o tamanho de cada público só será conhecido na Onda 1. Nenhum percentual é assumido neste documento.
      </Nota>
    </Pagina>
  );
};

// Cena 9 · Calendário
const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ", "JAN"];
const Linha4Ondas: React.FC<{ ini: number; ondas: number[] }> = ({ ini, ondas }) => {
  const f = useF();
  const eixo = prog(f, ini, 40);
  const posicoes = [15.8, 299.0, 645.9, 934.9];
  return (
    <svg viewBox="0 20 1011 56" width={1728} height={96} style={{ flex: "none", overflow: "visible" }}>
      <line x1={10} y1={40} x2={1001} y2={40} stroke={COR.navy} strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - eixo} />
      {MESES.map((m, i) => {
        const x = 10 + i * 82.58;
        const a = prog(f, ini + 4 + i * 2, 12);
        return (
          <g key={i} opacity={a}>
            <line x1={x} y1={34} x2={x} y2={46} stroke={COR.navy} strokeWidth={1.5} />
            <text x={x} y={66} fontFamily={FONTE_TEXTO} fontSize={13} fill={COR.suave} textAnchor="middle" letterSpacing={1.5}>
              {m}
            </text>
          </g>
        );
      })}
      {posicoes.map((x, i) => {
        const a = prog(f, ondas[i], 14);
        return (
          <g key={i}>
            <circle cx={x} cy={40} r={15} fill={COR.branco} stroke={COR.navy} strokeWidth={2} strokeOpacity={0.3} />
            <circle cx={x} cy={40} r={15 * (0.4 + 0.6 * a)} fill={COR.lima} stroke={COR.navy} strokeWidth={2} opacity={a} />
            <text x={x} y={46} fontFamily={FONTE_TITULO} fontWeight={800} fontSize={16} fill={COR.navy} textAnchor="middle" opacity={a}>
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const Cena09: React.FC = () => {
  const { p } = cena(8);
  const ondas = [p("Janeiro", 0) - 6, p("maio") - 6, p("setembro") - 6, p("Janeiro", 1) - 6];
  const dados = [
    { n: "ONDA 1", data: "25 a 30 jan", ano: "de 2027", q: "1.000 entrevistas", t: "Diagnóstico completo e linha de base." },
    { n: "ONDA 2", data: "17 a 22 mai", ano: "de 2027", q: "1.000 entrevistas", t: "Efeito das ações e cenários de voto." },
    { n: "ONDA 3", data: "20 a 25 set", ano: "de 2027", q: "1.000 entrevistas", t: "Teste de posicionamento e das mensagens de reeleição." },
    { n: "ONDA 4", data: "3 a 8 jan", ano: "de 2028", q: "1.200 entrevistas", t: "Pré-campanha: voto, rejeição e cenários com nomes." },
  ];
  return (
    <Pagina indice={8} secao="08 · CALENDÁRIO">
      <TituloSecao eyebrow="Quatro ondas em treze meses" titulo="Calendário das pesquisas" />
      <Linha4Ondas ini={p("Quatro") - 8} ondas={ondas} />
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        {dados.map((d, i) => (
          <Cartao key={d.n} ini={ondas[i] + 4}>
            <span
              style={{
                alignSelf: "flex-start",
                fontSize: 17,
                letterSpacing: 2.4,
                fontWeight: 700,
                padding: "5px 14px",
                borderRadius: 24,
                background: i === 3 ? COR.lima : COR.azulClaro,
                color: COR.navy,
                border: i === 3 ? `1.5px solid ${COR.lima}` : "1.5px solid #c7d0e0",
              }}
            >
              {d.n}
            </span>
            <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 44, lineHeight: 1, letterSpacing: -0.5 }}>{d.data}</div>
            <div style={{ fontSize: 24, color: COR.suave, marginTop: -4 }}>{d.ano}</div>
            <div style={{ fontSize: 25, fontWeight: 700, marginTop: 4 }}>{d.q}</div>
            <Linha />
            <div style={{ fontSize: 23, lineHeight: 1.4, color: COR.texto }}>{d.t}</div>
          </Cartao>
        ))}
      </div>
      <Nota ini={p("1.200") + 4} rotulo="Notas de agenda:" tamanho={21}>
        a Onda 2 fica na semana de 17 de maio para não cair no feriado de Corpus Christi (27 de maio, a confirmar no
        município). A Onda 4 tem janela reserva de 10 a 15 de janeiro de 2028, caso muitos domicílios estejam vazios no
        período de festas.
      </Nota>
    </Pagina>
  );
};

// Cena 10 · Questionário
export const Cena10: React.FC = () => {
  const { p } = cena(9);
  const base = p("mede") - 10;
  return (
    <Pagina indice={9} secao="09 · QUESTIONÁRIO">
      <TituloSecao eyebrow="Matriz de conteúdo" titulo="O que cada onda investiga" />
      <Tabela
        colunas={[
          { titulo: "Frente", largura: "31%" },
          { titulo: "Onda 1 · jan 2027", largura: "17.25%" },
          { titulo: "Onda 2 · mai 2027", largura: "17.25%" },
          { titulo: "Onda 3 · set 2027", largura: "17.25%" },
          { titulo: "Onda 4 · jan 2028", largura: "17.25%" },
        ]}
        linhas={[
          ["Prefeitura e secretarias", "Completo", "Completo", "Resumo", "Resumo"],
          ["Prefeitura x prefeito", "Núcleo fixo", "Núcleo fixo", "Núcleo fixo", "Núcleo fixo"],
          ["Conhecimento de entregas", "Linha de base", "Efeito das ações", "Resumo", "Resumo"],
          ["Voto e rejeição (motivo)", "Linha de base", "Cenários", "Cenários e transfer.", "Completo, nomeado"],
          ["Câmara e vereadores", "Linha de base", "Acompanha", "Aprofunda", "Acompanha"],
          ["Posicionamento de reeleição", "Primeiros sinais", "Teste de atributos", "Teste de mensagens", "Validação final"],
        ]}
        inicios={[0, 1, 2, 3, 4, 5].map((k) => base + k * 20)}
        tamanho={24}
        pad={13}
      />
      <Nota ini={p("comparar") - 8} rotulo="Comparabilidade:">
        a Onda 1 mede tudo. Da Onda 2 em diante o foco muda, mas o núcleo de perguntas é mantido para comparar com a base.
      </Nota>
    </Pagina>
  );
};

// Cena 11 · Metodologia
export const Cena11: React.FC = () => {
  const { p, frac } = cena(10);
  const itens = [
    { t: "1.000 entrevistas domiciliares por onda, e 1.200 na Onda 4.", ini: p("entrevistas") - 10 },
    { t: "Cotas por sexo, idade, escolaridade e região.", ini: p("cotas") - 10 },
    { t: "Mesmo questionário base nas quatro ondas, para comparar de verdade.", ini: frac(0.68) },
    { t: "Leitura por 5 ou 6 macrorregiões. Bairro a bairro a margem passa de 10 pontos.", ini: frac(0.78) },
    { t: "Checagem de 20% das entrevistas.", ini: frac(0.88) },
  ];
  const iniKpi = p("margem") - 10;
  return (
    <Pagina indice={10} secao="10 · METODOLOGIA">
      <TituloSecao eyebrow="Rigor e margem" titulo="Como medimos" />
      <div style={{ display: "flex", gap: 40, flex: 1, alignItems: "center" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
          {itens.map((it) => (
            <Bloco key={it.t} ini={it.ini} dy={20} style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
              <Icone nome="check" tamanho={46} />
              <div style={{ fontSize: 28, lineHeight: 1.4, paddingTop: 6 }}>{it.t}</div>
            </Bloco>
          ))}
        </div>
        <Cartao ini={iniKpi} nv style={{ flex: "none", width: 560, alignSelf: "stretch", maxHeight: 420 }}>
          <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 128, lineHeight: 1, letterSpacing: -2, color: COR.branco }}>
            ±<Contador valor={3.1} ini={iniKpi + 6} />
            <small style={{ fontSize: 46, fontWeight: 700, color: COR.douradoClaro }}> p.p.</small>
          </div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Margem de erro estimada</div>
          <div style={{ fontSize: 24, color: "#e9edf5" }}>95% de confiança, n=1.000, cenário ideal (p=50%).</div>
        </Cartao>
      </div>
      <Nota ini={frac(0.9)} rotulo="Nota metodológica:" tamanho={22}>
        com cotas e ponderação, conte com cerca de ±3,5 p.p. Variação entre duas ondas menor que cerca de 5 pontos pode
        ser ruído. Com n=1.200 (Onda 4) a margem ideal é ±2,8 p.p.
      </Nota>
    </Pagina>
  );
};

// Cena 12 · Plano de ação
export const Cena12: React.FC = () => {
  const { p } = cena(11);
  const resto = p("comunicação") + 6;
  return (
    <Pagina indice={11} secao="11 · PLANO DE AÇÃO">
      <TituloSecao eyebrow="Interpretação e recomendação" titulo="Do número ao plano de ação" tag={{ tipo: "rec", texto: "Recomendação" }} />
      <Tabela
        colunas={[
          { titulo: "Se a pesquisa mostrar", largura: "31%" },
          { titulo: "A ação é", largura: "69%" },
        ]}
        linhas={[
          ["Rejeição alta em uma região", "Presença do prefeito no território e entrega local comunicada com Antes x Depois."],
          ["Secretaria mal avaliada", "Plano de 90 dias com meta pública, visita do prefeito e vitrine de resultado."],
          ["Entrega que o eleitor não conhece", "Comunicar o resultado: número com emoção e depoimento de quem foi atendido."],
          ["Muitos indecisos", "Prova de resultado e agenda nos bairros com mais indecisos."],
          ["Adversário à frente em um segmento", "Mensagem e agenda para o segmento, com contraste dentro da lei."],
          ["Rejeição por desempenho", "Entrega e comunicação nas áreas criticadas, com meta de 90 dias."],
          ["Rejeição de lado (já apoia outro)", "Não investir tempo. Respeito, sem confronto."],
        ]}
        inicios={[p("Rejeição") - 8, p("Secretaria") - 8, p("Entrega") - 8, resto, resto + 10, resto + 20, resto + 30]}
        tamanho={25}
        pad={15}
      />
    </Pagina>
  );
};

export { forte };
