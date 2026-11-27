export default {
  selectors: {
    hero: '.hero',
    heroItems: '.hero__copy, .hero__stage'
  },
  bookSelector: '.header__right [data-dialog="demo"]',
  menuTarget: '#pricing',
  interactions: {
    'how it works: steps switch the console between alerts, incident and report': async (p, assert) => {
      const stop = p.locator('#tab-stop');
      await stop.scrollIntoViewIfNeeded();
      await stop.click();
      assert.equal(await stop.getAttribute('aria-selected'), 'true');
      assert.equal(await p.locator('#panel-stop').isVisible(), true, 'incident pane shows');
      assert.equal(await p.locator('#panel-spot').isVisible(), false, 'overview pane hides');
      await p.keyboard.press('ArrowDown');
      assert.equal(await p.locator('#tab-tell').getAttribute('aria-selected'), 'true', 'arrow keys move between steps');
      assert.equal(await p.locator('#panel-tell').isVisible(), true);
      assert.ok(await p.locator('[data-side="tell"]').evaluate((li) => li.classList.contains('is-on')), 'sidebar follows');
    },
    'coverage: legend lights one ring': async (p, assert) => {
      const b = p.locator('.legend [data-ring="1"]');
      await b.scrollIntoViewIfNeeded();
      await b.click();
      assert.equal(await b.getAttribute('aria-pressed'), 'true');
      assert.equal(await p.locator('.legend [data-ring="0"]').getAttribute('aria-pressed'), 'false');
      assert.equal(await p.locator('.rings--net .rg-group.is-on').getAttribute('data-ring'), '1');
      assert.ok(await p.locator('.rings--net .rg-threat-line').getAttribute('d'), 'a blocked threat is drawn at the wall');
    },
    'pricing: devices slider and billing switch update the bill': async (p, assert) => {
      const range = p.locator('[data-devices]');
      await range.scrollIntoViewIfNeeded();
      await range.fill('500');
      assert.equal(await p.locator('[data-devices-out]').textContent(), '500');
      assert.equal(await range.getAttribute('aria-valuetext'), '500 devices');
      assert.match(await p.locator('.plan--hot [data-total]').textContent(), /£8,000 a month for 500 devices, billed yearly/);
      await p.locator('[data-billing]').click();
      assert.equal(await p.locator('[data-billing]').getAttribute('aria-checked'), 'false');
      assert.equal(await p.locator('.plan--hot [data-price]').textContent(), '£19');
      assert.match(await p.locator('.plan--hot [data-total]').textContent(), /£9,500 a month for 500 devices$/);
      assert.equal(await p.locator('[data-hint]').isVisible(), false);
      await range.fill('1200');
      assert.equal(await p.locator('[data-hint]').isVisible(), true, 'enterprise is suggested from 1,000 devices');
    },
    'exposure check: validates, then scores the domain': async (p, assert) => {
      const btn = p.locator('[data-scan] button[type=submit]');
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      assert.equal(await p.locator('#scan-email').getAttribute('aria-invalid'), 'true', 'empty form is refused');
      await p.locator('#scan-email').fill('sam@example.com');
      await p.locator('#scan-domain').fill('https://www.Example.org/about');
      await btn.click();
      await p.waitForFunction(() => /Done/.test(document.querySelector('[data-scan-msg]').textContent), null, { timeout: 5000 });
      assert.equal(await p.locator('[data-scan-domain]').textContent(), 'example.org', 'domain is cleaned up');
      const score = Number(await p.locator('[data-scan-score]').textContent());
      assert.ok(score >= 48 && score <= 94, `score in range (${score})`);
      assert.ok(await p.locator('[data-scan-list] li').count() >= 1);
    },
    'nav pill follows the section in view': async (p, assert) => {
      await p.evaluate(() => document.getElementById('pricing').scrollIntoView());
      await p.waitForTimeout(400);
      assert.equal(await p.locator('.nav a.is-on').getAttribute('href'), '#pricing');
    },
    'footer wordmark fills the width and is cut off at the bottom': async (p, assert) => {
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await p.waitForTimeout(400);
      const m = await p.evaluate(() => {
        const w = document.querySelector('[data-word]').getBoundingClientRect(), f = document.querySelector('.footer').getBoundingClientRect();
        return { ww: w.width, fw: f.width, wb: w.bottom, fb: f.bottom, h: w.height };
      });
      assert.ok(m.ww > m.fw * 0.9, `wordmark spans the footer (${Math.round(m.ww)} of ${Math.round(m.fw)})`);
      assert.ok(m.wb > m.fb + m.h * 0.15, 'its lower part runs past the bottom edge');
    }
  }
};
