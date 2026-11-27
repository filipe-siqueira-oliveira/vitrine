/**
 * Dá (ou tira) acesso ao painel /minha-loja para o dono de uma loja.
 *
 *   npm run lojista -- <loja> <email>             cria o acesso e gera uma senha
 *   npm run lojista -- <loja> <email> --senha X   usa a senha que você escolher
 *   npm run lojista -- <loja> <email> --remover   tira o acesso (a conta continua existindo)
 *   npm run lojista -- <loja>                     mostra quem tem acesso
 *
 * Esqueceu a senha? Rode o primeiro comando de novo: ele gera uma senha nova.
 * No fim, o script mostra uma mensagem pronta para mandar ao lojista pelo WhatsApp.
 */
import { randomInt } from 'node:crypto';
import { lerAmbienteScripts } from './lib/ambiente';
import { clienteAdmin } from './lib/supabase-admin';
import { lerArgumentos } from './lib/texto';

const supabase = clienteAdmin();

/** Senha fácil de digitar no celular, sem letras que confundem (l, 1, o, 0): "k7mp-x3qa-9fzt" */
function gerarSenha() {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bloco = () => Array.from({ length: 4 }, () => letras[randomInt(letras.length)]).join('');
  return `${bloco()}-${bloco()}-${bloco()}`;
}

async function acharUsuario(email: string) {
  for (let pagina = 1; ; pagina++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page: pagina, perPage: 200 });
    if (error) throw error;
    const achado = data.users.find((u) => u.email?.toLowerCase() === email);
    if (achado || data.users.length < 200) return achado ?? null;
  }
}

async function listar(loja: string) {
  const { data, error } = await supabase.from('membros_loja').select('user_id, criado_em').eq('loja', loja);
  if (error) throw error;
  if (!data.length) {
    console.log(`\nNinguém tem acesso ao painel de "${loja}" ainda.\nUse: npm run lojista -- ${loja} email@do-lojista.com\n`);
    return;
  }
  console.log(`\nQuem edita "${loja}":`);
  for (const m of data) {
    const { data: u } = await supabase.auth.admin.getUserById(m.user_id);
    console.log(`  - ${u.user?.email ?? m.user_id} (desde ${m.criado_em.slice(0, 10)})`);
  }
  console.log('');
}

async function main() {
  const { posicionais, opcoes } = lerArgumentos();
  const [loja, emailBruto] = posicionais;
  if (!loja) {
    console.log('\nUso: npm run lojista -- <loja> <email>\nEx.: npm run lojista -- chapa-do-tonho tonho@gmail.com\n');
    process.exit(1);
  }

  const { data: dadosLoja } = await supabase.from('lojas').select('slug, nome').eq('slug', loja).maybeSingle();
  if (!dadosLoja) {
    console.error(`\n✖ Não encontrei a loja "${loja}". Confira o endereço (slug) na tabela lojas.\n`);
    process.exit(1);
  }
  if (!emailBruto) return listar(loja);

  const email = emailBruto.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    console.error(`\n✖ "${emailBruto}" não parece um e-mail.\n`);
    process.exit(1);
  }

  const usuario = await acharUsuario(email);

  if (opcoes.remover) {
    if (!usuario) return console.log(`\n${email} não tem conta. Nada a remover.\n`);
    const { error } = await supabase.from('membros_loja').delete().eq('user_id', usuario.id).eq('loja', loja);
    if (error) throw error;
    console.log(`\n✔ ${email} não edita mais "${dadosLoja.nome}". Se ele estiver com o painel aberto, perde o acesso na próxima ação.\n`);
    return;
  }

  const senha = typeof opcoes.senha === 'string' ? opcoes.senha : gerarSenha();
  if (senha.length < 8) {
    console.error('\n✖ Use uma senha com pelo menos 8 caracteres.\n');
    process.exit(1);
  }

  let id = usuario?.id;
  if (id) {
    const { error } = await supabase.auth.admin.updateUserById(id, { password: senha, email_confirm: true });
    if (error) throw error;
    console.log(`\n✔ ${email} já tinha conta: a senha foi trocada.`);
  } else {
    const { data, error } = await supabase.auth.admin.createUser({ email, password: senha, email_confirm: true });
    if (error) throw error;
    id = data.user.id;
    console.log(`\n✔ Conta criada para ${email}.`);
  }

  const { error } = await supabase.from('membros_loja').upsert({ user_id: id, loja, papel: 'dono' });
  if (error) throw error;
  console.log(`✔ ${email} agora edita "${dadosLoja.nome}".`);

  const { siteUrl } = lerAmbienteScripts();
  console.log(`
──────── Mensagem para mandar ao lojista ────────
Oi! Seu painel do cardápio está pronto. Por ele você muda preços, fotos, descrições, a ordem dos itens e marca o que esgotou. Muda na hora no seu link.

Entrar: ${siteUrl}/entrar
E-mail: ${email}
Senha: ${senha}

Depois de entrar, você pode trocar a senha em "Dados da loja".
──────────────────────────────────────────────────
`);
}

main().catch((e) => {
  console.error('\n✖', e instanceof Error ? e.message : e, '\n');
  process.exit(1);
});
