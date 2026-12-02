(function(root, factory) {
    const api = factory(typeof module === 'object' && module.exports ? require('./raio-x') : root.CRMRaioX);
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.CRMAutomaticReportGroups = api;
})(typeof window !== 'undefined' ? window : globalThis, function(raioX) {
    // Highlight only PP SAMPLE and the nearest date in its sentence, never unrelated dates.
    function getHighlightSegments(value) {
        const text=String(value || ''), ranges=[];
        const phrases=/[^;|.!?\n]+[;|.!?\n]?/g;
        for(const phrase of text.matchAll(phrases)) {
            const samples=[...phrase[0].matchAll(/\bPP\s+SAMPLE\b/gi)];
            const dates=[...phrase[0].matchAll(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g)];
            for(const sample of samples) {
                ranges.push([phrase.index+sample.index,phrase.index+sample.index+sample[0].length]);
                const nearby=dates.map(date=>({date,distance:Math.min(Math.abs(date.index-(sample.index+sample[0].length)),Math.abs(sample.index-(date.index+date[0].length)))})).filter(entry=>entry.distance<=40).sort((a,b)=>a.distance-b.distance)[0];
                if(nearby)ranges.push([phrase.index+nearby.date.index,phrase.index+nearby.date.index+nearby.date[0].length]);
            }
        }
        const segments=[];let start=0,active=false;
        for(let i=0;i<=text.length;i++) {
            const highlighted=i<text.length&&ranges.some(([from,to])=>i>=from&&i<to);
            if(highlighted!==active || i===text.length) {if(i>start)segments.push({text:text.slice(start,i),highlight:active});start=i;active=highlighted;}
        }
        return segments;
    }
    function getComplementLines(item) {
        const entries=[...(item.complements || []),...(item.d36 || []).map(entry=>({label:'D36',value:`${entry.sector} - ${entry.date || 'Data não informada'}`,numero:entry.numero}))];
        const multi=new Set([...(item.orders || []),...entries.map(entry=>entry.numero)].filter(Boolean)).size>1;
        const values=new Map();
        for(const entry of entries) {
            const key=JSON.stringify([entry.label,entry.value]);
            if(!values.has(key))values.set(key,{...entry,orders:[]});
            const orders=values.get(key).orders;if(entry.numero&&!orders.includes(entry.numero))orders.push(entry.numero);
        }
        return [...values.values()].map(entry=>`${entry.label}${multi?` (OF ${entry.orders.join(', ')})`:''}: ${entry.value}`);
    }
    function formatForecastLine(entry) {
        const label=entry.kind==='sent'?'env. cliente':entry.kind==='forecast'?'prev.':'previsão';
        return `${entry.sector} ${label}: ${entry.value}${entry.name?` | ${entry.name}`:''}`;
    }
    function getReportCardItems(item) {
        if(!item.forecasts?.length)return [item];
        if(item.consolidated) {
            const cards=[];
            for(let start=0;start<item.forecasts.length;start+=20)cards.push({...item,forecasts:item.forecasts.slice(start,start+20),continuation:start>0,forecastPart:start>0?'continuação':''});
            return cards;
        }
        const cards=[];
        for(let start=0;start<item.forecasts.length;start+=4)cards.push({...item,forecasts:item.forecasts.slice(start,start+4),
            forecastPart:item.forecasts.length>4?`${Math.floor(start/4)+1}/${Math.ceil(item.forecasts.length/4)}`:''});
        return cards;
    }
    function groupReportItems(report) {
        if(report.sections) return report.sections.map(section=>({
            key:section.key,title:`${section.theme} / ${section.title}`,
            items:report.items.filter(item=>item.groupKey===section.key)
        }));
        if (report.type === 'malotes') return ['88','83'].map(sector => ({
            key:sector, title:`Setor ${sector} - Malotes`,
            items:report.items.filter(item => String(item.sector).replace(/^0(?=\d{2}$)/,'') === sector)
        }));
        if (!report.grouping) return [{ key:'all', title:'', items:report.items }];
        const groups = new Map();
        for (const item of report.items) {
            const key = item.groupKey || 'other';
            if (!groups.has(key)) groups.set(key, { key, title:item.groupLabel || key, items:[] });
            groups.get(key).items.push(item);
        }
        return [...groups.values()];
    }
    function formatProductSummary(item) {
        if(!item.consolidated)return item.numero?`OF ${item.numero}`:'';
        return `${item.orderCount} OF(s) • ${item.partsKnown?item.partCount+' parte(s)':item.partCount?item.partCount+' parte(s) identificada(s)':'Partes não informadas'}`;
    }
    function getReportCardHeight(item) { return item.consolidated?248+Math.max(0,(item.forecasts?.length || 0)-4)*9:248; }
    function consolidateStylistItems(items) {
        const groups=new Map();
        for(const item of items) {
            const key=JSON.stringify([item.groupKey,String(item.codigo).trim().toUpperCase()]);
            if(!groups.has(key))groups.set(key,[]);
            groups.get(key).push(item);
        }
        return [...groups.values()].map(rows=>{
            const first=rows[0];
            const orders=[...new Set(rows.map(row=>String(row.numero || '').trim()).filter(Boolean))];
            const partRefs=[...new Set(rows.flatMap(row=>(row.parts || []).map(part=>JSON.stringify([String(row.numero || '').trim(),String(part).trim().toUpperCase()]))))];
            const join=field=>[...new Set(rows.map(row=>row[field]).filter(value=>value!==undefined&&value!==null&&value!==''))].join(' | ');
            const forecasts=[...new Map(rows.flatMap(row=>row.forecasts || []).map(entry=>[JSON.stringify(entry),entry])).values()];
            return {...first,consolidated:true,orders,orderCount:orders.length,partCount:partRefs.length,partsKnown:rows.every(row=>row.parts?.length),
                occurrences:rows,d36:[...new Map(rows.flatMap(row=>row.d36 || []).map(entry=>[JSON.stringify(entry),entry])).values()],complements:[...new Map(rows.flatMap(row=>row.complements || []).map(entry=>[JSON.stringify(entry),entry])).values()],forecasts,reason:join('reason'),sector:join('sector'),sectorLabel:join('sectorLabel'),delivery:join('delivery'),
                movementDate:join('movementDate'),daysInSector:rows.some(row=>row.daysInSector!=null)?Math.max(...rows.filter(row=>row.daysInSector!=null).map(row=>row.daysInSector)):null,
                etiqueta:join('etiqueta'),description:join('description'),styleStatus:join('styleStatus'),customerProgram:join('customerProgram'),
                quantity:rows.reduce((total,row)=>total+(Number(row.quantity)||0),0)};
        });
    }

    function visibleReportItems(items, isCanceledOrder = () => false) {
        const isCanceled = item => raioX.isCanceledStyle(item.styleStatus) || isCanceledOrder(item.numero, item.codigo);
        return items.flatMap(item => {
            if (!item.occurrences?.length) {
                if (isCanceled(item)) return [];
                if (item.numero) return [item];
                const active = entry => !entry.numero || !isCanceledOrder(entry.numero, item.codigo);
                return [{ ...item, complements: item.complements?.filter(active), d36: item.d36?.filter(active) }];
            }
            const active = item.occurrences.filter(row => !isCanceled(row));
            return active.length === item.occurrences.length ? [item] : consolidateStylistItems(active);
        });
    }

    return { consolidateStylistItems,visibleReportItems,getHighlightSegments,getComplementLines,groupReportItems, formatForecastLine, getReportCardItems,formatProductSummary,getReportCardHeight };
});
