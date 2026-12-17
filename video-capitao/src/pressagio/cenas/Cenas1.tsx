import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COR, FONTE_TEXTO, FONTE_TITULO } from "../marca";
import { cena, inicioLocal } from "../roteiro";
import {
  Bloco,
  Cartao,
  CartaoNum,
  Curvas,
  Desloca,
  Linha,
  Logo,
  Nota,
  Pagina,
  Pilula,
  prog,
  Tabela,
  TituloSecao,
} from "../ui";

const forte = (t: string) => <b>{t}</b>;

// Cena 1 · Capa (fundo navy, como no documento)
export const Cena01: React.FC = () => {
  const { p } = cena(0);
  const f = useCurrentFrame() - inicioLocal(0);
  const linha = (a: number) => ({
    overflow: "hidden" as const,
    paddingTop: 16,
    marginTop: -16,
    height: 134,
    boxSizing: "content-box" as const,
    transform: "none",
    opacity: a > 0 ? 1 : 0,
  });
  const sobe = (ini: number) => (1 - prog(f, ini, 20)) * 112;
  const meta = [
    { ini: p("Timóteo") - 6, k: "Local", v: ["Timóteo/MG", "Prefeito Capitão Vítor Prado"] },
    { ini: p("Quatro") - 6, k: "Período", v: ["Jan 2027 a jan 2028", "4 ondas"] },
    { ini: p("Quatro") + 22, k: "Amostra", v: ["1.000 por onda em 2027", "1.200 na Onda 4"] },
    { ini: p("Quatro") + 44, k: "Status", v: ["Documento de trabalho", "Dezembro de 2026"] },
  ];
  return (
    <Desloca.Provider value={inicioLocal(0)}>
      <AbsoluteFill style={{ background: COR.navyProfundo, color: COR.branco, fontFamily: FONTE_TEXTO }}>
        <Curvas cor={COR.douradoClaro} opacidade={0.2} />
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 70,
            display: "flex",
            alignItems: "center",
            gap: 22,
            opacity: prog(f, 2, 20),
            transform: `translateX(${(1 - prog(f, 2, 20)) * -40}px)`,
          }}
        >
          <Logo cor={COR.branco} tamanho={92} />
          <div>
            <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 40, letterSpacing: 0.8, lineHeight: 1 }}>
              PRESSÁGIO <span style={{ fontWeight: 400, color: COR.dourado }}>360</span>
            </div>
            <div style={{ fontSize: 17, letterSpacing: 6, fontWeight: 500, marginTop: 10, color: "#e9edf5" }}>
              INTELIGÊNCIA POLÍTICA
            </div>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 228,
            fontSize: 24,
            letterSpacing: 5.5,
            fontWeight: 700,
            textTransform: "uppercase",
            color: COR.douradoClaro,
            opacity: prog(f, 14, 16),
          }}
        >
          Plano estratégico de pesquisas
        </div>
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 282,
            fontFamily: FONTE_TITULO,
            fontWeight: 800,
            fontSize: 122,
            lineHeight: 1.04,
            letterSpacing: -3,
          }}
        >
          <div style={linha(1)}>
            <div style={{ transform: `translateY(${sobe(20)}%)` }}>Por que pesquisar</div>
          </div>
          <div style={linha(1)}>
            <div style={{ transform: `translateY(${sobe(30)}%)` }}>
              em <span style={{ color: COR.douradoClaro }}>2027</span>
            </div>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 580,
            width: 1280,
            fontSize: 34,
            lineHeight: 1.5,
            color: "#e9edf5",
            opacity: prog(f, p("Medir") - 8, 18),
            transform: `translateY(${(1 - prog(f, p("Medir") - 8, 18)) * 24}px)`,
          }}
        >
          Medir o governo, corrigir a rejeição e posicionar a reeleição. Quatro ondas de pesquisa, de janeiro de 2027
          a janeiro de 2028.
        </div>
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: 760,
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 32,
            borderTop: "1px solid #3a4f77",
            paddingTop: 22,
          }}
        >
          {meta.map((m) => (
            <div key={m.k} style={{ opacity: prog(f, m.ini, 16), transform: `translateY(${(1 - prog(f, m.ini, 16)) * 18}px)` }}>
              <div style={{ fontSize: 17, letterSpacing: 3.2, color: COR.douradoClaro, fontWeight: 700, textTransform: "uppercase" }}>
                {m.k}
              </div>
              <div style={{ fontSize: 26, marginTop: 8, lineHeight: 1.35 }}>
                {m.v[0]}
                <br />
                {m.v[1]}
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </Desloca.Provider>
  );
};

// Cena 2 · Cenário
export const Cena02: React.FC = () => {
  const { p } = cena(1);
  return (
    <Pagina indice={1} secao="01 · CENÁRIO">
      <TituloSecao eyebrow="Ponto de partida" titulo="O que sabemos hoje, e o que não sabemos" />
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        <Cartao ini={p("pesquisa") - 8} icone="lupa" tag={{ tipo: "fato", texto: "Fato" }} titulo="Uma pesquisa que não é nossa">
          Circula um levantamento com o adversário à frente. Não conhecemos método, amostra, período nem questionário.
        </Cartao>
        <Cartao ini={p("rejeição") - 8} icone="alerta" tag={{ tipo: "int", texto: "Interpretação" }} titulo="Uma rejeição sentida">
          A equipe percebe rejeição mais alta do que o desejável. Ninguém mediu com a nossa régua, por isso é percepção.
        </Cartao>
        <Cartao ini={p("mediu") + 4} icone="relogio" tag={{ tipo: "fato", texto: "Fato" }} titulo="Um mandato na metade">
          2027 é o último ano inteiro de gestão antes do ano eleitoral de 2028. É a janela para corrigir.
        </Cartao>
      </div>
      <Nota ini={p("primeira") - 8} rotulo="Leitura:">
        sem base metodológica, o número externo não serve de ponto de partida. A primeira onda cria uma linha de base
        própria, com pergunta, base e período visíveis.
      </Nota>
    </Pagina>
  );
};

// Cena 3 · Escopo
export const Cena03: React.FC = () => {
  const { p } = cena(2);
  const itens: { palavra: string; icone: React.ComponentProps<typeof Cartao>["icone"]; titulo: string; pergunta: string; resposta: string }[] = [
    { palavra: "prefeitura", icone: "predio", titulo: "Prefeitura (instituição)", pergunta: "Como a gestão está indo?", resposta: "Aprovação, rejeição e nota por área: saúde, educação, obras e serviços." },
    { palavra: "prefeito", icone: "joinha", titulo: "Prefeito (pessoa)", pergunta: "Como avalia a pessoa, separada da Prefeitura?", resposta: "Aprovação, rejeição e atribuição de cada ação." },
    { palavra: "secretarias", icone: "documento", titulo: "Secretarias", pergunta: "Onde o governo pesa e onde brilha?", resposta: "Nota e percepção por secretaria." },
    { palavra: "intenção", icone: "alvo", titulo: "Intenção de voto", pergunta: "Como está o cenário para 2028?", resposta: "Espontânea, estimulada, rejeição e cenários com nomes." },
    { palavra: "Câmara", icone: "pessoas", titulo: "Câmara Municipal", pergunta: "Como o eleitor vê vereadores e Câmara?", resposta: "Avaliação e relação percebida com o Executivo." },
    { palavra: "reeleição", icone: "grafico", titulo: "Reeleição", pergunta: "O que o eleitor espera de um segundo mandato?", resposta: "Atributos do prefeito que mais pesam na decisão." },
  ];
  const card = (i: number) => (
    <Cartao key={itens[i].titulo} ini={p(itens[i].palavra) - 8} icone={itens[i].icone} titulo={itens[i].titulo} tituloTamanho={30} corpoTamanho={24}>
      {forte(itens[i].pergunta)}
      <br />
      {itens[i].resposta}
    </Cartao>
  );
  return (
    <Pagina indice={2} secao="02 · ESCOPO">
      <TituloSecao eyebrow="Seis frentes de medição" titulo="O que vamos medir" />
      <div style={{ display: "flex", gap: 24, flex: 1 }}>{[0, 1, 2].map(card)}</div>
      <div style={{ display: "flex", gap: 24, flex: 1 }}>{[3, 4, 5].map(card)}</div>
    </Pagina>
  );
};

// Cena 4 · Dupla régua
const Escala: React.FC<{ ini: number }> = ({ ini }) => {
  const f = useCurrentFrame();
  const grupos = [
    { rotulo: "APROVAÇÃO", flex: 2, chips: ["Ótimo", "Bom"], estilo: { background: COR.lima, color: COR.navyProfundo } },
    { rotulo: "NEUTRO", flex: 1, chips: ["Regular"], estilo: { background: COR.branco, color: COR.navy, border: "2px solid #cfc9b8" } },
    { rotulo: "REJEIÇÃO", flex: 2, chips: ["Ruim", "Péssimo"], estilo: { background: COR.navy, color: COR.branco } },
  ];
  let ordem = 0;
  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-end", flex: "none" }}>
      {grupos.map((g) => (
        <div key={g.rotulo} style={{ flex: g.flex, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 18, letterSpacing: 3, fontWeight: 700, color: COR.douradoEscuro, textAlign: "center", opacity: prog(f, ini + ordem * 12, 14) }}>
            {g.rotulo}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {g.chips.map((c) => {
              const a = prog(f, ini + 12 * ordem++, 14);
              return (
                <div
                  key={c}
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    padding: "14px 8px",
                    textAlign: "center",
                    fontFamily: FONTE_TITULO,
                    fontWeight: 800,
                    fontSize: 28,
                    clipPath: `inset(0 ${(1 - a) * 100}% 0 0 round 12px)`,
                    ...g.estilo,
                  }}
                >
                  {c}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export const Cena04: React.FC = () => {
  const { p } = cena(3);
  const ini = p("diferença") + 8;
  return (
    <Pagina indice={3} secao="03 · DUPLA RÉGUA">
      <TituloSecao eyebrow="Instituição e pessoa" titulo="Duas réguas para o mesmo mandato" />
      <Bloco ini={14} style={{ fontSize: 26, lineHeight: 1.4, color: COR.texto, flex: "none" }}>
        O eleitor pode aprovar o prefeito e reprovar o serviço, ou o contrário. Medir os dois separados mostra onde está o problema.
      </Bloco>
      <div style={{ display: "flex", gap: 24, height: 240, flex: "none" }}>
        <CartaoNum ini={p("primeira") - 8} n={1} titulo="Régua 1 · Prefeitura" corpoTamanho={23}>
          {forte("Como avalia a gestão da Prefeitura?")}
          <br />
          A instituição: serviços, obras e secretarias.
        </CartaoNum>
        <CartaoNum ini={p("segunda") - 8} n={2} titulo="Régua 2 · Prefeito" corpoTamanho={23}>
          {forte("Como avalia o prefeito Capitão Vítor Prado?")}
          <br />
          A pessoa: postura, presença e confiança.
        </CartaoNum>
        <Cartao ini={p("terceira") - 8} nv titulo="Régua 3 · Diferença" corpoTamanho={23}>
          Régua 2 menos régua 1. Mostra quem carrega quem: a pessoa ou a instituição.
        </Cartao>
      </div>
      <Escala ini={ini} />
      <Nota ini={p("automática") - 6} rotulo="Rejeição automática:" tamanho={22}>
        Ruim somado a Péssimo, nas duas réguas. A escala é a mesma nas duas perguntas. A ordem alterna: metade dos
        entrevistados começa pela Prefeitura e metade pelo prefeito, para a primeira resposta não contaminar a segunda.
      </Nota>
    </Pagina>
  );
};

// Cena 5 · Leitura da diferença
export const Cena05: React.FC = () => {
  const { p } = cena(4);
  return (
    <Pagina indice={4} secao="04 · LEITURA DA DIFERENÇA">
      <TituloSecao eyebrow="Interpretação e recomendação" titulo="O que cada combinação pede" tag={{ tipo: "int", texto: "Interpretação" }} />
      <Tabela
        colunas={[
          { titulo: "Se a pesquisa mostrar", largura: "27%" },
          { titulo: "Leitura", largura: "30%" },
          { titulo: "A ação é", largura: "43%" },
        ]}
        linhas={[
          ["Prefeitura acima do prefeito", "O governo entrega, mas a pessoa não colhe o crédito.", "Aproximar o prefeito das entregas: presença, voz e rosto nas obras."],
          ["Prefeito acima da Prefeitura", "A pessoa tem crédito, o serviço desgasta.", "Corrigir a secretaria mais fraca antes que o desgaste chegue ao prefeito."],
          ["Os dois em alta", "Base sólida.", "Proteger e comunicar o resultado."],
          ["Os dois em baixa", "Rejeição ampla.", "Grupo focal para achar a causa, antes de definir a ação."],
        ]}
        inicios={[p("Prefeitura") - 8, p("prefeito", 1) - 8, p("alta") - 14, p("baixa") - 14]}
        tamanho={25}
        pad={15}
      />
      <Nota ini={p("baixa") + 24} rotulo="Cuidado:" tamanho={22}>
        são hipóteses de leitura. A Onda 1 mostra qual combinação existe em cada região e em cada público (A, B e C). Na
        comunicação, a Prefeitura segue institucional e informativa, sem promoção pessoal. A pessoa do prefeito aparece
        no perfil pessoal dele.
      </Nota>
    </Pagina>
  );
};

// Cena 6 · Rejeição
export const Cena06: React.FC = () => {
  const { p, frac } = cena(5);
  return (
    <Pagina indice={5} secao="05 · REJEIÇÃO">
      <TituloSecao eyebrow="Dois tipos, dois destinos" titulo="Quem rejeita e por quê" />
      <div style={{ display: "flex", gap: 24, flex: 1.55 }}>
        <Cartao ini={p("desempenho") - 14} tag={{ tipo: "fato", texto: "Recuperável" }} titulo="Rejeição por desempenho" corpoTamanho={24}>
          Acha o governo ruim, e pode mudar de opinião se a gestão melhorar.
          <Linha />
          <span style={{ fontSize: 22, color: COR.suave }}>
            {forte("Estratégia:")} entregar, corrigir e comunicar nas áreas criticadas. É o alvo.
          </span>
        </Cartao>
        <Cartao ini={p("lado") - 14} tag={{ tipo: "int", texto: "Pouco recuperável" }} titulo="Rejeição de lado" corpoTamanho={24}>
          Já apoia outro grupo ou nome, e rejeita o que vem de lá, seja qual for a entrega.
          <Linha />
          <span style={{ fontSize: 22, color: COR.suave }}>{forte("Estratégia:")} não gastar energia. Respeito, sem confronto.</span>
        </Cartao>
      </div>
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        <CartaoNum ini={frac(0.5)} n={1} titulo="Quem rejeita" corpoTamanho={23}>
          Ruim ou Péssimo, na régua da Prefeitura ou do prefeito.
        </CartaoNum>
        <CartaoNum ini={frac(0.62)} n={2} titulo="Por quê" corpoTamanho={23}>
          Desempenho do governo ou &quot;já tenho outro lado&quot;.
        </CartaoNum>
        <CartaoNum ini={frac(0.74)} n={3} lima titulo="Abertura" corpoTamanho={23}>
          Se o governo melhorar no que critica, mudaria de opinião?
        </CartaoNum>
      </div>
      <Nota ini={frac(0.86)} rotulo="Cuidado:" tamanho={21}>
        quem apoia outro lado pode culpar o governo para justificar a rejeição. Cruzamos o motivo dito com a avaliação
        das entregas e o lado declarado. Em 2027, só grupo político, sem nomes de candidatos.
      </Nota>
    </Pagina>
  );
};

export { Pilula };
