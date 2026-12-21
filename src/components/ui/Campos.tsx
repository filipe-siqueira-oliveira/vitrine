'use client';
/**
 * Campos de formulário. Input, TextArea, Select e Switch encapsulam o antd;
 * Campo (rótulo + dica + erro), Escolha (cartões de opção) e DataInput são leves.
 */
import { Input as AntInput, Select as AntSelect, Switch as AntSwitch } from 'antd';
import type { InputProps as AntInputProps, InputRef } from 'antd';
import type { TextAreaProps as AntTextAreaProps } from 'antd/es/input';
import type { SelectProps as AntSelectProps } from 'antd';
import type { SwitchProps as AntSwitchProps } from 'antd';
import { CircleAlert } from 'lucide-react';
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import styled from 'styled-components';

/* ---------- Campo: rótulo, dica e mensagem de erro ---------- */

const CaixaCampo = styled.div`
  display: grid;
  gap: 6px;

  > label,
  > .rotulo {
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 650;
    color: ${({ theme }) => theme.cor.texto};
  }

  .opcional {
    font-weight: 450;
    color: ${({ theme }) => theme.cor.textoFraco};
  }

  .dica {
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
  }

  .erro {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 600;
    color: ${({ theme }) => theme.cor.perigo};
  }
`;

interface CampoProps {
  rotulo: string;
  htmlFor?: string;
  dica?: ReactNode;
  erro?: string | null;
  opcional?: boolean;
  children: ReactNode;
}

export function Campo({ rotulo, htmlFor, dica, erro, opcional, children }: CampoProps) {
  return (
    <CaixaCampo>
      <label htmlFor={htmlFor}>
        {rotulo} {opcional && <span className="opcional">(opcional)</span>}
      </label>
      {children}
      {erro ? (
        <p className="erro" id={htmlFor ? `${htmlFor}-erro` : undefined} role="alert">
          <CircleAlert size={16} aria-hidden /> {erro}
        </p>
      ) : (
        dica && <p className="dica">{dica}</p>
      )}
    </CaixaCampo>
  );
}

/* ---------- Input e TextArea (antd) ---------- */

export interface InputProps extends Omit<AntInputProps, 'size' | 'status'> {
  erro?: boolean;
}

export const Input = forwardRef<InputRef, InputProps>(function Input({ erro, ...props }, ref) {
  return (
    <AntInput
      ref={ref}
      size="large"
      status={erro ? 'error' : undefined}
      aria-invalid={erro || undefined}
      aria-describedby={erro && props.id ? `${props.id}-erro` : undefined}
      {...props}
    />
  );
});

/** Campo de senha com o botão de mostrar/esconder. */
/** O olhinho de "mostrar senha" é pequeno: a área de toque vai até 40px. */
const Senha = styled(AntInput.Password)`
  .ant-input-password-icon {
    padding: 11px;
    margin: -11px;
  }
`;

export const InputSenha = forwardRef<InputRef, InputProps>(function InputSenha({ erro, ...props }, ref) {
  return (
    <Senha
      ref={ref}
      size="large"
      status={erro ? 'error' : undefined}
      aria-invalid={erro || undefined}
      aria-describedby={erro && props.id ? `${props.id}-erro` : undefined}
      {...props}
    />
  );
});

export interface TextAreaProps extends Omit<AntTextAreaProps, 'size' | 'status'> {
  erro?: boolean;
}

export function TextArea({ erro, autoSize = { minRows: 2, maxRows: 6 }, ...props }: TextAreaProps) {
  return (
    <AntInput.TextArea
      size="large"
      status={erro ? 'error' : undefined}
      aria-invalid={erro || undefined}
      aria-describedby={erro && props.id ? `${props.id}-erro` : undefined}
      autoSize={autoSize}
      {...props}
    />
  );
}

/* ---------- Select e Switch (antd) ---------- */

export type SelectProps<V = string> = Omit<AntSelectProps<V>, 'size'>;

export function Select<V = string>(props: SelectProps<V>) {
  return <AntSelect<V> size="large" {...props} />;
}

export interface SwitchProps extends Omit<AntSwitchProps, 'checked' | 'onChange'> {
  ligado: boolean;
  aoMudar: (ligado: boolean) => void;
  rotulo: string;
}

/** A chave tem 24px de altura: a área de toque invisível vai a 44px, para o dedo acertar fácil. */
const SwitchComToque = styled(AntSwitch)`
  &::after {
    content: '';
    position: absolute;
    inset: -10px -4px;
  }
`;

export function Switch({ ligado, aoMudar, rotulo, ...props }: SwitchProps) {
  return <SwitchComToque checked={ligado} onChange={aoMudar} aria-label={rotulo} {...props} />;
}

/* ---------- Escolha: opções em cartões (rádio nativo, leve e acessível) ---------- */

const Grupo = styled.fieldset<{ $colunas?: number }>`
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;

  legend {
    padding: 0;
    margin-bottom: 8px;
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 650;
  }

  .opcoes {
    display: grid;
    grid-template-columns: ${({ $colunas }) =>
      $colunas ? `repeat(${$colunas}, minmax(0, 1fr))` : 'repeat(auto-fit, minmax(132px, 1fr))'};
    gap: 8px;
  }

  ${({ theme }) => theme.mq.ateCelularPequeno} {
    .opcoes { grid-template-columns: 1fr; }
  }
`;

const Cartao = styled.label`
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 56px;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.raio.medio};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1.5px ${({ theme }) => theme.cor.borda};
  cursor: pointer;
  transition: box-shadow ${({ theme }) => theme.duracao.rapida}, background ${({ theme }) => theme.duracao.rapida};

  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .icone {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: ${({ theme }) => theme.cor.superficieAfundada};
    color: ${({ theme }) => theme.cor.textoSuave};
  }

  .textos { display: grid; min-width: 0; line-height: 1.25; }
  .titulo { font-weight: 650; text-wrap: pretty; }
  .descricao { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }

  &:has(input:checked) {
    background: ${({ theme }) => theme.cor.destaqueSuave};
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.cor.destaqueTexto};
    .icone { background: ${({ theme }) => theme.cor.destaque}; color: ${({ theme }) => theme.cor.sobreDestaque}; }
  }

  &:has(input:focus-visible) {
    outline: 3px solid ${({ theme }) => theme.cor.foco};
    outline-offset: 2px;
  }
`;

export interface OpcaoEscolha<V extends string> {
  valor: V;
  titulo: string;
  descricao?: string;
  icone?: ReactNode;
}

interface EscolhaProps<V extends string> {
  nome: string;
  rotulo: string;
  opcoes: OpcaoEscolha<V>[];
  valor: V | null;
  aoMudar: (valor: V) => void;
  colunas?: number;
  erro?: string | null;
}

export function Escolha<V extends string>({ nome, rotulo, opcoes, valor, aoMudar, colunas, erro }: EscolhaProps<V>) {
  return (
    <Grupo $colunas={colunas} aria-invalid={!!erro || undefined}>
      <legend>{rotulo}</legend>
      <div className="opcoes">
        {opcoes.map((o) => (
          <Cartao key={o.valor}>
            <input
              type="radio"
              name={nome}
              value={o.valor}
              checked={valor === o.valor}
              onChange={() => aoMudar(o.valor)}
            />
            {o.icone && (
              <span className="icone" aria-hidden>
                {o.icone}
              </span>
            )}
            <span className="textos">
              <span className="titulo">{o.titulo}</span>
              {o.descricao && <span className="descricao">{o.descricao}</span>}
            </span>
          </Cartao>
        ))}
      </div>
      {erro && (
        <CaixaCampo style={{ marginTop: 6 }}>
          <p className="erro" role="alert">
            <CircleAlert size={16} aria-hidden /> {erro}
          </p>
        </CaixaCampo>
      )}
    </Grupo>
  );
}

/* ---------- DataInput: seletor de data nativo do celular (leve e confortável) ---------- */

const CampoData = styled.input<{ $erro?: boolean }>`
  width: 100%;
  min-height: 48px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid ${({ theme, $erro }) => ($erro ? theme.cor.perigo : theme.cor.bordaForte)};
  background: ${({ theme }) => theme.cor.superficie};
  color: ${({ theme }) => theme.cor.texto};
  font-size: 16px;
  appearance: none;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.cor.destaqueTexto};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.cor.destaqueSuave};
  }

  &::-webkit-date-and-time-value { text-align: left; }
`;

export function DataInput({ erro, ...props }: InputHTMLAttributes<HTMLInputElement> & { erro?: boolean }) {
  return <CampoData type="date" $erro={erro} aria-invalid={erro || undefined} {...props} />;
}
