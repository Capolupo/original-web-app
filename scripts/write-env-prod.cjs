/**
 * Se existir process.env.API_BASE_URL (ex.: Vercel), reescreve environment.prod.ts antes do build.
 * Caso contrário, mantém o ficheiro comitado.
 */
const fs = require('fs');
const path = require('path');

const url = process.env.API_BASE_URL;
if (!url) {
  process.exit(0);
}
let base = String(url).trim().replace(/\/$/, '');
if (base && !/^https?:\/\//i.test(base)) {
  if (/^localhost(\:|$)/i.test(base) || /^127\.0\.0\.1(\:|$)/.test(base)) {
    base = `http://${base}`;
  } else {
    base = `https://${base}`;
  }
}
const out = `export const environment = {
  production: true,
  apiBaseUrl: ${JSON.stringify(base)},
};
`;
const target = path.join(__dirname, '../src/environments/environment.prod.ts');
fs.writeFileSync(target, out, 'utf8');
// eslint-disable-next-line no-console
console.log('environment.prod.ts gerado a partir de API_BASE_URL');
