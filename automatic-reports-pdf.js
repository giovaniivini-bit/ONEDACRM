const fs = require('node:fs');
const PDFDocument = require('pdfkit');
const { groupReportItems,formatForecastLine,getReportCardItems,formatProductSummary,getReportCardHeight,getComplementLines,getHighlightSegments } = require('./automatic-report-groups');

const STYLIST_CARD_HEIGHT = 248;
const COMPLEMENT_LINE_HEIGHT = 9;

function cardImageHeight(width, stylist) {
    const proportionalHeight=(width-6)*210/297+4;
    return stylist?Math.min(proportionalHeight,110):proportionalHeight;
}

function wrapSegments(paragraphs, doc, width) {
    doc.font('Helvetica').fontSize(7);
    const result=[];
    for(const segments of paragraphs) {
        let line=[],text='';
        const flush=()=>{if(line.length)result.push(line);line=[];text='';};
        for(const segment of segments)for(const character of segment.text) {
            if(character==='\n') {flush();continue;}
            if(text&&doc.widthOfString(text+character)>width)flush();
            const last=line[line.length-1];
            if(last?.highlight===segment.highlight)last.text+=character;
            else line.push({text:character,highlight:segment.highlight});
            text+=character;
        }
        flush();
    }
    return result;
}
function wrapComplementLines(item, doc, width) {
    return wrapSegments(getComplementLines(item).map(getHighlightSegments),doc,width);
}

function prepareStylistForecastCards(item,doc,width) {
    const paragraphs=(item.forecasts || []).map(entry=>[{text:formatForecastLine(entry),highlight:false}]);
    const lines=wrapSegments(paragraphs,doc,width-10).map(runs=>runs.map(run=>run.text).join(''));
    if(!lines.length)return [item];
    const cards=[];
    for(let offset=0;offset<lines.length;offset+=4) {
        cards.push({...item,forecastLines:lines.slice(offset,offset+4),
            continuation:offset>0,forecastPart:offset>0?'continuação':''});
    }
    return cards;
}

function prepareComplementCards(item,report,doc,width) {
    if((report.stylist && item.continuation) || !getComplementLines(item).length)return [item];
    const imageHeight=cardImageHeight(width,report.stylist);
    const start=report.stylist?imageHeight+1+66+(item.forecastLines?.length || 0)*COMPLEMENT_LINE_HEIGHT+4:
        imageHeight+5+44+(report.type==='cores'?40:22)+4;
    const lines=wrapComplementLines(item,doc,width-10),cards=[];
    const heightLimit=report.stylist?STYLIST_CARD_HEIGHT:480;
    let offset=0;
    do {
        const continuation=cards.length>0,top=continuation?imageHeight+22:start;
        const count=Math.max(0,Math.floor((heightLimit-top-8)/COMPLEMENT_LINE_HEIGHT));
        const runs=lines.slice(offset,offset+count);
        cards.push({...item,continuation:item.continuation||continuation,complementContinuation:continuation,
            complementRuns:runs,complementStart:top,measuredHeight:Math.max(getReportCardHeight(item),top+runs.length*COMPLEMENT_LINE_HEIGHT+8)});
        offset+=runs.length;
    } while(offset<lines.length);
    return cards;
}
function planReportPages(report, options={}) {
    const width=841.89, height=595.28, bottom=height-24, gap=8, cardHeight=getReportCardHeight({});
    const cardWidth=(width-48-gap*3)/4;
    const measureDoc=options.measureDoc || new PDFDocument({autoFirstPage:false});
    const heightOf=item=>report.stylist?STYLIST_CARD_HEIGHT:item.measuredHeight || getReportCardHeight(item);
    const pages=[];
    let page, y;
    const nextPage=()=>{page={cards:[],headings:[]};pages.push(page);y=pages.length===1?52:34;};
    nextPage();
    const heading=(title)=>{
        if(title) {page.headings.push({title,y});y+=14;}
    };
    const groups=groupReportItems(report);
    const printableGroups=report.stylist?groups.filter(group=>group.items.length):groups;
    printableGroups.forEach((group,index)=>{
        if(index && (report.sections || report.type==='malotes') && report.items.length) {
            // Each theme starts at the top of its own sheet.
            nextPage();
        }
        if (!group.items.length) {
            if(report.sections || report.type==='malotes') {
                if(y+50>bottom)nextPage();
                heading(group.title);
                (page.emptyTexts ||= []).push({text:'Nenhuma pendência neste subtema.',y});
                y+=28;
            }
            return;
        }
        if(index && report.grouping==='delivery') {
            // Preserve a half sheet of whitespace between dates, including
            // whitespace crossing the page boundary (without blank pages).
            y-=gap;
            let space=(bottom-34)/2;
            while(space>bottom-y) {space-=Math.max(0,bottom-y);nextPage();}
            y+=space;
        } else if(index && !report.sections) y+=18;
        if(y+(group.title?14:0)+cardHeight>bottom) nextPage();
        heading(group.title);
        const cards=group.items.flatMap(item=>report.stylist?prepareStylistForecastCards(item,measureDoc,cardWidth):getReportCardItems(item))
            .flatMap(item=>prepareComplementCards(item,report,measureDoc,cardWidth));
        for(let start=0;start<cards.length;start+=4) {
            const row=cards.slice(start,start+4), rowHeight=Math.max(...row.map(heightOf));
            if(y+rowHeight>bottom) {nextPage();heading(group.title ? `${group.title} (continuação)` : '');}
            row.forEach((item,column)=>page.cards.push({item,x:24+column*(cardWidth+gap),y,width:cardWidth,height:rowHeight}));
            y+=rowHeight+gap;
        }
    });
    return pages;
}

function createPdfRenderer(resolveImage) {
    return async (report, target) => {
        const doc = new PDFDocument({ size:'A4', layout:'landscape', margin:24, autoFirstPage:false, info:{ Title:report.title, Author:'Oneda CRM' } });
        const output = fs.createWriteStream(target);
        let streamError;
        const done = new Promise((resolve,reject) => {
            output.on('finish',resolve);
            const fail=error=>{streamError=error;reject(error);};
            output.on('error',fail); doc.on('error',fail);
        });
        // Attach immediately: file errors may occur while an image request is pending.
        done.catch(()=>{});
        doc.pipe(output);
        const line = (text,x,y,width,size=8,color='#263445',height=24) => {
            doc.font('Helvetica').fontSize(size).fillColor(color).text(String(text || ''),x,y,{width,height,ellipsis:true,lineGap:0});
        };
        try {
        const pages=planReportPages(report,{measureDoc:doc});
        for (const [pageNumber,layout] of pages.entries()) {
            if(streamError) throw streamError;
            const pageItems=layout.cards.map(card=>card.item);
            const images=[];
            for(let i=0;i<pageItems.length;i+=4) {
                images.push(...await Promise.all(pageItems.slice(i,i+4).map(async item=>{
                    try {return item.continuation?null:await resolveImage(item);} catch (_) {return null;}
                })));
                if(streamError) throw streamError;
            }
            doc.addPage();
            const w=doc.page.width;
            const first=pageNumber===0;
            doc.font('Helvetica-Bold').fontSize(10).fillColor('#122234').text(report.title,24,10,{width:w-48,height:12,ellipsis:true});
            line(`Referência: ${report.referenceDay.split('-').reverse().join('/')} | Gerado: ${new Date(report.generatedAt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})} | ${report.volume?.length ?? report.items.length} ${report.countLabel || (report.type==='cores'?'pendências':'produtos')}${report.stylist?` | ${report.uniqueProducts} ${report.items.some(item=>item.consolidated)?'produtos únicos':'produtos/OFs'}`:''} | ${report.items.some(item=>item.consolidated)?'Cards - ':''}Folha ${pageNumber+1} de ${pages.length}`,24,23,w-48,6.5,'#263445',9);
            const top=first?52:34;
            if(first) {
                line(report.description,24,33,w-48,6.5,'#263445',9);
                if(report.warnings) line(report.warnings,24,43,w-48,6,'#a14d00',9);
            }
            if(report.volume) {
                const gap=16, width=(w-48-gap)/2, height=148, rowsPerColumn=Math.ceil(report.volume.length/2);
                report.volume.forEach(({title,total,rows},index)=>{
                    const x=24+Math.floor(index/rowsPerColumn)*(width+gap);
                    const y=top+(index%rowsPerColumn)*(height+gap);
                    doc.roundedRect(x,y,width,height,5).fillAndStroke('#ffffff','#cbd5e1');
                    doc.roundedRect(x,y,width,27,5).fill('#e0f2fe');
                    doc.font('Helvetica-Bold').fontSize(11).fillColor('#075985').text(title,x+12,y+8,{width:width-80,height:15,ellipsis:true});
                    doc.text(String(total),x+width-58,y+8,{width:46,align:'right'});
                    line('Estilista',x+12,y+37,width-100,8);
                    doc.text('Produtos',x+width-137,y+37,{width:56,align:'right'});
                    doc.text('% do total',x+width-63,y+37,{width:51,align:'right'});
                    rows.forEach(({stylist,quantity,percent},row)=>{
                        const rowY=y+57+row*20;
                        doc.moveTo(x+12,rowY-4).lineTo(x+width-12,rowY-4).stroke('#e2e8f0');
                        line(stylist,x+12,rowY,width-145,11);
                        doc.font('Helvetica').fontSize(11).fillColor('#263445').text(String(quantity),x+width-119,rowY,{width:38,align:'right'});
                        doc.text(`${percent}%`,x+width-63,rowY,{width:51,align:'right'});
                    });
                });
                continue;
            }
            if((report.stylist && !layout.cards.length) || (!report.items.length && report.type!=='malotes'&&!report.sections)) { line('Nenhum produto atende aos critérios nesta sincronização.',24,top,w-48,12); continue; }
            for(const section of layout.headings) {
                doc.roundedRect(24,section.y,w-48,12,3).fill('#e0f2fe');
                doc.font('Helvetica-Bold').fontSize(8).fillColor('#075985').text(section.title,30,section.y+2,{width:w-60,height:10,ellipsis:true});
            }
            for(const empty of layout.emptyTexts || []) line(empty.text,30,empty.y,w-60,10,'#64748b');
            layout.cards.forEach(({item,x,y,width:cw,height:ch},i) => {
                const reasonHeight=report.type==='cores'?40:22;
                const imgH=cardImageHeight(cw,report.stylist);
                doc.roundedRect(x,y,cw,ch,5).fillAndStroke('#ffffff','#cbd5e1');
                if(images[i]) {
                    try { doc.image(images[i],x+3,y+3,{fit:[cw-6,imgH-4],align:'center',valign:'center'}); }
                    catch (_) { line('Imagem indisponível',x+5,y+imgH/2,cw-10,9,'#64748b'); }
                } else line(item.continuation?'Detalhes — continuação':'Imagem indisponível',x+5,y+imgH/2,cw-10,9,'#64748b');
                const b=y+imgH+(report.stylist?1:5);
                doc.font('Helvetica-Bold').fontSize(9).fillColor('#075985').text(item.codigo,x+5,b,{width:cw-10,height:12,ellipsis:true});
                const drawComplements=()=>{
                    for(const [index,runs] of (item.complementRuns || []).entries()) {
                        doc.font('Helvetica').fontSize(7);
                        let left=x+5;
                        for(const run of runs) {
                            doc.fillColor(run.highlight?'#b91c1c':'#334155').text(run.text,left,y+item.complementStart+index*COMPLEMENT_LINE_HEIGHT,{lineBreak:false});
                            left+=doc.widthOfString(run.text);
                        }
                    }
                };
                if(item.complementContinuation) {drawComplements();return;}
                if(report.stylist) {
                    const sectors=item.theme==='PEDIDO'?(item.sectorLabel || '').replace(/:\s*(\d+)\s*dias?/g,' $1d').replace(/\s*\|\s*/g,' / '):`${item.sector} - ${item.sectorLabel}`;
                    line(`${formatProductSummary(item)} | ${sectors}${item.forecastPart?` | Prev. ${item.forecastPart}`:''}`,x+5,b+12,cw-10,7,'#334155',9);
                    line(`${item.detailLabel || 'Entrega'}: ${item.delivery || 'Não informada'} | ${item.etiqueta || ''}`,x+5,b+21,cw-10,7,'#334155',9);
                    line(item.theme==='PEDIDO'?`${item.description || ''} | ${item.quantity} peças`:`Prog.: ${item.customerProgram || '—'} | ${item.quantity} peças | ${item.consolidated?'até ':''}${item.daysInSector ?? '—'} dias no setor`,x+5,b+30,cw-10,7,'#334155',9);
                    line(item.theme==='PEDIDO'?`Status: ${item.styleStatus || 'Não informado'}`:`Mov.: ${item.movementDate || 'Não informada'}`,x+5,b+39,cw-10,7,'#334155',9);
                    doc.roundedRect(x+4,b+48,cw-8,18,3).fill('#fff1e6');
                    line(item.reason,x+7,b+49,cw-14,7,'#9a3412',17);
                    doc.font('Helvetica').fontSize(7).fillColor('#075985');
                    (item.forecastLines || []).forEach((value,n)=>{
                        doc.text(value,x+5,b+66+n*COMPLEMENT_LINE_HEIGHT,{lineBreak:false});
                    });
                    drawComplements();
                    return;
                }
                line(`${formatProductSummary(item)?`${formatProductSummary(item)} | `:''}${item.sector} - ${item.sectorLabel}`,x+5,b+13,cw-10,7,'#334155',18);
                line(`${item.detailLabel || 'Entrega'}: ${item.delivery || 'Não informada'} | ${item.etiqueta || ''}`,x+5,b+31,cw-10,7,'#334155',12);
                doc.roundedRect(x+4,b+44,cw-8,reasonHeight,3).fill('#fff1e6');
                line(item.reason,x+7,b+47,cw-14,7,'#9a3412',reasonHeight-4);
                drawComplements();
            });
        }
        if(!report.stylist && report.items.some(item=>item.consolidated&&(item.occurrences.length>1||item.forecasts.length>4))) {
            doc.addPage();
            doc.font('Helvetica-Bold').fontSize(14).fillColor('#122234').text('Detalhamento de OFs e partes',24,24,{width:doc.page.width-48});
            doc.moveDown(.5);
            doc.font('Helvetica').fontSize(8).text('As fotos e os totais estão nos cards por produto. Abaixo, os vínculos originais de cada tema, sem repetir imagens.');
            for(const group of groupReportItems(report)) {
                if(!group.items.some(item=>item.consolidated&&(item.occurrences.length>1||item.forecasts.length>4)))continue;
                doc.moveDown();
                doc.font('Helvetica-Bold').fontSize(10).fillColor('#075985').text(group.title,{width:doc.page.width-48});
                for(const item of group.items) {
                    if(!item.consolidated || (item.occurrences.length<=1&&item.forecasts.length<=4))continue;
                    doc.moveDown(.5);
                    doc.font('Helvetica-Bold').fontSize(9).fillColor('#122234').text(`${item.codigo} — ${formatProductSummary(item)}`,{width:doc.page.width-48});
                    doc.font('Helvetica').fontSize(8).fillColor('#334155');
                    for(const row of item.occurrences) {
                        const details=[`OF ${row.numero || 'Não informada'}`,`Partes: ${row.parts?.join(', ') || 'Não informadas'}`,
                            `Setor: ${row.sector} (${row.sectorLabel || ''})`,row.reason,
                            `${row.detailLabel || 'Entrega'}: ${row.delivery || 'Não informada'}`,row.etiqueta?`Etiqueta: ${row.etiqueta}`:'',
                            row.description,row.styleStatus?`Status: ${row.styleStatus}`:'',row.quantity!=null?`${row.quantity} peças`:'',
                            row.movementDate?`Mov.: ${row.movementDate}`:'',row.daysInSector!=null?`${row.daysInSector} dias no setor`:''
                        ].filter(Boolean).join(' | ');
                        doc.text(details,{width:doc.page.width-48,lineGap:2});
                    }
                    for(const forecast of item.forecasts || [])doc.text(formatForecastLine(forecast),{width:doc.page.width-48,lineGap:2});
                }
            }
        }
        doc.end();
        await done;
        } catch(error) {
            doc.destroy(); output.destroy();
            throw error;
        }
    };
}
module.exports={createPdfRenderer,planReportPages,wrapComplementLines};
