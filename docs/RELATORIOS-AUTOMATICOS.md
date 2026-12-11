# Relatórios automáticos

## PDF das estilistas (11/12/2026)

Os novos PDFs de Camila, Ketlyn, Joyce e Thamires começam no primeiro tema com
produtos. Cada folha comporta oito cards do mesmo tema, em duas fileiras de quatro.
Previsões e complementos longos continuam em cards compactos. A seção final de
detalhamento de OFs e partes foi retirada desses PDFs. As ocorrências continuam
consultáveis na tela e o histórico preserva os arquivos já gerados.

## Volume Estilo (07/12/2026)

O botão Gerar relatórios cria o Volume Estilo primeiro, seguido dos oito
relatórios detalhados. Os seis indicadores contam códigos completos distintos
por tema. Cada quadro mostra o total geral, a quantidade e o percentual de
Ketlyn, Camila, Joyce e Thamires. O total inclui produtos sem estilista
atribuída. Quando o total é zero, os percentuais exibem 0%.
Na tela, os quadros têm largura compacta com as duas colunas numéricas próximas.

As pendências de cor, aviamento e estampa e as amostras iniciais e em atraso
usam os mesmos critérios dos relatórios por estilista. O indicador do fluxo
de 02A a 02C inclui 02A, 02E, 02M, 02B, 01C, 01E, 1E2 e 02C, com saldo
pendente no fluxo principal da Prog Feira. Tela e PDF usam o mesmo snapshot.

A geração de novas versões é sob demanda, pelo botão Gerar relatórios.
O histórico mantém os PDFs e snapshots já salvos. Na tela, clicar na foto
do produto abre o visualizador de imagens do CRM. O histórico em tela
omite OFs com status de estilo Pedido cancelado. Novos relatórios e PDFs
também as excluem; PDFs salvos preservam a versão original. A sincronização geral e a
da Prog Feira atualizam as fontes sem gerar PDFs.
Não há envio externo nesta fase.

1. Regras e testes: M00 >5, M02 >7 dias na própria parte TF/D43; entrega anterior
   ao dia de referência de São Paulo, com os critérios atuais do Prog Feira;
   malotes e cores com as mesmas funções de domínio usadas pelos alertas.
2. PDFs persistidos e índice atômico: cada geração guarda nove versões novas,
   sem apagar versões anteriores; falha não publica relatório parcial.
3. Tela de histórico com descrição, data da fonte, cards e PDF já pronto para abrir.
4. Validar regras nas fronteiras, reinício/falha da fonte, rotas e PDF renderizado;
   revisão independente antes da entrega.

PDFs e dados ficam em data/automatic-reports (fora do Git e do servidor de arquivos
estáticos). Rotas GET controladas servem apenas IDs conhecidos no índice. PDFs
incorporam as imagens disponíveis no momento da geração. Fonte sem data válida
não é classificada silenciosamente: o relatório informa a exclusão. A geração
é serial para preservar o índice mesmo com sincronizações concorrentes.

Retenção: versões são mantidas até exclusão pelo usuário. A tela oferece seleção
individual, Selecionar todos, Excluir selecionados e Excluir todos os PDFs, além de
Excluir PDF por linha, com confirmação e autenticação administrativa. DELETE recebe
IDs explícitos da lista apresentada; não atinge PDFs gerados depois da seleção.
Remove somente PDF, snapshot e entrada de histórico escolhidos; pedidos não mudam.
Exclusão compartilha a fila da geração. Uma intenção persistente
`deletionPending` permite tentar novamente se a remoção física falhar parcialmente,
inclusive após reiniciar o servidor. Não há limpeza automática de histórico.
A data de referência não muda ao reabrir PDF.

Implantação: instalar a dependência versionada com npm ci antes dos testes e do
restart do CRM. Preservar data/automatic-reports em deploys e backups. Versões
anteriores continuam disponíveis com seu PDF original; as regras e layouts novos
são aplicados às versões geradas após a atualização.

Validação local: 171 testes e smoke de navegador/API com fonte real. Os dados de
04/11/2026 resultaram em 82 produtos em permanência M00/M02 e 19 entregas atrasadas;
104 produtos sem entrega válida foram explicitamente excluídos da classificação.
Os PDFs incorporaram as fotos e foram renderizados para conferência visual.

## Geração sob demanda — 07/11/2026

O botão Gerar relatórios solicita login administrativo quando necessário e gera
os nove tipos com as quatro fontes atualizadas, acrescentando novas versões ao
histórico. Não exige esperar os horários automáticos. Atualizar lista somente
consulta o histórico. Durante a geração, o botão informa Gerando relatórios e
bloqueia novos cliques/exclusões nessa tela; ao terminar, a lista é recarregada.
Falha ou cancelamento do login libera uma nova tentativa e informa o erro.

POST /api/automatic-reports/generate exige a autenticação administrativa existente
(sessão HttpOnly e mesma origem). Reutiliza fontes, critérios, PDFs e fila do
agendamento/exclusão. Requisições manuais simultâneas compartilham um lote; depois
que ele termina, outro clique pode criar novas versões. Falha de fonte/PDF não
publica lote parcial nem altera o índice anterior. A geração manual não escreve
schedule-runs.json nem scheduleKey. Sincronizar planilhas continua sem gerar PDFs.

Validação: 212 testes completos aprovados e revisão independente sem achados.
Edge com histórico temporário validou login/cancelamento, falha com preservação,
geração de oito novas versões, PDF, bloqueios, temas, celular e impressão sem
botões ou erros JavaScript. Nenhum PDF de produção foi excluído nos testes.
Publicado no GitHub/VPS no commit 644baf6, com 212 testes aprovados na VPS e
1.006 arquivos operacionais preservados por SHA-256 durante a atualização.
Geração manual real acrescentou oito versões (8→16); PDFs anteriores e ledger
preservados. Edge público confirmou botão, login/cancelamento e celular sem erros.

## Atualização de 05/11/2026

Plano executado: (1) ordenar e agrupar snapshots, com regressões de datas e fluxos;
(2) paginação e tela compartilhando os grupos; (3) fontes dedicadas e novos
relatórios, validando falha da fonte; (4) testes completos, smoke e revisão independente.

- M00 aparece antes de M02. Cada grupo vai da menor permanência acima do limite
  para a maior. Um mesmo produto pendente nos dois setores aparece nos dois grupos.
- Entregas são agrupadas pelo dia normalizado, da menos atrasada para a mais
  atrasada. O PDF mostra a data antes dos cards e reserva meia área útil de folha
  entre grupos, inclusive quando o espaço atravessa uma quebra de página.
  Cabeçalhos acompanham os cards, com no máximo oito cards por folha.
- Malotes usa a base principal e a regra `malotes-parte-principal` do motor de
  alertas: setores 83/88 cruzados pela OF com a parte principal em 20/26.
- Cores usa a mesma fonte e o mesmo filtro Pantone da tela de cores e a função
  `buildForecastAlerts`: previsão para hoje ou vencida, sem data válida em
  recebido/envio ao cliente. Cada pendência de cor tem seu card, mesmo se houver
  mais de uma cor para o mesmo produto. Não é o alerta de produção em D01.
- No sync geral, malotes usa a base que acabou de ser baixada. No sync isolado do
  Prog Feira, essa base é buscada novamente. Cores sempre é buscada ao vivo;
  exportação inválida ou indisponível preserva o lote anterior, sem publicar um
  relatório vazio falso. Cada snapshot registra a data de sua própria fonte.

Validação desta atualização: 177 testes passaram; navegador desktop/mobile sem
erros. Smoke com as fontes de 05/11 encontrou 83 entradas M00/M02, 21 entregas,
8 malotes e 6 pendências de cor. PDFs com fotos renderizados e conferidos.

Atualização adicional: malotes agora reserva a metade física superior de cada
folha para o setor 88 e a inferior para o setor 83, com quatro cards por setor.
O excedente continua na mesma metade da folha seguinte. A tela também separa os
setores. Testes cobrem divisão física, grupo vazio e continuação, exclusão
autenticada, IDs inválidos, arquivo inacessível após exclusão, falha parcial com
retentativa e concorrência entre geração e exclusão.

## Pendências por estilista

Plano: reutilizar classificação e critérios existentes; compor snapshots por tema;
renderizar os grupos na tela e no PDF; testar variantes, datas e permanência;
conferir PDFs com fotos e navegador, revisar e publicar.

Cada geração pelo botão acrescenta os quatro relatórios gerais e um relatório para
Camila, Ketlyn, Joyce e Thamires. A atribuição usa `product-stylist.js`, sem mudar
prefixos nem incluir produtos classificados como "Sem estilista".

Os sete grupos aparecem nesta ordem, inclusive quando vazios.

- PEDIDO / PENDÊNCIAS NO SETOR 01: pedidos ativos presentes no setor 01 do ERP.
- PEDIDO / PRODUTOS COM PENDÊNCIA DE ESTAMPA: universo e vínculos do Raio X,
  classificação de status compartilhada com a tela Sit. Estampa. Não usa o local
  de modelagem como status de produto.
- PEDIDO / PRODUTOS COM PENDÊNCIA DE AVIAMENTO: X01 na mesma OF e código completo.
- PEDIDO / PRODUTOS COM PENDÊNCIA DE COR: D01 na mesma OF e código completo.
- AMOSTRA / PRODUTOS EM ATRASO: fonte Prog Feira, entrega anterior ao dia de São
  Paulo. Entregas de hoje não estão atrasadas.
- AMOSTRA / PRODUTOS SEM DATA DE ENTREGA VÁLIDA: datas vazias ou inválidas; as
  inválidas recebem identificação explícita e aviso.
- AMOSTRA / PENDÊNCIAS NOS SETORES 01A, 01B E 1B2: amostras com saldo pendente
  no fluxo principal da Prog Feira, independentemente dos dias no setor ou da
  disponibilidade da data de movimentação.

Um produto com várias pendências aparece em cada subtema correspondente. O total
de pendências distingue essas ocorrências da contagem de produtos/OFs únicos.
Pedidos consolidam tamanhos antes do Raio X, com semana, descrição, setores,
status e peças. Amostras mantêm entrega, programação, peças e tempo no setor.
Snapshots registram timestamps de PEDIDO e AMOSTRA separadamente. Os PDFs antigos
continuam intactos; os novos tipos também permitem exclusão individual.

### Previsões D01 / X01 e horários diários

Plano desta atualização: atualizar as fontes de cores e aviamentos ao vivo;
enriquecer produtos com o mesmo helper do Raio X; compactar os metadados dos cards;
testar datas/vínculos, fontes e runner; revisar PDF e navegador; instalar e validar
o timer de produção.

Os cards por estilista incluem previsões e envios de D01 e X01 quando essas
pendências estiverem ativas. PEDIDO usa os vínculos OF + código do Raio X;
AMOSTRA usa os paralelos CO/D41/D01 e AV/D47/X01 com saldo pendente. As planilhas
de previsão não contêm OF; seus detalhes seguem o código completo, sem misturar
sufixos. "Enviado ao cliente" tem prioridade sobre previsão, como no Raio X;
recebimento não é prova de envio. Ausência de informação aparece explicitamente.

Fontes de cores e aviamentos são baixadas e validadas em cada geração. Falha não
publica lote parcial. Timestamps das quatro fontes ficam no snapshot. Cards de
PDF mantêm dimensões de 214 pontos e até oito por folha. Foram reorganizados os
textos para reservar quatro linhas de previsão, mantendo semana/entrega, etiqueta,
peças, status/descrição e setor/tempo. Se houver mais de quatro registros, outro
card do mesmo tamanho continua as previsões, sem inflar o total de pendências.

## Agendamento desativado em 02/12/2026

O timer `oneda-crm-reports.timer` da VPS está inativo e desabilitado.
A rota antiga `POST /api/automatic-reports/scheduled` responde HTTP 410.
Os arquivos do agendamento anterior e seu registro de execuções são históricos.
A rota administrativa `POST /api/automatic-reports/generate` continua sendo
acionada pelo botão Gerar relatórios.

## Correção de 05/11/2026 — somente horários e exclusão em lote

Removidos os disparos da sincronização geral e do refresh de Prog Feira. A fila
confere novamente o horário antes de iniciar. schedule-runs.json, no mesmo diretório
protegido dos PDFs, registra cada data/horário concluído. Repetições concorrentes,
reinício e exclusão de todo o histórico não geram um segundo lote naquele horário.
Se houver falha entre publicar índice e concluir o registro, os metadados scheduleKey
permitem recuperar a conclusão. Falha de fonte não publica lote vazio/parcial.

DELETE /api/automatic-reports aceita JSON {ids:[...]}; DELETE com ?id= continua
compatível. IDs são validados antes de qualquer exclusão, com deduplicação. Falha
parcial devolve deletedIds/missingIds/failedIds (HTTP 207); itens que falharam ficam
deletionPending para retentativa e demais selecionados são removidos. A interface
reconcilia seleção, versão aberta e histórico. Excluir todos usa somente IDs atuais
confirmados, preservando gerações posteriores e o registro de horários.

Testes cobrem fuso/fronteiras de minuto, não geração em sync, deduplicação/reinício,
perda do horário na fila, exclusão autenticada em lote, IDs inválidos e falha parcial.
Chrome com histórico temporário conferiu seleção, confirmação/cancelamento, login,
exclusão em lote/todos, retentativa, atualização, temas e celular. Nenhum PDF de
produção é removido pela implantação ou pelas verificações.

## Produto único por tema — 09/11/2026

Novos relatórios por estilista consolidam pelo código completo dentro de cada
seção, mantendo separado PEDIDO/AMOSTRA e cada subtema. Sufixos não são removidos.
Cada card informa OFs distintas e partes por OF, sem grades/tamanhos repetirem a
contagem. Partes vêm da coluna Parte da fonte; ausência é explicitada, sem inventar
uma parte. O mesmo produto pode constar em cor, estampa e aviamento, uma vez em cada.

Ocorrências originais permanecem no snapshot e em detalhes expansíveis na tela.
Dados de setor/status/entrega são agregados; permanência mostra o maior valor,
identificado como até, e os movimentos individuais permanecem no detalhamento.
Previsões iguais são unidas, diferentes preservadas. Até20 previsões cabem no card;
excedentes usam continuação sem repetir foto. PDF acrescenta detalhamento textual
paginado somente para produtos agrupados ou com previsões extensas, com os vínculos
OF/parte e dados originais. A numeração dos cards é identificada separadamente.

Contagem do relatório indica produtos/tema; total de produtos únicos usa código
completo, não OF+código. PDFs e snapshots anteriores permanecem intactos; usar
Gerar relatórios para obter as versões consolidadas. Critérios de pendência,
prefixos de estilista, horários e autenticação não mudam.

228 testes aprovados e revisão independente final aprovada. Edge com fontes reais:
Camila125→106 entradas, Ketlyn28→14; código01.14.00.7269H reúne OF078401/078941 e
cinco partes. Conferidos detalhes, previsões, temas claro/escuro e celular sem erros.
PDF real renderizado, com contagens no card e ambas OFs no detalhamento textual.

## Complementos e pendência D36 (17/11/2026)

Cards novos incluem Comp1/Comp2 da fonte principal usada no Follow; PP SAMPLE e
data próxima na frase em vermelho. Complementos distintos preservam vínculo OF.
A linha D36 informa setor e data de movimentação DT_SAIDA do fluxo FE/D36,
no formato 01F - 17/12. Não confundir com data de entrega/previsão. Considerar
somente linhas ativas com quantidade pendente positiva; sem data válida informa
Data não informada. Mais de um setor/data ou OF permanece identificado.
Vínculo por código completo e OF; alias numérico apenas quando inequívoco.
Informação aparece na tela e PDF com mesma tipografia, sem truncar conteúdo.
Histórico não é regravado: gerar novos relatórios para obter as informações.
