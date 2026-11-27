-- =====================================================================================
-- PAINEL DO LOJISTA (/minha-loja)
--
-- Cada dono de loja entra com e-mail e senha (criados por você com `npm run lojista`) e
-- edita o próprio cardápio. Quem pode editar qual loja já era decidido pelo RLS
-- (`pode_editar_loja`: administradores + quem está em `membros_loja`). Aqui entram os
-- ajustes que faltavam para abrir o site aos lojistas.
-- =====================================================================================

-- 1) As novas páginas não podem virar endereço de loja.
alter table public.lojas drop constraint slug_reservado;
alter table public.lojas add constraint slug_reservado
  check (slug not in ('controle', 'entrar', 'auth', 'api', 'amostra', 'admin', 'login', 'minha-loja', 'painel'));

-- 2) Pelo site (usuário logado), a tabela `lojas` só pode ser ALTERADA nestas colunas.
--    Criar ou apagar loja e mexer em endereço (slug), cores, modo de pedido, modelos de
--    mensagem e na marcação de prévia continua só com você (Table Editor ou scripts).
revoke insert, update, delete on public.lojas from authenticated;
grant update (
  nome, descricao, logo, whatsapp, instagram, horario, endereco,
  aceita_entrega, aceita_retirada, taxa_entrega,
  aceita_pix, aceita_dinheiro, aceita_cartao, chave_pix,
  pede_data
) on public.lojas to authenticated;

-- 3) Reordenar numa ida só: a posição de cada id na lista vira a nova `ordem`.
--    SECURITY INVOKER: o RLS vale normalmente, então ids de outras lojas são ignorados.
create function public.reordenar_itens(p_ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.itens i
     set ordem = x.pos::int
    from unnest(p_ids) with ordinality as x(id, pos)
   where i.id = x.id
     and i.ordem is distinct from x.pos::int;
$$;

create function public.reordenar_categorias(p_ids uuid[])
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.categorias c
     set ordem = x.pos::int
    from unnest(p_ids) with ordinality as x(id, pos)
   where c.id = x.id
     and c.ordem is distinct from x.pos::int;
$$;

revoke execute on function public.reordenar_itens(uuid[]) from public, anon;
revoke execute on function public.reordenar_categorias(uuid[]) from public, anon;
grant execute on function public.reordenar_itens(uuid[]) to authenticated;
grant execute on function public.reordenar_categorias(uuid[]) to authenticated;
