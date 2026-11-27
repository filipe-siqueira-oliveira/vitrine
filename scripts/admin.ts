/**
 * Cadastra (ou confirma) o SEU e-mail como administrador do /controle.
 *
 *   npm run admin -- seu@email.com             entra pelo link que chega no e-mail
 *   npm run admin -- seu@email.com --senha     também cria uma senha (aparece só aqui no terminal)
 *   npm run admin -- seu@email.com --senha X   usa a senha que você escolher (mínimo 8 caracteres)
 *
 * Com senha, você entra em /entrar sem depender do e-mail (o e-mail gratuito do Supabase
 * manda poucos links por hora).
 */
import { randomInt } from 'node:crypto';
import { clienteAdmin } from './lib/supabase-admin';
import { lerArgumentos } from './lib/texto';

async function main() {
  const { posicionais, opcoes } = lerArgumentos();
  const email = posicionais[0]?.trim().toLowerCase();
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    console.log('\nUso: npm run admin -- seu@email.com\n');
    process.exit(1);
  }
  const supabase = clienteAdmin();

  // Procura o usuário; se não existir, cria (já confirmado, sem senha).
  let id: string | undefined;
  for (let pagina = 1; !id; pagina++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page: pagina, perPage: 200 });
    if (error) throw error;
    id = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
    if (data.users.length < 200) break;
  }
  if (!id) {
    const { data, error } = await supabase.auth.admin.createUser({ email, email_confirm: true });
    if (error) throw error;
    id = data.user.id;
    console.log(`✔ Usuário criado: ${email}`);
  }

  const { error } = await supabase.from('administradores').upsert({ user_id: id, email });
  if (error) throw error;

  if (opcoes.senha) {
    const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
    const bloco = () => Array.from({ length: 4 }, () => letras[randomInt(letras.length)]).join('');
    const senha = typeof opcoes.senha === 'string' ? opcoes.senha : `${bloco()}-${bloco()}-${bloco()}`;
    if (senha.length < 8) throw new Error('Use uma senha com pelo menos 8 caracteres.');
    const { error: erroSenha } = await supabase.auth.admin.updateUserById(id, { password: senha });
    if (erroSenha) throw erroSenha;
    console.log(`✔ ${email} agora é administrador.\n\n  Entre em /entrar com:\n  E-mail: ${email}\n  Senha:  ${senha}\n\n  (Guarde num lugar seguro. Para trocar, rode este comando de novo.)\n`);
    return;
  }
  console.log(`✔ ${email} agora é administrador. Entre em /entrar para receber o link de acesso.\n`);
}

main().catch((e) => {
  console.error('\n✖', e instanceof Error ? e.message : e, '\n');
  process.exit(1);
});
