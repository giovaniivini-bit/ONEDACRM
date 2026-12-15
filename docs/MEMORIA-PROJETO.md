# Memória do projeto Oneda CRM

## Custos — impressão (15/12/2026)

A impressão de Custos usa a grade de quatro colunas da Prog Feira com a margem
interna da Prog CQ. O tamanho das fotos independe da quantidade de cards do setor.

## Prog Feira e Custos — largura no PDF (15/12/2026)

A largura da grade de impressão segue a área segura de papel da Prog CQ e é
limitada à área disponível. O ajuste de altura é restrito aos detalhes de cada
card. A grade fixa mantém o tamanho das imagens entre páginas do mesmo relatório.

## Política de armazenamento do CRM (14/12/2026)

O usuário envia fotos diariamente e precisa do cache para desempenho. Preserve
originais, imagens do aplicativo, índice, miniaturas e cache ativo. Exclua fotos,
caches e código dos backups na VPS. Use o histórico do GitHub para o código e
`bash deploy/backup-operacional.sh` para dados e relatórios. Ver docs/DEPLOY.md.

Registro consolidado em 12/10/2026 a partir desta conversa e dos documentos do checkout.
Não é transcrição integral. O código e a VPS devem ser verificados para confirmar o
estado presente, especialmente após alterações realizadas por outros agentes.

## Cards de Custos — FE/D36 e complementos (14/12/2026)

Os cards mostram setor e dias da amostra em FE/D36, mantendo D43. O quadro D36
fica vermelho em 01A, 01B, 1B2, 02A, 02E e 02M, e verde em 01C, 01E, 1E2, 02C e
01F. A ordenação e o período de FIM continuam baseados no D6/D35. Os cards de
Custos deixam de repetir as pendências e tarjas de custo e tinturaria. Comp1 e
Comp2 usam a OF e o código completo, com destaque de PP SAMPLE e sua data
conforme os relatórios automáticos. O cache do Prog Feira conserva os dois campos.

## Atalho por grupo de etiqueta em Custos (14/12/2026)

Os grupos aparecem acima do filtro Etiquetas. Selecionar um grupo substitui
as etiquetas marcadas pelas disponíveis naquele prefixo, respeitando os demais
filtros. A lista de grupos permanece disponível após a seleção para permitir
a troca direta. Todas limpa o filtro de etiquetas.

## Análise do setor FIM e imagens (14/12/2026)

A tela Custos limita FIM a 60 dias por padrão, com opções de 90, 120, 180
e todos os dias. O corte usa a permanência no D6/D35 e vale para o gráfico,
os cards e a impressão. Registros sem data válida aparecem em Todos os dias.

Imagens ausentes tem uma aba Setor FIM com as imagens de uso exclusivo das
referências finalizadas. Imagens que também faltam em uma fonte ativa permanecem
nas abas gerais. Uma foto específica da OF ativa não cobre outra OF em FIM. A busca, a cópia e a exportação usam o escopo da aba.
A aba FIM consulta todas as referências finalizadas da fonte.

## Custos (14/12/2026)

A tela Custos fica em Estilo Amostras e reutiliza cards, filtros, sincronização
e impressão da Prog Feira. Usa a mesma planilha, com a parte D6 no fluxo D35.
O gráfico e os grupos seguem a ordem DES, PCO, ENG, CTO e FIM. FIM inclui
registros concluídos com saldo zero. A referência pode aparecer em Custos mesmo
sem registro FE/D36 ativo. Entrega, programação e etiqueta podem vir da amostra
da mesma OF e código completo quando faltarem no registro de custos. As seleções
de filtros específicos das duas telas são independentes.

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

## Relatórios das estilistas — pendências do setor 01 e das amostras (07/12/2026)

Os relatórios de Camila, Ketlyn, Joyce e Thamires abrem com as pendências do
setor 01. A última seção lista todas as amostras pendentes em 01A, 01B e 1B2,
independentemente do tempo no setor. As novas gerações aplicam a regra na tela
e no PDF. Um produto aparece uma vez por tema.

## Raio X — resumo do card (07/12/2026)

Os setores aparecem juntos abaixo da referência, com a maior permanência quando
um setor se repete entre OFs. O card mostra um status de estilo e um de modelagem.
Quando há divergência, o resumo prioriza o status que corresponde ao filtro e
usa o primeiro disponível na ordem do card sem filtro. Informações complementares
continuam disponíveis por OF. O botão de detalhes foi removido da tela e do PDF.

## Raio X — uma foto por produto (07/12/2026)

O Raio X agrupa por código completo as OFs que atendem aos filtros. Cada produto
tem um card e uma foto. Os setores, dias, pendências e detalhes continuam
vinculados à OF de origem. Os totais de produtos contam códigos distintos e o
indicador de OFs conta as ordens distintas. A impressão usa os cards agrupados.

## Raio X — seleção múltipla de status de modelagem (02/12/2026)

O filtro Status de modelagem usa caixas de seleção. Um card aparece quando tem
qualquer um dos status marcados e atende aos demais filtros. Sem marcação,
todos os status entram. Os totais e a impressão acompanham os cards filtrados.
O menu mostra cada opção em uma linha, com fonte de 11 px.

## Raio X — observações do produto (02/12/2026)

Os cards mostram Observação 1 (Comp1) e Observação 2 (Comp2) abaixo dos dados de
cor e aviamento. O Raio X reutiliza a extração do Follow de produto por código
completo e OF. Campos vazios são omitidos. A impressão inclui as observações do card.

## Objetivo e localização

CRM operacional da Oneda: modelagem, estilo, produção, amostras, qualidade e alertas.
Repositório: https://github.com/giovaniivini-bit/ONEDACRM
Produção: https://crm.136-248-111-213.sslip.io/
VPS Oracle: usuário ubuntu, aplicação `/home/ubuntu/apps/ONEDACRM`, porta 3036,
processo PM2 `oneda-crm-app`. O servidor usa Node.js nativo, HTML/CSS/JS puro,
sem Express/React. Planilhas Google Sheets alimentam APIs e snapshots em `data/`.

## Decisões que devem permanecer

- Relatórios (02/12/2026): novas versões são geradas pelo botão Gerar relatórios.
  O timer da VPS está desabilitado e a rota agendada responde HTTP 410.
  Fotos dos cards usam o visualizador padrão do CRM. Raio X e relatórios omitem
  OFs com status de estilo Pedido cancelado. PDFs anteriores são históricos.

- Prog CQ (22/11/2026): módulo distinto da Prog Feira, com partes F6 e F7,
  ordenação própria por parte em docs/PROG-CQ.md. F6 começa em EN, IS, 17 e F7
  começa em 17x, D9x, B8x. Página1 sincronizada por CSV. C e G
  definem setor e parte, K traz andamento e M preenchida indica aviamento pendente;
  não herdar regras de negócio D36/Feira. Manter sufixos x dos setores.
  Mostrar no gráfico e nos grupos apenas os setores oficiais da parte, mesmo
  se a planilha trouxer outros setores. O filtro Semana permite selecionar várias
  semanas das linhas de andamento da coluna K. Os totais de produtos contam cards visíveis após
  todos os filtros da tela, por parte e no conjunto. Os dias parados vêm da
  coluna DB da Prog Feira, vinculados por código completo, OF, parte e setor.
  Impressão segue a composição da Prog Feira, até oito cards por parte e setor.
  A coluna L alimenta o filtro Ordem de compra e a faixa da OC nos cards.

- Preservar funcionalidades atuais em qualquer alteração; testar áreas afetadas.
- Dados operacionais `data.js`, CSVs, índices e `data/*_external.json` não devem ser
  sobrescritos por deploy de código. Há alterações operacionais na VPS.
- Imagens usam o código COMPLETO: `21.19.00.0007` e `21.19.00.0007A` são distintos.
- Galerias sem blur, filtros, efeitos 3D ou animações por imagem. Esse comportamento
  resolveu piscadas e travamentos relatados pelo usuário.
- Tema claro precisa de textos legíveis e contraste consistente, preservando o escuro.
- Regras de alertas são alteradas na programação; o app oferece consulta de regras,
  não um editor de regras.
- Operações administrativas usam senha validada no servidor e sessão HttpOnly.
- Antigravity também modifica os aplicativos: inspecionar o estado real antes de editar.

## Organização CRM e método de trabalho (06/11/2026)

Por solicitação do usuário, pasta local `C:/360 skills/Dev-multiagentes/CRM`
centraliza arquivo das conversas identificadas e snapshots dos documentos.
Código continua neste checkout; memória canônica continua em docs/. Skill CRM
instalada em `C:/Users/estilo08/.codex/skills/crm`; AGENTS.md neste repositório
orienta a usá-la junto com o pacote DEV-multiagentes (codar/revisar para ajustes
cotidianos; contratos/orquestração quando cabível). Não cria autorização permanente
para publicar, apagar dados ou enviar mensagens. Conversas são evidência histórica.
Exportador local permite atualizar somente as conversas explicitamente listadas;
sem monitoramento contínuo, sem cópia de raciocínio/ferramentas ou anexos binários.

## Aproveitamento por data de finalização (08/11/2026)

DATA_CAD é cadastro do produto e DT_APROV é aprovação, não conclusão da amostra.
A base comercial anterior continua sendo a população principal (comprado se PEDIDO=S,
PRECO_VENDA e clientes pelo código). A data de finalização vem exclusivamente da
nova planilha 1bshn2-m-8O2WvkS5uX0Qbnt3YoCbGAM_gLX5pciTmsk, gid0, duas colunas
na mesma aba: PRODUTO e DATA FINALIZAÇÂO (aceitar variantes do cabeçalho).
Relacionar pelo código completo, sem suprimir sufixos nem usar prefixos/posição.
Datas dessa nova fonte são DD/MM/AAAA ou ISO; a exportação comercial usa M/D/YYYY.
Validar o calendário; nunca deixar o Date transformar mês 31 em uma data de 2028.
Períodos usam apenas finalização válida e inequívoca. Todo período inclui faltantes
explicitamente; duplicatas iguais não expandem a base; datas conflitantes não são
resolvidas por palpite. PDF/tabela exibem a data ou seu motivo de ausência.
Guia: APROVEITAMENTO.md; situação de publicação em ESTADO-ATUAL.md.

## Prog Feira — seleção múltipla de setores (08/11/2026)

Produtos por setor usa flags independentes no próprio gráfico. É possível marcar
mais de um setor; a composição é por união (OU), sem duplicar referências. Nenhuma
seleção significa Todos. Cards, KPIs e filtros facetados acompanham os setores
ativos; Mostrar todos e Limpar restauram a base geral.

## Leadtime Produtivo (06/11/2026)

Meses/anos derivados de REALIZADO_FIM, sem período fixo. Seleção múltipla com
Todos por padrão; atualizações da planilha entram automaticamente nesse modo.
Gráfico, KPIs e tabela usam o mesmo período válido. Clique na coluna restringe
apenas a tabela; alterar período limpa esse recorte. Registros sem liberação
válida não contam como liberados e ficam identificados no resumo geral.

## Relatórios automáticos (05/11/2026)

O agendamento anterior rodava às 07:00 e 13:30 de São Paulo. Foi desativado
em 02/12/2026. A sincronização de planilhas continua sem gerar relatórios.
Desde 07/11/2026, botão Gerar relatórios permite gerar os oito PDFs sob demanda,
com login administrativo e fontes ao vivo. Acrescenta versões ao histórico;
pedidos manuais simultâneos compartilham o lote, sem consumir o ledger agendado.
Timer sem recuperação de horários perdidos/repetições tardias; gate local e de
horário no servidor/runner/fila. schedule-runs.json persiste deduplicação por
data/horário e deve sobreviver a Excluir todos e deploy. PDFs/snapshots/índice em
data/automatic-reports, fora do Git. Seleção e exclusão individual/em lote/todos
com confirmação e login; não executar exclusão de produção como teste de deploy.
Guia RELATORIOS-AUTOMATICOS.md descreve tipos, fontes, API e recuperação de falhas.

## Semana planejada de amostras (04/11/2026)

Não exigir início na segunda: planilha usa 03–07/11/2026 (terça–sábado). Aceitar
cinco datas consecutivas válidas, preservando calendários de cada equipe. Dias
dos gráficos e prazo devem acompanhar datas reais. Identificação pelo calendário
ou intervalo efetivo, sem manter terça–sábado atual na segunda seguinte.
Schema atual 3 força releitura de caches 1/2, que continuam fallback em falha.

## Entregas na Prog Feira (04/11/2026)

Filtro múltiplo após Programação, por FICHA da parte FE/D36, igual ao card.
Datas normalizadas/ordenadas com parser existente; SEM DATA inclui vazio/inválido.
Opções respeitam filtros anteriores e setor; próprias seleções não restringem suas
contagens. Seleção pode combinar datas e SEM DATA. Limpar restaura Todas. Cards,
gráfico, grupos, KPIs e resumo/PDF refletem a seleção. KPIs superiores agora
consideram os produtos filtrados; total da base continua identificado no subtítulo.

## Estilistas por código (03/11/2026)

Raio X e Prog Feira compartilham product-stylist.js. Camila: 01.11/12/14/16;
Ketlyn: 01.13/15; Joyce: 02.10–20, 05, 13.10–20 e 21.12–20; Thamires: 01.17/18/19/20,
03.01, 15. Sem regra: Sem estilista. Confirmação do usuário atribui 01.11/12 a
Camila e 01.19/20 a Thamires, preservando demais prefixos; não usar o exemplo
inicial conflitante 01.12 para Thamires. Não altera registros da planilha.
Filtro combina com existentes e recalcula contagens; Limpar restaura Todos.

## Produção time de amostras (01/11/2026)

Nome atual da tela antes chamada Produção do costura, abaixo de Prog Feira.
Abas Costura (validada; meta/entregas e histórico preservados) e Corte (Andrea e
Chico; ações, incluindo reprocessos, produtividade e comparativos semanais).
Datas próprias por equipe e semanas novas à esquerda são detectadas sem posições
fixas. Meta é exclusiva da costura. Comparação parcial do corte usa mesmos dias
da semana anterior disponível; histórico exclui datas inválidas/duplicadas.
Mesma fonte Produção Amostras e API producao_costura, schema 2 com cuttingWeeks.
Cache schema 1 continua mostrando costura em falha, corte informa indisponibilidade.
151 testes e Chrome real validados: corte 156 (120/36), +60/+62,5%; costura 58/69.
Detalhes em PRODUCAO-COSTURA.md e estado de deploy em ESTADO-ATUAL.md.
No corte, destacar atividades individuais da última semana válida disponível,
com quantidades e variação por atividade. Histórico apresenta matrizes de
atividade × semana por colaborador. Ausência não vira zero; linha existente
em branco vale zero. Comparação na última semana parcial usa dias equivalentes;
matriz histórica usa totais semanais com indicação de parcial.

## Imagens — fluxo vigente

PC `C:\ONEDA\Fotos-CRM` → VPS `/home/ubuntu/data/oneda-crm/images` → índice automático CRM.
Em 28/10/2026, a pedido do usuário, Syncthing foi desinstalado do PC e da VPS.
Imagens preservadas; não há mais envio automático por Syncthing. O usuário pretende
criar automação Python; ela ainda não foi implementada nesta sessão.
Browser consulta índice a cada 15 segundos com aba visível. Drive e imagens
empacotadas são contingência. Não requer GitHub/deploy para imagens nessa pasta.
Guia: `docs/SINCRONIZACAO-DE-IMAGENS.md`.

## Módulos e regras acordadas

Setor 01: miniaturas padronizadas com Setor 13, ETIQUETA e setores de cor/aviamento;
D01/X01 vermelhos piscantes, D02/X02 verdes. Controle de Imagens Ausentes considera
os produtos exibidos nos módulos e preserva correspondência exata.

Prog Feira: planilha `1VdgVNsnz5HTeoCO2pRseXkvgbVcIDxc9u1zrIVLrv1s`.
CODIGO localiza imagem; OP na exportação representa setor; FICHA orienta entrega.
TIPO 1 atual, TIPO 2 agrupamento em ORDEM, TIPO 3 histórico.
O filtro Programação usa exclusivamente COD_CLIENTE do TIPO 1, com seleção
múltipla e opção VAZIO / Sem programação. Não substituir COD_CLIENTE por ORDEM. Fluxo D36 ordenado; DES recebe
tarja azul; SETOR_TING informa M00/M01/M02/M03. Mostrar dias no setor atual.
PDF A4 com quatro colunas e duas linhas (oito cards), setores em páginas separadas.

Calendário industrial: planilha `1T9u4hGeKPPJyKix62u--mudStz3R22RlIrDkqk0ViBg`.
Setor 13 cruza semana A com prazo B; Setor 01 usa limite de dias E. Limites de Feira
vêm das colunas/setores correspondentes. Código vigente é a fonte para detalhes.

Alertas acordados: Setor 13 atrasado; Setor 01 acima do limite; malote 83/88 com parte
principal 20/26; CQ REPROVADO com dias; PEND. PRODUTO aviamento em produção+X01;
PEND. PRODUTO cor em produção+D01 incluindo previsão do módulo Cor; Feira/Amostras
acima do limite com dias atuais e desejados. Consultar `alerts-engine.js` e guia para
listas exatas de setores, critérios e mensagens, sem recriá-los de memória.

## MPO

Aplicativo Python `/home/ubuntu/mapa-otimizado`, porta 8085, PM2 `mapa-otimizado`.
URL https://mpo.136-248-111-213.sslip.io/; documento fonte
`README_INTEGRACAO_CRM.md`. API `/api/crm/workspaces`, `/summary`, `/all-summaries`,
`/search`, `/health`. CRM consulta por backend local via `/api/mpo`.

Tela desejada: pendências por Joyce/Rayza/Ana, Quadro e Mesa de Amostra; busca pessoa,
produto, pendência, previsão, observação e entrega; imagens/fase/cliente/folha completa.
Em 12/10/2026, o usuário esclareceu que a programação só é conhecida pelo nome do PDF
processado, e o MPO guarda as pendências sem uma divisão confiável por programação.
O CRM deve sincronizar toda a memória exposta pela API, inclusive fontes default e
IDs internos. Não exigir B41/B42 nem inferir nomes por ID. Botão Sincronizar MPO,
filtros por responsável, dados da ficha, imagem e folha completa. Cópias de conteúdo
idêntico são unidas; conteúdo diferente permanece separado. Totais por pessoa podem
se sobrepor. Datas sem ano não justificam inferir atraso. Última consulta válida é
preservada com aviso em falhas. Imagens continuam servidas pelo MPO.
Detalhes: `docs/MPO.md`, `docs/ESTADO-ATUAL.md`.

Em 14/10/2026, o usuário pediu filtros independentes para combinação/terceiros por
pessoa e imagens agrupadas por entrega. Implementados nove grupos, cruzados com
responsável, busca e data. Trocar responsável ou sincronizar preserva as outras
seleções; Limpar filtros remove todas. Contadores podem se sobrepor e respeitam os
filtros pertinentes. Preservar anos explícitos; não presumir ano nem atraso.

## Galeed e outros aplicativos

Objetivo informado para Galeed: segundo cérebro da Oneda, arquivar informação importante,
histórico e apoiar decisões. Usuário informou instalação concluída; integração com CRM
não foi validada nesta rodada. Consultar instalação/documentação atual antes de agir.
Não assumir que CRM e Galeed já trocam dados.

Usuário anteriormente autorizou remoção de Hermes/Ollama e verificações de proteção da
VPS; esta memória não atesta a segurança atual nem autoriza novas remoções.

## Organização da memória

Este arquivo registra decisões duradouras. `ESTADO-ATUAL.md` registra o trabalho em
curso. Os guias detalham a operação. Skill `skills/oneda-crm/SKILL.md` recupera esses
arquivos em novas conversas. Publicar documentos no GitHub quando incluído no escopo;
arquivos locais e chat, sozinhos, não constituem backup remoto.

## Impressão Raio X (11/11/2026)

Padrão vigente: foto E informações completas de cada card. Ocultar apenas painel
global de filtros, setores e KPIs. Grupos de até8cards,quatrocolunas,A4paisagem,
margem12mm, altura automática sem truncar dados. Conteúdo denso pode exigir mais
folhas. Não voltar a somente imagens nem esconder dados para forçar16porfolha.
Preservar filtros atuais, fallback das fotos e tela original.

## Nova base Prog Feira — 27/10/2026

A fonte atual é ERP detalhado. Cards somente parte FE/fluxo D36 com Qtde Pend>0,
setores da sequência já existente; consolidar por Número (OF)+Código completo.
Descrição2 é Programação, mantendo multisseleção e VAZIO. Ficha é entrega.
D6/D35 custos, TF/D43 tingimento, AV/D47 aviamento, CO/D41 cor complementam o card;
apenas estados pendentes em linhas empilhadas (COR, CUSTO, TINT. CASEIRA, AVIAMENTO).
Cor usa D01/D02; aviamento X01/X02. Não criar cards de fluxos paralelos isolados,
não somar suas quantidades e não interpretar ausência como resolvido ou como M00.
Formato antigo TIPO1/2/3 e COD_CLIENTE é compatibilidade, não a fonte atual.

## Raio X × planilhas externas — 27/10/2026

Somente card com D01/X01 e informação útil em linha PRODUTO de cores/aviamentos
recebe complemento. Código completo preserva sufixos, sem cruzamento por prefixo.
Mostrar cor/Pantone ou tipo/descrição; ENV CLIENTE/ENV. CLIENTE prevalece sobre
PREVISÃO. Se vazio, usar previsão; nunca RECEBIDO. Preservar todas as linhas e valores
textuais. Sem informação correspondente não criar bloco nem inventar ausência de
pendência; envio não resolve D01/X01 automaticamente. PDF conserva os complementos.

## Acompanhamento de previsões em Alertas (29/10/2026)

Tipos Andamento cores e Andamento aviamentos em Avisos ativos comparam PREVISÃO ao dia civil de
São Paulo: mostrar somente vencidos e hoje. Um alerta por linha, código completo
inclusive ON/sufixos, sem restringir a D01/X01. Regra confirmada pelo usuário:
retirar linha quando RECEBIDO ou ENV. CLIENTE tiver data válida. Linhas sem previsão
válida ou produtos identificáveis não geram alerta. Itens de um produto podem ter
previsões e conclusões independentes; não consolidar pela primeira ocorrência.

Prog Feira oferece alternância Apenas imagens e dias, antes dos grupos de imagens:
no modo compacto mantém somente ficha e contadores D36/D43, ocultando códigos e
setores dos cards. Filtros/contagens preservados. Segundo clique restaura; imagem
continua ampliável e impressão acompanha o modo escolhido.

Impressão Prog Feira: 8 cards/página no modo completo; 16 (4×4) exclusivamente no
modo Apenas imagens e dias. Paginação mantém setores separados e pode terminar
com página parcial. Fotos contidas sem corte, com dias D36/D43 abaixo.

## Produção do costura (30/10/2026)

Tela abaixo de Prog Feira, ligada exclusivamente à aba Produção Amostras do arquivo
1h04pHGE4wYZ3FnhAT3M-IeSB8pIFAi-RHdsqwKxwMwU, gid2024325688. Semana atual sempre
primeiro; depois produção diária/pessoa e histórico. Costura = Jô/Cleide/Josi;
ações do corte ficam fora. Meta é quantidade de referências para entregar na semana.
Calcular percentuais pelos totais exatos; médias principais arredondadas para inteiro
(69/5→14,58/5→12). Novas semanas entram à esquerda: detectar nomes/datas, não letras
fixas. Datas repetidas ficam sinalizadas, sem duplicar médias. Guia: PRODUCAO-COSTURA.md.

## Aproveitamento — multisseleção e observação (09/11/2026)

Clientes permitem seleção múltipla por união; Todos inclui a base e Limpar seleção
mostra nenhum. Gráfico alterna cliente na seleção. Mesmos filtros nas métricas e
listagem. Observação opcional até600 caracteres, preservada enquanto a tela está
aberta, aparece somente no PDF abaixo do gráfico da primeira página em fonte pequena.
Texto sem HTML; quebra de linha compactada na impressão para caber na folha.

## Relatórios — produto por tema (09/11/2026)

Nos novos PDFs por estilista, consolidar código completo por subtema. Um produto
pode aparecer em temas diferentes; no mesmo tema, juntar OFs e contar OFs distintas
e partes identificadas por OF, sem confundir grades/tamanhos com partes. Manter
ocorrências/previsões/datas originais em detalhes; não mostrar só a primeira OF.
Quantidade de partes sem fonte é não informada. Preservar snapshots/PDFs antigos.

## Rotativos — imagens da planilha (11/11/2026)

Logo abaixo da planilha, quatro imagens por linha, sem cards, apenas foto e
previsão da mesa. Usar código completo, inclusive sufixos, e índice de imagens da
VPS já compartilhado. Galeria acompanha busca/situação da tabela; um código com
vários registros preserva previsões distintas. Não usar dados fictícios em fonte
vazia. Fotos ampliáveis e atualização pelo índice existente, sem nova sincronização.

## Rotativos — galeria dos pendentes no setor43 (11/11/2026)

Segunda galeria abaixo das fotos da planilha: produtos CRM com setor43exato,
quatro imagens porlinha,semcards,foto e dias pendentes. Independente dos filtros
da planilha. Se houver várias OFs do produto, mostrar maior permanência, não somar.
Dias ausentes/inválidos não viram zero; campo nullable diasParadoFonte preserva
esse dado desde a importação. Compartilhar renderer/lightbox/índice da primeira.

## Prog Feira — aviamentos pendentes no card (12/11/2026)

Cruzar o código completo, sem exigir X01 no ERP, com linhas da planilha cujo DATA
APROVADO esteja vazio/traço. Exibir AVIAMENTO: fornecedor/descrição/SOLICITADO/previsão,
uma linha para cada pendência. SOLICITADO é a coluna marcada pelo usuário como data.
Recebido/envio ao cliente não são aprovação. Remover apenas Pendente COR D01 do card,
sem mudar filtros/domínio. PDF completo pode crescer para não cortar múltiplos
aviamentos; modo Apenas imagens e dias permanece compacto. Fonte compartilhada já
participa das sincronizações existentes, sem modificar dados das planilhas.

## Prog Feira — com e sem previsão de aviamentos (12/11/2026)

Filtros complementares exclusivos pelo mesmo índice do card: Com exige pelo menos
uma previsão preenchida em linha ainda pendente de aprovação; Sem é o contrário,
incluindo produto sem linha de aviamento. Clicar novamente ou Limpar restaura todos.
Aplicar antes dos demais recortes para manter contagens/gráfico/cartões alinhados;
registrar no cabeçalho impresso. Fonte desconhecida não significa sem previsão.

## Prog Feira — fotos na impressão (12/11/2026)

Impressão completa mantém fotos na largura do card, sem corte (297/210), e altura
adaptável para preservar informações. Modo compacto mantém sua composição.
Exportar aguarda todas as fotos mapeadas, tenta fallback e cancela em timeout/erro
ou troca da view. Código sem arquivo exato permanece explicitamente sem imagem;
nunca substituir pela imagem de outro sufixo.

Prog Feira (12/11/2026): cards omitem indicador genérico X01, preservando
AVIAMENTO da planilha, filtros e dados de domínio. Vale para tela e impressão.

## Prog Feira — tarjas no rodapé (12/11/2026)

Histórico do fluxo removido dos cards; tarjas no rodapé substituem o destaque
superior DES: DES azul, M02 vermelha, M00 laranja piscante. DES e tingimento
coexistem lado a lado. D43 volta ao estilo tradicional sem animação. Impressão
e movimento reduzido mantêm tarjas estáticas; modo compacto não as exibe.

Atualização12/11/2026: modo Apenas imagens e dias também exibe tarjas no rodapé;
PDF compacto mantém16 fichas/folha reservando espaço para evitar corte das tarjas.

Modo Apenas imagens e dias (12/11/2026): código e OF abaixo da imagem; quadro
direito usa data entrada TF/D43 DT_SAIDA do setor tingimento. Menor data válida
corresponde à maior permanência anterior; ausente mantém aviso, não usa D36.
Modo completo permanece com dias. PDF compacto mantém16 cards e tarjas.

## Fotos proporcionais na impressão (12/11/2026)

Priorizar imagem inteira proporcional à largura do card (moldura297/210, contain),
sem alturas fixas que reduzam fotos. Prog compacto mantém4 colunas e paginação
adaptável, sem compromisso de16 fichas por folha. Identificação/data/tarjas ficam
preservadas. Galerias gerais, CQ e RaioX seguem padrão. PDFs automáticos novos
usam cards maiores e malotes por setor/página; PDFs existentes não regenerados.

Raio X (13/11/2026): impressão deve excluir painéis, seleção de setores e KPIs
independentemente da classe temporária body; usar galeria como fallback quando
a cópia de impressão não existir, sem duplicar quando existir. Tela não afetada.

## Follow de produto (13/11/2026)

Consulta integrada por código completo+OF, sem misturar sufixos; fonte main guarda
rawRows para Comp1/Comp2 de todas linhas consolidadas. OF externa com zeros
diferentes só concilia quando main inequívoca. Setor Prog usa OP, SETOR é descrição;
status modelagem prioriza Descrição do Local, não código Local Produto. Fontes
indisponíveis não são prova de ausência de pendência. Não escreve em planilhas.

Follow (13/11/2026): layout ERP com7colunas, foto maior, divisórias e status à direita.
Cinco filtros fixos usam valores exatos eAND entre campos+buscas; Não informado
para campo ausente. Limpar remove buscas local/topo e todos os seletores.

Follow (16/11/2026): todos5filtros aceitam múltiplos valores por checkbox, semCtrl.
OR dentro de um filtro eAND entre campos+busca. Lista vazia=Todos; Não informado
pode coexistir com valores. Limpeza individual ou global.

Follow (16/11/2026): busca de opções nos5multifiltros (sem acento/caixa), sem
perder seleções ocultas; campo Produto é código-only por trecho, ao lado dos
demais campos. Limpar global limpa também consultas e Produto.

Follow (16/11/2026): critérios preenchidos são rascunho; só Pesquisar aplica
snapshot profundo. Edição/limpeza não recria cards; paginação e sincronização
reutilizam critérios aplicados. Busca instantânea nas outras telas permanece.

PDF automático (16/11/2026): cabeçalho compacto para até8cards mesmo tema por
folha, inclusive primeira. Mantém fotos proporcionais e informações; cards com
previsões extras crescem sem cortes. Não regenera arquivos históricos.

Prog Feira (17/11/2026): até8cards por folha do mesmo setor em ambos modos.
Escala por página baseada no conteúdo impresso, preservando fotos e todas linhas;
permite reduzir conjunto para caber. Não juntar setores diferentes. Limpeza após
impressão restaura tela.

Relatórios automáticos(17/11/2026):Comp1/Comp2 pela main usadaFollow, todas linhas
porOF+código, aliases de zeros apenas inequívocos. Preservar textos/OFs distintos
na consolidação. PP SAMPLE e data próxima em vermelho, sem grifar outras datas.
Complementos PDF não truncam; estendem/continuam cards, mantendo8quando couber.
Snapshots antigos não enriquecidos retroativamente.

Relatórios automáticos(17/11/2026): linhaD36 usa FE/D36 ativa com saldo>0 e
DT_SAIDA formatadaDD/MM; nunca dataentrega. Mantém todos pares atuais setor/data
por OF+código completo, sem cruzar sufixos, aliaszeros só inequívoco.

Calendário Industrial(19/11/2026): ciclos podem coexistir durante publicação gradual
do ano seguinte. Exigir ao menosum ciclo anual completo individualmente; não exigir
ano único e não unir semanasparciais de anosdiferentes. Preservar validaçõesdatas/
limites e cacheválido. Falhasparciais não significam que todas fontes falharam.
A linha que contém somente o título auxiliar «Data limite envio CQ SEM» na
coluna Q fica fora da validação de semanas do Calendário Industrial.

- Prog CQ: basta uma parte em setor fora de tecelagem ou tinturaria na coluna K
  para classificar o produto como Tem malha, mesmo que seja da mesma OF de pedido.
  A regra respeita as semanas selecionadas. Sem setor conhecido, a situação fica
  desconhecida. Coluna M preenchida significa sem aviamento.
