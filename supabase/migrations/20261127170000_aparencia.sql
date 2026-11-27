-- =====================================================================================
-- APARÊNCIA PELO PAINEL (estilo e cores), só para administradores
--
-- O lojista não pode mudar estilo nem cores (as colunas não estão liberadas para o site).
-- Você, administrador, muda pelo painel /minha-loja → Dados da loja → Aparência, com
-- prévia ao vivo. A gravação passa por esta função, que confere se quem chama é admin.
-- =====================================================================================

-- A página de prévia (/previa/<loja>) não pode virar endereço de loja.
alter table public.lojas drop constraint slug_reservado;
alter table public.lojas add constraint slug_reservado
  check (slug not in ('controle', 'entrar', 'auth', 'api', 'amostra', 'admin', 'login', 'minha-loja', 'painel', 'previa'));

create function public.definir_aparencia(
  p_loja text,
  p_estilo public.estilo_visual,
  p_cor_principal text,
  p_cor_destaque text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.eh_admin() then
    raise exception 'Só administradores podem mudar a aparência da loja.' using errcode = '42501';
  end if;

  update public.lojas
     set estilo = p_estilo,
         cor_principal = p_cor_principal,
         cor_destaque = nullif(btrim(coalesce(p_cor_destaque, '')), '')
   where slug = p_loja;

  if not found then
    raise exception 'Loja "%" não encontrada.', p_loja using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.definir_aparencia(text, public.estilo_visual, text, text) from public, anon;
grant execute on function public.definir_aparencia(text, public.estilo_visual, text, text) to authenticated;
