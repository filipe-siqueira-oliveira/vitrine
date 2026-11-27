/**
 * Cadastra (ou confirma) o SEU e-mail como administrador do /controle.
 *
 *   npm run admin -- seu@email.com
 *
 * Depois é só abrir /entrar, digitar o e-mail e clicar no link que chegar.
 */
import { clienteAdmin } from './lib/supabase-admin';
import { lerArgumentos } from './lib/texto';

async function main() {
  const email = lerArgumentos().posicionais[0]?.trim().toLowerCase();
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
  console.log(`✔ ${email} agora é administrador. Entre em /entrar para receber o link de acesso.\n`);
}

main().catch((e) => {
  console.error('\n✖', e instanceof Error ? e.message : e, '\n');
  process.exit(1);
});
