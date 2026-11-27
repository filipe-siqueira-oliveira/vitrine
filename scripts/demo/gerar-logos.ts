/**
 * Gera os logos FICTÍCIOS das lojas de demonstração (rodado uma vez; o resultado
 * fica em seed/fotos/<loja>/logo.webp).   npx tsx scripts/demo/gerar-logos.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { otimizarImagem } from '../lib/imagens';

const logos: Record<string, string> = {
  'chapa-do-tonho': `
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <rect width="512" height="512" fill="#1C1612"/>
      <circle cx="256" cy="256" r="214" fill="none" stroke="#F4B41A" stroke-width="6"/>
      <circle cx="256" cy="256" r="196" fill="none" stroke="#F4B41A" stroke-width="2" stroke-dasharray="4 10"/>
      <path d="M256 92 C 236 124, 268 132, 248 166 C 286 150, 300 118, 280 96 C 286 116, 270 124, 256 92 Z" fill="#C8102E"/>
      <text x="256" y="268" text-anchor="middle" font-family="Futura, 'Avenir Next Condensed', Helvetica, Arial" font-weight="900" font-size="104" letter-spacing="-2" fill="#F4B41A">CHAPA</text>
      <rect x="150" y="292" width="212" height="6" rx="3" fill="#C8102E"/>
      <text x="256" y="360" text-anchor="middle" font-family="Futura, 'Avenir Next Condensed', Helvetica, Arial" font-weight="700" font-size="50" letter-spacing="10" fill="#F7EBD3">DO TONHO</text>
      <text x="256" y="412" text-anchor="middle" font-family="Futura, Helvetica, Arial" font-weight="500" font-size="22" letter-spacing="6" fill="#F4B41A">SMASH BURGER</text>
    </svg>`,
  'ponto-de-acucar': `
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <rect width="512" height="512" fill="#F6C9D6"/>
      <circle cx="256" cy="256" r="206" fill="#FBE4EA"/>
      <circle cx="256" cy="256" r="206" fill="none" stroke="#4A2B29" stroke-width="3"/>
      <text x="256" y="244" text-anchor="middle" font-family="Didot, 'Bodoni 72', Georgia, serif" font-style="italic" font-size="96" fill="#4A2B29">Ponto</text>
      <text x="256" y="318" text-anchor="middle" font-family="Didot, 'Bodoni 72', Georgia, serif" font-size="40" letter-spacing="8" fill="#4A2B29">DE AÇÚCAR</text>
      <circle cx="256" cy="372" r="9" fill="#C2557A"/>
      <circle cx="226" cy="372" r="4" fill="#C2557A"/>
      <circle cx="286" cy="372" r="4" fill="#C2557A"/>
    </svg>`,
};

async function main() {
  for (const [loja, svg] of Object.entries(logos)) {
    await mkdir(`seed/fotos/${loja}`, { recursive: true });
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    const img = await otimizarImagem(png, 'logo');
    await writeFile(`seed/fotos/${loja}/logo.webp`, img.buffer);
    console.log(`✔ seed/fotos/${loja}/logo.webp (${img.kb} KB)`);
  }
}

main();
