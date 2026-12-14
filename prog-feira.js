(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.CRMProgFeira = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const FLOW = [
        ['01A', 'Pré-cadastramento/Desenho'],
        ['01B', 'Estilo'],
        ['1B2', 'Aprovação cliente'],
        ['02A', 'Engenharia'],
        ['02E', 'Consumo'],
        ['02M', '02M'],
        ['02B', 'Corte amostras'],
        ['01C', 'Estilo/Desenho/Arte final'],
        ['01E', 'Estamparia de amostras'],
        ['1E2', 'Bordado de amostras'],
        ['02C', 'Costura de amostras'],
        ['01F', 'Peças prontas / Em viabilidade'],
        ['01Z', 'Peças canceladas']
    ].map(([code, label], index) => ({ code, label, order: index + 1 }));

    const FLOW_BY_CODE = new Map(FLOW.map(item => [item.code, item]));
    const TINGIMENTO = {
        M00: { label: 'Sem avaliação', color: '#111827' },
        M01: { label: 'Tingimento OK', color: '#2563eb' },
        M02: { label: 'Malha em tingimento', color: '#ef4444' },
        M03: { label: 'Malha tinta', color: '#facc15' }
    };

    function text(value) {
        return String(value == null ? '' : value).trim();
    }

    function field(record, name) {
        if (!record || typeof record !== 'object') return '';
        if (Object.prototype.hasOwnProperty.call(record, name)) return text(record[name]);
        const target = name.toUpperCase();
        const key = Object.keys(record).find(item => text(item).toUpperCase() === target);
        return key ? text(record[key]) : '';
    }

    function normalizeSector(value) {
        const raw = text(value).toUpperCase().replace(/\s+/g, '');
        if (/^1(?:[,.]0+)?E\+?0?2$/.test(raw) || raw === '100') return '1E2';
        return raw;
    }

    function getKey(record) {
        return `${field(record, 'NUMERO')}|${field(record, 'CODIGO').toUpperCase()}`;
    }

    function parseDelivery(value, now = new Date()) {
        const raw = text(value);
        const match = raw.match(/^(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?$/);
        if (!match) return null;
        const day = Number(match[1]);
        const month = Number(match[2]);
        let year = match[3] ? Number(match[3]) : now.getFullYear();
        if (year < 100) year += 2000;
        let date = new Date(year, month - 1, day, 12, 0, 0);
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
        if (!match[3]) {
            const halfYearMs = 183 * 24 * 60 * 60 * 1000;
            const distance = date.getTime() - now.getTime();
            if (distance < -halfYearMs) date = new Date(year + 1, month - 1, day, 12, 0, 0);
            else if (distance > halfYearMs) date = new Date(year - 1, month - 1, day, 12, 0, 0);
        }
        return date;
    }

    function parseMovementDate(value, now = new Date()) {
        const raw = text(value);
        let day;
        let month;
        let year;
        let match = raw.match(/^(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?$/);
        if (match) {
            day = Number(match[1]);
            month = Number(match[2]);
            year = match[3] ? Number(match[3]) : now.getFullYear();
        } else {
            match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
            if (!match) return null;
            year = Number(match[1]);
            month = Number(match[2]);
            day = Number(match[3]);
        }
        if (year < 100) year += 2000;
        let date = new Date(year, month - 1, day, 12, 0, 0);
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
        return date;
    }

    function calculateDaysInSector(value, now = new Date()) {
        const movement = parseMovementDate(value, now);
        if (!movement || Number.isNaN(now?.getTime?.())) return null;
        const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        const movementUtc = Date.UTC(movement.getFullYear(), movement.getMonth(), movement.getDate());
        return Math.max(0, Math.floor((todayUtc - movementUtc) / 86400000));
    }

    const PARALLEL_COST_STATES = { DES: 'Desenvolvimento', PCO: 'Preço costura', ENG: 'Engenharia', CTO: 'Custo', FIM: 'Finalizado' };
    const PARALLEL_FLOWS = [
        { part: 'D6', flow: 'D35', label: 'Custos', pending: ['DES', 'PCO', 'ENG', 'CTO'] },
        { part: 'TF', flow: 'D43', label: 'Tingimento', pending: ['M00', 'M02'] },
        { part: 'AV', flow: 'D47', label: 'Aviamento', pending: ['X01'] },
        { part: 'CO', flow: 'D41', label: 'Cor', pending: ['D01'] }
    ];

    const COST_FLOW = Object.entries(PARALLEL_COST_STATES).map(([code,label], index) => ({ code, label, order: index + 1 }));
    const COST_SAMPLE_COLORS = {
        '01A':'late', '01B':'late', '1B2':'late', '02A':'late', '02E':'late', '02M':'late',
        '01C':'ready', '01E':'ready', '1E2':'ready', '02C':'ready', '01F':'ready'
    };
    const FIM_PERIODS = Object.freeze(['60', '90', '120', '180', 'all']);
    const COST_BY_CODE = new Map(COST_FLOW.map(step => [step.code, step]));

    function sourceField(record, name) {
        const normalize = value => text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ _]/g, '').toUpperCase();
        const key = Object.keys(record || {}).find(key => normalize(key) === normalize(name));
        return key == null ? '' : text(record[key]);
    }

    function buildTrimPendingIndex(records) {
        const index=new Map();
        for(const row of Array.isArray(records)?records:[]) {
            const code=sourceField(row,'PRODUTO').trim().toUpperCase();
            if(!code)continue;
            // Same pending approval criterion used by Aviamentos Pendentes.
            const approved=sourceField(row,'DATA APROVADO');
            if(approved&&!/^[-—–]+$/.test(approved))continue;
            const item={supplier:sourceField(row,'FORNECEDOR'),description:sourceField(row,'DESCRIÇÃO'),
                requested:sourceField(row,'SOLICITADO'),forecast:sourceField(row,'PREVISÃO')};
            if(!index.has(code))index.set(code,[]);
            index.get(code).push(item);
        }
        return index;
    }

    function filterByTrimForecast(products,index,selection='all') {
        if(!['with','without'].includes(selection) || !(index instanceof Map))return products;
        const filled=value=>{
            const text=String(value ?? '').trim();
            const normalized=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
            return Boolean(text&&!/^[-—–]+$/.test(text)&&!text.startsWith('#')&&!/^(?:NAO INFORMAD[OA]|SEM PREVISAO)$/.test(normalized));
        };
        return products.filter(product=>{
            const rows=index.get(String(product.codigo || '').trim().toUpperCase()) || [];
            const hasForecast=rows.some(row=>filled(row.forecast));
            return selection==='with'?hasForecast:!hasForecast;
        });
    }

    function normalizeSourceRecords(records) {
        return (Array.isArray(records) ? records : []).map(record => {
            // Only the raw ERP export has Parte/Fluxo without the canonical TIPO.
            if (field(record, 'TIPO') || !sourceField(record, 'Fluxo') || !sourceField(record, 'Parte')) return record;
            const read = name => sourceField(record, name);
            return {
                NUMERO: read('Número'), CODIGO: read('Código'), IMG_PRODUTO: read('Código'),
                PARTE: read('Parte').toUpperCase(), FLUXO: read('Fluxo').toUpperCase(),
                OP: normalizeSector(read('Setor')), SETOR: read('Desc Setor'),
                ORDEM: read('Ord Setor'), DT_SAIDA: read('Data Saída'), TIPO: '1',
                ETIQUETA: read('Etiqueta'), QTDE_PEND: read('Qtde Pend'), COR: read('Cor'), TAMANHO: read('Tamanho'),
                COMP1: read('Comp1'), COMP2: read('Comp2'),
                ESTAMPAS: [read('Comp1'), read('Comp2')].filter(Boolean).join(' • '),
                OBS: [read('Obs'), read('Observação OF2')].filter(Boolean).join(' • '),
                FICHA: read('Ficha'), COD_CLIENTE: read('Descrição2')
            };
        });
    }

    function quantityOf(record) {
        return Math.max(0, Number(field(record, 'QTDE_PEND').replace(',', '.')) || 0);
    }

    function buildParallelProducts(records, now, costs = false) {
        const byProduct = new Map();
        for (const record of records) {
            if (!field(record, 'NUMERO') || !field(record, 'CODIGO')) continue;
            const key = getKey(record);
            if (!byProduct.has(key)) byProduct.set(key, []);
            byProduct.get(key).push(record);
        }
        const canonical = [];
        const complements = new Map();
        for (const [key, rows] of byProduct) {
            const sectorOf = row => normalizeSector(field(row, 'OP'));
            const bySector = costs ? COST_BY_CODE : FLOW_BY_CODE;
            const main = rows.filter(row => {
                const sector = sectorOf(row);
                if (costs) return field(row, 'PARTE') === 'D6' && field(row, 'FLUXO') === 'D35' &&
                    field(row, 'TIPO') === '1' && bySector.has(sector) && (sector === 'FIM' || quantityOf(row) > 0);
                return field(row, 'PARTE') === 'FE' && field(row, 'FLUXO') === 'D36' &&
                    quantityOf(row) > 0 && bySector.has(sector) && sector !== '01Z';
            }).sort((a,b) => bySector.get(sectorOf(a)).order - bySector.get(sectorOf(b)).order);
            if (!main.length) continue;
            const primary = { ...main[0] };
            let costDetails = {};
            if (costs) {
                const samples = rows.filter(row => field(row, 'PARTE') === 'FE' && field(row, 'FLUXO') === 'D36' &&
                    field(row, 'TIPO') === '1' && sectorOf(row) !== '01Z');
                const sample = samples.filter(row => FLOW_BY_CODE.has(sectorOf(row)))
                    .sort((a,b) => Number(quantityOf(b)>0) - Number(quantityOf(a)>0) ||
                        FLOW_BY_CODE.get(sectorOf(a)).order - FLOW_BY_CODE.get(sectorOf(b)).order)[0];
                const sampleSector = sectorOf(sample);
                const sampleMovement = field(sample, 'DT_SAIDA');
                const observations = name => [...new Set(rows.filter(row => field(row, 'TIPO') === '1')
                    .map(row => sourceField(row, name)).filter(value => value && !/^[-—–]+$/.test(value)))];
                costDetails = {
                    sampleSector, sampleDays: calculateDaysInSector(sampleMovement, now),
                    sampleTone: COST_SAMPLE_COLORS[sampleSector] || 'unknown',
                    comp1: observations('COMP1'), comp2: observations('COMP2')
                };
                for (const name of ['FICHA','COD_CLIENTE','ETIQUETA','OBS','ESTAMPAS','IMG_PRODUTO']) {
                    if (!field(primary,name)) primary[name] = field(samples[0],name);
                }
                primary.SETOR = field(primary,'SETOR') || bySector.get(sectorOf(primary)).label;
                primary.ORDEM = bySector.get(sectorOf(primary)).order;
            }
            const dimensions = new Map();
            main.forEach(row => {
                const dimension = JSON.stringify([field(row, 'COR'), field(row, 'TAMANHO')]);
                dimensions.set(dimension, Math.max(dimensions.get(dimension) || 0, quantityOf(row)));
            });
            const pending = [];
            const parallelSectors = {};
            const missing = [];
            let ting = '';
            let tingDays = null;
            let tingEntryDate = '';
            let costSector = '';
            for (const spec of PARALLEL_FLOWS) {
                const parallel = costs && spec.flow === 'D35' ? main : rows.filter(row => field(row, 'PARTE') === spec.part && field(row, 'FLUXO') === spec.flow);
                if (!parallel.length) missing.push(spec.label);
                const states = [...new Set(parallel.map(row => normalizeSector(field(row, 'OP'))).filter(Boolean))];
                parallelSectors[spec.part] = states;
                const pendingStates = states.filter(state => spec.pending.includes(state) && parallel.some(row => normalizeSector(field(row, 'OP')) === state && quantityOf(row) > 0));
                if (spec.part === 'TF') {
                    ting = pendingStates[0] || states[0] || '';
                    const days = parallel.filter(row => ting && normalizeSector(field(row, 'OP')) === ting).map(row => calculateDaysInSector(field(row, 'DT_SAIDA'), now)).filter(value => value != null);
                    tingDays = days.length ? Math.max(...days) : null;
                    const dates = parallel.filter(row => ting && normalizeSector(field(row, 'OP')) === ting).map(row => parseMovementDate(field(row, 'DT_SAIDA'), now)).filter(Boolean).sort((a,b)=>a-b);
                    tingEntryDate = dates.length ? dates[0].toLocaleDateString('pt-BR') : '';
                }
                if (spec.part === 'D6') costSector = states.join(' / ');
                pendingStates.forEach(state => {
                    const row = parallel.find(row => normalizeSector(field(row, 'OP')) === state);
                    pending.push({ flow: spec.flow, part: spec.part, label: spec.label, sector: state, description: field(row, 'SETOR'), date: field(row, 'DT_SAIDA'), days: calculateDaysInSector(field(row, 'DT_SAIDA'), now) });
                });
            }
            canonical.push({ ...primary, PARTE: '', FLUXO: '', QTDE_PEND: String([...dimensions.values()].reduce((a,b) => a+b, 0)), SETOR_TING: ting, SETOR_FLUXO_EM: costSector });
            complements.set(key, { ...costDetails, pending, missing, ting, tingDays, tingEntryDate, parallelSectors, labels: [...new Set([...main, primary].map(row => normalizeLabel(field(row, 'ETIQUETA'))).filter(Boolean))], mainSectors: [...new Set(main.map(row => normalizeSector(field(row, 'OP'))))] });
        }
        return buildProducts(canonical, now).map(product => {
            const parallel = complements.get(product.key);
            return { ...product, ...(costs ? {
                sampleSector: parallel.sampleSector, sampleDays: parallel.sampleDays,
                sampleTone: parallel.sampleTone, comp1: parallel.comp1, comp2: parallel.comp2
            } : {}), parallelPending: parallel.pending, labels: parallel.labels, parallelSectors: parallel.parallelSectors, missingParallel: parallel.missing, mainSectors: parallel.mainSectors, ting: parallel.ting, tingDays: parallel.tingDays, tingEntryDate: parallel.tingEntryDate,
                tingInfo: TINGIMENTO[parallel.ting] || { label: 'Não informado', color: '#64748b' },
                isDes: parallel.pending.some(item => item.part === 'D6' && item.sector === 'DES'), sourceFormat: 'parallel' };
        });
    }

    function filterCostFimPeriod(products, period = '60') {
        if (period === 'all') return products;
        const limit = FIM_PERIODS.includes(period) ? Number(period) : 60;
        return products.filter(product => product.sector !== 'FIM' ||
            (Number.isFinite(product.daysInSector) && product.daysInSector <= limit));
    }

    function buildCostProducts(records, now = new Date()) {
        return buildParallelProducts(normalizeSourceRecords(records), now, true);
    }

    function buildProducts(records, now = new Date()) {
        const rows = normalizeSourceRecords(Array.isArray(records) ? records.filter(Boolean) : []);
        if (rows.some(row => field(row, 'PARTE') && field(row, 'FLUXO'))) return buildParallelProducts(rows, now);
        const current = new Map();
        const groups = new Map();
        const history = new Map();

        rows.forEach(record => {
            const key = getKey(record);
            const code = field(record, 'CODIGO');
            if (!code || key === '|') return;
            const type = Number(field(record, 'TIPO'));
            if (type === 1) current.set(key, record);
            else if (type === 2) groups.set(key, field(record, 'ORDEM'));
            else if (type === 3) {
                if (!history.has(key)) history.set(key, []);
                history.get(key).push({
                    sector: normalizeSector(field(record, 'OP')),
                    label: field(record, 'SETOR'),
                    date: field(record, 'DT_SAIDA'),
                    pending: Number(field(record, 'QTDE_PEND')) > 0
                });
            }
        });

        return Array.from(current.entries()).map(([key, record]) => {
            const sector = normalizeSector(field(record, 'OP'));
            const deliveryRaw = field(record, 'FICHA');
            const deliveryDate = parseDelivery(deliveryRaw, now);
            const deliverySort = deliveryDate ? deliveryDate.getTime() : Number.MAX_SAFE_INTEGER;
            const ting = normalizeSector(field(record, 'SETOR_TING')) || 'M00';
            const flowInfo = FLOW_BY_CODE.get(sector);
            const itemHistory = (history.get(key) || []).sort((a, b) => {
                return (FLOW_BY_CODE.get(a.sector)?.order || 999) - (FLOW_BY_CODE.get(b.sector)?.order || 999);
            });
            const movementDate = field(record, 'DT_SAIDA');
            return {
                key,
                numero: field(record, 'NUMERO'),
                codigo: field(record, 'CODIGO'),
                imageCode: field(record, 'IMG_PRODUTO') || field(record, 'CODIGO'),
                sector,
                sectorLabel: field(record, 'SETOR') || flowInfo?.label || sector,
                sectorOrder: flowInfo?.order || Number(field(record, 'ORDEM')) || 999,
                movementDate,
                daysInSector: calculateDaysInSector(movementDate, now),
                delivery: deliveryRaw,
                deliverySort,
                isDes: field(record, 'SETOR_FLUXO_EM').toUpperCase() === 'DES',
                costSector: field(record, 'SETOR_FLUXO_EM').toUpperCase(),
                ting,
                tingInfo: TINGIMENTO[ting] || { label: ting || 'Não informado', color: '#64748b' },
                program: groups.get(key) || '',
                customerProgram: normalizeProgram(field(record, 'COD_CLIENTE') || field(record, 'COD CLIENTE')),
                etiqueta: normalizeLabel(field(record, 'ETIQUETA')),
                prints: field(record, 'ESTAMPAS'),
                notes: field(record, 'OBS'),
                quantity: Number(field(record, 'QTDE_PEND')) || 0,
                history: itemHistory,
                raw: record
            };
        }).sort((a, b) => a.sectorOrder - b.sectorOrder || a.deliverySort - b.deliverySort || a.codigo.localeCompare(b.codigo, 'pt-BR'));
    }

    function normalizeProgram(value) {
        return String(value ?? '').trim().toUpperCase();
    }

    function deliveryKey(product,now=new Date()) {
        const date=parseDelivery(product?.delivery,now);
        return date?`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`:'';
    }
    function deliveryLabel(key) { return key?key.split('-').reverse().join('/'):'SEM DATA'; }
    function getDeliveryOptions(products,selected=[],now=new Date()) {
        const counts=new Map([['',0],...selected.map(key=>[key,0])]);
        for(const product of products||[]) {
            const key=deliveryKey(product,now);
            counts.set(key,(counts.get(key)||0)+1);
        }
        return [...counts].map(([value,count])=>({value,count,label:deliveryLabel(value)}))
            .sort((a,b)=>a.value&&b.value?a.value.localeCompare(b.value):a.value?-1:b.value?1:0);
    }
    function filterByDeliveries(products,selected=[],now=new Date()) {
        return (products||[]).filter(product=>!selected.length||selected.includes(deliveryKey(product,now)));
    }

    function getProgramOptions(products, selected = []) {
        const counts = new Map([['', 0], ...selected.map(value => [normalizeProgram(value), 0])]);
        (products || []).forEach(product => {
            const value = normalizeProgram(product.customerProgram);
            counts.set(value, (counts.get(value) || 0) + 1);
        });
        return Array.from(counts, ([value, count]) => ({ value, count }))
            .sort((a, b) => a.value === '' ? 1 : b.value === '' ? -1 : a.value.localeCompare(b.value, 'pt-BR', { numeric: true }));
    }

    function filterByPrograms(products, selected = [], available = true) {
        const values = new Set(selected.map(normalizeProgram));
        return (products || []).filter(product => !available || !values.size || values.has(normalizeProgram(product.customerProgram)));
    }

    function normalizeLabel(value) { return text(value).toUpperCase(); }

    function labelValues(product) {
        const labels = product.labels || [product.etiqueta];
        return [...new Set(labels.map(normalizeLabel).filter(Boolean))];
    }

    function getLabelOptions(products, selected = []) {
        const counts = new Map(selected.map(value => [normalizeLabel(value), 0]));
        (products || []).forEach(product => {
            const labels = labelValues(product);
            (labels.length ? labels : ['']).forEach(label => counts.set(label, (counts.get(label) || 0) + 1));
        });
        return [...counts].map(([value,count]) => ({value,count})).sort((a,b) => a.value === '' ? 1 : b.value === '' ? -1 : a.value.localeCompare(b.value,'pt-BR',{numeric:true}));
    }

    function getLabelGroups(products = []) {
        const groups = new Map();
        products.forEach((product, index) => {
            const labels = labelValues(product);
            const identity = product.key || (product.numero && product.codigo ? JSON.stringify([product.numero,product.codigo]) : index);
            (labels.length ? labels : ['']).forEach(label => {
                const prefix = label.slice(0,2);
                if (!groups.has(prefix)) groups.set(prefix,{ products:new Set(), labels:new Set() });
                groups.get(prefix).products.add(identity);
                if (label) groups.get(prefix).labels.add(label);
            });
        });
        return [...groups].map(([prefix,group]) => ({ prefix, count:group.products.size,
            labels:[...group.labels].sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true})) }))
            .sort((a,b)=>a.prefix === '' ? 1 : b.prefix === '' ? -1 : a.prefix.localeCompare(b.prefix,'pt-BR',{numeric:true}));
    }

    function filterByLabels(products, selected = [], available = true) {
        const values = new Set(selected.map(normalizeLabel));
        return (products || []).filter(product => {
            if (!available || !values.size) return true;
            const labels = labelValues(product);
            return labels.length ? labels.some(label => values.has(label)) : values.has('');
        });
    }

    const PARALLEL_FILTERS = {
        color: { part: 'CO', label: 'Setores cor', states: { D01: 'Cor pendente', D02: 'Cor desenvolvida' } },
        ting: { part: 'TF', label: 'Setores ting. caseiro', states: Object.fromEntries(Object.entries(TINGIMENTO).map(([code,info]) => [code,info.label])) },
        cost: { part: 'D6', label: 'Setores custo', states: PARALLEL_COST_STATES }
    };

    function parallelSectorValues(product, kind) {
        const spec = PARALLEL_FILTERS[kind];
        if (!spec) return [];
        if (product.parallelSectors) return (product.parallelSectors[spec.part] || []).filter(Boolean);
        if (kind === 'ting') return product.ting ? [product.ting] : [];
        if (kind === 'cost') return text(product.costSector).split(' / ').filter(Boolean);
        return [];
    }

    function filterByParallelSectors(products, filters = {}) {
        return (products || []).filter(product => Object.keys(PARALLEL_FILTERS).every(kind => {
            const selected = filters[kind] || 'all';
            const states = parallelSectorValues(product, kind);
            return selected === 'all' || (selected === 'unknown' ? !states.length : states.includes(selected));
        }));
    }

    function getParallelFilterOptions(products, kind, selected = 'all') {
        const spec = PARALLEL_FILTERS[kind];
        if (!spec) return [];
        const codes = new Set([...Object.keys(spec.states), ...(products || []).flatMap(product => parallelSectorValues(product, kind))]);
        if (!['all','unknown'].includes(selected)) codes.add(selected);
        return [...codes].map(value => ({ value, label: spec.states[value] || value,
            count: (products || []).filter(product => parallelSectorValues(product,kind).includes(value)).length }));
    }

    function getSectorDistribution(products = [], flow = FLOW) {
        const groups = groupBySector(products);
        const counts = new Map(groups.map(group => [group.sector, group.items.length]));
        const sectors = [...flow, ...groups.filter(group => !flow.some(step => step.code === group.sector)).map(group => ({ code: group.sector, label: group.label }))];
        const total = products.length;
        return sectors.map(sector => ({ ...sector, count: counts.get(sector.code) || 0,
            percent: total ? (counts.get(sector.code) || 0) * 100 / total : 0 }));
    }

    function normalizeSectorSelection(selected = []) {
        const values = Array.isArray(selected) ? selected : [selected];
        return [...new Set(values.map(normalizeSector).filter(value => value && value !== 'ALL'))];
    }

    function toggleSectorSelection(selected, sector) {
        const current = normalizeSectorSelection(selected);
        const value = normalizeSector(sector);
        if (!value || value === 'ALL') return [];
        return current.includes(value) ? current.filter(item => item !== value) : [...current, value];
    }

    function filterBySectors(products, selected = []) {
        const values = new Set(normalizeSectorSelection(selected));
        return (products || []).filter(product => !values.size || values.has(normalizeSector(product.sector)));
    }

    function groupBySector(products) {
        const groups = new Map();
        (products || []).forEach(product => {
            if (!groups.has(product.sector)) groups.set(product.sector, []);
            groups.get(product.sector).push(product);
        });
        return Array.from(groups.entries()).map(([sector, items]) => ({
            sector,
            label: FLOW_BY_CODE.get(sector)?.label || items[0]?.sectorLabel || sector,
            order: FLOW_BY_CODE.get(sector)?.order || items[0]?.sectorOrder || 999,
            items
        })).sort((a, b) => a.order - b.order);
    }

    return { COST_FLOW, FIM_PERIODS, buildCostProducts, filterCostFimPeriod, filterByTrimForecast,buildTrimPendingIndex,deliveryKey,deliveryLabel,getDeliveryOptions,filterByDeliveries,getLabelGroups, normalizeLabel, labelValues, getLabelOptions, filterByLabels, PARALLEL_FILTERS, filterByParallelSectors, getParallelFilterOptions, normalizeSourceRecords, sourceField, getSectorDistribution, normalizeSectorSelection, toggleSectorSelection, filterBySectors, normalizeProgram, getProgramOptions, filterByPrograms, FLOW, TINGIMENTO, normalizeSector, parseDelivery, parseMovementDate, calculateDaysInSector, buildProducts, groupBySector };
});
