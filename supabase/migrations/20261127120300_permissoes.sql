-- =====================================================================================
-- PERMISSÕES EXPLÍCITAS DE TABELA
--
-- Não dependemos da opção "Grant API access to new tables automatically" do Supabase:
-- primeiro tiramos tudo e depois damos só o necessário. Quem pode ver/alterar cada LINHA
-- continua sendo decidido pelo RLS (arquivo de segurança).
--
-- IMPORTANTE para migrations futuras: toda tabela nova precisa de GRANT aqui (ou na
-- própria migration), senão o site não consegue lê-la.
-- =====================================================================================

revoke all on all tables in schema public from anon, authenticated, service_role;

-- Visitante (chave pública): só lê o cardápio. O RLS filtra lojas ativas e itens visíveis.
grant select on public.lojas, public.categorias, public.itens to anon;

-- Usuário logado: o RLS libera tudo só para administradores (e, no futuro, lojistas
-- na própria loja).
grant select, insert, update, delete on
  public.lojas, public.categorias, public.itens,
  public.clientes, public.pagamentos, public.assinaturas, public.membros_loja
to authenticated;
grant select on public.eventos_pagamento, public.administradores, public.painel_clientes to authenticated;

-- Chave secreta (só scripts no seu computador e, no futuro, webhooks de pagamento).
grant all on all tables in schema public to service_role;
