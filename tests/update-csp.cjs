// Run from the repository root after changing inline JS or CSS: node tests/update-csp.cjs
const fs = require('node:fs');
const { createHash } = require('node:crypto');
let html = fs.readFileSync('index.html', 'utf8');
for (const tag of ['script', 'style']) {
    const source = html.split('<' + tag + '>')[1].split('</' + tag + '>')[0];
    const digest = createHash('sha256').update(source.replace(/\r\n?/g, '\n')).digest('base64');
    const pattern = new RegExp(tag + "-src 'sha256-[^']+'");
    if (!pattern.test(html)) throw Error('Missing policy for ' + tag);
    html = html.replace(pattern, tag + "-src 'sha256-" + digest + "'");
}
fs.writeFileSync('index.html', html);

