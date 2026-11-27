/**
 * Mesmas letras do site: Archivo no texto e a Archivo condensada (cara de letreiro)
 * nos títulos. As duas seguram a renderização até carregar.
 */
import { loadFont as carregarFonteLocal } from "@remotion/fonts";
import { loadFont as carregarArchivo } from "@remotion/google-fonts/Archivo";
import { staticFile } from "remotion";

export const { fontFamily: fonteBase } = carregarArchivo("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

export const fonteLetreiro = "Archivo Condensada";

carregarFonteLocal({
  family: fonteLetreiro,
  url: staticFile("fontes/Archivo-Condensada-800.ttf"),
  weight: "800",
});
