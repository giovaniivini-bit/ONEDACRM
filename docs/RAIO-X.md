# Raio X

## Raio X — resumo do card (07/12/2026)

Os setores aparecem juntos abaixo da referência, com a maior permanência quando
um setor se repete entre OFs. O card mostra um status de estilo e um de modelagem.
Quando há divergência, o resumo prioriza o status que corresponde ao filtro e
usa o primeiro disponível na ordem do card sem filtro. Informações complementares
continuam disponíveis por OF. O botão de detalhes foi removido da tela e do PDF.

## Raio X — seleção múltipla de status de modelagem (02/12/2026)

O filtro Status de modelagem usa caixas de seleção. Um card aparece quando tem
qualquer um dos status marcados e atende aos demais filtros. Sem marcação,
todos os status entram. Os totais e a impressão acompanham os cards filtrados.

## Estilista responsável

Seletor Todos, Camila, Ketlyn, Joyce, Thamires e Sem estilista. Regras compartilhadas
com Prog Feira em product-stylist.js: Camila 01.11/12/14/16; Ketlyn 01.13/15;
Joyce 02.10–20, 05, 13.10–20 e 21.12–20; Thamires 01.17/18/19/20, 03.01 e 15. Códigos fora
dessas salas ficam Sem estilista. Combina com busca, setor e filtros existentes.
Totais/setores e resumo acompanham seleção; Limpar restaura Todos. Códigos
completos e sufixos preservados.

Fonte: mesma planilha `testess` sincronizada pelo CRM. A tela fica em Estilo Pedido,
logo após Pend. Setor 01.

Cada card corresponde a um código completo, incluído o sufixo, com uma única
foto para todas as OFs que passaram pelos filtros. Setores 01, 02, 03, 04, 05G,
43, CM1, 05, 06, 12, 13, 20, 26, 31 e 106 aparecem no topo do card. Pendências
secundárias continuam vinculadas à OF. OFs canceladas ficam fora da tela e dos totais.

Cor D01 e aviamento X01 são cruzados pela mesma OF e código completo.
Filtros Com cor e Com aviamento são inclusivos: o produto que tem ambas aparece
nos dois. Cor e aviamento exige as duas; Sem cor e aviamento exige nenhuma.
A regra exclusiva de Só cor/Só aviamento do Setor01 permanece inalterada.
Malotes: parte D7 em 83/88, confirmada pelo usuário a partir da base atual.
Os status de estilo reutilizam os grupos do Setor 01; status desconhecidos ficam
em Todos. Os filtros aceitam qualquer status registrado nos setores da OF. Modelagem oferece valores dinâmicos.

Quantidade por OF: maior quantidade consolidada entre setores, sem somar
novamente o mesmo produto por estar em várias etapas. O card explicita esse critério. A contagem por setor pode somar mais que o total
de cards, porque o produto pode estar em vários setores.

Filtros combináveis: setor, cliente, cor/aviamento, estilo, modelagem, malotes e busca.
Os botões de Produtos por setor permitem seleção múltipla: um produto em qualquer
setor marcado é incluído uma única vez. Todos ou desmarcar o último setor restaura
a base inteira. As contagens dos botões respeitam os demais filtros e não são
zeradas pela seleção de outro setor, permitindo comparar e ampliar a seleção.
Filtros globais do CRM também restringem os produtos principais, mas nunca removem
os registros secundários usados no cruzamento. PDF usa o conjunto visível, com os detalhes de cada OF expandidos.

Impressão: grupos de até oito cards, quatro colunas em A4 paisagem.
Margens de 12 mm em todos os lados, prevalecendo sobre a margem global.
Identificação, descrição e detalhes em linhas próprias, com quebra de texto e altura
automática, sem esconder excedentes. Layout exclusivo de impressão não altera a tela.
Controles, painéis de totais e seleção de setores ficam ocultos. Permanecem a
identificação do produto, foto, informações da OF, setores, dias, status e
pendências de cor, aviamento e malote. O modo da tela é restaurado após imprimir.

Validação: testes de consolidação, chaves, setores, D7, grupos de estilo e combinações.
O smoke opcional com CRM_SMOKE_PDF testa 17 cards ([8,8,1]), caso denso,
fallback de foto e restauração após impressão. O PDF gerado deve ser conferido
quanto à contagem real por página e renderizado para revisão visual.

## Complementos das planilhas de cores e aviamentos

Apenas D01 recebe dados de cores; apenas X01 recebe dados de aviamentos. Ambos
exigem uma linha útil na planilha externa com PRODUTO igual ao código completo,
ignorando apenas espaços externos/caixa. Não remove sufixos nem usa prefixos.
Planilhas sem OF são cruzadas por produto; cards seguem identificados por OF+código.
Sem correspondência, fonte indisponível ou linha só com PRODUTO: não acrescentar
bloco. A pendência D01/X01 original continua, mesmo se houver envio ao cliente.

Cada linha vira um item: cor/Pantone ou tipo/descrição de aviamento. ENV CLIENTE
(cores) e ENV. CLIENTE (aviamentos) têm prioridade sobre PREVISÃO. Se envio estiver
vazio, traço ou erro de célula, mostrar a previsão. Se não houver ambos, mas houver
cor/tipo/descrição, informar envio/previsão não informados. Não inferir aprovação,
não usar RECEBIDO como envio ao cliente e não converter conteúdo textual em data.
Todos os itens são preservados, inclusive após a linha50; sem escolher último registro.

Atualização das fontes refaz o Raio X aberto; isLive=false identifica cache local.
PDF conserva complementos legíveis e margem segura. Muitos detalhes podem ocupar
mais folhas: não reduzir fontes nem esconder conteúdo para forçar seis por folha.

Smoke opcional: fornecer Playwright via NODE_PATH, definir CRM_SMOKE_URL para a
prévia e rodar node scripts/smoke-raio-x-sheets.cjs. CRM_SMOKE_PDF opcional grava
PDF da fixture; o teste só intercepta leituras em seu navegador isolado.

### Observações das planilhas (29/10/2026)

Cada item de cor/aviamento conserva OBS/OBSERVAÇÃO da própria linha e a apresenta
abaixo de envio/previsão, omitindo campos vazios. Cor e Pantone dividem a linha de
título quando houver espaço; em telas estreitas quebram sem sobrepor. Observação
preserva novas linhas, é escapada e integra a impressão. Demais regras de D01/X01,
correspondência completa e preferência de ENV. CLIENTE permanecem iguais.

## Impressão somente imagens — versão substituída em 11/11/2026

Somente imagens em cards,16porfolha(4×4),A4paisagem/margem12mm, fotos inteiras.
Substitui a impressão detalhada anterior. Setores, filtros, KPIs e demais textos
não aparecem no PDF; todos os produtos filtrados continuam, com última folha
parcial quando necessário. Tela não muda. Fallback e limpeza após impressão mantidos.

## Impressão vigente: foto e dados — 11/11/2026

Manter todas as informações dos cards junto à foto. Ocultar somente painel de
filtros/setores/KPIs e botões interativos. Até8cards porgrupo,quatrocolunas,
altura automática; conteúdo denso pode usar folhas adicionais para não cortar
texto. Margem12mm,A4paisagem,foto contida. Preserva tela e todos os cards filtrados.

## Raio X — observações do produto (02/12/2026)

Os cards mostram Observação 1 (Comp1) e Observação 2 (Comp2) abaixo dos dados de
cor e aviamento. O Raio X reutiliza a extração do Follow de produto por código
completo e OF. Campos vazios são omitidos. A impressão inclui as observações do card.
