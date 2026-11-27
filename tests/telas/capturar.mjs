/**
 * Tira screenshots das lojas em várias larguras de tela e nos dois temas.
 * Útil para conferir o visual depois de mudanças.
 *
 *   1. Deixe o site rodando (npm run dev)
 *   2. npm run test:telas                     (usa http://localhost:3000)
 *      npm run test:telas -- http://localhost:3100 chapa-do-tonho
 *
 * As imagens vão para tests/screenshots/ (essa pasta não vai para o GitHub).
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const [base = 'http://localhost:3000', ...lojasArg] = process.argv.slice(2);
const lojas = lojasArg.length ? lojasArg : ['chapa-do-tonho', 'ponto-de-acucar', 'bolos-da-marieta'];
const larguras = [
  { nome: 'celular-320', w: 320, h: 640 },
  { nome: 'celular-375', w: 375, h: 812 },
  { nome: 'celular-430', w: 430, h: 932 },
  { nome: 'tablet-768', w: 768, h: 1024 },
  { nome: 'tablet-deitado-1024', w: 1024, h: 768 },
  { nome: 'desktop-1440', w: 1440, h: 900 },
];

await mkdir('tests/screenshots', { recursive: true });
const navegador = await chromium.launch();
for (const loja of lojas) {
  for (const tema of ['claro', 'escuro']) {
    for (const { nome, w, h } of larguras) {
      const ctx = await navegador.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024 });
      await ctx.addInitScript((t) => localStorage.setItem('tema', t), tema);
      const pagina = await ctx.newPage();
      await pagina.goto(`${base}/${loja}`, { waitUntil: 'networkidle' });
      await pagina.screenshot({ path: `tests/screenshots/${loja}-${nome}-${tema}.png`, fullPage: true });
      await ctx.close();
    }
    console.log(`✔ ${loja} (${tema})`);
  }
}
await navegador.close();
console.log('\nPronto: veja a pasta tests/screenshots/');
