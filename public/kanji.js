// Regras do kanji do dia, usadas pelo servidor e pelo treino
import { KANJIS } from "./kanjis.js";

export const CHUTES = 20;         // palpites por partida
export const CUSTO_DICA = 2;
const PONTOS = 10;                // acertando de primeira; cada 2 erros tiram 1, até sobrar 1
const QUENTE = 60, MORNO = 35;    // porcentagens que mudam a cor da barra

// A medida de proximidade é pesada, então só entra quando o jogo abre
let proximidade = null;
export const definirProximidade = funcao => proximidade = funcao;

const buscar = id => KANJIS.find(k => k.id === id);
const limpo = texto => String(texto ?? "").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
const valendo = e => Math.max(1, PONTOS - Math.floor(e.chutes.length / 2) - e.dicas * CUSTO_DICA);

export const criarKanji = ({ id }) => ({ jogo: "kanji", id, chutes: [], dicas: 0, pontos: 0, fim: false, venceu: false });

export function jogarKanji(e, acao, valor) {
  const k = buscar(e.id);
  if (acao === "dica") {
    if (e.dicas < 3) e.dicas++;
    return null;
  }
  if (acao === "desistir") {
    e.fim = true;
    return { texto: `${k.id} significa ${k.resposta}. Agora você já sabe!`, classe: "errado" };
  }
  if (acao !== "palpite") return null;

  const palavra = String(valor ?? "").trim().toLowerCase().slice(0, 30);
  if (!limpo(palavra)) return { texto: "Digite uma palavra primeiro.", classe: "errado", manter: true };
  if ([k.resposta, ...k.outras].some(r => limpo(r) === limpo(palavra))) {
    e.pontos = valendo(e);
    e.fim = e.venceu = true;
    e.chutes.push({ palavra, perto: 100 });
    return { texto: `Acertou! ${k.id} significa ${k.resposta}. +${e.pontos} ${e.pontos === 1 ? "ponto" : "pontos"}`, classe: "certo" };
  }
  if (e.chutes.some(c => limpo(c.palavra) === limpo(palavra))) {
    return { texto: `Você já tentou "${palavra}".`, classe: "errado", manter: true };
  }
  const medida = proximidade(palavra, k.resposta);
  if (medida === null) {
    return { texto: `Não conheço "${palavra}". Tente uma palavra só, mais comum. Não gastou tentativa!`, classe: "errado", manter: true };
  }
  const perto = Math.min(99, Math.max(1, Math.round(medida * 100)));
  e.chutes.push({ palavra, perto });
  if (e.chutes.length >= CHUTES) {
    e.fim = true;
    return { texto: `Acabaram as tentativas! ${k.id} significa ${k.resposta}.`, classe: "errado" };
  }
  return {
    texto: perto >= QUENTE ? `"${palavra}" está pegando fogo!` : perto >= MORNO ? `"${palavra}" está morno.` : `"${palavra}" está frio.`,
    classe: perto >= QUENTE ? "certo" : perto >= MORNO ? "" : "errado"
  };
}

export function visaoKanji(e) {
  const k = buscar(e.id);
  const iniciais = k.resposta.replace(/[\p{L}]+/gu, p => p[0].toUpperCase() + "_".repeat(p.length - 1));
  return {
    jogo: "kanji", fim: e.fim, venceu: e.venceu, pontos: e.pontos, valendo: e.fim ? e.pontos : valendo(e),
    restam: CHUTES - e.chutes.length,
    kanji: k.id, leitura: k.leitura, romaji: k.romaji, nivel: k.nivel,
    dicas: [...k.dicas, `Começa assim: ${iniciais}`].slice(0, e.dicas), podeDica: !e.fim && e.dicas < 3,
    // Os mais próximos em cima; "ultimo" marca o que acabou de entrar
    chutes: e.chutes.map((c, i) => ({
      ...c, ultimo: i === e.chutes.length - 1, cor: c.perto >= QUENTE ? "igual" : c.perto >= MORNO ? "parcial" : "diferente"
    })).sort((a, b) => b.perto - a.perto),
    resposta: e.fim ? { nome: k.resposta, outras: k.outras } : null
  };
}
