// Palavra do dia. A palavra fica só no servidor, que confere cada jogada.
import { redis, redisJunto } from "../lib/banco.js";
import { Aviso, hoje, lerCorpo, lerToken, ontem, resumo, rota, segundaDaSemana } from "../lib/comum.js";
import { PALAVRAS } from "../public/palavras.js";
import { criar, jogar, visao } from "../public/regras.js";

const DIA = 24 * 3600;

// Na primeira partida do dia, sorteia uma palavra que ainda não saiu
async function palavraDoDia(dia, jogo) {
  const chave = `palavra:${dia}:${jogo}`;
  const [pronta] = await redis(["GET", chave]);
  if (pronta) return JSON.parse(pronta);

  const [usadas] = await redis(["SMEMBERS", "usadas"]);
  let livres = PALAVRAS.filter(p => !usadas.includes(p.palavra));
  if (livres.length === 0) {
    await redis(["DEL", "usadas"]);
    livres = PALAVRAS;
  }
  const sorteio = livres[Math.floor(Math.random() * livres.length)];
  // Se duas pessoas chegarem juntas, vale a primeira gravação
  const [, valendo] = await redis(
    ["SET", chave, JSON.stringify(sorteio), "NX", "EX", 3 * DIA], ["GET", chave]);
  const palavra = JSON.parse(valendo);
  await redis(["SADD", "usadas", palavra.palavra]);
  return palavra;
}

export const POST = rota(async request => {
  const { jogo, acao, valor, dia: diaDaTela } = await lerCorpo(request);
  if (jogo !== "stop" && jogo !== "forca") throw new Aviso(400, "Jogo inválido.");

  const token = lerToken(request);
  const [id] = token ? await redis(["GET", `sessao:${token}`]) : [null];
  if (!id) throw new Aviso(401, "Entre com seu nome para jogar.", { sair: true });

  const dia = hoje();
  if (diaDaTela && diaDaTela !== dia) {
    throw new Aviso(409, "Virou o dia! Já tem palavra nova.", { virou: true });
  }

  // Uma jogada por vez, para ninguém pontuar duas vezes com pedidos juntos
  const trava = `trava:${id}`;
  const [livre] = await redis(["SET", trava, "1", "NX", "EX", 10]);
  if (!livre) throw new Aviso(429, "Calma, uma jogada por vez!");

  try {
    const chave = `partida:${dia}:${jogo}:${id}`;
    const [salva, dadosJogador] = await redis(["GET", chave], ["GET", `jogador:${id}`]);
    const jogador = JSON.parse(dadosJogador);
    const agora = Date.now();

    let partida = salva && JSON.parse(salva);
    if (!partida) {
      // No Stop, o relógio só começa quando a pessoa clica em Começar
      if (jogo === "stop" && acao !== "comecar") {
        return { dia, jogador: resumo(jogador, dia), partida: { jogo, esperando: true } };
      }
      partida = criar(jogo, await palavraDoDia(dia, jogo), agora);
    }

    const jaTinhaAcabado = partida.fim;
    const antes = JSON.stringify(partida);
    const mensagem = jogar(partida, acao, String(valor ?? "").slice(0, 30), agora);
    const mudou = JSON.stringify(partida) !== antes || acao === "comecar";
    const gravarPartida = ["SET", chave, JSON.stringify(partida), "EX", 3 * DIA];

    if (partida.fim && !jaTinhaAcabado) {
      if (jogador.ultimoDia !== dia) {
        jogador.sequencia = jogador.ultimoDia === ontem(dia) ? jogador.sequencia + 1 : 1;
        jogador.ultimoDia = dia;
      }
      const semana = `placar:${segundaDaSemana(dia)}`;
      await redisJunto(
        gravarPartida,
        ["SET", `jogador:${id}`, JSON.stringify(jogador)],
        ["ZINCRBY", "placar:geral", partida.pontos, id],
        ["ZINCRBY", semana, partida.pontos, id],
        ["EXPIRE", semana, 30 * DIA]);
    } else if (mudou) {
      await redis(gravarPartida);
    }

    return { dia, jogador: resumo(jogador, dia), partida: visao(partida, agora), mensagem };
  } finally {
    await redis(["DEL", trava]);
  }
});
