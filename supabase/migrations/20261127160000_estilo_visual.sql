-- =====================================================================================
-- ESTILO VISUAL DA LOJA
--
-- Dois "jeitos" de desenhar o mesmo cardápio, escolhidos por loja (só você escolhe, pelo
-- Table Editor, como as cores):
--   vibrante: faixa colorida, letra de letreiro, promoções em cupons. Lanchonete, açaí,
--             pastelaria, podrão.
--   elegante: topo calmo, títulos com serifa, itens com pontilhado até o preço, cor de
--             destaque só no essencial. Doceria, confeitaria, café, bistrô.
-- O lojista NÃO consegue mudar isso pelo painel (não está na lista de colunas liberadas).
-- =====================================================================================

create type public.estilo_visual as enum ('vibrante', 'elegante');

alter table public.lojas add column estilo public.estilo_visual not null default 'vibrante';

comment on column public.lojas.estilo is
  'Jeito de desenhar o cardápio: "vibrante" (lanchonete, cupons, letra de letreiro) ou "elegante" (doceria, café, títulos com serifa).';
