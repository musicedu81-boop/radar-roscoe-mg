# Prompt para o Claude Code

Cole isto no Claude Code, dentro desta pasta.

---

Transforme o arquivo index.html desta pasta em um vídeo motion de 16:9 (1920x1080, 30 fps, MP4).

Fonte do conteúdo: index.html (17 páginas A4 paisagem, 1123x794 px, design system Presságio 360). referencia-pdf.pdf mostra como cada página deve ficar. Não invente dados nem textos. Todo o conteúdo vem do index.html.

Identidade visual (manter):
- Azul marinho #1A2A4A e #0B1530, dourado #B5A16A (#C9B77E sobre azul), verde lima #7ED321 (sempre com texto azul marinho ou como preenchimento), papel #FBFAF7.
- Fontes locais: Manrope 700/800 nos títulos e números, DM Sans no corpo (arquivos woff2 nesta pasta).
- Cada título de seção vem num retângulo azul marinho com barra lateral verde lima. Mantenha.

Estrutura do vídeo (uma cena por página, 17 cenas, 5 a 9 segundos cada, total de 2 a 2,5 minutos):
1. Capa
2. Cenário
3. Escopo
4. Dupla régua
5. Leitura da diferença
6. Rejeição: quem rejeita e por quê
7. Método de trabalho
8. Segmentação
9. Calendário
10. Questionário
11. Metodologia
12. Plano de ação
13. Estratégia de entrega
14. Reeleição
15. Inteligência contínua
16. Blindagem jurídica
17. Próximos passos

Movimento:
- Entrada de cada título: o retângulo azul desliza da esquerda, a barra verde cresce, o texto sobe com fade.
- Cards entram em sequência (stagger de 120 ms). Números e KPIs contam de zero até o valor.
- Na página da dupla régua, a escala (aprovação, neutro, rejeição) se preenche da esquerda para a direita.
- Linhas de tabela entram uma a uma. No calendário, as quatro ondas acendem na ordem das datas.
- Transição entre cenas: corte suave de 400 ms, sem efeitos chamativos. Tom institucional, direto.
- Sem travessão em nenhum texto.

Técnica: reaproveite o HTML. Crie uma versão animada com um relógio controlável (GSAP ou CSS com timeline pausável), filme passo a passo com Playwright ou Puppeteer, capturando frames e montando o MP4 com ffmpeg (libx264, crf 18, preset veryfast). Entregue também uma versão vertical 9:16 (1080x1920) com os mesmos 17 blocos reorganizados em coluna.

Verificação: gere um contact sheet com um frame por cena e confira se nada estoura a tela antes de renderizar o vídeo final.

Entregas: motion-16x9.mp4, motion-9x16.mp4 e a pasta com o HTML animado.
