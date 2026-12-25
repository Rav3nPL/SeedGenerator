// Run from the repository root with Node.js and Playwright's Chromium installed:
// node tests/generator.cjs
// Test-only card order and fixed clock. Never use these outputs for a wallet.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const html = readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');
assert.doesNotMatch(html, /navigator\.clipboard|execCommand/);
const hash = (name, data) => createHash(name).update(data).digest();
const timestamp = 1700000000000;
const cards = [...'CDSH'].flatMap(s => [...'23456789TJQKA'].map(r => r+s));
const order = cards.concat(cards.slice(0, 6));

function expected(n, count, extra = false) {
    let salt = '';
    for (let i = 0; i < count; i++) {
        salt = hash('sha512', salt + timestamp).toString('base64');
    }
    const input = Buffer.from(order.slice(0, count).join('') + salt);
    const bytes = hash('sha512', extra ? Buffer.concat([input, Buffer.alloc(32, 7)]) : input)
        .subarray(0, n * 4 / 3);
    return [...bytes, hash('sha256', bytes)[0]]
        .map(b => b.toString(2).padStart(8, '0')).join('').slice(0, n * 11);
}

async function run(page) {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (!r.url().startsWith('file:')) errors.push('network request'); });
    await page.addInitScript(time => { Date.now = () => time; }, timestamp);
    await page.goto(pathToFileURL('index.html').href);
    const click = id => page.evaluate(id => document.getElementById(id).click(), id);
    const blank = () => page.evaluate(() => [...document.querySelectorAll('canvas')].map(c =>
        !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(Boolean)));
    const cleared = async () => {
        assert.deepEqual(await blank(), [true, true]);
        assert.ok(await page.evaluate(() =>
            [...document.querySelectorAll('[id^=output]')].every(e => !e.value) &&
            document.getElementById('btnRevealMnemonic').disabled));
    };
    async function draw(n, count) {
        await page.evaluate(async ({ n, sequence }) => {
            document.querySelector('[data-words="' + n + '"]').click();
            for (const [i, card] of sequence.entries()) {
                if (i === 52) document.getElementById('btnRound2').click();
                document.getElementById('suitBtn' + card[1]).click();
                const b = document.querySelector('[data-rank="' + card[0] + '"]');
                if (b.disabled) throw Error('Card unavailable at ' + i);
                b.click();
                // Wait for this card's async handler before selecting the next one.
                const start = performance.now();
                while (processing) {
                    if (performance.now() - start > 5000) throw Error('Card processing timed out');
                    await new Promise(resolve => setTimeout(resolve, 0));
                }
            }
        }, { n, sequence: order.slice(0, count) });
    }

    for (const [n, count] of [[12,35],[15,41],[18,47],[21,52],[24,58]]) {
        await draw(n, count);
        const bits = await page.inputValue('#outputSeed');
        assert.equal(bits, expected(n, count));
        assert.equal(await page.evaluate(() => document.getElementById('outputMnemonic').value
            .split(' ').map(w => BIP39_WORDS.indexOf(w).toString(2).padStart(11,'0')).join('')), bits);
        assert.deepEqual(await blank(), [true, true]);
        await click('btnRevealMnemonic');
        assert.deepEqual(await blank(), [false, false]);
        await click('btnLangToggle');
        await click('btnRevealMnemonic');
        assert.deepEqual(await blank(), [true, true]);
        await click('btnRevealMnemonic');
        await click('btnRestart');
        await cleared();
    }

    // Restart while the last card's SHA-256 checksum is pending.
    await draw(12, 34);
    await page.evaluate(async () => {
        const digest = crypto.subtle.digest.bind(crypto.subtle);
        crypto.subtle.digest = async (...args) => {
            if (args[0] === 'SHA-256') {
                document.getElementById('btnRestart').click();
                window.restarted = true;
            }
            return digest(...args);
        };
        await clickRank('T', session);
        if (!window.restarted) throw Error('Checksum not reached');
    });
    await cleared();
    await page.reload();
    await draw(12, 35);
    await click('btnRevealMnemonic');
    await page.evaluate(() => {
        Date.now = () => 1700000061000;
        document.dispatchEvent(new Event('keydown'));
    });
    await cleared();
    await page.reload();
    await draw(12, 35);
    await click('btnRevealMnemonic');
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await cleared();
    await page.reload();
    assert.equal(await page.isChecked('#extraRandom'), false);
    await page.evaluate(() => { crypto.getRandomValues = a => a.fill(7); });
    await click('extraRandom');
    await draw(12, 35);
    assert.equal(await page.inputValue('#outputSeed'), expected(12, 35, true));
    await click('btnRestart');
    assert.equal(await page.isChecked('#extraRandom'), false);
    await page.evaluate(() => { crypto.getRandomValues = () => { throw Error('test'); }; });
    await click('extraRandom');
    await draw(12, 35);
    await cleared();
    assert.deepEqual(errors, []);
}

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: { width: 360, height: 800 }, offline: true });
        page.setDefaultTimeout(5000);
        await run(page);
        console.log('Generator checks passed in Chromium ' + browser.version());
    } finally {
        await browser.close();
    }
})().catch(err => { console.error(err); process.exitCode = 1; });

