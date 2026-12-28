// Regras do Pokémon do dia, usadas pelo servidor e pelo treino (como o regras.js)
import { POKEDEX } from "./pokedex.js";

export const CHUTES = 8;           // palpites por partida
export const SILHUETA_APOS = 3;    // erros até a silhueta aparecer
export const GERACOES = 9;         // até qual geração sortear (1 = só os 151 primeiros)
const QUASE = 0.25;                // altura e peso ficam amarelos com até 25% de diferença
const PONTOS = 10;                 // acertando de primeira; cada erro tira 1

export const SORTEAVEIS = POKEDEX.filter(p => p.geracao <= GERACOES);
const buscar = id => POKEDEX[id - 1];

const decimal = (n, unidade) => `${(n / 10).toLocaleString("pt-BR")} ${unidade}`;
const igualdade = (a, b) => a === b ? "igual" : "diferente";
// Geração e evolução: quase = 1 de diferença. Altura e peso: até 25%.
const vizinho = (a, b) => Math.abs(a - b) === 1;
const parecido = (a, b) => Math.abs(a - b) <= Math.max(a, b) * QUASE;
const seta = (chute, alvo) => alvo > chute ? "↑" : alvo < chute ? "↓" : "";

function comparar(chute, alvo) {
  const emComum = chute.tipos.filter(t => alvo.tipos.includes(t)).length;
  const tipoIgual = emComum === chute.tipos.length && emComum === alvo.tipos.length;
  const numero = (campo, chave, texto, perto) => ({
    campo, texto, seta: seta(chute[chave], alvo[chave]),
    resultado: chute[chave] === alvo[chave] ? "igual" : perto(chute[chave], alvo[chave]) ? "parcial" : "diferente"
  });
  return [
    { campo: "Tipo", texto: chute.tipos.join(" e "), resultado: tipoIgual ? "igual" : emComum ? "parcial" : "diferente" },
    { campo: "Cor", texto: chute.cor, resultado: igualdade(chute.cor, alvo.cor) },
    numero("Geração", "geracao", `${chute.geracao}ª`, vizinho),
    numero("Evolução", "estagio", `${chute.estagio}º`, vizinho),
    numero("Altura", "altura", decimal(chute.altura, "m"), parecido),
    numero("Peso", "peso", decimal(chute.peso, "kg"), parecido)
  ];
}

export const criarPokemon = ({ id }) =>
  ({ jogo: "pokemon", id, chutes: [], pontos: 0, fim: false, venceu: false });

export function jogarPokemon(e, acao, valor) {
  if (acao !== "palpite") return null;
  const chute = buscar(Number(valor));
  if (!chute) return { texto: "Escolha um Pokémon da lista.", classe: "errado", manter: true };
  if (e.chutes.includes(chute.id)) {
    return { texto: `Você já tentou ${chute.nome}.`, classe: "errado", manter: true };
  }
  e.chutes.push(chute.id);

  if (chute.id === e.id) {
    e.fim = e.venceu = true;
    e.pontos = PONTOS - (e.chutes.length - 1);
    return { texto: `Acertou, é ${chute.nome}! +${e.pontos} pontos`, classe: "certo" };
  }
  if (e.chutes.length >= CHUTES) {
    e.fim = true;
    return { texto: `Acabaram as tentativas! Era ${buscar(e.id).nome}.`, classe: "errado" };
  }
  const apareceu = e.chutes.length === SILHUETA_APOS ? " Olha a silhueta!" : "";
  return { texto: `Não é ${chute.nome}.${apareceu}`, classe: "errado" };
}

// A resposta só vai para a tela quando a partida acaba
export function visaoPokemon(e) {
  const alvo = buscar(e.id);
  return {
    jogo: "pokemon", fim: e.fim, venceu: e.venceu, pontos: e.pontos,
    restam: CHUTES - e.chutes.length,
    silhueta: !e.fim && e.chutes.length >= SILHUETA_APOS,
    chutes: e.chutes.map(id => ({ id, nome: buscar(id).nome, comparacao: comparar(buscar(id), alvo) })),
    resposta: e.fim ? { id: e.id, nome: alvo.nome } : null
  };
}

// ===== IMAGENS (repositório de imagens da PokéAPI) =====
const IMAGENS = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
export const arte = id => `${IMAGENS}other/official-artwork/${id}.png`;
export const miniatura = id => `${IMAGENS}${id}.png`;
