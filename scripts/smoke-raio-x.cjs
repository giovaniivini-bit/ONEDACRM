// Optional browser smoke: provide Playwright through NODE_PATH or a local install.
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const { requestHandler } = require('../server');

(async () => {
    const data = await fetch('https://crm.136-248-111-213.sslip.io/api/data?source=raw').then(r => r.json());
    assert.ok(data.success && data.data.length);
    const server = http.createServer(requestHandler);
    const screenshot = path.join(require('node:os').tmpdir(), `oneda-raio-x-${Date.now()}.png`);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    let browser;
    try {
        browser = await chromium.launch({ headless: true, channel: process.env.CRM_SMOKE_BROWSER || 'msedge' });
        const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
        const images = await fetch('https://crm.136-248-111-213.sslip.io/api/drive-images').then(r => r.json());
        const errors = [];
        page.on('pageerror', err => errors.push(err.message));
        await page.route('**/api/**', route => {
            const url = new URL(route.request().url());
            if (['/api/image-file', '/api/proxy-image'].includes(url.pathname)) return route.fetch({ url: `https://crm.136-248-111-213.sslip.io${url.pathname}${url.search}` }).then(response => route.fulfill({ response }));
            const payload = url.pathname === '/api/data' ? data : url.pathname === '/api/drive-images' ? images : url.pathname === '/api/alert-rules' ? { success: true, rules: [] } : { success: true, records: [], images: {}, count: 0 };
            return route.fulfill({ json: payload });
        });
        await page.goto(`http://127.0.0.1:${server.address().port}`);
        await page.waitForFunction(() => document.querySelector('#systemStatusText')?.textContent.includes('Conectado'));
        await page.locator('.nav-link[data-submodule="raio-x"]').click();
        assert.equal(await page.locator('[data-rx-filter="sector"]').count(), 0);
        assert.ok(await page.locator('.rx-sector-summary').evaluate(el => el.getBoundingClientRect().top < document.querySelector('.rx-filters').getBoundingClientRect().top));
        const cards = page.locator('#raioXGallery .rx-card');
        const total = await cards.count();
        assert.ok(total > 0);
        await page.locator('[data-rx-sector="01"]').click();
        const only01 = await cards.count();
        assert.equal(await page.locator('[data-rx-sector="01"]').getAttribute('aria-pressed'), 'true');
        await page.locator('[data-rx-sector="13"]').click();
        assert.equal(await page.locator('[data-rx-sector="01"]').getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('[data-rx-sector="13"]').getAttribute('aria-pressed'), 'true');
        assert.ok(await cards.count() >= only01);
        await page.locator('[data-rx-sector="01"]').click();
        assert.equal(await page.locator('[data-rx-sector="01"]').getAttribute('aria-pressed'), 'false');
        assert.equal(await page.locator('[data-rx-sector="13"]').getAttribute('aria-pressed'), 'true');
        await page.locator('[data-rx-sector="all"]').click();
        assert.equal(await cards.count(), total);
        await page.locator('[data-rx-filter="pending"]').selectOption('ambas');
        const combined = await cards.count();
        assert.ok(combined <= total);
        assert.ok(combined > 0);
        assert.equal(await cards.filter({ has: page.locator('.rx-secondary .s01-sector-chip').filter({ hasText: 'SETOR X01' }) }).count(), combined);
        assert.equal(await cards.filter({ has: page.locator('.rx-secondary .s01-sector-chip').filter({ hasText: 'SETOR D01' }) }).count(), combined);
        await page.locator('[data-rx-clear]').click();
        await page.locator('#raioXView').evaluate(el => el.scrollIntoView({ block: 'start' }));
        assert.ok(await page.locator('.rx-filters').evaluate(el => el.getBoundingClientRect().height < 300));
        await page.locator('[data-rx-filter="style"]').selectOption('liberados');
        assert.equal(await page.locator('.rx-card .s01-style-status.pendentes').count(), 0);
        await page.locator('[data-rx-clear]').click();
        await page.locator('[data-rx-filter="malote"]').selectOption('pending');
        const malotes = await cards.count();
        await page.locator('[data-rx-clear]').click();
        const firstCode = await page.locator('.rx-card .s13-card-code').first().textContent();
        await page.locator('[data-rx-search]').fill(firstCode);
        assert.ok(await cards.count() > 0);
        await page.emulateMedia({ media: 'print' });
        await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
        assert.equal(await page.locator('.rx-filters').isVisible(), false);
        assert.equal(await page.locator('.rx-sector-summary').isVisible(), false);
        assert.ok(await page.locator('#raioXPrintReport .rx-card').first().isVisible());
        assert.equal(await page.locator('#raioXPrintReport .rx-card').count(), await cards.count());
        await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        await page.emulateMedia({ media: 'screen' });
        await page.locator('[data-rx-clear]').click();
        await page.locator('#raioXView').evaluate(el => el.scrollIntoView({ block: 'start' }));
        await page.waitForFunction(() => document.querySelector('#raioXGallery img')?.naturalWidth > 0);
        await page.screenshot({ path: screenshot, fullPage: false });
        await page.setViewportSize({ width: 390, height: 844 });
        assert.equal(await page.locator('#raioXView').evaluate(el => el.scrollWidth > el.clientWidth + 2), false);
        assert.deepEqual(errors, []);
        if (process.env.CRM_SMOKE_PDF) {
            await page.setViewportSize({ width: 1440, height: 1000 });
            await page.emulateMedia({ media: 'print' });
            // Controlled 17-product sample verifies two full sheets plus a partial sheet.
            await cards.evaluateAll(elements => elements.slice(17).forEach(el => el.remove()));
            await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
            const groups = await page.locator('.rx-print-page').evaluateAll(pages => pages.map(p => p.querySelectorAll('.rx-card').length));
            assert.deepEqual(groups, [8, 8, 1]);
            const clipped = await page.locator('#raioXPrintReport .rx-card').evaluateAll(cards => cards.filter(card => card.querySelector('.s13-card-body').getBoundingClientRect().bottom > card.getBoundingClientRect().bottom + 1).length);
            assert.equal(clipped, 0, 'secondary pendencies must remain inside each printed card');
            assert.equal(await page.evaluate(() => {
                const before = document.getElementById('raioXPrintReport');
                window.dispatchEvent(new Event('beforeprint'));
                return before === document.getElementById('raioXPrintReport');
            }), true, 'beforeprint must preserve prepared images');
            await page.pdf({ path: process.env.CRM_SMOKE_PDF, preferCSSPageSize: true, printBackground: true });
            await cards.first().evaluate(card => {
                const sectors = card.querySelector('.rx-sector-counts');
                sectors.replaceChildren(...Array.from({ length:15 }, (_, i) => {
                    const span = document.createElement('span'); span.className = 'badge badge-cyan'; span.textContent = `${i + 1} — SETOR PRINCIPAL COM NOME LONGO • 123 dias`; return span;
                }));
                const model = card.querySelectorAll('.rx-status')[1];
                const badge = model.querySelector('span');
                for (let i = 1; i < 15; i++) model.appendChild(badge.cloneNode(true));
            });
            await page.evaluate(() => { window.dispatchEvent(new Event('afterprint')); window.dispatchEvent(new Event('beforeprint')); });
            const stressClipped = await page.locator('#raioXPrintReport .rx-card').first().evaluate(card => card.querySelector('.s13-card-body').getBoundingClientRect().bottom > card.getBoundingClientRect().bottom + 1);
            assert.equal(stressClipped, false, 'dense multi-sector/status product must keep its secondary pendencies');
            await page.evaluate(() => {
                const img = document.querySelector('#raioXPrintReport img');
                img.dataset.rxTried = ''; img.dataset.rxFallback = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>';
                img.dispatchEvent(new Event('error'));
                if (!img.src.startsWith('data:image/svg+xml')) throw new Error('print image fallback failed');
                window.dispatchEvent(new Event('afterprint'));
            });
            await page.emulateMedia({ media: 'screen' });
            assert.ok(await cards.first().isVisible());
        }
        console.log(JSON.stringify({ total, combined, malotes, rows: data.data.length, errors, screenshot }));
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
})().catch(err => { console.error(err); process.exitCode = 1; });
