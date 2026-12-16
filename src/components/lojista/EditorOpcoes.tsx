'use client';
/**
 * Seção "Opções" da janela do item: grupos (ex.: Bebida) com as escolhas (ex.: Suco de uva,
 * Mini espumante + R$ 10). No cardápio, o cliente escolhe uma em cada grupo.
 */
import { Plus, Trash2, X } from 'lucide-react';
import styled from 'styled-components';
import { Button, IconButton } from '@/components/ui';
import { Input } from '@/components/ui/antd';
import { LIMITES_OPCOES } from '@/data/esquemas/opcoes';
import { grupoNovo, type GrupoEmEdicao } from './opcoesEdicao';

const Secao = styled.section`
  display: grid;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.cor.borda};

  .cabecalho { display: flex; align-items: baseline; gap: 8px; }
  .cabecalho strong { font-size: ${({ theme }) => theme.texto.sm}; font-weight: 650; }
  .opcional { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoFraco}; }
  .dica { margin-top: -6px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .aviso { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; }

  .grupo {
    display: grid;
    gap: 8px;
    padding: 10px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficieAfundada};
  }
  .linha { display: flex; align-items: center; gap: 4px; }
  .linha > :first-child { flex: 1; min-width: 0; }
  .acrescimo { flex: 0 0 100px; }
  .escolhas { display: grid; gap: 6px; padding-left: 8px; border-left: 2px solid ${({ theme }) => theme.cor.borda}; }
  .grupo > button { justify-self: start; }
  > button { justify-self: start; }
`;

interface Props {
  grupos: GrupoEmEdicao[];
  aoMudar: (grupos: GrupoEmEdicao[]) => void;
  /** As opções salvas estavam fora do formato (editadas à mão no Table Editor) */
  formatoInvalido?: boolean;
}

export function EditorOpcoes({ grupos, aoMudar, formatoInvalido = false }: Props) {
  const mudarGrupo = (gi: number, novo: GrupoEmEdicao) => aoMudar(grupos.map((g, i) => (i === gi ? novo : g)));
  const mudarEscolha = (gi: number, ei: number, campo: 'nome' | 'acrescimo', valor: string) =>
    mudarGrupo(gi, { ...grupos[gi], escolhas: grupos[gi].escolhas.map((e, i) => (i === ei ? { ...e, [campo]: valor } : e)) });

  return (
    <Secao aria-labelledby="titulo-opcoes">
      <div className="cabecalho">
        <strong id="titulo-opcoes">Opções</strong>
        <span className="opcional">opcional</span>
      </div>
      <p className="dica">
        Para o cliente escolher uma em cada grupo. Ex.: grupo “Bebida” com “Suco de uva” e “Mini espumante” custando R$ 10,00 a
        mais.
      </p>
      {formatoInvalido && (
        <p className="aviso" role="alert">
          As opções deste item estavam num formato que o site não entende. Crie de novo aqui e salve.
        </p>
      )}

      {grupos.map((g, gi) => (
        <div className="grupo" key={gi}>
          <div className="linha">
            <Input
              aria-label={`Nome do grupo ${gi + 1}`}
              value={g.titulo}
              onChange={(e) => mudarGrupo(gi, { ...g, titulo: e.target.value })}
              maxLength={LIMITES_OPCOES.titulo}
              placeholder="Nome do grupo, ex: Bebida"
            />
            <IconButton rotulo={`Remover o grupo ${g.titulo || gi + 1}`} variante="fantasma" onClick={() => aoMudar(grupos.filter((_, i) => i !== gi))}>
              <Trash2 size={18} />
            </IconButton>
          </div>

          <div className="escolhas">
            {g.escolhas.map((e, ei) => (
              <div className="linha" key={ei}>
                <Input
                  aria-label={`Escolha ${ei + 1} do grupo ${g.titulo || gi + 1}`}
                  value={e.nome}
                  onChange={(ev) => mudarEscolha(gi, ei, 'nome', ev.target.value)}
                  maxLength={LIMITES_OPCOES.nome}
                  placeholder={ei === 0 ? 'Ex: Suco de uva' : 'Ex: Mini espumante'}
                />
                <Input
                  className="acrescimo"
                  aria-label={`Valor a mais de ${e.nome || `escolha ${ei + 1}`}`}
                  inputMode="decimal"
                  prefix="+ R$"
                  value={e.acrescimo}
                  onChange={(ev) => mudarEscolha(gi, ei, 'acrescimo', ev.target.value)}
                  placeholder="0,00"
                />
                <IconButton
                  rotulo={`Remover a escolha ${e.nome || ei + 1}`}
                  variante="fantasma"
                  onClick={() => mudarGrupo(gi, { ...g, escolhas: g.escolhas.filter((_, i) => i !== ei) })}
                >
                  <X size={18} />
                </IconButton>
              </div>
            ))}
          </div>

          {g.escolhas.length < LIMITES_OPCOES.escolhas && (
            <Button
              variante="fantasma"
              tamanho="sm"
              icone={<Plus size={16} />}
              onClick={() => mudarGrupo(gi, { ...g, escolhas: [...g.escolhas, { nome: '', acrescimo: '' }] })}
            >
              Adicionar escolha
            </Button>
          )}
        </div>
      ))}

      {grupos.length < LIMITES_OPCOES.grupos && (
        <Button variante="secundario" tamanho="sm" icone={<Plus size={16} />} onClick={() => aoMudar([...grupos, grupoNovo()])}>
          {grupos.length ? 'Adicionar outro grupo' : 'Adicionar grupo de opções'}
        </Button>
      )}
    </Secao>
  );
}
