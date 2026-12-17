# Plano: apresentação em motion da pesquisa Presságio 360

Vídeo narrado "Por que pesquisar em 2027", no padrão de produção do planejamento do Capitão Vítor,
para apresentar ao prefeito. Conteúdo: só o `index.html` desta pasta (17 páginas). Nada inventado.

## Entradas

- `index.html`: fonte do conteúdo. `referencia-pdf.pdf`: como cada página deve ficar.
- Fontes Manrope e DM Sans (woff2) nesta pasta. `PROMPT-CLAUDE-CODE.md`: briefing original.
- `narracao-roteiro.json`: roteiro falado das 17 cenas (revisar antes de gerar a voz).
- Pronúncia de Timóteo: gravação do usuário, pasta `timoteo-vox` (ainda não recebida).

## Decisões

- Identidade da Presságio 360: navy #1A2A4A e #0B1530, dourado #B5A16A (#C9B77E sobre azul),
  verde lima #7ED321 (texto sempre navy), papel #FBFAF7. Títulos em caixa navy com barra lateral lima.
- Tom institucional: transição de corte suave de 400 ms (12 quadros), sem glitch, sem 3D.
- Sem travessão em nenhum texto (conferido: o index.html não tem).
- Formatos: 16:9 1920x1080 (principal) e 9:16 1080x1920 (mesmas 17 cenas em coluna). 30 fps.
- Duração: 17 cenas, 5 a 9 s cada (capa e próximos passos podem passar), cerca de 2:30 a 3:00.
- Voz: Gemini TTS, locutor Puck, direção comercial. Chave `GEMINI_API_KEY` ou credencial do ambiente.
- Timóteo: cortar do áudio do Gemini a palavra (alinhada pelo Parakeet) e encaixar a gravação do
  usuário, com ganho igualado e crossfade de 20 ms. Escrito "Timótêo" no roteiro como reserva.
- Trilha e efeitos: mesma grade de 120 BPM do planejamento, energia baixa a média, sem SFX de glitch.

## Cenas e motion (do briefing)

| # | Cena | Motion principal |
|---|---|---|
| 1 | Capa | título sobe, quatro metadados em sequência |
| 2 | Cenário | três cartões Fato, Interpretação, Fato, nota Leitura |
| 3 | Escopo | seis cartões em sequência (120 ms) |
| 4 | Dupla régua | escala aprovação, neutro, rejeição se preenche da esquerda para a direita |
| 5 | Leitura da diferença | tabela, uma linha por vez |
| 6 | Rejeição | dois cartões, três passos numerados |
| 7 | Método | quatro passos, o último em lima |
| 8 | Segmentação | A, B e C entram com a letra grande |
| 9 | Calendário | linha do tempo, as quatro ondas acendem na ordem das datas |
| 10 | Questionário | matriz, uma linha por vez |
| 11 | Metodologia | cinco checks e ±3,1 p.p. contando de zero |
| 12 | Plano de ação | tabela de sete linhas, uma por vez |
| 13 | Estratégia de entrega | quatro passos e três cartões navy |
| 14 | Reeleição | três etapas, 2027 1º sem., 2º sem. e 2028 |
| 15 | Inteligência contínua | quatro cartões |
| 16 | Blindagem jurídica | quatro cartões e alerta de validação |
| 17 | Próximos passos | tabela prazo, ação, responsável |

## Execução (Opus)

1. Criar `src/pressagio/` com marca própria, componentes (título de seção, cartão, tabela,
   contador, legenda) e as 17 cenas, em 16:9 primeiro.
2. Parametrizar `scripts/gerar-narracao.py` e `finalizar-apresentacao.sh` por projeto (hoje fixos
   em `src/apresentacao`), gerar narração, trilha e master (−14,5 LUFS, pico real abaixo de −1 dBFS).
3. Revisão por folha de contato (um quadro por cena) e quadros densos em tamanho real.
4. Render 16:9 e depois 9:16, entregar a versão máxima e a leve.
5. Sem 3D: render sem `--gl=swangle`, bem mais rápido.

## Pendências

- Áudio da pronúncia de Timóteo (pasta `timoteo-vox`).
- Chave do Gemini no ambiente (a anterior não existe neste ambiente).
- Aprovar o roteiro falado.
