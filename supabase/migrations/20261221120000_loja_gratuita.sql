-- =====================================================================================
-- LOJA GRATUITA PARA SEMPRE (vitalícia)
-- Algumas lojas não pagam mensalidade (ex.: Catleia). Marcadas como `gratuita`, elas:
--   * nunca aparecem como "atrasada" nem "vence logo" no /controle;
--   * não entram no "previsto do mês" nem no "falta receber";
--   * continuam podendo sair do ar pelo campo `ativo`, como qualquer loja.
-- Só o administrador altera (a tabela clientes já é só dele pelo RLS).
-- =====================================================================================

alter table public.clientes add column gratuita boolean not null default false;

comment on column public.clientes.gratuita is
  'Marcada = loja gratuita para sempre: sem mensalidade e nunca aparece como atrasada. Só o administrador altera.';

-- Mesma view de antes, com a situação "gratuita" e a coluna `gratuita` no fim
-- (CREATE OR REPLACE VIEW só aceita colunas novas no final).
create or replace view public.painel_clientes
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
  where not l.demonstracao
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
    when gratuita then 'gratuita'
    when pago_no_mes then 'em_dia'
    when data_inicio > (mes + interval '1 month - 1 day')::date then 'a_vencer'
    when hoje > vencimento then 'atrasado'
    when vencimento - hoje <= 5 then 'vence_logo'
    else 'a_vencer'
  end as situacao,
  case when ativo and not gratuita and not pago_no_mes then vencimento - hoje end as dias_para_vencer,
  observacoes,
  gratuita
from base;

comment on view public.painel_clientes is
  'Situação de cada cliente no mês (em dia, vence logo, atrasado, gratuita, inativo). Só leitura.';
