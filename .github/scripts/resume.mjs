import { readFileSync, writeFileSync } from 'node:fs';

const folder = 'https://drive.google.com/drive/folders/1Jvtb6oHGGb7coRhF2xLn687c2negf3Fc';
const response = await fetch(folder, { signal: AbortSignal.timeout(30000) });
if (!response.ok) throw new Error('Drive returned ' + response.status);

// Public Drive listings embed escaped JSON. Never execute scripts from the page.
const page = await response.text();
const data = page.match(/window\['_DRIVE_ivd'\]\s*=\s*'([^']*)'/)?.[1];
if (!data) throw new Error('Public folder data unavailable');
const [items, nextPage] = JSON.parse(data.replace(/\\x([0-9a-f]{2})/gi,
    (_, hex) => String.fromCharCode(parseInt(hex, 16))));
if (nextPage || (items !== null && !Array.isArray(items))) {
    throw new Error('Incomplete Drive listing');
}
const files = (items ?? []).filter(item => item[3] !== 'application/vnd.google-apps.folder');
for (const [id, parents, , mime, , , , , , created] of files) {
    if (!/^[\w-]{10,}$/.test(id) || !parents.includes(folder.split('/').pop()) ||
        typeof mime !== 'string' || !Number.isFinite(created)) {
        throw new Error('Unexpected Drive metadata');
    }
}
// Field 9 is creation time, even when an uploaded file has an older modified date.
const latest = files.sort((a, b) => b[9] - a[9])[0];
let url = folder;
if (latest) {
    const [id, , , mime] = latest;
    const editor = new Map([
        ['application/vnd.google-apps.document', 'document'],
        ['application/vnd.google-apps.presentation', 'presentation'],
        ['application/vnd.google-apps.spreadsheet', 'spreadsheets']
    ]).get(mime);
    url = editor ? 'https://docs.google.com/' + editor + '/d/' + id + '/export?format=pdf'
        : 'https://drive.google.com/uc?export=download&amp;id=' + id;
}
const html = readFileSync('index.html', 'utf8');
const button = /id="resume-download" href="[^"]*"/;
if (!button.test(html)) throw new Error('Missing resume button');
writeFileSync('index.html', html.replace(button, 'id="resume-download" href="' + url + '"'));
