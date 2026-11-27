-- =====================================================================================
-- PRÉVIAS DE DEMONSTRAÇÃO
--
-- Para vender, você monta o cardápio de uma loja ANTES de ela virar cliente e manda o
-- link no direct. Com `demonstracao = true`, a página:
--   - não aparece no Google (noindex);
--   - mostra no topo um aviso discreto de que é uma prévia;
--   - avisa no começo da mensagem do WhatsApp que é um pedido de teste;
--   - fica fora do /controle (ainda não é cliente, não entra na cobrança).
-- Quando a loja fechar: mude para false e ajuste `data_inicio` em `clientes`.
-- =====================================================================================

alter table public.lojas add column demonstracao boolean not null default false;

comment on column public.lojas.demonstracao is
  'Prévia para mostrar a um possível cliente: não aparece no Google, mostra aviso de prévia e fica fora do controle. Mude para false quando a loja fechar.';

-- Mesma view de antes, só que sem as prévias.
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
    when pago_no_mes then 'em_dia'
    when data_inicio > (mes + interval '1 month - 1 day')::date then 'a_vencer'
    when hoje > vencimento then 'atrasado'
    when vencimento - hoje <= 5 then 'vence_logo'
    else 'a_vencer'
  end as situacao,
  case when ativo and not pago_no_mes then vencimento - hoje end as dias_para_vencer,
  observacoes
from base;
