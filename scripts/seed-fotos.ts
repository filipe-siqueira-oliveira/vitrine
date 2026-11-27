/**
 * Envia as fotos das LOJAS DE DEMONSTRAÇÃO (pasta seed/fotos) para o Storage.
 *
 *   npm run seed:fotos
 *
 * Se existir a pasta seed/fotos-originais (fotos grandes), elas são otimizadas antes.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ehImagem, otimizarImagem } from './lib/imagens';
import { BUCKET, clienteAdmin } from './lib/supabase-admin';
import { paraSlug } from './lib/texto';

const ORIGINAIS = 'seed/fotos-originais';
const PRONTAS = 'seed/fotos';

async function pastas(dir: string) {
  return (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
}

async function main() {
  if (existsSync(ORIGINAIS)) {
    console.log('Otimizando fotos originais...');
    for (const loja of await pastas(ORIGINAIS)) {
      await mkdir(join(PRONTAS, loja), { recursive: true });
      for (const f of (await readdir(join(ORIGINAIS, loja))).filter(ehImagem)) {
        const img = await otimizarImagem(join(ORIGINAIS, loja, f));
        await writeFile(join(PRONTAS, loja, `${paraSlug(f)}.webp`), img.buffer);
        console.log(`  ${loja}/${f} → ${img.largura}×${img.altura}, ${img.kb} KB`);
      }
    }
  }

  const supabase = clienteAdmin();
  let total = 0;
  for (const loja of await pastas(PRONTAS)) {
    for (const f of (await readdir(join(PRONTAS, loja))).filter((a) => a.endsWith('.webp'))) {
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(`${loja}/${f}`, await readFile(join(PRONTAS, loja, f)), { contentType: 'image/webp', upsert: true, cacheControl: '604800' });
      if (error) console.log(`  ✖ ${loja}/${f}: ${error.message}`);
      else total++;
    }
  }
  console.log(`\n✔ ${total} fotos de demonstração enviadas para o Storage.\n`);
}

main();
