import React from "react";
import { COR, FONTE_TITULO } from "../marca";
import { cena } from "../roteiro";
import { Bloco, Cartao, CartaoNum, Icone, NomeIcone, Nota, Pagina, Tabela, TituloSecao } from "../ui";

// Cena 13 · Estratégia de entrega
export const Cena13: React.FC = () => {
  const { p } = cena(12);
  return (
    <Pagina indice={12} secao="12 · ESTRATÉGIA DE ENTREGA">
      <TituloSecao eyebrow="Comunicação de resultado" titulo="Mostrar o que está sendo feito" />
      <Bloco ini={14} style={{ fontSize: 26, lineHeight: 1.4, color: COR.texto, flex: "none" }}>
        Obras e serviços de mobilidade e saúde vão mudar o patamar da cidade. Entrega que o eleitor não vê não vira percepção.
      </Bloco>
      <div style={{ display: "flex", gap: 22, flex: 1 }}>
        <CartaoNum ini={p("anunciar") - 8} n={1} titulo="Anunciar antes" corpoTamanho={24}>
          Explicar o que vem, onde e quando.
        </CartaoNum>
        <CartaoNum ini={p("durante") - 8} n={2} titulo="Mostrar durante" corpoTamanho={24}>
          Prazo, andamento e bastidores.
        </CartaoNum>
        <CartaoNum ini={p("entregar") - 8} n={3} titulo="Entregar" corpoTamanho={24}>
          Antes x Depois e a voz de quem foi atendido.
        </CartaoNum>
        <CartaoNum ini={p("provar") - 8} n={4} lima titulo="Provar" corpoTamanho={24}>
          Ligar a entrega à vida das famílias.
        </CartaoNum>
      </div>
      <Bloco ini={p("pesquisa") - 14} dy={10} style={{ flex: "none", fontSize: 19, letterSpacing: 3.5, fontWeight: 700, color: COR.douradoEscuro, textTransform: "uppercase" }}>
        Como a pesquisa ajuda
      </Bloco>
      <div style={{ display: "flex", gap: 22, flex: 1 }}>
        <Cartao ini={p("conhecimento") - 8} nv titulo="Conhecimento" tituloTamanho={30} corpoTamanho={23}>
          O eleitor sabe que a obra ou o serviço existe?
        </Cartao>
        <Cartao ini={p("atribuição") - 8} nv titulo="Atribuição" tituloTamanho={30} corpoTamanho={23}>
          Sabe que é uma ação do prefeito?
        </Cartao>
        <Cartao ini={p("efeito") - 8} nv titulo="Efeito na avaliação" tituloTamanho={30} corpoTamanho={23}>
          Quem conhece a entrega avalia melhor a gestão? Por região.
        </Cartao>
      </div>
      <Nota ini={p("avaliação") + 6} rotulo="Divisão de papéis:" tamanho={21}>
        a estratégia é de comunicação e execução. A pesquisa mede se a mensagem chegou. A lista de obras a testar vem da
        Prefeitura. Comunicação institucional segue a lei: informativa, sem promoção pessoal.
      </Nota>
    </Pagina>
  );
};

// Cena 14 · Reeleição
export const Cena14: React.FC = () => {
  const { p } = cena(13);
  return (
    <Pagina indice={13} secao="13 · REELEIÇÃO">
      <TituloSecao eyebrow="Posicionamento" titulo="Do mandato para a reeleição" />
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        <CartaoNum ini={p("primeiro") - 8} n={1} lima titulo="2027, 1º semestre" corpoTamanho={28}>
          Medir e corrigir. Ondas 1 e 2. Corrigir a rejeição onde ela aparece e reforçar a aprovação onde já existe.
        </CartaoNum>
        <CartaoNum ini={p("segundo") - 8} n={2} lima titulo="2027, 2º semestre" corpoTamanho={28}>
          Construir a narrativa. Onda 3. Testar atributos, causa e mensagens antes de fixar o posicionamento.
        </CartaoNum>
        <CartaoNum ini={p("2028") - 8} n={3} lima titulo="2028" corpoTamanho={28}>
          Chegar pronto. Onda 4 em janeiro. A propaganda só começa em 16 de agosto, e a base de dados já está pronta.
        </CartaoNum>
      </div>
      <Nota ini={p("janeiro") + 4} rotulo="Hipóteses a testar na Onda 3:">
        arquétipo de gestor que entrega e de pai do povo. São hipóteses, não conclusões. A pesquisa decide.
      </Nota>
    </Pagina>
  );
};

// Cena 15 · Inteligência contínua
export const Cena15: React.FC = () => {
  const { p } = cena(14);
  const itens: { icone: NomeIcone; titulo: string; corpo: string; palavra: string }[] = [
    { icone: "jornal", titulo: "Clipping diário", corpo: "Menções à Prefeitura e ao prefeito, com leitura de tendência entre as ondas.", palavra: "clipping" },
    { icone: "balao", titulo: "Demandas das secretarias", corpo: "Pedidos e reclamações como termômetro do dia a dia.", palavra: "demandas" },
    { icone: "mapa", titulo: "Votação de 2024 por zona", corpo: "Cruzar com as macrorregiões para ver onde a base cresce e onde encolhe.", palavra: "votação" },
    { icone: "lampada", titulo: "Grupos focais", corpo: "Dois por semestre, para explicar o porquê da rejeição.", palavra: "grupos" },
  ];
  return (
    <Pagina indice={14} secao="14 · INTELIGÊNCIA CONTÍNUA">
      <TituloSecao eyebrow="Entre uma onda e outra" titulo="Além da pesquisa: radar contínuo" />
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        {itens.map((it) => (
          <Cartao key={it.titulo} ini={p(it.palavra) - 8} icone={it.icone} titulo={it.titulo} corpoTamanho={26}>
            {it.corpo}
          </Cartao>
        ))}
      </div>
      <Nota ini={p("pesquisa") - 8} rotulo="Regra:">
        a pesquisa mede o quê. O grupo focal explica o porquê.
      </Nota>
    </Pagina>
  );
};

// Cena 16 · Blindagem jurídica
const CartaoLado: React.FC<{ ini: number; icone: NomeIcone; titulo: string; children: React.ReactNode }> = ({ ini, icone, titulo, children }) => (
  <Cartao ini={ini} style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "flex-start", gap: 20 }}>
    <Icone nome={icone} tamanho={54} />
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 32, lineHeight: 1.2 }}>{titulo}</div>
      <div style={{ fontSize: 25, lineHeight: 1.45, color: COR.texto }}>{children}</div>
    </div>
  </Cartao>
);

export const Cena16: React.FC = () => {
  const { p } = cena(15);
  return (
    <Pagina indice={15} secao="15 · BLINDAGEM JURÍDICA">
      <TituloSecao eyebrow="Conformidade" titulo="Dentro da lei desde o primeiro dia" />
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        <CartaoLado ini={p("Dados") - 8} icone="cadeado" titulo="Dados internos em 2027">
          Não divulgamos intenção de voto em 2027. Isso pode configurar propaganda antecipada.
        </CartaoLado>
        <CartaoLado ini={p("recurso") - 8} icone="escudo" titulo="Sem dinheiro público">
          Nenhum recurso, servidor ou estrutura da Prefeitura entra na pesquisa.
        </CartaoLado>
      </div>
      <div style={{ display: "flex", gap: 24, flex: 1 }}>
        <CartaoLado ini={p("Contratação") - 8} icone="documento" titulo="Contrato externo">
          A contratação sai por partido, pré-candidato ou terceiro, nunca pela Prefeitura.
        </CartaoLado>
        <CartaoLado ini={p("Contratação") + 30} icone="check" titulo="LGPD e TSE">
          Dados protegidos pela LGPD. Em 2028, registro no TSE antes de divulgar qualquer resultado.
        </CartaoLado>
      </div>
      <Bloco
        ini={p("validado") - 8}
        dy={16}
        style={{
          flex: "none",
          display: "flex",
          gap: 18,
          alignItems: "center",
          background: COR.branco,
          border: `2px solid ${COR.douradoEscuro}`,
          borderRadius: 14,
          padding: "16px 24px",
          fontSize: 24,
          lineHeight: 1.4,
          color: COR.texto,
        }}
      >
        <Icone nome="alerta" tamanho={40} cor={COR.douradoEscuro} />
        <div>
          <b style={{ color: COR.navy }}>Validação obrigatória:</b> todos os pontos desta página devem ser confirmados com a
          assessoria jurídica eleitoral antes de ir a campo.
        </div>
      </Bloco>
    </Pagina>
  );
};

// Cena 17 · Próximos passos
export const Cena17: React.FC = () => {
  const { p } = cena(16);
  return (
    <Pagina indice={16} secao="16 · PRÓXIMOS PASSOS">
      <TituloSecao eyebrow="Do plano à execução" titulo="Próximos passos" />
      <Tabela
        colunas={[
          { titulo: "Prazo", largura: "22%" },
          { titulo: "Ação", largura: "1fr" },
          { titulo: "Responsável sugerido", largura: "26%" },
        ]}
        linhas={[
          ["Até 23 dez 2026", "Auditar a pesquisa do adversário", "Inteligência"],
          ["Até 8 jan 2027", "Fechar financiamento e contrato, com parecer jurídico", "Jurídico e financeiro"],
          ["Até 12 jan 2027", "Escolher o instituto e definir as cotas", "Inteligência"],
          ["Até 22 jan 2027", "Fechar o questionário e pré-testar com 30 entrevistas", "Inteligência e instituto"],
          ["25 a 30 jan 2027", "Onda 1 a campo", "Instituto"],
        ]}
        inicios={[p("auditar") - 12, p("fechar") - 10, p("instituto") - 6, p("questionário") - 10, p("Onda") - 12]}
        tamanho={27}
        pad={22}
      />
      <Nota ini={p("campo") + 4} rotulo="Em aberto:">
        orçamento por onda, custo por entrevista e confirmação do feriado de 27 de maio no município. Os responsáveis são
        sugestões e precisam de validação.
      </Nota>
    </Pagina>
  );
};
