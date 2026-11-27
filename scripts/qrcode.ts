/**
 * Gera o QR code do link de cada loja, pronto para imprimir e colocar no balcão.
 *
 *   npm run qrcode -- chapa-do-tonho     (uma loja)
 *   npm run qrcode -- --todas            (todas as lojas ativas)
 *
 * Cria na pasta qrcodes/:
 *   <loja>.png        QR code puro (alta resolução)
 *   <loja>-placa.png  placa para imprimir (A6), com nome da loja e instrução
 */
import { mkdir, writeFile } from 'node:fs/promises';
import QRCode from 'qrcode';
import sharp from 'sharp';
import { lerAmbienteScripts } from './lib/ambiente';
import { clienteAdmin } from './lib/supabase-admin';
import { lerArgumentos } from './lib/texto';

const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function corTexto(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (1.05 / (l + 0.05)) >= 4.5 ? '#FFFFFF' : '#15120E';
}

async function gerar(loja: { slug: string; nome: string; cor_principal: string }, siteUrl: string) {
  const link = `${siteUrl}/${loja.slug}`;
  const qr = await QRCode.toBuffer(link, { errorCorrectionLevel: 'H', margin: 2, width: 1200, color: { dark: '#111111', light: '#FFFFFF' } });
  await writeFile(`qrcodes/${loja.slug}.png`, qr);

  // Placa A6 (105 × 148 mm a 300 dpi ≈ 1240 × 1748 px)
  const L = 1240;
  const A = 1748;
  const texto = corTexto(loja.cor_principal);
  const nome = escapar(loja.nome);
  const tamanhoNome = loja.nome.length > 22 ? 64 : loja.nome.length > 14 ? 80 : 96;
  const placa = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}">
      <rect width="${L}" height="${A}" fill="#FFFFFF"/>
      <rect width="${L}" height="380" fill="${loja.cor_principal}"/>
      <text x="${L / 2}" y="210" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="${tamanhoNome}" fill="${texto}">${nome}</text>
      <text x="${L / 2}" y="290" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="44" fill="${texto}" opacity="0.85">Cardápio digital</text>
      <rect x="170" y="470" width="900" height="900" rx="40" fill="#FFFFFF" stroke="#E5E5E5" stroke-width="4"/>
      <text x="${L / 2}" y="1480" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="52" fill="#111111">Aponte a câmera do celular</text>
      <text x="${L / 2}" y="1550" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="40" fill="#555555">e faça seu pedido pelo WhatsApp</text>
      <text x="${L / 2}" y="1660" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="34" fill="#777777">${escapar(link.replace(/^https?:\/\//, ''))}</text>
    </svg>`);
  const qrMenor = await sharp(qr).resize(860, 860).toBuffer();
  await sharp(placa).composite([{ input: qrMenor, left: 190, top: 490 }]).png().toFile(`qrcodes/${loja.slug}-placa.png`);
  console.log(`  ✔ qrcodes/${loja.slug}.png e qrcodes/${loja.slug}-placa.png → ${link}`);
}

async function main() {
  const { posicionais, opcoes } = lerArgumentos();
  const { siteUrl } = lerAmbienteScripts();
  const supabase = clienteAdmin();
  let consulta = supabase.from('lojas').select('slug, nome, cor_principal').order('slug');
  if (!opcoes.todas) {
    if (!posicionais[0]) {
      console.log('\nUso: npm run qrcode -- <loja>   ou   npm run qrcode -- --todas\n');
      process.exit(1);
    }
    consulta = consulta.eq('slug', posicionais[0]);
  }
  const { data, error } = await consulta;
  if (error) throw error;
  if (!data?.length) {
    console.error('\n✖ Nenhuma loja encontrada.\n');
    process.exit(1);
  }
  await mkdir('qrcodes', { recursive: true });
  console.log(`\nGerando QR codes (link base: ${siteUrl})...`);
  for (const loja of data) await gerar(loja, siteUrl);
  console.log('');
}

main();
