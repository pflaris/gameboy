// Regras da música do dia e do artista do dia, usadas pelo servidor e pelo treino
import { ARTISTAS, MUSICAS } from "./musicas.js";

export const CHUTES = 8;          // palpites por partida
export const INICIAIS_APOS = 3;   // erros até aparecerem as iniciais
export const DICA_APOS = 5;       // erros até a última dica (quem canta, ou uma música famosa)
const PONTOS = 10;                // acertando de primeira; cada erro tira 1

const LISTAS = { musica: MUSICAS, artista: ARTISTAS };
const buscar = (jogo, id) => LISTAS[jogo].find(x => x.id === id);

const letras = nome => (nome.match(/[\p{L}\p{N}]/gu) ?? []).length;
const palavras = nome => nome.split(/\s+/).filter(p => /[\p{L}\p{N}]/u.test(p)).length;
// "Tempo Perdido" vira "T____ P______"
const esconder = nome => nome.replace(/[\p{L}\p{N}]+/gu, p => p[0] + "_".repeat(p.length - 1));

const igual = (campo, chute, alvo) => ({ campo, texto: chute, resultado: chute === alvo ? "igual" : "diferente" });
const numero = (campo, texto, chute, alvo, perto) => ({
  campo, texto, seta: alvo > chute ? "↑" : alvo < chute ? "↓" : "",
  resultado: chute === alvo ? "igual" : Math.abs(chute - alvo) <= perto ? "parcial" : "diferente"
});
const decada = (campo, chute, alvo) => numero(campo, chute < 2000 ? `Anos ${chute % 100}` : `Anos ${chute}`, chute, alvo, 10);

function comparar(jogo, c, a) {
  if (jogo === "musica") {
    return [
      igual("Artista", c.artista.nome, a.artista.nome),
      igual("Gênero", c.genero, a.genero),
      decada("Década", c.decada, a.decada),
      igual("País", c.artista.pais, a.artista.pais),
      igual("Formação", c.artista.formacao, a.artista.formacao),
      numero("Título", palavras(c.nome) === 1 ? "1 palavra" : `${palavras(c.nome)} palavras`, palavras(c.nome), palavras(a.nome), 1)
    ];
  }
  return [
    igual("Gênero", c.genero, a.genero),
    decada("1º disco", c.decada, a.decada),
    igual("País", c.pais, a.pais),
    igual("Formação", c.formacao, a.formacao),
    numero("Nome", `${letras(c.nome)} letras`, letras(c.nome), letras(a.nome), 2)
  ];
}

export const criarMusica = (jogo, { id }) => ({ jogo, id, chutes: [], pontos: 0, fim: false, venceu: false });

export function jogarMusica(e, acao, valor) {
  if (acao !== "palpite") return null;
  const chute = buscar(e.jogo, valor);
  if (!chute) return { texto: "Escolha uma opção da lista.", classe: "errado", manter: true };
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
    return { texto: `Acabaram as tentativas! Era ${buscar(e.jogo, e.id).nome}.`, classe: "errado" };
  }
  const abriu = [INICIAIS_APOS, DICA_APOS].includes(e.chutes.length) ? " Abriu uma dica nova!" : "";
  return { texto: `Não é ${chute.nome}.${abriu}`, classe: "errado" };
}

// Só vai para a tela o que a pessoa já liberou
export function visaoMusica(e) {
  const alvo = buscar(e.jogo, e.id);
  const erros = e.chutes.length;
  const musica = e.jogo === "musica";
  return {
    jogo: e.jogo, fim: e.fim, venceu: e.venceu, pontos: e.pontos, restam: CHUTES - erros,
    genero: alvo.genero,
    iniciais: e.fim || erros >= INICIAIS_APOS ? esconder(alvo.nome) : null,
    dica: e.fim || erros >= DICA_APOS ? (musica ? alvo.artista.nome : alvo.musicas[0]) : null,
    chutes: e.chutes.map(id => {
      const c = buscar(e.jogo, id);
      return { id, nome: c.nome, comparacao: comparar(e.jogo, c, alvo) };
    }),
    resposta: e.fim ? { nome: alvo.nome, artista: musica ? alvo.artista.nome : alvo.nome } : null
  };
}
