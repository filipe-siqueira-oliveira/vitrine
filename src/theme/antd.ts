/**
 * Converte a paleta (mesma fonte do styled-components) em tema do antd.
 * Usa o algoritmo escuro do antd no modo escuro, mas com as cores da loja por cima.
 * Só é importado pelos componentes de `components/ui` que usam antd.
 */
import { theme as antdTheme, type ThemeConfig } from 'antd';
import type { ModoTema, Paleta } from './montarTema';
import { tokens } from './tokens';

export function configAntd(p: Paleta, modo: ModoTema): ThemeConfig {
  return {
    algorithm: modo === 'escuro' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: p.destaqueTexto,
      colorInfo: p.destaqueTexto,
      colorLink: p.destaqueTexto,
      colorError: p.perigo,
      colorSuccess: p.sucesso,
      colorBgBase: p.fundo,
      colorTextBase: p.texto,
      colorText: p.texto,
      colorTextSecondary: p.textoSuave,
      colorTextTertiary: p.textoFraco,
      colorTextPlaceholder: p.textoFraco,
      colorBgLayout: p.fundo,
      colorBgContainer: p.superficie,
      colorBgElevated: p.superficieElevada,
      colorBorder: p.bordaForte,
      colorBorderSecondary: p.borda,
      colorBgMask: p.sobreposicao,
      fontFamily: tokens.fonte.base,
      // 16px evita o zoom automático do iPhone ao tocar num campo.
      fontSize: 16,
      borderRadius: 12,
      borderRadiusLG: 20,
      controlHeight: 48,
      controlHeightLG: 52,
      controlOutline: p.destaqueSuave,
      motionDurationMid: '0.24s',
      boxShadowSecondary: `0 12px 40px ${p.sombra}`,
    },
    components: {
      Drawer: { colorBgElevated: p.superficieElevada },
      Modal: {
        contentBg: p.superficieElevada,
        headerBg: p.superficieElevada,
        footerBg: p.superficieElevada,
      },
      Input: { activeShadow: `0 0 0 3px ${p.destaqueSuave}`, paddingBlock: 11 },
      Select: { optionSelectedBg: p.destaqueSuave },
      Radio: { buttonSolidCheckedBg: p.destaque, buttonSolidCheckedColor: p.sobreDestaque },
      Switch: { colorPrimary: p.sucesso, colorPrimaryHover: p.sucesso },
      Message: { contentBg: p.superficieElevada },
    },
  };
}
