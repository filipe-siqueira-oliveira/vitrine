/**
 * Cria uma loja nova com valores padrão e já registra no controle de clientes.
 *
 *   npm run nova-loja
 *
 * O script faz algumas perguntas (só o nome e o WhatsApp são obrigatórios).
 * Também aceita tudo por opção, por exemplo:
 *   npm run nova-loja -- --nome "Doces da Ana" --whatsapp "(11) 98888-7777" --responsavel "Ana" --cor "#E91E63" --estilo elegante
 */
import { createInterface } from 'node:readline/promises';
import { lerAmbienteScripts } from './lib/ambiente';
import { clienteAdmin } from './lib/supabase-admin';
import { lerArgumentos, paraSlug } from './lib/texto';

async function main() {
  const { opcoes } = lerArgumentos();
  const { siteUrl } = lerAmbienteScripts();
  // No terminal, pergunta uma a uma. Se as respostas vierem "coladas" (ex: de outro
  // programa), lê todas de uma vez.
  const interativo = !!process.stdin.isTTY;
  const rl = interativo ? createInterface({ input: process.stdin, output: process.stdout }) : null;
  const respostas: string[] = [];
  if (!interativo) {
    let texto = '';
    for await (const parte of process.stdin) texto += parte;
    respostas.push(...texto.split(/\r?\n/));
  }
  const perguntar = async (texto: string, padrao = '', chave?: string): Promise<string> => {
    const dado = chave ? opcoes[chave] : undefined;
    if (typeof dado === 'string') return dado.trim();
    if (dado === true) return padrao; // opção passada vazia
    const rotulo = `${texto}${padrao ? ` [${padrao}]` : ''}: `;
    const r = rl ? (await rl.question(rotulo)).trim() : (respostas.shift() ?? '').trim();
    if (!rl) console.log(rotulo + r);
    return r || padrao;
  };

  console.log('\nNova loja (Enter aceita o valor entre colchetes)\n');
  const nome = await perguntar('Nome da loja', '', 'nome');
  if (!nome) return sair(rl, 'O nome é obrigatório.');
  const slug = paraSlug(await perguntar('Endereço do link', paraSlug(nome), 'slug'));
  const whatsapp = await perguntar('WhatsApp da loja (com DDD)', '', 'whatsapp');
  if (whatsapp.replace(/\D/g, '').length < 10) return sair(rl, 'Informe o WhatsApp com DDD, ex: (11) 98888-7777.');
  const instagram = await perguntar('Instagram (opcional)', '', 'instagram');
  const cor = await perguntar('Cor principal (#RRGGBB)', '#1F2937', 'cor');
  const modo = await perguntar('Modo de pedido: carrinho ou direto', 'carrinho', 'modo');
  const estilo = await perguntar('Estilo: vibrante (lanchonete) ou elegante (doceria, café)', 'vibrante', 'estilo');
  const responsavel = await perguntar('Nome do responsável (opcional)', '', 'responsavel');
  const whatsResponsavel = await perguntar('WhatsApp do responsável', whatsapp, 'whatsapp-responsavel');
  const mensalidade = Number((await perguntar('Mensalidade (R$)', '20', 'mensalidade')).replace(',', '.'));
  const dia = Number(await perguntar('Dia do vencimento (1 a 31)', '10', 'dia'));
  rl?.close();

  const supabase = clienteAdmin();
  const { error } = await supabase.from('lojas').insert({
    slug,
    nome,
    whatsapp,
    instagram: instagram || null,
    cor_principal: cor,
    modo_pedido: modo === 'direto' ? 'direto' : 'carrinho',
    estilo: estilo === 'elegante' ? 'elegante' : 'vibrante',
  });
  if (error) {
    const msg = error.message.includes('duplicate') ? `Já existe uma loja com o endereço "${slug}".` : error.message;
    return sair(null, msg);
  }

  // O registro no controle de clientes é criado sozinho pelo banco; aqui só completamos.
  await supabase
    .from('clientes')
    .update({
      responsavel: responsavel || null,
      whatsapp_responsavel: whatsResponsavel.replace(/\D/g, '') || null,
      mensalidade: Number.isFinite(mensalidade) ? mensalidade : 20,
      dia_vencimento: Number.isInteger(dia) && dia >= 1 && dia <= 31 ? dia : 10,
    })
    .eq('loja', slug);

  console.log(`
✔ Loja criada!

  Link:      ${siteUrl}/${slug}
  Próximos passos:
   1. Cadastre categorias e itens no Table Editor (tabelas categorias e itens, coluna loja = ${slug})
   2. Envie as fotos:  npm run fotos -- ${slug} ~/caminho/da/pasta
   3. Gere o QR code:  npm run qrcode -- ${slug}
`);
}

function sair(rl: { close(): void } | null, mensagem: string) {
  rl?.close();
  console.error(`\n✖ ${mensagem}\n`);
  process.exit(1);
}

main();
