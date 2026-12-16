-- =====================================================================================
-- OPÇÕES DO ITEM
--
-- Um item pode ter grupos de opções, e o cliente escolhe UMA em cada grupo. Exemplo:
-- "Bebida: suco de uva ou mini espumante (+ R$ 10)". O preço final é o preço do item mais
-- o acréscimo das escolhas.
--
-- O jeito fácil de editar é o painel (/minha-loja → item → Opções). No Table Editor, a
-- coluna é um texto JSON neste formato:
--   [{"titulo": "Bebida", "escolhas": [{"nome": "Suco de uva"}, {"nome": "Mini espumante", "acrescimo": 10}]}]
-- Vazio ([] ou célula em branco) = item sem opções, como sempre foi. A célula pode ficar em
-- branco de propósito: apagar no Table Editor ou inserir vários itens de uma vez não dá erro.
--
-- Não precisa de regra de segurança nova: a coluna segue as regras da tabela itens.
-- =====================================================================================

alter table public.itens
  add column opcoes jsonb default '[]'::jsonb
  constraint opcoes_e_lista check (jsonb_typeof(opcoes) = 'array');

comment on column public.itens.opcoes is
  'Opções que o cliente escolhe, uma por grupo. Use o painel /minha-loja. Formato: [{"titulo":"Bebida","escolhas":[{"nome":"Suco"},{"nome":"Espumante","acrescimo":10}]}]';
