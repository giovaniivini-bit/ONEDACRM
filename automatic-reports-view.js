(function(root) {
    root.CRMAutomaticReportsView = { render(container, { reports, selected, loading, error, escape: esc, image, isCanceledOrder, choose, refresh, remove, deleting,selection=[],toggle,selectAll,removeSelected,removeAll,generate,generating=false }) {
        const busy = deleting || generating;
        if (selected && !selected.volume) {
            const items = root.CRMAutomaticReportGroups.visibleReportItems(selected.items, isCanceledOrder);
            const uniqueProducts = new Set(items.map(item =>
                item.consolidated ? String(item.codigo || '').trim().toUpperCase() : JSON.stringify([item.numero, item.codigo])
            )).size;
            selected = { ...selected, items, uniqueProducts };
        }
        const renderVolume = metrics => `<div class="automatic-report-volume">${metrics.map(({title,total,rows}) =>
            `<section class="table-card automatic-report-volume-metric">
                <h3>${esc(title)} <strong>${total}</strong></h3>
                <table aria-label="${esc(title)}"><thead><tr><th scope="col">Estilista</th><th scope="col">Produtos</th><th scope="col">% do total</th></tr></thead>
                    <tbody>${rows.map(({stylist,quantity,percent})=>`<tr><th scope="row">${esc(stylist)}</th><td>${quantity}</td><td>${percent}%</td></tr>`).join('')}</tbody>
                </table>
            </section>`).join('')}</div>`;
        const date = value => new Date(value).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'});
        container.innerHTML = `<section class="automatic-reports-view">
            <div class="module-view-header"><h2>Relatórios automáticos</h2><p>Use Gerar relatórios para criar relatórios gerais e pendências por estilista. As versões ficam disponíveis no histórico para consulta dos cards e do PDF.</p><div class="automatic-report-actions"><button type="button" class="exec-action-btn" data-reports-generate ${busy||loading?'disabled':''}>${generating?'Gerando relatórios...':'Gerar relatórios'}</button> <button type="button" class="exec-action-btn" data-reports-refresh ${busy?'disabled':''}>Atualizar lista</button></div></div>
            ${generating ? '<p role="status">Gerando relatórios com as fontes atualizadas. Aguarde a conclusão.</p>' : ''}
            ${loading ? '<p role="status">Carregando relatórios...</p>' : ''}
            ${error ? `<p class="badge badge-rose" role="alert">${esc(error)}</p>` : ''}
            <div class="automatic-reports-history table-card"><h3>Histórico de relatórios</h3>
                ${reports.length?`<div class="automatic-report-bulk"><label><input type="checkbox" data-reports-select-all ${selection.length===reports.length?'checked':''} ${busy||loading?'disabled':''}> Selecionar todos</label><span role="status">${selection.length} selecionado(s)</span><button type="button" class="automatic-report-delete" data-reports-delete-selected ${!selection.length||busy||loading?'disabled':''}>Excluir selecionados (${selection.length})</button><button type="button" class="automatic-report-delete" data-reports-delete-all ${busy||loading?'disabled':''}>Excluir todos os PDFs (${reports.length})</button></div>`:''}
                ${reports.length ? reports.map((r,i) => `<div class="automatic-report-row"><label class="automatic-report-checkbox"><input type="checkbox" data-report-select="${i}" ${selection.includes(r.id)?'checked':''} ${busy||loading?'disabled':''} aria-label="Selecionar ${esc(r.title)} de ${esc(date(r.generatedAt))}"></label><button type="button" class="automatic-report-entry ${selected?.id===r.id?'selected':''}" data-report-index="${i}" ${r.deletionPending||busy?'disabled':''}><strong>${esc(r.title)}</strong>${r.deletionPending?'<span>Exclusão pendente</span>':''}<span>${esc(date(r.generatedAt))} • ${r.count} ${esc(r.countLabel || (r.type==='cores'?'pendências':'produtos'))} • Referência ${esc(r.referenceDay.split('-').reverse().join('/'))}</span></button><button type="button" class="automatic-report-delete" data-report-delete="${i}" ${busy?'disabled':''} aria-label="Excluir relatório ${esc(r.title)} de ${esc(date(r.generatedAt))}">${r.deletionPending?'Tentar exclusão':'Excluir PDF'}</button></div>`).join('') : '<p>Nenhum relatório salvo. Clique em Gerar relatórios para criar a primeira versão.</p>'}
            </div>
            ${selected ? `<article class="automatic-report-detail">
                <div class="table-card automatic-report-intro"><h2>${esc(selected.title)}</h2><p>${esc(selected.description)}</p><p>Referência: ${esc(selected.referenceDay.split('-').reverse().join('/'))} • Gerado em ${esc(date(selected.generatedAt))} • Fonte sincronizada em ${esc(date(selected.sourceTimestamp))} • ${selected.volume?.length ?? selected.items.length} ${esc(selected.countLabel || (selected.type==='cores'?'pendências':'produtos'))}${selected.stylist?` • ${selected.uniqueProducts} ${selected.items.some(item=>item.consolidated)?'produtos únicos':'produtos/OFs'}`:''}</p>${selected.warnings?`<p class="badge badge-amber">${esc(selected.warnings)}</p>`:''}<a class="btn btn-primary" href="/api/automatic-reports?id=${encodeURIComponent(selected.id)}&format=pdf" target="_blank" rel="noopener">Abrir PDF gerado</a></div>
                ${selected.sourceTimestamps?`<p class="automatic-report-sources">PEDIDO: ${esc(date(selected.sourceTimestamps.pedido))} • AMOSTRA: ${esc(date(selected.sourceTimestamps.amostra))}${selected.sourceTimestamps.cores?` • CORES: ${esc(date(selected.sourceTimestamps.cores))}`:''}${selected.sourceTimestamps.aviamentos?` • AVIAMENTOS: ${esc(date(selected.sourceTimestamps.aviamentos))}`:''}</p>`:''}
                ${selected.volume ? renderVolume(selected.volume) : selected.items.length || selected.sections ? root.CRMAutomaticReportGroups.groupReportItems(selected).map(group => `<section class="automatic-report-group ${selected.grouping==='delivery'?'automatic-report-date-group':''}">${group.title?`<h3>${esc(group.title)} <small>${group.items.length} produtos</small></h3>`:''}<div class="automatic-report-cards">${group.items.flatMap(root.CRMAutomaticReportGroups.getReportCardItems).map(item => {
                    const img=image(item.imageCode,item.numero);
                    const photoFallback = img.proxyUrl && !img.proxyUrl.startsWith('data:') ? img.proxyUrl : '';
                    const photo = item.continuation ? 'Detalhes — continuação' : img.hasImage && img.thumbUrl && !img.thumbUrl.startsWith('data:')
                        ? `<button type="button" class="automatic-report-image" aria-label="Ampliar imagem de ${esc(item.codigo)}" data-report-image data-report-large="${esc(img.largeUrl || img.thumbUrl)}" data-report-large-fallback="${esc(img.largeFallbackUrl || photoFallback)}" data-report-number="${esc(item.numero || '')}"><img src="${esc(img.thumbUrl)}" data-report-fallback="${esc(photoFallback)}" alt="${esc(item.codigo)}" loading="lazy"></button>`
                        : '<span>Imagem indisponível</span>';
                    const hasForecasts=Boolean(selected.stylist&&item.forecasts?.length);
                    const complements=root.CRMAutomaticReportGroups.getComplementLines(item);
                    const complementHtml=complements.length?`<div class="automatic-report-complements">${complements.map(value=>`<p>${root.CRMAutomaticReportGroups.getHighlightSegments(value).map(segment=>segment.highlight?`<span class="automatic-report-pp-highlight">${esc(segment.text)}</span>`:esc(segment.text)).join('')}</p>`).join('')}</div>`:'';
                    const compactBody=hasForecasts?`<div class="prog-feira-card-body"><strong class="automatic-report-reason" title="${esc(item.reason)}">${esc(item.reason)}</strong><p title="${esc(item.sectorLabel)}">Setor: ${esc(item.sector)} • ${esc(item.sectorLabel)}</p><p>${esc(item.detailLabel||'Entrega')}: ${esc(item.delivery||'Não informada')} • ${esc(item.etiqueta||'')}</p>${item.theme==='PEDIDO'?`<p title="${esc(item.description)}">${esc(item.description||'')} • ${item.quantity} peças</p><p title="${esc(item.styleStatus)}">Status: ${esc(item.styleStatus||'Não informado')}</p>`:`<p>Prog.: ${esc(item.customerProgram||'—')} • ${item.quantity} peças • ${item.consolidated?'até ':''}${item.daysInSector??'—'} dias no setor</p><p>Mov.: ${esc(item.movementDate||'Não informada')}</p>`}<div class="automatic-report-forecasts">${item.forecasts.map(entry=>`<p title="${esc(root.CRMAutomaticReportGroups.formatForecastLine(entry))}">${esc(root.CRMAutomaticReportGroups.formatForecastLine(entry))}</p>`).join('')}</div></div>`:'';
                    return `<article class="prog-feira-card ${hasForecasts?'automatic-report-forecast-card':''} ${item.consolidated?'automatic-report-consolidated':''} ${complements.length?'automatic-report-card-with-complements':''}"><div class="prog-feira-card-top"><strong>${esc(item.codigo)}</strong>${item.numero?`<span title="${esc((item.orders || [item.numero]).join(', '))}">${esc(root.CRMAutomaticReportGroups.formatProductSummary(item))}${item.forecastPart?` • ${esc(item.forecastPart)}`:''}</span>`:''}</div><div class="prog-feira-media">${photo}</div>${hasForecasts?compactBody:`<div class="prog-feira-card-body"><strong class="automatic-report-reason">${esc(item.reason)}</strong><p>${esc(item.sector)} • ${esc(item.sectorLabel)}</p><p>${esc(item.detailLabel||'Entrega')}: ${esc(item.delivery||'Não informada')}</p>${item.customerProgram?`<p>Programação: ${esc(item.customerProgram)}</p>`:''}${item.etiqueta?`<p>Etiqueta: ${esc(item.etiqueta)}</p>`:''}${item.responsible?`<p>Responsável: ${esc(item.responsible)}</p>`:''}${item.description?`<p>${esc(item.description)}</p>`:''}${item.quantity!=null?`<p>Peças: ${item.quantity}</p>`:''}${item.styleStatus?`<p>Status: ${esc(item.styleStatus)}</p>`:''}${item.daysInSector!=null?`<p>${item.consolidated?'Até ':''}${item.daysInSector} dias no setor</p>`:''}${item.notes?`<p>Observação: ${esc(item.notes)}</p>`:''}</div>`}${complementHtml}${item.consolidated?`<details class="automatic-report-occurrences"><summary>OFs e partes (${item.occurrences.length} ocorrência(s))</summary>${item.occurrences.map(row=>`<p>OF ${esc(row.numero)} • Partes: ${esc(row.parts?.join(', ') || 'Não informadas')} • ${esc(row.sector)} • ${esc(row.reason)} • ${esc(row.delivery)} • ${row.quantity ?? '—'} peças • Mov.: ${esc(row.movementDate || 'Não informada')} • ${esc(row.daysInSector ?? '—')} dias • ${esc(row.description || '')} • ${esc(row.styleStatus || '')}</p>`).join('')}</details>`:''}</article>`;
                }).join('') || '<p>Nenhuma pendência neste grupo.</p>'}</div></section>`).join('') : '<p>Nenhum produto atende aos critérios nesta sincronização.</p>'}
            </article>` : ''}
        </section>`;
        container.querySelector('[data-reports-generate]').addEventListener('click',generate);
        container.querySelector('[data-reports-refresh]').addEventListener('click',refresh);
        const all=container.querySelector('[data-reports-select-all]');
        if(all) {all.indeterminate=selection.length>0&&selection.length<reports.length;all.addEventListener('change',selectAll);}
        container.querySelectorAll('[data-report-select]').forEach(el=>el.addEventListener('change',()=>toggle(reports[Number(el.dataset.reportSelect)].id)));
        container.querySelector('[data-reports-delete-selected]')?.addEventListener('click',removeSelected);
        container.querySelector('[data-reports-delete-all]')?.addEventListener('click',removeAll);
        container.querySelectorAll('[data-report-index]').forEach(el=>el.addEventListener('click',()=>choose(reports[Number(el.dataset.reportIndex)].id)));
        container.querySelectorAll('[data-report-delete]').forEach(el=>el.addEventListener('click',()=>remove(reports[Number(el.dataset.reportDelete)].id)));
        container.querySelectorAll('[data-report-image]').forEach(button => button.addEventListener('click', () => {
            const { reportLarge, reportLargeFallback, reportNumber } = button.dataset;
            const code = button.querySelector('img').alt;
            root.crmOpenImageLightbox(reportLarge, code, reportNumber ? `OF ${reportNumber}` : '', reportLargeFallback);
        }));
        container.querySelectorAll('[data-report-fallback]').forEach(img=>img.addEventListener('error',()=>{
            if (img.dataset.tried || !img.dataset.reportFallback) {
                const placeholder = img.ownerDocument.createElement('span');
                placeholder.textContent = 'Imagem indisponível';
                img.closest('[data-report-image]')?.replaceWith(placeholder);
                return;
            }
            img.dataset.tried='1'; img.src=img.dataset.reportFallback;
        }));
    }};
})(typeof window!=='undefined'?window:globalThis);
