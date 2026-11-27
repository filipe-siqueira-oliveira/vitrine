-- =====================================================================================
-- SEGURANÇA (Row Level Security)
--
--   Visitante (chave pública): lê SÓ lojas ativas e seus itens/categorias visíveis.
--   Você (admin logado):       lê e altera tudo.
--   Lojista (futuro):          altera só o cardápio da própria loja.
--   clientes, pagamentos, assinaturas, eventos: NUNCA legíveis pelo público.
-- =====================================================================================

-- Quem está logado é administrador?
create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.administradores a where a.user_id = (select auth.uid()));
$$;

-- -------------------------------------------------------------------------------------
-- ÚNICO LUGAR que decide se uma loja está no ar.
-- Hoje: o campo `ativo` da tabela clientes.
-- Futuro (cobrança automática): trocar o corpo desta função para considerar também o
-- status em `assinaturas` — o site e o RLS passam a obedecer sem mudar mais nada.
-- -------------------------------------------------------------------------------------
create or replace function public.loja_esta_ativa(p_loja text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.ativo from public.clientes c where c.loja = p_loja), false);
$$;

-- Quem pode editar o cardápio desta loja? (admin sempre; lojista só a própria — futuro)
create or replace function public.pode_editar_loja(p_loja text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.eh_admin()
      or exists (
        select 1 from public.membros_loja m
         where m.user_id = (select auth.uid()) and m.loja = p_loja
      );
$$;

-- Situação de um link: 'ativa', 'indisponivel' (desativada) ou 'inexistente'.
-- Não revela nenhum dado da loja, só a situação.
create or replace function public.situacao_loja(p_slug text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not exists (select 1 from public.lojas l where l.slug = lower(p_slug)) then 'inexistente'
    when public.loja_esta_ativa(lower(p_slug)) then 'ativa'
    else 'indisponivel'
  end;
$$;

-- Funções: ninguém executa por padrão; liberamos só o necessário.
revoke execute on function public.eh_admin() from public;
revoke execute on function public.loja_esta_ativa(text) from public;
revoke execute on function public.pode_editar_loja(text) from public;
revoke execute on function public.situacao_loja(text) from public;
revoke execute on function public.criar_cliente_da_loja() from public;
revoke execute on function public.preparar_pagamento() from public;
revoke execute on function public.atualizar_ultimo_pagamento() from public;
grant execute on function public.loja_esta_ativa(text) to anon, authenticated;
grant execute on function public.situacao_loja(text) to anon, authenticated;
grant execute on function public.eh_admin() to authenticated;
grant execute on function public.pode_editar_loja(text) to authenticated;

-- Liga o RLS em TODAS as tabelas
alter table public.lojas enable row level security;
alter table public.categorias enable row level security;
alter table public.itens enable row level security;
alter table public.clientes enable row level security;
alter table public.pagamentos enable row level security;
alter table public.assinaturas enable row level security;
alter table public.eventos_pagamento enable row level security;
alter table public.administradores enable row level security;
alter table public.membros_loja enable row level security;

-- Camada extra: o visitante não tem nem permissão de tabela nos dados privados
revoke all on public.clientes, public.pagamentos, public.assinaturas, public.eventos_pagamento,
  public.administradores, public.membros_loja from anon;
-- e só pode LER as tabelas públicas
revoke insert, update, delete, truncate, references, trigger on public.lojas, public.categorias, public.itens from anon;

-- ---------------------------------- LOJAS ----------------------------------
create policy "publico le lojas ativas" on public.lojas
  for select to anon, authenticated
  using (public.loja_esta_ativa(slug));

create policy "editores leem a propria loja" on public.lojas
  for select to authenticated
  using (public.pode_editar_loja(slug));

create policy "editores alteram a propria loja" on public.lojas
  for update to authenticated
  using (public.pode_editar_loja(slug))
  with check (public.pode_editar_loja(slug));

create policy "admin cria lojas" on public.lojas
  for insert to authenticated
  with check ((select public.eh_admin()));

create policy "admin apaga lojas" on public.lojas
  for delete to authenticated
  using ((select public.eh_admin()));

-- -------------------------------- CATEGORIAS --------------------------------
create policy "publico le categorias visiveis de lojas ativas" on public.categorias
  for select to anon, authenticated
  using (visivel and public.loja_esta_ativa(loja));

create policy "editores gerenciam categorias" on public.categorias
  for all to authenticated
  using (public.pode_editar_loja(loja))
  with check (public.pode_editar_loja(loja));

-- ---------------------------------- ITENS ----------------------------------
create policy "publico le itens visiveis de lojas ativas" on public.itens
  for select to anon, authenticated
  using (visivel and public.loja_esta_ativa(loja));

create policy "editores gerenciam itens" on public.itens
  for all to authenticated
  using (public.pode_editar_loja(loja))
  with check (public.pode_editar_loja(loja));

-- ------------------------- DADOS PRIVADOS (só admin) -------------------------
create policy "admin gerencia clientes" on public.clientes
  for all to authenticated
  using ((select public.eh_admin()))
  with check ((select public.eh_admin()));

create policy "admin gerencia pagamentos" on public.pagamentos
  for all to authenticated
  using ((select public.eh_admin()))
  with check ((select public.eh_admin()));

create policy "admin gerencia assinaturas" on public.assinaturas
  for all to authenticated
  using ((select public.eh_admin()))
  with check ((select public.eh_admin()));

create policy "admin le eventos de pagamento" on public.eventos_pagamento
  for select to authenticated
  using ((select public.eh_admin()));

-- ---------------------------------- ACESSO ----------------------------------
-- Administradores são cadastrados pelo script (chave secreta), nunca pelo site.
create policy "usuario ve o proprio registro de admin" on public.administradores
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "usuario ve as proprias lojas" on public.membros_loja
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.eh_admin()));

create policy "admin gerencia membros" on public.membros_loja
  for all to authenticated
  using ((select public.eh_admin()))
  with check ((select public.eh_admin()));
