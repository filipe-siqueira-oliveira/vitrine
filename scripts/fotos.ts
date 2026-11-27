/**
 * FOTOS: redimensiona, comprime e envia as fotos de uma loja para o Supabase Storage.
 *
 *   npm run fotos -- <loja> <pasta-ou-arquivo>
 *
 * Exemplos:
 *   npm run fotos -- chapa-do-tonho ~/Downloads/fotos-tonho
 *   npm run fotos -- chapa-do-tonho ~/Downloads/x-bacon.jpg
 *
 * Dicas:
 *   - Dê às fotos o NOME DO ITEM (ex: "X-Bacon.jpg"). O script liga a foto ao item
 *     sozinho, preenchendo a coluna `foto` do item com o mesmo nome.
 *   - Uma foto chamada "logo" (logo.png, logo.jpg...) vira o logo da loja.
 *   - Para TROCAR uma foto, use um nome novo (ex: "X-Bacon 2.jpg"): fotos com o mesmo
 *     nome podem continuar aparecendo antigas por algumas horas por causa do cache.
 *   - Opção --nao-vincular: só envia, sem mexer nas colunas `foto`/`logo`.
 */
import { readdir, stat } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { ehImagem, otimizarImagem } from './lib/imagens';
import { BUCKET, clienteAdmin } from './lib/supabase-admin';
import { lerArgumentos, paraSlug } from './lib/texto';

async function main() {
  const { posicionais, opcoes } = lerArgumentos();
  const [loja, caminho] = posicionais;
  if (!loja || !caminho) {
    console.log('\nUso: npm run fotos -- <loja> <pasta-ou-arquivo>\nEx.: npm run fotos -- chapa-do-tonho ~/Downloads/fotos\n');
    process.exit(1);
  }

  const supabase = clienteAdmin();
  const { data: dadosLoja } = await supabase.from('lojas').select('slug, nome').eq('slug', loja).maybeSingle();
  if (!dadosLoja) {
    console.error(`\n✖ Não encontrei a loja "${loja}". Confira o endereço (slug) na tabela lojas.\n`);
    process.exit(1);
  }

  const alvo = resolve(caminho.replace(/^~(?=\/)/, process.env.HOME ?? '~'));
  const arquivos = (await stat(alvo)).isDirectory()
    ? (await readdir(alvo)).filter(ehImagem).sort().map((f) => join(alvo, f))
    : [alvo];
  if (!arquivos.length) {
    console.error('\n✖ Nenhuma imagem encontrada (aceito .jpg, .jpeg, .png, .webp).\n');
    process.exit(1);
  }

  const { data: itens } = await supabase.from('itens').select('id, nome, foto').eq('loja', loja);
  const itensPorSlug = new Map((itens ?? []).map((i) => [paraSlug(i.nome), i]));
  const vincular = !opcoes['nao-vincular'];

  console.log(`\nEnviando ${arquivos.length} foto(s) para ${dadosLoja.nome}...\n`);
  let ok = 0;
  for (const arquivo of arquivos) {
    const nomeBase = paraSlug(basename(arquivo));
    const ehLogo = nomeBase === 'logo';
    try {
      const img = await otimizarImagem(arquivo, ehLogo ? 'logo' : 'foto');
      const nomeFinal = `${nomeBase}.webp`;
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(`${loja}/${nomeFinal}`, img.buffer, { contentType: 'image/webp', upsert: true, cacheControl: '604800' });
      if (error) throw error;

      let vinculo = '';
      if (vincular && ehLogo) {
        await supabase.from('lojas').update({ logo: nomeFinal }).eq('slug', loja);
        vinculo = '→ logo da loja';
      } else if (vincular) {
        const item = itensPorSlug.get(nomeBase);
        if (item) {
          await supabase.from('itens').update({ foto: nomeFinal }).eq('id', item.id);
          vinculo = `→ item "${item.nome}"`;
        } else {
          vinculo = `(nenhum item com esse nome: escreva "${nomeFinal}" na coluna foto do item)`;
        }
      }
      ok++;
      console.log(`  ✔ ${basename(arquivo)} → ${nomeFinal} (${img.largura}×${img.altura}, ${img.kb} KB) ${vinculo}`);
    } catch (e) {
      console.log(`  ✖ ${basename(arquivo)}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  console.log(`\nPronto: ${ok} de ${arquivos.length} enviada(s). O cardápio atualiza em até 1 minuto.\n`);
}

main();
