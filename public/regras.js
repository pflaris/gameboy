import { criarKanji, jogarKanji, visaoKanji } from "./kanji.js";
import { criarMais18, jogarMais18, visaoMais18 } from "./mais18.js";
import { criarMusica, jogarMusica, visaoMusica } from "./musica.js";
import { criarPokemon, jogarPokemon, visaoPokemon } from "./pokemon.js";

// Regras dos jogos (as do Pokémon ficam no pokemon.js, e as de música e artista no musica.js). O mesmo arquivo é usado pelo servidor (palavra do dia)
// e pelo navegador (treino livre), então mudar aqui muda nos dois.

// Jogos que aparecem no site. O Stop está em desuso, mas o código continua aqui:
// para ele voltar, acrescente "stop" no começo da lista.
// A aba +18 também está em desuso e bloqueada: para liberar, acrescente "mais18" no fim.
export const JOGOS_ATIVOS = ["forca", "pokemon", "musica", "artista", "kanji"];
// Estes não contam para o placar nem para a sequência, porque nem todo mundo tem acesso
export const SEM_PLACAR = ["mais18"];

// Stop
export const TEMPO = 45;          // segundos
export const TENTATIVAS = 5;
export const PONTOS_ACERTO = 10;
export const CUSTO_DICA = 2;
// Forca
export const MAX_ERROS = 6;       // também é o número de pétalas da flor
export const PONTOS_LETRA = 1;    // por letra revelada
export const BONUS_PALAVRA = 5;   // ao completar a palavra
export const LIBERA_PALPITE = 3;  // libera o palpite inteiro quando faltam até 3 letras
export const CUSTO_PALPITE = 2;   // pétalas perdidas ao errar o palpite inteiro

const FOLGA = 1500;               // ms de tolerância para a internet de quem joga

// Ignora acentos e maiúsculas: Á vira a, Ç vira c
export const normalizar = texto =>
  String(texto ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const certo = texto => ({ texto, classe: "certo" });
const errado = (texto, extra) => ({ texto, classe: "errado", ...extra });

const musical = jogo => jogo === "musica" || jogo === "artista";

export function criar(jogo, sorteio, agora) {
  if (jogo === "pokemon") return criarPokemon(sorteio);
  if (musical(jogo)) return criarMusica(jogo, sorteio);
  if (jogo === "kanji") return criarKanji(sorteio);
  if (jogo === "mais18") return criarMais18(sorteio);
  const { categoria, palavra } = sorteio;
  const base = { jogo, categoria, palavra, pontos: 0, fim: false, venceu: false };
  return jogo === "stop"
    ? { ...base, reveladas: [0], tentativas: TENTATIVAS, valor: PONTOS_ACERTO, inicio: agora }
    : { ...base, chutadas: [], erros: 0 };
}

// Aplica uma jogada no estado e devolve a mensagem para mostrar
export function jogar(estado, acao, valor, agora) {
  if (estado.fim) return null;
  if (estado.jogo === "pokemon") return jogarPokemon(estado, acao, valor);
  if (musical(estado.jogo)) return jogarMusica(estado, acao, valor);
  if (estado.jogo === "kanji") return jogarKanji(estado, acao, valor);
  if (estado.jogo === "mais18") return jogarMais18(estado, acao, valor);
  return estado.jogo === "stop"
    ? jogarStop(estado, acao, valor, agora)
    : jogarForca(estado, acao, valor);
}

function perder(e, motivo) {
  e.fim = true;
  return errado(`${motivo} A palavra era ${e.palavra}.`);
}

// ===== STOP =====
const restante = (e, agora) => e.inicio + TEMPO * 1000 - agora;
const escondidas = e => [...e.palavra].map((_, i) => i).filter(i => !e.reveladas.includes(i));

function jogarStop(e, acao, valor, agora) {
  const limite = acao === "tempo" ? 500 : acao === "palpite" ? -FOLGA : 0;
  if (restante(e, agora) <= limite) return perder(e, "O tempo acabou!");

  if (acao === "dica") {
    const livres = escondidas(e);
    if (livres.length < 2) return null;    // não revela a última
    e.reveladas.push(livres[Math.floor(Math.random() * livres.length)]);
    e.valor = Math.max(0, e.valor - CUSTO_DICA);
    return null;
  }

  if (acao === "palpite") {
    const palpite = normalizar(valor);
    if (!palpite) return errado("Digite um palpite primeiro.", { manter: true });
    if (palpite === normalizar(e.palavra)) {
      e.fim = e.venceu = true;
      e.pontos = e.valor;
      return certo(`Acertou! +${plural(e.valor, "ponto", "pontos")}`);
    }
    e.tentativas--;
    if (e.tentativas <= 0) return perder(e, "Acabaram as tentativas!");
    return errado(`"${String(valor).trim()}" não é. Tente de novo!`);
  }
  return null;
}

// ===== FORCA =====
const faltando = e => [...normalizar(e.palavra)].filter(l => !e.chutadas.includes(l)).length;
const palpiteLiberado = e => {
  const faltam = faltando(e);
  return !e.fim && faltam <= LIBERA_PALPITE && faltam < e.palavra.length;
};

function jogarForca(e, acao, valor) {
  if (acao === "letra") {
    const letra = normalizar(valor);
    if (!/^[a-z]$/.test(letra) || e.chutadas.includes(letra)) return null;
    e.chutadas.push(letra);
    const L = letra.toUpperCase();
    const quantas = [...normalizar(e.palavra)].filter(l => l === letra).length;

    if (quantas === 0) {
      e.erros++;
      if (e.erros >= MAX_ERROS) return perder(e, "Acabaram as chances!");
      return errado(`Não tem ${L}.`);
    }
    let ganhou = quantas * PONTOS_LETRA;
    if (faltando(e) === 0) {
      ganhou += BONUS_PALAVRA;
      e.fim = e.venceu = true;
    }
    e.pontos += ganhou;
    return certo(e.fim
      ? `Você completou a palavra! +${ganhou} pontos`
      : `Tem ${plural(quantas, "letra", "letras")} ${L}! +${plural(ganhou, "ponto", "pontos")}`);
  }

  if (acao === "palpite" && palpiteLiberado(e)) {
    const palpite = normalizar(valor);
    if (!palpite) return errado("Digite a palavra primeiro.", { manter: true });
    if (palpite.length !== e.palavra.length) {
      return errado(`A palavra tem ${e.palavra.length} letras. Confira seu palpite!`, { manter: true });
    }
    if (palpite === normalizar(e.palavra)) {
      const ganhou = faltando(e) * PONTOS_LETRA + BONUS_PALAVRA;
      e.chutadas = [...new Set([...e.chutadas, ...palpite])];
      e.pontos += ganhou;
      e.fim = e.venceu = true;
      return certo(`Acertou a palavra! +${ganhou} pontos`);
    }
    e.erros = Math.min(MAX_ERROS, e.erros + CUSTO_PALPITE);
    if (e.erros >= MAX_ERROS) return perder(e, "Acabaram as chances!");
    return errado(`"${String(valor).trim()}" não é. Tente de novo!`);
  }
  return null;
}

// O que a tela pode saber: a palavra só vai inteira quando a rodada acaba
export function visao(e, agora) {
  if (e.jogo === "pokemon") return visaoPokemon(e);
  if (musical(e.jogo)) return visaoMusica(e);
  if (e.jogo === "kanji") return visaoKanji(e);
  if (e.jogo === "mais18") return visaoMais18(e);
  const apareceu = (letra, i) =>
    e.jogo === "stop" ? e.reveladas.includes(i) : e.chutadas.includes(normalizar(letra));
  const v = {
    jogo: e.jogo, categoria: e.categoria, fim: e.fim, venceu: e.venceu, pontos: e.pontos,
    letras: [...e.palavra].map((letra, i) => {
      const achou = apareceu(letra, i) || e.venceu;
      return { letra: achou || e.fim ? letra : "", faltou: !achou };
    })
  };
  if (e.jogo === "stop") {
    return {
      ...v, inicial: e.palavra[0], tentativas: e.tentativas,
      restante: Math.max(0, restante(e, agora)), podeDica: !e.fim && escondidas(e).length > 1
    };
  }
  const naPalavra = normalizar(e.palavra);
  return {
    ...v, erros: e.erros, liberado: palpiteLiberado(e),
    chutadas: e.chutadas.map(letra => ({ letra, tem: naPalavra.includes(letra) }))
  };
}
