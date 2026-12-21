-- =====================================================================================
-- AUTONOMIA DO LOJISTA
--
-- O dono da loja passa a mudar pelo painel (/minha-loja) também:
--   • estilo e cores (antes só o administrador, pela função definir_aparencia);
--   • o jeito de pedir (carrinho ou direto no WhatsApp);
--   • as mensagens que vão para o WhatsApp;
--   • os textos dos campos que o cliente preenche (pergunta, texto de exemplo e ajuda).
--
-- Continua só com você: endereço do link (slug), marcação de prévia (demonstracao),
-- ligar/desligar a loja, mensalidade e "gratuita para sempre" (tabela clientes).
-- =====================================================================================

-- 1) Textos dos campos do pedido. Só guarda o que a loja mudou; o resto usa o padrão
--    do site (src/domain/textos.ts). Ex: {"nomeExemplo": "Seu nome e sobrenome"}
alter table public.lojas
  add column textos jsonb not null default '{}'::jsonb
    constraint textos_objeto check (jsonb_typeof(textos) = 'object')
    constraint textos_tamanho check (octet_length(textos::text) <= 8000);

comment on column public.lojas.textos is
  'Textos dos campos que o cliente preenche, só os que a loja mudou. Ex: {"nomeExemplo": "Seu nome e sobrenome"}. Chaves e padrões em src/domain/textos.ts';

-- 2) Mensagem vazia passa a significar "a loja não quer essa mensagem" (ex.: sem o
--    "Obrigado!" no fim). Antes, vazio era "usa a padrão": as que já estavam vazias viram
--    null, para continuar como estavam.
update public.lojas set msg_item = null where btrim(msg_item) = '';
update public.lojas set msg_pedido_inicio = null where btrim(msg_pedido_inicio) = '';
update public.lojas set msg_pedido_fim = null where btrim(msg_pedido_fim) = '';
update public.lojas set msg_contato = null where btrim(msg_contato) = '';

comment on column public.lojas.msg_item is 'Mensagem do modo direto. Null = padrão; vazio = sem mensagem. Variáveis: {loja} {item} {preco} {categoria}. Trechos entre [ ] somem se a variável estiver vazia';
comment on column public.lojas.msg_pedido_inicio is 'Primeira linha do pedido. Null = padrão; vazio = sem essa linha. Variáveis: {loja} {cliente}';
comment on column public.lojas.msg_pedido_fim is 'Última linha do pedido. Null = padrão; vazio = sem essa linha. Variáveis: {loja} {cliente}';
comment on column public.lojas.msg_contato is 'Mensagem do botão de WhatsApp geral. Null = padrão; vazio = conversa em branco. Variável: {loja}';

-- 3) Agora o lojista escreve as mensagens: um limite evita textos gigantes no link do WhatsApp.
alter table public.lojas
  add constraint msg_item_tamanho check (char_length(msg_item) <= 1000),
  add constraint msg_pedido_inicio_tamanho check (char_length(msg_pedido_inicio) <= 1000),
  add constraint msg_pedido_fim_tamanho check (char_length(msg_pedido_fim) <= 1000),
  add constraint msg_contato_tamanho check (char_length(msg_contato) <= 1000);

-- 4) Colunas que o lojista passa a alterar (somam às liberadas em 20261127150000_painel_lojista).
--    O RLS ("editores alteram a propria loja") continua garantindo: só a própria loja.
grant update (
  estilo, cor_principal, cor_destaque, modo_pedido,
  msg_item, msg_pedido_inicio, msg_pedido_fim, msg_contato,
  textos
) on public.lojas to authenticated;

-- 5) A aparência agora é gravada direto na tabela (com o RLS), então a função que só
--    deixava o administrador mudar não é mais usada.
drop function public.definir_aparencia(text, public.estilo_visual, text, text);
