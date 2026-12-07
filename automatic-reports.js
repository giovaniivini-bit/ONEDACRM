const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const prog = require('./prog-feira');
const alerts = require('./alerts-engine');
const {buildCanceledOrderIndex} = require('./raio-x');
const {buildD36Index,buildComplementIndex,STYLIST_IDS,VOLUME_STYLE_TYPE,normalizeOrderReportRecords,buildStyleReports} = require('./stylist-reports');
const {requireReportSlot}=require('./report-schedule');
const REPORT_TYPES=new Set([VOLUME_STYLE_TYPE,'tingimento','entregas','malotes','cores',...STYLIST_IDS.map(id=>`estilista-${id}`)]);

function referenceDay(now) {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(now);
}
function buildReports(records, now = new Date(), sources = {}) {
    const day = referenceDay(now);
    const reference = new Date(`${day}T12:00:00`);
    const orderRecords = normalizeOrderReportRecords(sources.mainRecords);
    const canceled = buildCanceledOrderIndex(orderRecords);
    const mainRecords = orderRecords.filter(row => !canceled(row.op, row.codigo));
    const complements=buildComplementIndex(orderRecords,canceled);
    const sourceRows = prog.normalizeSourceRecords(records);
    const rows = sourceRows.filter(row => !canceled(row.NUMERO, row.CODIGO));
    const d36=buildD36Index(sourceRows,reference,canceled);
    const products = prog.buildProducts(rows, reference);
    const byKey = new Map(products.map(p => [p.key, p]));
    const ting = new Map();
    let missingMovement = 0;
    for (const r of rows) {
        const s = prog.normalizeSector(r.OP);
        if (!['M00', 'M02'].includes(s) || Number(r.TIPO) !== 1 || !(Number(String(r.QTDE_PEND).replace(',', '.')) > 0)) continue;
        if (r.PARTE !== 'TF' || r.FLUXO !== 'D43') continue;
        if (!r.NUMERO || !r.CODIGO) continue;
        const date = prog.parseMovementDate(r.DT_SAIDA, reference);
        const age = date && date <= reference ? prog.calculateDaysInSector(r.DT_SAIDA, reference) : null;
        if (age == null) { missingMovement++; continue; }
        const limit = s === 'M00' ? 5 : 7;
        if (age <= limit) continue;
        const key = `${r.NUMERO}|${String(r.CODIGO).toUpperCase()}`;
        const old = ting.get(key);
        const reason = { sector: s, days: age, limit, date: r.DT_SAIDA };
        if (!old) ting.set(key, { product: byKey.get(key) || {
            key, numero: r.NUMERO, codigo: r.CODIGO, imageCode: r.IMG_PRODUTO || r.CODIGO,
            sector: s, sectorLabel: r.SETOR, delivery: r.FICHA, customerProgram: r.COD_CLIENTE,
            etiqueta: r.ETIQUETA, notes: r.OBS, ting: s
        }, reasons: [reason] });
        else {
            const same = old.reasons.find(x => x.sector === s);
            if (!same) old.reasons.push(reason);
            else if (age > same.days) Object.assign(same, reason);
        }
    }
    const item = (p, reason) => ({
        numero: String(p.numero || ''), codigo: String(p.codigo || ''), imageCode: String(p.imageCode || p.codigo || ''),
        sector: String(p.sector || ''), sectorLabel: String(p.sectorLabel || ''), delivery: String(p.delivery || ''),
        customerProgram: String(p.customerProgram || ''), etiqueta: String(p.etiqueta || ''), notes: String(p.notes || ''),
        ting: String(p.ting || ''), d36:d36(p.numero,p.codigo), complements:complements(p.numero,p.codigo), reason
    });
    const aging = [...ting.values()].flatMap(({ product, reasons }) => reasons.map(r => ({
        ...item(product, `${r.sector}: ${r.days} dias (limite ${r.limit})`),
        groupKey:r.sector, groupLabel:r.sector === 'M00' ? 'M00 - Sem avaliação' : 'M02 - Malha em tingimento',
        movementDays:r.days, movementDate:r.date
    })));
    let missingDelivery = 0;
    const late = [];
    for (const p of products) {
        if (p.sector === '01Z' || !(p.quantity > 0)) continue;
        const date = prog.parseDelivery(p.delivery, reference);
        if (!date) { missingDelivery++; continue; }
        const dateKey = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
        if (dateKey < day) {
            const days = Math.round((Date.UTC(reference.getFullYear(),reference.getMonth(),reference.getDate()) - Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())) / 86400000);
            late.push({ ...item(p, `Entrega ${p.delivery}: ${days} ${days===1?'dia':'dias'} em atraso`),
                groupKey:dateKey, groupLabel:`Entrega ${dateKey.split('-').reverse().join('/')}` });
        }
    }
    const byProduct = (a,b) => a.codigo.localeCompare(b.codigo, 'pt-BR') || a.numero.localeCompare(b.numero);
    aging.sort((a,b) => a.groupKey.localeCompare(b.groupKey) || a.movementDays-b.movementDays || byProduct(a,b));
    late.sort((a,b) => b.groupKey.localeCompare(a.groupKey) || byProduct(a,b));
    // Same operational rule as Alertas, with only the fields needed by that rule.
    const maloteRule = alerts.cloneDefaults().filter(r => r.id === 'malotes-parte-principal');
    const malotes = alerts.evaluateRecords(alerts.buildOperationalAlertRecords(mainRecords,[],{now:reference}),maloteRule,{now:reference})
        .map(a => ({...item({numero:a.op,codigo:a.codigo,sector:a.record.maloteSetor,sectorLabel:a.record.descSetor,etiqueta:a.record.etiqueta},a.message)})).sort(byProduct);
    const cores = alerts.buildForecastAlerts(sources.colorRecords,'colors',now)
        .filter(a => !canceled('', a.codigo))
        .map(a => ({...item({codigo:a.codigo,delivery:a.forecastLabel,sector:'D01',sectorLabel:'Cores'},a.message),
            notes:a.observation, responsible:a.cliente, forecast:a.forecast, detailLabel:'Previsão da cor' }))
        .sort((a,b) => b.forecast.localeCompare(a.forecast) || byProduct(a,b));
    const {volumeReport,stylistReports}=buildStyleReports(orderRecords,products,reference,day,{...sources,d36Records:sourceRows});
    return [
        volumeReport,
        { type:'tingimento', grouping:'sector', title:'Permanência em M00 e M02', description:'M00 acima de 5 dias, depois M02 acima de 7 dias. Em cada setor, da movimentação menos atrasada para a mais atrasada no fluxo TF/D43. Um produto pendente nos dois setores aparece nos dois grupos.', warnings: missingMovement ? `${missingMovement} linhas sem data válida de movimentação não foram classificadas.` : '', items:aging },
        { type:'entregas', grouping:'delivery', title:'Prog Feira - entregas em atraso', description:'Produtos ativos com entrega anterior ao dia de referência, agrupados da data menos atrasada para a mais atrasada. Hoje não é atraso. Datas sem ano seguem a regra do Prog Feira.', warnings: missingDelivery ? `${missingDelivery} produtos sem entrega válida não foram classificados.` : '', items:late },
        { type:'malotes', grouping:'malote-halves', title:'Malotes pendentes', description:'Pedidos com malote nos setores 88/83 e parte principal em 20/26. Setor 88 na metade superior e setor 83 na inferior de cada folha.', warnings:'', items:malotes },
        { type:'cores', title:'Cores - previsões para hoje e em atraso', description:'Mesma regra do alerta de cores: previsão para hoje ou vencida, sem data de recebimento nem envio ao cliente. Cada card representa uma pendência de cor.', warnings:'', items:cores },
        ...stylistReports
    ].map(report => ({ ...report, referenceDay:day }));
}

function createReportStore({ directory, renderPdf, now = () => new Date() }) {
    let running = Promise.resolve();
    let manualTask = null;
    const indexPath = path.join(directory, 'index.json');
    const readIndex = () => {
        if (!fs.existsSync(indexPath)) return [];
        const result = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
        if (!Array.isArray(result)) throw new Error('Índice de relatórios inválido');
        return result;
    };
    const atomic = (file, value) => { const tmp = `${file}.tmp`; fs.writeFileSync(tmp, JSON.stringify(value)); fs.renameSync(tmp,file); };
    const validId = id => typeof id==='string'&&/^[a-f0-9]{32}-/.test(id)&&REPORT_TYPES.has(id.slice(33));
    const enqueue = job => {
        const pending = running.then(job);
        running = pending.catch(() => {});
        return pending;
    };
    const removeJob=ids=>{
        const index=readIndex(),wanted=new Set(ids),found=index.filter(meta=>wanted.has(meta.id));
        const result={deletedIds:[],missingIds:ids.filter(id=>!found.some(meta=>meta.id===id)),failedIds:[]};
        if(!found.length)return result;
        atomic(indexPath,index.map(meta=>wanted.has(meta.id)?{...meta,deletionPending:true}:meta));
        for(const meta of found) {
            try {
                for(const extension of ['pdf','json']) {
                    try {fs.unlinkSync(path.join(directory,`${meta.id}.${extension}`));}
                    catch(error) {if(error.code!=='ENOENT')throw error;}
                }
                result.deletedIds.push(meta.id);
            } catch(error) {result.failedIds.push(meta.id);result.error=error;}
        }
        const deleted=new Set(result.deletedIds);
        atomic(indexPath,index.filter(meta=>!deleted.has(meta.id)).map(meta=>wanted.has(meta.id)?{...meta,deletionPending:true}:meta));
        return result;
    };
    const generateJob=async(records,sourceTimestamp,sources,slot=null)=>{
        if (!Array.isArray(records) || !records.length) throw new Error('Fonte indisponível: relatórios anteriores foram preservados');
        if (!Array.isArray(sources?.mainRecords) || !sources.mainRecords.length || !Array.isArray(sources?.colorRecords) || !Array.isArray(sources?.trimRecords)) throw new Error('Fontes de malotes e cores ou aviamentos indisponíveis: relatórios anteriores foram preservados');
        const generatedAt=slot?new Date(slot.startedAt):now();
        const reports=buildReports(records,generatedAt,sources),batch=crypto.randomBytes(16).toString('hex');
        fs.mkdirSync(directory,{recursive:true});
        const metas=[];
        for(const report of reports) {
            const id=`${batch}-${report.type}`;
            const reportTimestamp=report.type==='malotes'?sources.mainTimestamp:report.type==='cores'?sources.colorTimestamp:sourceTimestamp;
            const snapshot={...report,id,generatedAt:generatedAt.toISOString(),sourceTimestamp:reportTimestamp||sourceTimestamp};
            if(slot)snapshot.scheduleKey=slot.key;
            if(report.stylist || report.volume)snapshot.sourceTimestamps={pedido:sources.mainTimestamp||sourceTimestamp,amostra:sourceTimestamp,cores:sources.colorTimestamp||sourceTimestamp,aviamentos:sources.trimTimestamp||sourceTimestamp};
            const pdf=path.join(directory,`${id}.pdf`);
            await renderPdf(snapshot,`${pdf}.tmp`);
            fs.renameSync(`${pdf}.tmp`,pdf);
            atomic(path.join(directory,`${id}.json`),snapshot);
            metas.push({id,type:report.type,title:report.title,referenceDay:report.referenceDay,generatedAt:snapshot.generatedAt,sourceTimestamp:snapshot.sourceTimestamp,count:report.volume?.length ?? report.items.length,countLabel:report.countLabel,uniqueProducts:report.uniqueProducts,warnings:report.warnings,...(slot?{scheduleKey:slot.key}:{})});
        }
        atomic(indexPath,[...metas,...readIndex()]);
        return metas;
    };
    return {
        list: () => readIndex(),
        read(id) {
            if (!validId(id)) return null;
            const meta = readIndex().find(r => r.id === id);
            return meta && !meta.deletionPending ? { report:JSON.parse(fs.readFileSync(path.join(directory,`${id}.json`),'utf8')), pdf:path.join(directory,`${id}.pdf`) } : null;
        },
        remove(id) {
            return enqueue(() => {
                if (!validId(id)) return false;
                const result=removeJob([id]);
                if(result.error)throw result.error;
                return result.deletedIds.includes(id);
            });
        },
        removeMany(ids) {
            if(!Array.isArray(ids)||!ids.length||ids.length>10000||!ids.every(validId))return Promise.reject(Object.assign(new Error('Selecione uma lista válida de relatórios para excluir.'),{status:400}));
            return enqueue(()=>{const result=removeJob([...new Set(ids)]);delete result.error;return result;});
        },
        generate(records, sourceTimestamp, sources) {
            return enqueue(()=>generateJob(records,sourceTimestamp,sources));
        },
        generateOnDemand(loadSources) {
            // Share simultaneous clicks, but allow a new batch after completion or failure.
            if (manualTask) return manualTask;
            manualTask = enqueue(async () => {
                const { records, sourceTimestamp, sources } = await loadSources();
                return { generatedReports: await generateJob(records, sourceTimestamp, sources) };
            }).finally(() => { manualTask = null; });
            return manualTask;
        },
        async generateScheduled(loadSources) {
            const slot=requireReportSlot(now());
            return enqueue(async()=>{
                if(requireReportSlot(now()).key!==slot.key)throw Object.assign(new Error('O horário agendado já terminou.'),{status:409});
                fs.mkdirSync(directory,{recursive:true});
                const ledgerPath=path.join(directory,'schedule-runs.json');
                const ledger=fs.existsSync(ledgerPath)?JSON.parse(fs.readFileSync(ledgerPath,'utf8')):{};
                if(ledger[slot.key]?.state==='completed'||readIndex().some(meta=>meta.scheduleKey===slot.key)) {
                    ledger[slot.key]={state:'completed',startedAt:ledger[slot.key]?.startedAt||slot.startedAt};atomic(ledgerPath,ledger);
                    return {skipped:true,generatedReports:[],scheduleKey:slot.key};
                }
                ledger[slot.key]={state:'started',startedAt:slot.startedAt};atomic(ledgerPath,ledger);
                try {
                    const {records,sourceTimestamp,sources}=await loadSources();
                    const generatedReports=await generateJob(records,sourceTimestamp,sources,slot);
                    ledger[slot.key]={state:'completed',startedAt:slot.startedAt};atomic(ledgerPath,ledger);
                    return {skipped:false,generatedReports,scheduleKey:slot.key};
                } catch(error) {ledger[slot.key]={state:'failed',startedAt:slot.startedAt};atomic(ledgerPath,ledger);throw error;}
            });
        }
    };
}
module.exports = { referenceDay, buildReports, createReportStore, REPORT_TYPES };
