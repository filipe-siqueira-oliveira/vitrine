-- =====================================================================================
-- LOJAS DE DEMONSTRAÇÃO (nomes, textos e números inventados)
-- As fotos são enviadas ao Storage pelo comando: npm run seed:fotos
-- Para testar o envio do pedido, troque o WhatsApp das lojas pelo seu número.
-- =====================================================================================

-- 1) HAMBURGUERIA — modo carrinho, entrega e retirada, promoções, itens com e sem foto
insert into public.lojas (
  slug, nome, descricao, logo, cor_principal, cor_destaque, whatsapp, instagram, horario, endereco,
  modo_pedido, aceita_entrega, aceita_retirada, taxa_entrega, aceita_pix, aceita_dinheiro, aceita_cartao, chave_pix
) values (
  'chapa-do-tonho',
  'Chapa do Tonho',
  'Smash burger na chapa, batata rústica e milkshake. Feito na hora, do jeito que você pedir.',
  'logo.webp',
  '#F4B41A',
  '#C8102E',
  '(11) 90000-0001',
  '@chapadotonho.demo',
  'Terça a domingo, das 18h às 23h30',
  'Rua das Laranjeiras, 412, Vila Nova',
  'carrinho', true, true, 6.00, true, true, true,
  'pix@chapadotonho.demo'
);

insert into public.categorias (loja, nome, ordem) values
  ('chapa-do-tonho', 'Smash burgers', 1),
  ('chapa-do-tonho', 'Combos', 2),
  ('chapa-do-tonho', 'Porções', 3),
  ('chapa-do-tonho', 'Bebidas', 4),
  ('chapa-do-tonho', 'Sobremesas', 5);

insert into public.itens (loja, categoria, nome, descricao, preco, foto, ordem, disponivel, promocao, preco_promocional) values
  ('chapa-do-tonho', 'Smash burgers', 'Smash clássico', 'Pão brioche, blend de 90 g, queijo prato e molho da casa.', 24.00, 'smash-classico.webp', 1, true, false, null),
  ('chapa-do-tonho', 'Smash burgers', 'Smash duplo', 'Dois blends de 90 g, cheddar duplo e cebola caramelizada.', 32.00, 'smash-duplo.webp', 2, true, true, 27.90),
  ('chapa-do-tonho', 'Smash burgers', 'Smash bacon', 'Blend de 90 g, bacon crocante, cheddar e maionese defumada.', 30.00, 'smash-bacon.webp', 3, true, false, null),
  ('chapa-do-tonho', 'Smash burgers', 'Smash salada', 'Alface, tomate, cebola roxa e picles no pão de batata.', 26.00, null, 4, true, false, null),
  ('chapa-do-tonho', 'Smash burgers', 'Smash vegetariano', 'Burger de grão-de-bico, queijo prato e maionese verde.', 28.00, null, 5, true, false, null),
  ('chapa-do-tonho', 'Smash burgers', 'Monstro da chapa', 'Três blends, três queijos e muito bacon. Para quem chega com fome de verdade.', 44.00, 'monstro-da-chapa.webp', 6, false, false, null),
  ('chapa-do-tonho', 'Combos', 'Combo clássico', 'Smash clássico, batata rústica pequena e bebida.', 38.00, 'combo-classico.webp', 1, true, true, 32.90),
  ('chapa-do-tonho', 'Combos', 'Combo casal', 'Dois smash duplos, batata rústica grande e duas bebidas.', 78.00, null, 2, true, true, 64.90),
  ('chapa-do-tonho', 'Porções', 'Batata rústica', 'Com páprica defumada e alecrim.', 18.00, 'batata-rustica.webp', 1, true, false, null),
  ('chapa-do-tonho', 'Porções', 'Batata cheddar e bacon', 'Batata rústica coberta com creme de cheddar e bacon.', 26.00, 'batata-cheddar-bacon.webp', 2, true, false, null),
  ('chapa-do-tonho', 'Porções', 'Onion rings', null, 22.00, 'onion-rings.webp', 3, true, false, null),
  ('chapa-do-tonho', 'Porções', 'Nuggets (10 unidades)', null, 19.00, null, 4, true, false, null),
  ('chapa-do-tonho', 'Bebidas', 'Refrigerante lata', null, 6.00, null, 1, true, false, null),
  ('chapa-do-tonho', 'Bebidas', 'Suco natural', 'Laranja, limão ou maracujá. Diga o sabor na observação.', 9.00, null, 2, true, false, null),
  ('chapa-do-tonho', 'Bebidas', 'Milkshake de chocolate', 'Sorvete de baunilha batido com calda de chocolate. 400 ml.', 18.00, 'milkshake-chocolate.webp', 3, true, false, null),
  ('chapa-do-tonho', 'Bebidas', 'Água sem gás', null, 4.00, null, 4, true, false, null),
  ('chapa-do-tonho', 'Sobremesas', 'Brownie com sorvete', 'Brownie quentinho com uma bola de sorvete de creme.', 16.00, 'brownie-com-sorvete.webp', 1, true, false, null);

-- 2) DOCERIA — modo carrinho com data desejada, encomendas de Natal, itens sem preço
insert into public.lojas (
  slug, nome, descricao, logo, cor_principal, cor_destaque, whatsapp, instagram, horario, endereco,
  modo_pedido, aceita_entrega, aceita_retirada, taxa_entrega, aceita_pix, aceita_dinheiro, aceita_cartao,
  chave_pix, pede_data, msg_pedido_inicio, msg_pedido_fim
) values (
  'ponto-de-acucar',
  'Ponto de Açúcar',
  'Doces finos, bolos no pote e encomendas para festas. Feito à mão, em pequenas fornadas.',
  'logo.webp',
  '#4A2B29',
  '#F29CB7',
  '(21) 90000-0002',
  'pontodeacucar.demo',
  E'Encomendas com 2 dias de antecedência\nRetirada de terça a sábado, das 10h às 19h',
  'Rua dos Confeiteiros, 88, Jardim Botânico',
  'carrinho', true, true, null, true, true, false,
  '21900000002',
  true,
  'Oi, {loja}! Gostaria de fazer uma encomenda:',
  'Fico no aguardo da confirmação. Obrigada!'
);

insert into public.categorias (loja, nome, ordem) values
  ('ponto-de-acucar', 'Encomendas de Natal', 1),
  ('ponto-de-acucar', 'Bolos no pote', 2),
  ('ponto-de-acucar', 'Docinhos', 3),
  ('ponto-de-acucar', 'Tortas', 4);

insert into public.itens (loja, categoria, nome, descricao, preco, foto, ordem, disponivel, promocao, preco_promocional) values
  ('ponto-de-acucar', 'Encomendas de Natal', 'Panetone trufado', 'Massa de fermentação natural com recheio cremoso de chocolate meio amargo. 750 g.', 89.00, 'panetone-trufado.webp', 1, true, false, null),
  ('ponto-de-acucar', 'Encomendas de Natal', 'Mini panetone', 'Lançamento da temporada: a mesma receita em 150 g, ótimo para presentear.', null, 'mini-panetone.webp', 2, true, true, 24.90),
  ('ponto-de-acucar', 'Encomendas de Natal', 'Kit presente de Natal', 'Caixa com 12 doces finos, 1 mini panetone e cartão escrito à mão.', 69.00, 'kit-presente-natal.webp', 3, true, true, 59.00),
  ('ponto-de-acucar', 'Encomendas de Natal', 'Ceia doce completa', 'Torta de nozes, pavê de chocolate e 30 docinhos. Serve até 10 pessoas.', null, 'ceia-doce.webp', 4, true, false, null),
  ('ponto-de-acucar', 'Encomendas de Natal', 'Panetone de frutas', 'Frutas cristalizadas e uvas-passas maceradas no rum. 750 g.', 75.00, null, 5, true, false, null),
  ('ponto-de-acucar', 'Encomendas de Natal', 'Pavê de Natal', 'Tamanho e sabor sob encomenda.', null, null, 6, true, false, null),
  ('ponto-de-acucar', 'Encomendas de Natal', 'Rabanada recheada (6 unidades)', null, 36.00, null, 7, true, false, null),
  ('ponto-de-acucar', 'Bolos no pote', 'Bolo no pote de chocolate', 'Massa de cacau, brigadeiro cremoso e raspas de chocolate.', 14.00, 'bolo-no-pote-chocolate.webp', 1, true, false, null),
  ('ponto-de-acucar', 'Bolos no pote', 'Bolo no pote de morango', 'Massa branca, creme de leite em pó e morangos frescos.', 15.00, 'bolo-no-pote-morango.webp', 2, true, false, null),
  ('ponto-de-acucar', 'Bolos no pote', 'Red velvet', 'Massa aveludada com creme de cream cheese.', 16.00, 'red-velvet.webp', 3, true, true, 12.90),
  ('ponto-de-acucar', 'Bolos no pote', 'Bolo no pote de limão', null, 14.00, null, 4, true, false, null),
  ('ponto-de-acucar', 'Docinhos', 'Brigadeiro gourmet (cento)', 'Chocolate belga, granulado de verdade. Escolha até 3 sabores na observação.', 160.00, 'brigadeiro-gourmet.webp', 1, true, false, null),
  ('ponto-de-acucar', 'Docinhos', 'Caixa com 6 doces finos', 'Seleção da semana em caixinha para presente.', 32.00, 'caixa-brigadeiros.webp', 2, true, false, null),
  ('ponto-de-acucar', 'Docinhos', 'Beijinho (cento)', null, 150.00, null, 3, true, false, null),
  ('ponto-de-acucar', 'Docinhos', 'Docinhos para festa', 'Sabores e quantidades sob encomenda.', null, null, 4, true, false, null),
  ('ponto-de-acucar', 'Tortas', 'Torta de limão', 'Massa amanteigada, creme de limão siciliano e merengue maçaricado.', 85.00, 'torta-de-limao.webp', 1, true, false, null),
  ('ponto-de-acucar', 'Tortas', 'Torta holandesa', null, 95.00, null, 2, false, false, null);

-- 3) BOLOS PERSONALIZADOS — modo direto (cada item abre o WhatsApp), sem categorias, sem logo
insert into public.lojas (
  slug, nome, descricao, logo, cor_principal, cor_destaque, whatsapp, instagram, horario,
  modo_pedido, msg_item
) values (
  'bolos-da-marieta',
  'Bolos da Marieta',
  'Bolos personalizados para aniversários, chás e casamentos. Conte sua ideia e a gente cria junto.',
  null,
  '#1E7268',
  '#F2A65A',
  '(31) 90000-0003',
  'bolosdamarieta.demo',
  'Atendimento pelo WhatsApp de segunda a sábado',
  'direto',
  'Oi, {loja}! Quero um orçamento de: {item}[ ({preco})]. Pode me ajudar?'
);

insert into public.itens (loja, nome, descricao, preco, foto, ordem, promocao, preco_promocional) values
  ('bolos-da-marieta', 'Bolo de aniversário personalizado', 'Tema, cores e sabor do seu jeito. Envie uma referência pelo WhatsApp.', null, 'bolo-aniversario.webp', 1, false, null),
  ('bolos-da-marieta', 'Naked cake de frutas vermelhas', 'Massa de baunilha, creme de mascarpone e frutas da estação. 1,5 kg.', 150.00, 'naked-cake.webp', 2, true, 129.00),
  ('bolos-da-marieta', 'Bolo de casamento', 'Andares, flores naturais e degustação antes do grande dia.', null, 'bolo-casamento.webp', 3, false, null),
  ('bolos-da-marieta', 'Cupcakes decorados (12 unidades)', 'Decoração combinando com o tema da festa.', 72.00, 'cupcakes.webp', 4, false, null),
  ('bolos-da-marieta', 'Bolo de chá revelação', 'Recheio colorido escondido: azul ou rosa só na hora de cortar.', null, null, 5, false, null),
  ('bolos-da-marieta', 'Bolo de mesversário', null, 95.00, null, 6, false, null),
  ('bolos-da-marieta', 'Topo de bolo personalizado', null, 35.00, null, 7, false, null);

-- CONTROLE DE CLIENTES (os registros foram criados sozinhos junto com as lojas)
update public.clientes set
  responsavel = 'Antônio Pereira',
  whatsapp_responsavel = '11900000001',
  mensalidade = 20.00,
  dia_vencimento = 10,
  data_inicio = date_trunc('month', public.hoje_brasil())::date - interval '3 months',
  observacoes = 'Demonstração: cliente em dia.'
where loja = 'chapa-do-tonho';

update public.clientes set
  responsavel = 'Marina Duarte',
  whatsapp_responsavel = '21900000002',
  mensalidade = 20.00,
  dia_vencimento = least(28, extract(day from public.hoje_brasil() + 3)::int),
  data_inicio = date_trunc('month', public.hoje_brasil())::date - interval '2 months',
  observacoes = 'Demonstração: mensalidade vencendo nos próximos dias.'
where loja = 'ponto-de-acucar';

update public.clientes set
  responsavel = 'Marieta Souza',
  whatsapp_responsavel = '31900000003',
  mensalidade = 25.00,
  dia_vencimento = 1,
  data_inicio = date_trunc('month', public.hoje_brasil())::date - interval '1 month',
  observacoes = 'Demonstração: mensalidade atrasada.'
where loja = 'bolos-da-marieta';

insert into public.pagamentos (loja, pago_em, mes_referencia, observacao) values
  ('chapa-do-tonho', date_trunc('month', public.hoje_brasil())::date - interval '2 months' + interval '8 days', date_trunc('month', public.hoje_brasil())::date - interval '2 months', null),
  ('chapa-do-tonho', date_trunc('month', public.hoje_brasil())::date - interval '1 month' + interval '9 days', date_trunc('month', public.hoje_brasil())::date - interval '1 month', null),
  ('chapa-do-tonho', date_trunc('month', public.hoje_brasil())::date + interval '7 days', date_trunc('month', public.hoje_brasil())::date, 'Pix recebido'),
  ('ponto-de-acucar', date_trunc('month', public.hoje_brasil())::date - interval '1 month' + interval '5 days', date_trunc('month', public.hoje_brasil())::date - interval '1 month', null),
  ('bolos-da-marieta', date_trunc('month', public.hoje_brasil())::date - interval '1 month' + interval '2 days', date_trunc('month', public.hoje_brasil())::date - interval '1 month', null);

-- A doceria é o exemplo do estilo elegante (as outras ficam no vibrante, o padrão).
update public.lojas set estilo = 'elegante' where slug = 'ponto-de-acucar';
