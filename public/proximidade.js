// Mede o quanto duas palavras em português têm a ver uma com a outra (de 0 a 1).
// Cada palavra é um ponto num "mapa de significados"; palavras parecidas ficam perto.
import { DIMENSOES, VETORES, VOCABULARIO } from "./vetores.js";
import { normalizar } from "./regras.js";

const posicao = new Map(VOCABULARIO.split(" ").map((palavra, i) => [palavra, i]));
const mapa = Int8Array.from(atob(VETORES), c => c.charCodeAt(0));

function achar(palavra) {
  const p = normalizar(palavra);
  // Se o plural não estiver na lista, tenta o singular
  return posicao.get(p) ?? posicao.get(p.replace(/s$/, "")) ?? posicao.get(p.replace(/es$/, ""));
}

// Devolve null quando não conhece a palavra
export function proximidade(a, b) {
  const i = achar(a), j = achar(b);
  if (i === undefined || j === undefined) return null;
  let soma = 0, ta = 0, tb = 0;
  for (let d = 0; d < DIMENSOES; d++) {
    const x = mapa[i * DIMENSOES + d], y = mapa[j * DIMENSOES + d];
    soma += x * y; ta += x * x; tb += y * y;
  }
  return soma / Math.sqrt(ta * tb);
}
