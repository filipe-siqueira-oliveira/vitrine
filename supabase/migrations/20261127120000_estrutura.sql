-- =====================================================================================
-- ESTRUTURA DO BANCO: lojas, categorias, itens (públicos) e controle de clientes (privado)
--
-- Regras de ouro para editar no Table Editor:
--   * Nas tabelas filhas, a coluna `loja` guarda o ENDEREÇO da loja (ex: chapa-do-tonho).
--   * A coluna `categoria` do item guarda o NOME da categoria (ex: Burgers).
--   * Renomear uma loja ou categoria atualiza tudo que depende dela automaticamente.
--   * Nenhuma regra depende de duas colunas ao mesmo tempo, para você poder editar
--     célula por célula sem erro (ex: marcar promoção antes de digitar o preço).
-- =====================================================================================

-- Tipos que aparecem como lista de escolha no Table Editor
create type public.modo_pedido as enum ('carrinho', 'direto');
create type public.origem_pagamento as enum ('manual', 'asaas', 'mercadopago');
create type public.provedor_pagamento as enum ('asaas', 'mercadopago');
create type public.status_assinatura as enum ('pendente', 'ativa', 'atrasada', 'cancelada');

-- Data de "hoje" no horário de Brasília (o servidor do banco usa UTC)
create or replace function public.hoje_brasil()
returns date
language sql
stable
set search_path = ''
as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

-- Atualiza a coluna atualizado_em sozinha a cada alteração
create or replace function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

-- -------------------------------------------------------------------------------------
-- LOJAS: perfil público e configurações de cada cardápio
-- -------------------------------------------------------------------------------------
create table public.lojas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    constraint slug_formato check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
    -- Endereços usados pelo próprio site não podem virar loja
    constraint slug_reservado check (slug not in ('controle', 'entrar', 'auth', 'api', 'amostra', 'admin', 'login')),
  nome text not null
    constraint nome_preenchido check (length(btrim(nome)) > 0),
  descricao text,
  logo text,
  cor_principal text not null default '#1F2937'
    constraint cor_principal_formato check (cor_principal ~ '^#[0-9A-F]{6}$'),
  cor_destaque text
    constraint cor_destaque_formato check (cor_destaque ~ '^#[0-9A-F]{6}$'),
  whatsapp text not null
    constraint whatsapp_formato check (whatsapp ~ '^[0-9]{12,13}$'),
  instagram text,
  horario text,
  endereco text,
  modo_pedido public.modo_pedido not null default 'carrinho',
  aceita_entrega boolean not null default true,
  aceita_retirada boolean not null default true,
  taxa_entrega numeric(10, 2) constraint taxa_entrega_positiva check (taxa_entrega >= 0),
  aceita_pix boolean not null default true,
  aceita_dinheiro boolean not null default true,
  aceita_cartao boolean not null default true,
  chave_pix text,
  pede_data boolean not null default false,
  msg_item text,
  msg_pedido_inicio text,
  msg_pedido_fim text,
  msg_contato text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.lojas is 'Perfil público e configurações de cada cardápio. O link é seucatalogofacil.com.br/<slug>.';
comment on column public.lojas.slug is 'Final do link (só letras minúsculas, números e hífen). Ex: chapa-do-tonho';
comment on column public.lojas.logo is 'Nome do arquivo na pasta da loja no Storage (ex: logo.webp) ou um link completo';
comment on column public.lojas.cor_principal is 'Cor da faixa do topo, formato #RRGGBB';
comment on column public.lojas.cor_destaque is 'Cor dos botões e cupons. Vazio = usa a principal';
comment on column public.lojas.whatsapp is 'Pode digitar com máscara, ex: (11) 98888-7777. O 55 é colocado sozinho';
comment on column public.lojas.instagram is 'Usuário do Instagram, com ou sem @';
comment on column public.lojas.taxa_entrega is 'Vazio = taxa a combinar';
comment on column public.lojas.pede_data is 'Mostra o campo "data desejada" na finalização (bom para encomendas)';
comment on column public.lojas.msg_item is 'Mensagem do modo direto. Vazio = padrão. Variáveis: {loja} {item} {preco} {categoria}. Trechos entre [ ] somem se a variável estiver vazia';
comment on column public.lojas.msg_pedido_inicio is 'Primeira linha do pedido. Vazio = padrão. Variáveis: {loja} {cliente}';
comment on column public.lojas.msg_pedido_fim is 'Última linha do pedido. Vazio = padrão. Variáveis: {loja} {cliente}';
comment on column public.lojas.msg_contato is 'Mensagem do botão de WhatsApp geral. Vazio = padrão. Variável: {loja}';

-- Deixa os valores no formato certo antes de salvar (aceita digitação "solta")
create or replace function public.normalizar_loja()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  digitos text;
begin
  new.slug := lower(btrim(new.slug));
  new.nome := btrim(new.nome);

  -- Cores: aceita "f4b41a", "#f4b41a" ou com espaços
  if new.cor_principal is not null then
    new.cor_principal := upper(btrim(new.cor_principal));
    if left(new.cor_principal, 1) <> '#' then new.cor_principal := '#' || new.cor_principal; end if;
  end if;
  new.cor_destaque := nullif(upper(btrim(coalesce(new.cor_destaque, ''))), '');
  if new.cor_destaque is not null and left(new.cor_destaque, 1) <> '#' then
    new.cor_destaque := '#' || new.cor_destaque;
  end if;

  -- WhatsApp: só números, com 55 na frente quando vier só DDD + número
  digitos := regexp_replace(coalesce(new.whatsapp, ''), '[^0-9]', '', 'g');
  if length(digitos) in (10, 11) then digitos := '55' || digitos; end if;
  new.whatsapp := digitos;

  -- Instagram: guarda só o usuário
  new.instagram := nullif(
    regexp_replace(btrim(coalesce(new.instagram, '')), '^(https?://)?(www\.)?(instagram\.com/)?@?([^/?#]+).*$', '\4'),
    ''
  );
  return new;
end;
$$;

create trigger lojas_normalizar before insert or update on public.lojas
  for each row execute function public.normalizar_loja();
create trigger lojas_atualizado_em before update on public.lojas
  for each row execute function public.tocar_atualizado_em();

-- -------------------------------------------------------------------------------------
-- CATEGORIAS
-- -------------------------------------------------------------------------------------
create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  loja text not null references public.lojas (slug) on update cascade on delete cascade,
  nome text not null constraint nome_preenchido check (length(btrim(nome)) > 0),
  ordem integer not null default 0,
  visivel boolean not null default true,
  criado_em timestamptz not null default now(),
  constraint categoria_unica_na_loja unique (loja, nome)
);

comment on table public.categorias is 'Categorias do cardápio. Opcional: loja sem categorias vira uma lista única.';
comment on column public.categorias.loja is 'Endereço da loja (slug), ex: chapa-do-tonho';
comment on column public.categorias.ordem is 'Menor número aparece primeiro';

create index categorias_loja_ordem on public.categorias (loja, ordem);

-- -------------------------------------------------------------------------------------
-- ITENS
-- -------------------------------------------------------------------------------------
create table public.itens (
  id uuid primary key default gen_random_uuid(),
  loja text not null references public.lojas (slug) on update cascade on delete cascade,
  categoria text,
  nome text not null constraint nome_preenchido check (length(btrim(nome)) > 0),
  descricao text,
  preco numeric(10, 2) constraint preco_positivo check (preco >= 0),
  foto text,
  ordem integer not null default 0,
  disponivel boolean not null default true,
  visivel boolean not null default true,
  promocao boolean not null default false,
  preco_promocional numeric(10, 2) constraint preco_promocional_positivo check (preco_promocional >= 0),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  -- A categoria precisa existir na mesma loja. Se a categoria for apagada, o item fica sem categoria.
  constraint item_categoria_existe foreign key (loja, categoria)
    references public.categorias (loja, nome) on update cascade on delete set null (categoria)
);

comment on table public.itens is 'Itens do cardápio. Só o nome é obrigatório.';
comment on column public.itens.loja is 'Endereço da loja (slug), ex: chapa-do-tonho';
comment on column public.itens.categoria is 'Nome exato da categoria (opcional)';
comment on column public.itens.preco is 'Vazio = "sob consulta" / "a combinar"';
comment on column public.itens.foto is 'Nome do arquivo na pasta da loja no Storage (ex: x-bacon.webp) ou um link completo';
comment on column public.itens.disponivel is 'Desmarcado = aparece como esgotado e não pode ser pedido';
comment on column public.itens.visivel is 'Desmarcado = some do cardápio (sem apagar)';
comment on column public.itens.promocao is 'Marcado = aparece nos destaques do topo';
comment on column public.itens.preco_promocional is 'Preço da promoção (usado no pedido quando promocao está marcado)';

create index itens_loja_ordem on public.itens (loja, ordem);
create index itens_loja_categoria on public.itens (loja, categoria);

create or replace function public.normalizar_nomes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.nome := btrim(new.nome);
  return new;
end;
$$;

create trigger categorias_normalizar before insert or update on public.categorias
  for each row execute function public.normalizar_nomes();
create trigger itens_normalizar before insert or update on public.itens
  for each row execute function public.normalizar_nomes();
create trigger itens_atualizado_em before update on public.itens
  for each row execute function public.tocar_atualizado_em();

-- -------------------------------------------------------------------------------------
-- CLIENTES: seu controle (ativar/desativar a página + cobrança). PRIVADO.
-- -------------------------------------------------------------------------------------
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  loja text not null unique references public.lojas (slug) on update cascade on delete cascade,
  responsavel text,
  whatsapp_responsavel text,
  ativo boolean not null default true,
  mensalidade numeric(10, 2) not null default 20.00 constraint mensalidade_positiva check (mensalidade >= 0),
  dia_vencimento smallint not null default 10 constraint dia_vencimento_valido check (dia_vencimento between 1 and 31),
  data_inicio date not null default public.hoje_brasil(),
  ultimo_pagamento date,
  observacoes text,
  criado_em timestamptz not null default now()
);

comment on table public.clientes is 'Seu controle de clientes. Desmarque "ativo" para tirar o cardápio do ar (mostra "indisponível no momento").';
comment on column public.clientes.ativo is 'Desmarcado = o link mostra "cardápio indisponível no momento"';
comment on column public.clientes.dia_vencimento is 'Dia do mês em que a mensalidade vence (1 a 31). Em meses curtos, vale o último dia';
comment on column public.clientes.ultimo_pagamento is 'Preenchido sozinho a partir da tabela pagamentos';

-- Toda loja nova ganha automaticamente seu registro de cliente
create or replace function public.criar_cliente_da_loja()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.clientes (loja) values (new.slug) on conflict (loja) do nothing;
  return new;
end;
$$;

create trigger lojas_criar_cliente after insert on public.lojas
  for each row execute function public.criar_cliente_da_loja();

-- -------------------------------------------------------------------------------------
-- PAGAMENTOS: um registro por Pix recebido (histórico). PRIVADO.
-- -------------------------------------------------------------------------------------
create table public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  loja text not null references public.lojas (slug) on update cascade on delete cascade,
  valor numeric(10, 2) constraint valor_positivo check (valor >= 0),
  pago_em date not null default public.hoje_brasil(),
  mes_referencia date not null default date_trunc('month', public.hoje_brasil())::date,
  forma text not null default 'pix',
  origem public.origem_pagamento not null default 'manual',
  id_no_provedor text unique,
  observacao text,
  criado_em timestamptz not null default now()
);

comment on table public.pagamentos is 'Histórico de pagamentos (um registro por mensalidade recebida).';
comment on column public.pagamentos.valor is 'Vazio = usa a mensalidade do cliente';
comment on column public.pagamentos.mes_referencia is 'Mês que este pagamento cobre (qualquer dia do mês serve)';
comment on column public.pagamentos.id_no_provedor is 'Futuro: ID do pagamento no Asaas/Mercado Pago';

create index pagamentos_loja_mes on public.pagamentos (loja, mes_referencia);

create or replace function public.preparar_pagamento()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.mes_referencia := date_trunc('month', new.mes_referencia)::date;
  if new.valor is null then
    select c.mensalidade into new.valor from public.clientes c where c.loja = new.loja;
  end if;
  return new;
end;
$$;

create or replace function public.atualizar_ultimo_pagamento()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  alvo text := coalesce(new.loja, old.loja);
begin
  update public.clientes c
     set ultimo_pagamento = (select max(p.pago_em) from public.pagamentos p where p.loja = alvo)
   where c.loja = alvo;
  if tg_op = 'UPDATE' and old.loja is distinct from new.loja then
    update public.clientes c
       set ultimo_pagamento = (select max(p.pago_em) from public.pagamentos p where p.loja = old.loja)
     where c.loja = old.loja;
  end if;
  return null;
end;
$$;

create trigger pagamentos_preparar before insert or update on public.pagamentos
  for each row execute function public.preparar_pagamento();
create trigger pagamentos_ultimo after insert or update or delete on public.pagamentos
  for each row execute function public.atualizar_ultimo_pagamento();

-- -------------------------------------------------------------------------------------
-- FUTURO (tabelas vazias por enquanto): cobrança recorrente automática
-- -------------------------------------------------------------------------------------
create table public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  loja text not null unique references public.lojas (slug) on update cascade on delete cascade,
  provedor public.provedor_pagamento not null,
  id_cliente_provedor text,
  id_assinatura_provedor text unique,
  status public.status_assinatura not null default 'pendente',
  proximo_vencimento date,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.assinaturas is 'FUTURO: assinatura de cada cliente no Asaas/Mercado Pago. Vazia enquanto a cobrança for manual.';

create trigger assinaturas_atualizado_em before update on public.assinaturas
  for each row execute function public.tocar_atualizado_em();

create table public.eventos_pagamento (
  id uuid primary key default gen_random_uuid(),
  provedor public.provedor_pagamento not null,
  id_evento text,
  tipo text not null,
  loja text references public.lojas (slug) on update cascade on delete set null,
  dados jsonb not null default '{}'::jsonb,
  recebido_em timestamptz not null default now(),
  processado_em timestamptz,
  erro text,
  constraint evento_unico unique (provedor, id_evento)
);

comment on table public.eventos_pagamento is 'FUTURO: histórico dos avisos (webhooks) enviados pelo provedor de pagamento.';

-- -------------------------------------------------------------------------------------
-- ACESSO: administradores (você) e membros de loja (futuro painel do lojista)
-- -------------------------------------------------------------------------------------
create table public.administradores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  criado_em timestamptz not null default now()
);

comment on table public.administradores is 'Quem pode entrar no /controle. Cadastre com: npm run admin -- seu@email.com';

create table public.membros_loja (
  user_id uuid not null references auth.users (id) on delete cascade,
  loja text not null references public.lojas (slug) on update cascade on delete cascade,
  papel text not null default 'dono',
  criado_em timestamptz not null default now(),
  primary key (user_id, loja)
);

comment on table public.membros_loja is 'FUTURO: lojistas que poderão editar o próprio cardápio. Vazia por enquanto.';
create index membros_loja_loja on public.membros_loja (loja);
