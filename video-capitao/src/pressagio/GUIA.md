# Guia de arte · Pesquisa Presságio 360 em motion (16:9, com narração)

Motion 16:9 (1920x1080, 30 fps, 214 s, 17 cenas) que apresenta o Plano Estratégico de Pesquisas
2027 do Presságio 360 ao prefeito Capitão Vítor Prado (Timóteo, MG). **Mesma linguagem do vídeo do
planejamento** (`src/apresentacao`, veja `src/apresentacao/GUIA.md`): fundo escuro, uma ideia forte
por cena, tipografia grande, números que contam, gráficos que se constroem na fala, momentos em 3D,
HUD. **Identidade Presságio**: navy, dourado e lima, Manrope e DM Sans. Tom institucional: corte
suave de 400 ms, **sem glitch**. Padrão de produtora premium. Parece motion, nunca slide.
**Todo texto em português do Brasil, com acentos. Nunca use travessão (—) em texto.**

## Fonte do conteúdo

`pressagio-fonte/index.html` (as 17 páginas do documento). **Nunca invente número, data, nome ou
percentual.** O documento não traz nenhum resultado de pesquisa: nada de barras com valores de
aprovação ou tamanho de público. Gráficos aqui mostram estrutura (escalas, ciclos, calendário,
matriz), não resultados.

## Estrutura (não alterar)

- `marca.ts`: `COR`, fontes, `LARGURA`/`ALTURA`, `MARGEM` (96), `ZONA`, `EASE`, `clamp`.
- `roteiro.ts`: `CENAS`, `inicioLocal`, `inicioDaCena`, `frasesDaCena(i)`, `momentoDaPalavra(i, "palavra", ocorrência)`
  e `cena(i)` → `{ p(palavra, ocorrência), frac, fim }`. Palavras como aparecem na legenda (algarismos:
  "2027", "1.000", "90", "3,1"; com acento). A pontuação final é ignorada.
- `narracao.json`: gerado. Não editar.
- `motion/Elementos.tsx`: `Cena` (moldura obrigatória de toda cena: `<Cena indice={i}>`, fundo navy,
  `fundo={false}` se a cena desenha o próprio), `useF` (f local), `prog(f, ini, dur)`, `useMola(ini)`,
  `Titulo` (`*palavra-chave*` em dourado com sublinhado lima, uma por título), `Sobretitulo`, `Texto`,
  `Etiqueta` (lima, contorno, alerta), `Selo` (fato, int, rec), `Contador`, `Cartao3D` (vidro, claro,
  lima; `destaque` 0 a 1), `LinhaLima`, `Sfx`, `Icone` (16 ícones de linha), `Logo`.
- `motion/Fundo.tsx`: `Fundo`, `Radar` (motivo da marca: anéis e feixe), `Grao`.
- `motion/Palco3D.tsx`: palco three.js com a luz da marca; câmera por props a cada quadro.
- `motion/Moldura.tsx` (HUD) e `Narracao.tsx` (voz e legenda) já estão na composição `Pesquisa.tsx`.
- `cenas/<Nome>.tsx`: uma cena por arquivo. **Cada construtor edita somente os seus arquivos de
  cena** e pode criar arquivos novos com o prefixo da cena (ex.: `cenas/AberturaRadar3D.tsx`). Não
  edite `motion/`, `ui.tsx`, `marca.ts`, `roteiro.ts`, `narracao*.json`, `Pesquisa.tsx`,
  `cenas/index.ts`, `Root.tsx`. Precisa de algo compartilhado? Faça local no seu arquivo e
  descreva no relatório.

## Tempo e narração (motion na fala)

- 120 BPM: tempo = 15 quadros, compasso = 60 (2 s).
- `const f = useF()` dentro de `<Cena>`. `f = 0` é o corte. A cena já aparece em `f = -6` e os
  últimos 6 quadros ficam sob o corte seguinte. Duração da cena em f: compassos x 60.
- **A animação segue a fala**: cada elemento entra 4 a 8 quadros antes de a voz dizer a palavra
  (`p("palavra")`). O que a fala não cita entra no tempo musical (múltiplos de 15).
- Depois da última frase, a cena fica num estado final limpo e legível até o corte. Um movimento
  lento contínuo (câmera, deriva, brilho) evita tela parada.

| # | id | Compassos | Quadros | Início global | Frases (f de início · legenda) |
|---|---|---|---|---|---|
| 1 | capa | 10 | 600 | 0 | 48 Presságio 360. Por que pesquisar em 2027. Medir o governo, corrigir a rejeição e posicionar a reeleição. · 305 Em Timóteo, com o prefeito Capitão Vítor Prado. Quatro ondas, de janeiro de 2027 a janeiro de 2028. |
| 2 | cenario | 6 | 360 | 600 | 10 Ponto de partida. Circula uma pesquisa que não é nossa, e não conhecemos o método. A rejeição é sentida, mas ninguém mediu. A primeira onda cria a nossa linha de base. |
| 3 | escopo | 4 | 240 | 960 | 10 Seis frentes de medição: Prefeitura, prefeito, secretarias, intenção de voto, Câmara Municipal e reeleição. |
| 4 | dupla-regua | 6 | 360 | 1200 | 10 Duas réguas para o mesmo mandato. A primeira mede a Prefeitura, a segunda mede o prefeito, e a terceira mostra a diferença. A rejeição automática soma Ruim e Péssimo. |
| 5 | leitura-diferenca | 7 | 420 | 1560 | 10 Cada combinação pede uma ação. Prefeitura acima: aproximar o prefeito das entregas. Prefeito acima: corrigir a secretaria mais fraca. Os dois em alta: proteger. Os dois em baixa: grupo focal. |
| 6 | rejeicao | 5 | 300 | 1980 | 10 Dois tipos de rejeição. A rejeição por desempenho é recuperável, e é o alvo. A rejeição de lado é pouco recuperável: respeito, sem confronto. |
| 7 | metodo | 5 | 300 | 2280 | 10 Do dado à decisão, em ciclos de 90 dias: medir, entender, agir e provar. Relatório sem plano é planilha. |
| 8 | segmentacao | 6 | 360 | 2580 | 10 Três públicos. A, consolidados: fidelizar. B, indecisos: converter com entrega e proximidade. C, críticos: recuperar quem rejeita por desempenho. |
| 9 | calendario | 6 | 360 | 2940 | 10 Quatro ondas em treze meses. Janeiro de 2027, maio, setembro, e janeiro de 2028. Três com 1.000 entrevistas, a última com 1.200. |
| 10 | questionario | 5 | 300 | 3300 | 10 Matriz de conteúdo. A Onda 1 mede tudo. Da Onda 2 em diante o foco muda, mas o núcleo de perguntas se mantém, para comparar com a base. |
| 11 | metodologia | 6 | 360 | 3600 | 10 Como medimos: 1.000 entrevistas domiciliares por onda, com cotas por sexo, idade, escolaridade e região. A margem de erro estimada é de 3,1 pontos percentuais. |
| 12 | plano-acao | 7 | 420 | 3960 | 10 Do número ao plano de ação. Rejeição alta numa região pede presença do prefeito no território. Secretaria mal avaliada pede plano de 90 dias. Entrega desconhecida pede comunicação de resultado. |
| 13 | estrategia-entrega | 5 | 300 | 4380 | 10 Mostrar o que está sendo feito: anunciar antes, mostrar durante, entregar e provar. A pesquisa mede conhecimento, atribuição e efeito na avaliação. |
| 14 | reeleicao | 7 | 420 | 4680 | 10 Do mandato para a reeleição. No primeiro semestre de 2027, medir e corrigir. No segundo, construir a narrativa. Em 2028, chegar pronto, com a Onda 4 em janeiro. |
| 15 | inteligencia-continua | 7 | 420 | 5100 | 10 Entre uma onda e outra, um radar contínuo: clipping diário, demandas das secretarias, votação de 2024 por zona e grupos focais. A pesquisa mede o quê, o grupo focal explica o porquê. |
| 16 | blindagem-juridica | 8 | 480 | 5520 | 10 Dentro da lei desde o primeiro dia. Dados internos em 2027, sem divulgar intenção de voto. Nenhum recurso público. Contratação externa. Tudo validado pela assessoria jurídica eleitoral antes de ir a campo. |
| 17 | proximos-passos | 7 | 420 | 6000 | 10 Próximos passos. Até 23 de dezembro, auditar a pesquisa do adversário. Em janeiro, fechar contrato, instituto e questionário. De 25 a 30 de janeiro, a Onda 1 vai a campo. |

Quadro global = início global + f.

## Tela 16:9

- HUD: topo y 0 a 112 (assinatura à esquerda, marca à direita) e base y 1010 a 1080 (seção e
  progresso). A abertura (cena 1) e os últimos 150 quadros do vídeo (fim da cena 17) não têm HUD.
- **Faixa da legenda: y 900 a 990, em todas as cenas. Nada importante ali.**
- **Área de conteúdo: x 96 a 1824, y 150 a 868.** Abertura e fechamento podem usar a tela toda,
  menos a faixa da legenda.
- Composição horizontal: título à esquerda no alto (90 a 120 px) ou centralizado; peça principal
  grande; apoio enxuto. Muito espaço. No máximo 25 palavras de texto na tela por cena, fora o título:
  o detalhe fica na narração.
- Fundo: `<Fundo />` (via `Cena`). Nunca fundo claro de página. Cartão `claro` só para o dado-herói.

## Tipografia

- Títulos: `Titulo` (Manrope 800), 90 a 130 px; herói de número 160 a 320 px.
- Textos: DM Sans, mínimo 28 px; rótulos 22 a 26 px em caixa alta espaçada.
- Números no formato brasileiro: 1.000; 3,1; ±3,1 p.p.

## Movimento

- `EASE.entrada` para entrar, `useMola` para cartões; nada linear em objeto que se move.
- 3D: CSS 3D (`perspective`, `rotateX/Y`, `preserve-3d`) para cartões, escalas, linhas do tempo;
  three.js (`Palco3D`) nas cenas marcadas. Tudo guiado pelo quadro.
  Proibido: `Math.random`, `useFrame`, animações e transições CSS. Use `random(semente)` do remotion.
- Cor com função: lima = ação, positivo, foco; dourado = destaque, marca; `COR.alerta` só para
  "não", risco, rejeição. Tinta suave para apoio.

## Som

`<Sfx em={f} som="tick|swoosh|subida|impacto" />`, no máximo 3 por cena, baixo, nunca em cima de
palavra importante. Os cortes já têm swoosh.

## Qualidade (checar antes de entregar)

1. `npx tsc --noEmit` e `npx eslint src/pressagio/cenas/<Arquivo>.tsx` limpos.
2. Stills: `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell node scripts/stills-pesquisa.mjs <pasta> <quadro global> ...`
   (vários quadros por cena: entrada, cada beat da fala, estado final). Folha de contato com ffmpeg e
   olhe de verdade.
3. Nada cortado, nada no HUD nem na faixa da legenda, contraste bom, hierarquia clara, grade
   alinhada, espaço respirando, sincronia com a fala, sem travessão. Parece produtora, não slide.
4. Cenas three.js: cada quadro em menos de ~2 s (geometria enxuta).

## Cenas

### 1 · Abertura (capa, three.js, sem HUD, 600 quadros)
Espaço 3D navy: um radar 3D (anéis dourados finos inclinados em perspectiva, feixe lima girando,
pontos de dados que acendem quando o feixe passa), câmera em dolly lento. f 0 a 45: anéis surgem da
escuridão. f ~40 ("Presságio 360"): marca (`Logo` + "PRESSÁGIO 360", grande) entra. "Por que
pesquisar em *2027*" como título herói. Nas palavras "Medir", "corrigir", "posicionar": três verbos
em sequência ("Medir o governo · Corrigir a rejeição · Posicionar a reeleição"). Em "Timóteo":
crédito "Timóteo, MG · Prefeito Capitão Vítor Prado". Em "Quatro": 4 pulsos no radar e
"4 ondas · jan 2027 a jan 2028". Último compasso: câmera acelera para dentro do radar, clarão
suave no corte.

### 2 · Cenário (Ponto de partida)
`Titulo` "Ponto de *partida*". Três beats na fala: (1) "Circula uma pesquisa que não é nossa": um
documento estilizado com carimbos "Método?", "Amostra?", "Período?" que acendem; Selo FATO.
(2) "A rejeição é sentida, mas ninguém mediu": termômetro ou medidor vazio com "?" (Selo
INTERPRETAÇÃO). (3) "A primeira onda cria a nossa linha de base": linha lima que se desenha como
eixo zero, "Onda 1 = linha de base própria". Lado a lado em perspectiva ou um substituindo o outro.

### 3 · Escopo (Seis frentes de medição)
"Seis frentes de *medição*". Órbita 3D (CSS) com 6 nós em volta do núcleo (marca Presságio): cada nó
acende quando a voz diz o nome: Prefeitura (instituição), Prefeito (pessoa), Secretarias, Intenção
de voto, Câmara Municipal, Reeleição. Ícones do kit. Estado final: os 6 nós legíveis.

### 4 · Dupla régua
"Duas réguas para o mesmo *mandato*". Duas escalas horizontais de 5 segmentos (Ótimo, Bom, Regular,
Ruim, Péssimo; Ótimo e Bom lima, Regular neutro, Ruim e Péssimo navy/alerta) que se montam em 3D:
Régua 1 · Prefeitura (instituição) em "primeira", Régua 2 · Prefeito (pessoa) em "segunda". Em
"terceira": entre as duas, um indicador de diferença (Régua 3 = Régua 2 menos Régua 1). Em
"automática" / "soma": Ruim + Péssimo se juntam num colchete "REJEIÇÃO AUTOMÁTICA". Sem valores.

### 5 · Leitura da diferença
"Cada combinação pede uma *ação*". Matriz 2x2 em perspectiva (eixos: Prefeitura alta/baixa x
Prefeito alto/baixo). Cada quadrante acende na fala com a ação: Prefeitura acima → Aproximar o
prefeito das entregas; Prefeito acima → Corrigir a secretaria mais fraca; Os dois em alta →
Proteger e comunicar; Os dois em baixa → Grupo focal para achar a causa. Selo INTERPRETAÇÃO.

### 6 · Rejeição
"Dois tipos de *rejeição*". Duas colunas que se separam: Por desempenho → RECUPERÁVEL, "é o alvo"
(lima, destaque, seta para cima); De lado → POUCO RECUPERÁVEL, "respeito, sem confronto" (apagado,
`COR.alerta` discreto). A primeira ganha peso visual.

### 7 · Método de trabalho
"Do dado à *decisão*". Ciclo circular de 90 dias: anel que se desenha com 4 nós (Medir, Entender,
Agir, Provar), cada um acende na fala, centro "90 DIAS" com `Contador`. Na última frase, frase-herói:
"Relatório sem plano é *planilha*."

### 8 · Segmentação
"Três *públicos*". Três blocos 3D (A consolidados, B indecisos, C críticos) com letra gigante, entram
na fala com a estratégia: fidelizar; converter com entrega e proximidade; recuperar quem rejeita
por desempenho. **Blocos do mesmo tamanho** (o tamanho real só se conhece na Onda 1: escreva
"tamanho medido na Onda 1").

### 9 · Calendário
"Quatro ondas em treze *meses*". Linha do tempo em perspectiva (plano inclinado CSS 3D) de jan 2027
a jan 2028, 13 meses, a câmera desliza. Quatro pilares sobem nas datas faladas: Onda 1 · 25 a 30 jan
2027 · 1.000; Onda 2 · 17 a 22 mai 2027 · 1.000; Onda 3 · 20 a 25 set 2027 · 1.000; Onda 4 · 3 a 8 jan
2028 · 1.200 (`Contador` na frase "1.000" e "1.200"). Onda 4 em lima.

### 10 · Questionário (Matriz de conteúdo)
"O que cada onda *investiga*". Grade 6 frentes x 4 ondas (células que acendem): na frase "Onda 1 mede
tudo" a coluna 1 inteira acende; em "o foco muda" as colunas 2 a 4 acendem com intensidades
diferentes (use os rótulos do documento: Completo, Resumo, Núcleo fixo, Linha de base, Cenários...);
em "núcleo de perguntas" a linha "Prefeitura x prefeito" (núcleo fixo) brilha de ponta a ponta.

### 11 · Metodologia (three.js)
"Como *medimos*". 1.000 pontos em 3D (instanced) formando uma esfera ou grade que se organiza em 4
grupos de cotas (sexo, idade, escolaridade, região) nas palavras. Herói: "±3,1 p.p." com
`Contador` em "3,1", "margem de erro estimada · 95% de confiança · n = 1.000". Rodapé discreto:
"1.000 entrevistas domiciliares por onda".

### 12 · Plano de ação
"Do número ao plano de *ação*". Três linhas "sinal → ação" que se conectam com seta animada, cada
uma na fala: Rejeição alta numa região → Presença do prefeito no território; Secretaria mal avaliada
→ Plano de 90 dias com meta pública; Entrega desconhecida → Comunicação de resultado. Selo
RECOMENDAÇÃO.

### 13 · Estratégia de entrega
"Mostrar o que está sendo *feito*". Trilho de 4 etapas com progresso lima: Anunciar antes, Mostrar
durante, Entregar, Provar (cada uma na fala). Depois, três medidores: Conhecimento, Atribuição,
Efeito na avaliação (anel que preenche como estrutura, sem valor).

### 14 · Reeleição
"Do mandato para a *reeleição*". Escada 3D ascendente de três degraus: 2027 · 1º semestre · Medir e
corrigir; 2027 · 2º semestre · Construir a narrativa; 2028 · Chegar pronto (Onda 4 em janeiro). Cada
degrau sobe na fala, a câmera sobe junto. Detalhe discreto: "Propaganda a partir de 16 de agosto de
2028".

### 15 · Inteligência contínua
"Entre uma onda e outra: *radar* contínuo". Radar grande (pode reaproveitar a ideia do `Radar`) com
4 sinais que acendem na fala: Clipping diário, Demandas das secretarias, Votação de 2024 por zona,
Grupos focais. Frase final em destaque: "A pesquisa mede o quê. O grupo focal explica o *porquê*."

### 16 · Blindagem jurídica (three.js)
"Dentro da lei desde o primeiro *dia*". Escudo 3D (extrusão, material metálico navy com borda
dourada) no centro, girando devagar; quatro garantias entram em volta na fala: Dados internos em 2027
(sem divulgar intenção de voto); Nenhum recurso público; Contratação externa; LGPD e registro no TSE
em 2028. Em "validado": selo "Validado pela assessoria jurídica eleitoral antes de ir a campo".

### 17 · Próximos passos e fechamento (sem HUD nos últimos 150 quadros)
f 0 a ~270: "Próximos *passos*". Contagem regressiva em linha do tempo: Até 23 dez 2026 · Auditar a
pesquisa do adversário; Até 8, 12 e 22 jan 2027 · Contrato, instituto e questionário (pré-teste com
30 entrevistas); 25 a 30 jan 2027 · Onda 1 a campo (lima, destaque). f ~270 a 420 (HUD some):
fechamento no espaço do radar, marca Presságio 360 grande, "Onda 1 em campo · 25 a 30 de janeiro
de 2027", crédito "Plano Estratégico de Pesquisas · Timóteo, MG". Últimos 30 quadros escurecem para
preto.
