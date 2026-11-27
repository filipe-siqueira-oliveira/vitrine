-- =====================================================================================
-- PAINEL DE CLIENTES (só leitura) e STORAGE DAS FOTOS
-- =====================================================================================

-- -------------------------------------------------------------------------------------
-- painel_clientes: a situação de cada cliente, calculada.
--
-- Regras:
--   * "em dia"      = existe pagamento com mês de referência = mês atual
--   * vencimento    = dia_vencimento do mês atual (em meses curtos, o último dia).
--                     No mês em que o cliente começou, se ele entrou depois do dia de
--                     vencimento, a primeira mensalidade vence no próprio dia de início.
--   * "vence logo"  = não pagou e vence em até 5 dias
--   * "atrasado"    = não pagou e o vencimento já passou
--
-- `security_invoker = true` é ESSENCIAL: faz a visão respeitar o RLS das tabelas.
-- Sem isso, uma visão "fura" o RLS e o público poderia ler os dados de cobrança.
-- -------------------------------------------------------------------------------------
create view public.painel_clientes
with (security_invoker = true)
as
with ref as (
  select
    public.hoje_brasil() as hoje,
    date_trunc('month', public.hoje_brasil())::date as mes
),
base as (
  select
    c.*,
    l.nome as nome_loja,
    ref.hoje,
    ref.mes,
    greatest(
      make_date(
        extract(year from ref.mes)::int,
        extract(month from ref.mes)::int,
        least(c.dia_vencimento::int, extract(day from (ref.mes + interval '1 month - 1 day'))::int)
      ),
      c.data_inicio
    ) as vencimento,
    exists (
      select 1 from public.pagamentos p
       where p.loja = c.loja and p.mes_referencia = ref.mes
    ) as pago_no_mes
  from public.clientes c
  join public.lojas l on l.slug = c.loja
  cross join ref
)
select
  loja,
  nome_loja,
  responsavel,
  whatsapp_responsavel,
  ativo,
  mensalidade,
  dia_vencimento,
  data_inicio,
  vencimento,
  ultimo_pagamento,
  pago_no_mes,
  case
    when not ativo then 'inativo'
    when pago_no_mes then 'em_dia'
    when data_inicio > (mes + interval '1 month - 1 day')::date then 'a_vencer'
    when hoje > vencimento then 'atrasado'
    when vencimento - hoje <= 5 then 'vence_logo'
    else 'a_vencer'
  end as situacao,
  case when ativo and not pago_no_mes then vencimento - hoje end as dias_para_vencer,
  observacoes
from base;

comment on view public.painel_clientes is 'Situação de cada cliente no mês (em dia, vence logo, atrasado, inativo). Só leitura.';

revoke all on public.painel_clientes from anon;
grant select on public.painel_clientes to authenticated;

-- -------------------------------------------------------------------------------------
-- STORAGE: bucket público "cardapios" (uma pasta por loja: cardapios/<slug>/foto.webp)
--   * Qualquer pessoa vê uma foto pelo link (necessário para o cardápio).
--   * Ninguém consegue LISTAR os arquivos.
--   * Enviar/trocar/apagar: só admin (e, no futuro, o lojista na própria pasta).
-- -------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cardapios',
  'cardapios',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "editores leem fotos da propria loja" on storage.objects
  for select to authenticated
  using (bucket_id = 'cardapios' and public.pode_editar_loja((storage.foldername(name))[1]));

create policy "editores enviam fotos da propria loja" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cardapios' and public.pode_editar_loja((storage.foldername(name))[1]));

create policy "editores trocam fotos da propria loja" on storage.objects
  for update to authenticated
  using (bucket_id = 'cardapios' and public.pode_editar_loja((storage.foldername(name))[1]))
  with check (bucket_id = 'cardapios' and public.pode_editar_loja((storage.foldername(name))[1]));

create policy "editores apagam fotos da propria loja" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cardapios' and public.pode_editar_loja((storage.foldername(name))[1]));
