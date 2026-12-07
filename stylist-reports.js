const stylists = require('./product-stylist');
const raioX = require('./raio-x');
const {getRecordField} = require('./alerts-engine');
const {isEstampaStatusPendente} = require('./setor01-related-sectors');
const prog = require('./prog-feira');
const {consolidateStylistItems} = require('./automatic-report-groups');

const orderKey=(op,code)=>JSON.stringify([String(op || '').trim().toUpperCase(),String(code || '').trim().toUpperCase()]);
function buildComplementIndex(records, isCanceledOrder) {
    const byOrder=new Map();
    for(const row of records || []) {
        const code=String(row.codigo || '').trim().toUpperCase();
        if(!code)continue;
        const key=orderKey(row.op,code);
        if(!byOrder.has(key))byOrder.set(key,[]);
        for(const field of ['comp1','comp2'])for(const value of row[field] || []) {
            const entry={field,label:field==='comp1'?'Comp1':'Comp2',value,numero:String(row.op || '')};
            if(!byOrder.get(key).some(old=>old.field===field&&old.value===value))byOrder.get(key).push(entry);
        }
    }
    return buildOrderLookup(byOrder, isCanceledOrder);
}

// Preserve exact OF matches; leading-zero aliases are safe only when unique.
function buildOrderLookup(byOrder, isCanceledOrder = () => false) {
    const byCode=new Map();
    for(const [key,entries] of byOrder) {
        const code=JSON.parse(key)[1];if(!byCode.has(code))byCode.set(code,[]);
        byCode.get(code).push(...entries);
    }
    const aliases=new Map();
    for(const key of byOrder.keys()) {
        const [op,code]=JSON.parse(key);if(!/^\d+$/.test(op))continue;
        const alias=orderKey(op.replace(/^0+(?=\d)/,''),code);
        if(!aliases.has(alias))aliases.set(alias,new Set());aliases.get(alias).add(key);
    }
    return (op, code) => {
        const exact = orderKey(op, code);
        let entries = byOrder.get(exact);
        const number = String(op || '').trim();
        if (!entries && !number) entries = byCode.get(String(code || '').trim().toUpperCase());
        if (!entries && /^\d+$/.test(number)) {
            const candidates = aliases.get(orderKey(number.replace(/^0+(?=\d)/, ''), code));
            if (candidates?.size === 1) entries = byOrder.get([...candidates][0]);
        }
        return (entries || []).filter(entry => !isCanceledOrder(entry.numero, code));
    };
}

function buildD36Index(records, reference=new Date(), isCanceledOrder) {
    const byOrder=new Map();
    const activeSectors=new Set(prog.FLOW.filter(item=>item.code!=='01Z').map(item=>item.code));
    for(const row of prog.normalizeSourceRecords(records)) {
        const field=name=>prog.sourceField(row,name);
        const sector=prog.normalizeSector(field('OP'));
        if(field('PARTE').toUpperCase()!=='FE'||field('FLUXO').toUpperCase()!=='D36'||!activeSectors.has(sector)||!(Number(field('QTDE_PEND').replace(',','.'))>0))continue;
        const numero=field('NUMERO'),code=field('CODIGO');
        if(!numero||!code)continue;
        const movement=prog.parseMovementDate(field('DT_SAIDA'),reference);
        const date=movement?`${String(movement.getDate()).padStart(2,'0')}/${String(movement.getMonth()+1).padStart(2,'0')}`:null;
        const key=orderKey(numero,code),entry={numero,sector,date};
        if(!byOrder.has(key))byOrder.set(key,[]);
        if(!byOrder.get(key).some(old=>old.sector===sector&&old.date===date))byOrder.get(key).push(entry);
    }
    return buildOrderLookup(byOrder, isCanceledOrder);
}

const STYLIST_IDS = ['camila','ketlyn','joyce','thamires'];
const VOLUME_STYLE_TYPE = 'volume-estilo';
const VOLUME_STYLIST_IDS = ['ketlyn','camila','joyce','thamires'];
const VOLUME_METRICS = [
    ['pedido-cor','Cores pendentes'],
    ['pedido-aviamento','Aviamentos pendentes'],
    ['pedido-estampa','Estampas pendentes'],
    ['amostra-permanencia','Amostras · Estilo (01A, 01B e 1B2)'],
    ['amostra-fluxo','Amostras · Fluxo de 02A a 02C'],
    ['amostra-atraso','Amostras · Estilo em atraso']
];
const SAMPLE_PROGRESS_SECTORS = new Set(prog.FLOW.slice(
    prog.FLOW.findIndex(sector=>sector.code==='02A'),
    prog.FLOW.findIndex(sector=>sector.code==='02C')+1
).map(sector=>sector.code));
const SAMPLE_PENDING_SECTORS = new Set(['01A','01B','1B2']);
const SECTIONS = [
    {key:'pedido-setor-01',theme:'PEDIDO',title:'PENDÊNCIAS NO SETOR 01'},
    {key:'pedido-estampa',theme:'PEDIDO',title:'PRODUTOS COM PENDÊNCIA DE ESTAMPA'},
    {key:'pedido-aviamento',theme:'PEDIDO',title:'PRODUTOS COM PENDÊNCIA DE AVIAMENTO'},
    {key:'pedido-cor',theme:'PEDIDO',title:'PRODUTOS COM PENDÊNCIA DE COR'},
    {key:'amostra-atraso',theme:'AMOSTRA',title:'PRODUTOS EM ATRASO'},
    {key:'amostra-sem-data',theme:'AMOSTRA',title:'PRODUTOS SEM DATA DE ENTREGA VÁLIDA'},
    {key:'amostra-permanencia',theme:'AMOSTRA',title:'PENDÊNCIAS NOS SETORES 01A, 01B E 1B2'}
];

// Project only fields used by Raio X / reports. As on the screen, consolidate
// sizes by full product code + order + sector before building Raio X products.
function normalizeOrderReportRecords(records) {
    const groups=new Map();
    for(const row of records || []) {
        const field=names=>{
            for(const name of names) {const value=getRecordField(row,[name]);if(value)return value;}
            return '';
        };
        const op=field(['Número','Numero','Nmero','OF','Ordem','OP']);
        const codigo=field(['Código','Codigo','Cdigo','Referência','Referencia','Produto','Cod Produto']);
        let setor=field(['SETOR','Setor Pendente','Setor Atual']).toUpperCase();
        if(/^\d$/.test(setor))setor=`0${setor}`;
        const key=JSON.stringify([op,setor,codigo.toUpperCase()]);
        const comp=number=>[...new Set((Array.isArray(row.rawRows)?row.rawRows:Array.isArray(row.sourceRows)?row.sourceRows:[row.raw || row]).map(raw=>getRecordField(raw,[`Comp${number}`])).map(value=>String(value || '').trim()).filter(value=>value&&!/^[-—–]+$/.test(value)))];
        const quantity=parseInt(field(['Qtde Original','Qtde','Quantidade','Qtd Original','Qtd']).replace(/[^0-9]/g,''),10)||0;
        const statusEstilo=raioX.getSheetStyleStatus(row);
        if(groups.has(key)) {const group=groups.get(key);if(raioX.isCanceledStyle(statusEstilo))group.statusEstilo=statusEstilo;group.qtdeOriginal+=quantity;for(const n of [1,2])group[`comp${n}`]=[...new Set([...group[`comp${n}`],...comp(n)])];group.partes=[...new Set([...group.partes,field(['Parte','PARTE'])].filter(Boolean))];continue;}
        groups.set(key,{
            op,codigo,setor,comp1:comp(1),comp2:comp(2),qtdeOriginal:quantity,partes:[field(['Parte','PARTE'])].filter(Boolean),
            descSetor:field(['Desc Setor','Descrição Setor','Descricao Setor','Descrio Setor']),
            descricao:field(['Produto Descrição','Produto Descricao','Produto Descrio','Desc Produto','Descrição','Descricao']),
            statusEstilo,
            semanaPedido:field(['Ped Desc Período','Ped Desc Periodo','Ped Desc Perodo','Ped Período','Ped Periodo','Ped Perodo','Desc Período OP','Desc Periodo OP','Desc Perodo OP','Período OP','Semana']),
            etiqueta:field(['Etiqueta','Etq','Desc Etiqueta','Cód Etiqueta','Cod Etiqueta']),
            diasParado:parseInt(field(['Dias Parado','Dias Parado Setor','Dias No Setor','Dias Parado no Setor','Dias']).replace(/[^0-9]/g,''),10)||0,
            cliente:field(['Desc Grupo Cli','Descricao Grupo Cli','Cliente Ped','Cliente','Grupo Cliente','Grupo Cli','Fantasia'])
        });
    }
    return [...groups.values()];
}

function buildStyleReports(orderRecords, sampleProducts, reference, day, sources={}) {
    const canceled = raioX.buildCanceledOrderIndex(orderRecords);
    const complements=buildComplementIndex(orderRecords,canceled);
    const d36=buildD36Index(sources.d36Records,reference,canceled);
    const enrich=products=>raioX.enrichWithSheets(products,sources.colorRecords,sources.trimRecords);
    const orderParts=new Map();
    for(const row of orderRecords) {
        const key=JSON.stringify([String(row.op).trim(),String(row.codigo).trim().toUpperCase()]);
        if(!orderParts.has(key))orderParts.set(key,new Set());
        for(const part of row.partes || [])orderParts.get(key).add(String(part).trim().toUpperCase());
    }
    const orders=enrich(raioX.build(orderRecords)).map(p=>({...p,reportParts:[...(orderParts.get(JSON.stringify([String(p.op).trim(),String(p.codigo).trim().toUpperCase()])) || [])]}));
    const activeSamples=enrich(sampleProducts.filter(p=>p.sector!=='01Z'&&p.quantity>0).map(p=>({...p,
        setoresCor:p.parallelPending?.some(row=>row.part==='CO'&&row.sector==='D01')?['D01']:[],
        setoresAviamento:p.parallelPending?.some(row=>row.part==='AV'&&row.sector==='X01')?['X01']:[]
    })));
    const forecasts=p=>[['D01',p.colorSheet],['X01',p.trimSheet]].flatMap(([sector,sheet])=>{
        if(!sheet)return [];
        if(!sheet.available || !sheet.items.length)return [{sector,kind:'missing',label:'Previsão',value:sheet.available?'Não informada':'Fonte indisponível',name:''}];
        return sheet.items.map(item=>({sector,kind:item.delivery.kind,label:item.delivery.label,value:item.delivery.value,
            name:[item.name,item.description].filter(Boolean).join(' / ')}));
    });
    const byProduct=(a,b)=>a.codigo.localeCompare(b.codigo,'pt-BR')||a.numero.localeCompare(b.numero);
    const countsByStylist=new Map();
    const reports=[...STYLIST_IDS,'none'].map(id=>{
        const items=[];
        let invalidDeliveries=0;
        const add=(key,p,reason,extra={})=>items.push({
            numero:String(p.numero || p.op || ''),parts:p.reportParts || (p.theme==='AMOSTRA'?['FE']:[]),codigo:p.codigo,imageCode:p.imageCode || p.codigo,
            sector:p.sector || p.sectors?.join(' / ') || '',sectorLabel:p.sectorLabel || p.descSetor || '',
            d36:d36(p.numero || p.op,p.codigo),complements:complements(p.numero || p.op,p.codigo),delivery:p.delivery || '',etiqueta:p.etiqueta || '',reason,groupKey:key,forecasts:forecasts(p),...extra
        });
        for(const p of stylists.filter(orders,id)) {
            const extra={theme:'PEDIDO',week:p.semanaPedido,description:p.descricao,customer:p.cliente,
                quantity:p.qtdeOriginal,sectorLabel:p.setorDias.map(s=>`${s.setor}: ${s.dias} dias`).join(' | '),
                styleStatus:p.estilo.join(' / '),detailLabel:'Semana pedido',delivery:p.semanaPedido || 'Não informada'};
            if(p.sectors.includes('01'))add('pedido-setor-01',p,'Pendente no setor 01',extra);
            const pendingStatuses=p.estilo.filter(isEstampaStatusPendente);
            if(pendingStatuses.length)add('pedido-estampa',p,pendingStatuses.join(' | '),extra);
            if(p.setoresAviamento.includes('X01'))add('pedido-aviamento',p,'Pendência de aviamento - setor X01',extra);
            if(p.setoresCor.includes('D01'))add('pedido-cor',p,'Pendência de cor - setor D01',extra);
        }
        const samples=stylists.filter(activeSamples,id);
        for(const p of samples) {
            const key=prog.deliveryKey(p,reference);
            const extra={parts:['FE'],theme:'AMOSTRA',customerProgram:p.customerProgram,daysInSector:p.daysInSector,movementDate:p.movementDate,quantity:p.quantity};
            if(key && key<day)add('amostra-atraso',p,`Entrega ${key.split('-').reverse().join('/')} em atraso`,{...extra,sortDate:key});
            if(!key) {
                const invalid=Boolean(String(p.delivery || '').trim()&&!/^[-—–]+$/.test(p.delivery));
                if(invalid)invalidDeliveries++;
                add('amostra-sem-data',p,invalid?`Data de entrega inválida: ${p.delivery}`:'Sem data de entrega informada',extra);
            }
            const pendingSectors=(p.mainSectors || [p.sector]).filter(sector=>SAMPLE_PENDING_SECTORS.has(sector));
            if(pendingSectors.length)add('amostra-permanencia',p,
                `Pendente ${pendingSectors.length===1?'no setor':'nos setores'} ${pendingSectors.join(' / ')}`,extra);
        }
        const consolidated=consolidateStylistItems(items);
        const counts=new Map();
        for(const item of consolidated)counts.set(item.groupKey,(counts.get(item.groupKey) || 0)+1);
        counts.set('amostra-fluxo',new Set(samples
            .filter(p=>(p.mainSectors || [p.sector]).some(sector=>SAMPLE_PROGRESS_SECTORS.has(sector)))
            .map(p=>p.codigo.trim().toUpperCase())).size);
        countsByStylist.set(id,counts);
        const order=new Map(SECTIONS.map((s,i)=>[s.key,i]));
        consolidated.sort((a,b)=>order.get(a.groupKey)-order.get(b.groupKey)||(a.groupKey==='amostra-atraso'?b.sortDate.localeCompare(a.sortDate):0)||byProduct(a,b));
        return {type:`estilista-${id}`,stylist:id,title:`${stylists.label(id)} - Pendências de pedidos e amostras`,
            grouping:'stylist',sections:SECTIONS,countLabel:'produtos/tema',
            description:'PEDIDO: pendências do setor 01, de estampa, de aviamento (X01) e de cor (D01). AMOSTRA: entregas vencidas, sem data válida e todas as pendências em 01A, 01B e 1B2. Um produto pode aparecer em mais de um subtema.',
            warnings:invalidDeliveries?`${invalidDeliveries} entregas inválidas incluídas em sem data válida.`:'',
            uniqueProducts:new Set(consolidated.map(p=>p.codigo.trim().toUpperCase())).size,items:consolidated};
    });
    const count=(id,key)=>countsByStylist.get(id).get(key) || 0;
    const volume=VOLUME_METRICS.map(([key,title])=>{
        const total=[...countsByStylist.keys()].reduce((sum,id)=>sum+count(id,key),0);
        const rows=VOLUME_STYLIST_IDS.map(id=>{
            const quantity=count(id,key);
            return {stylist:stylists.label(id),quantity,percent:total?Math.round(quantity*100/total):0};
        });
        return {key,title,total,rows};
    });
    return {
        volumeReport:{type:VOLUME_STYLE_TYPE,title:'Volume Estilo',items:[],volume,countLabel:'indicadores',
            description:'Produtos únicos por indicador. O total inclui produtos sem estilista atribuída.',warnings:''},
        stylistReports:reports.filter(report=>report.stylist!=='none')
    };
}

module.exports={buildD36Index,buildComplementIndex,STYLIST_IDS,VOLUME_STYLE_TYPE,SECTIONS,normalizeOrderReportRecords,buildStyleReports,consolidateStylistItems};
