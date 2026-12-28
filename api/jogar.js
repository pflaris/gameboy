// Desafios do dia. A resposta fica só no servidor, que confere cada jogada.
import { redis, redisJunto } from "../lib/banco.js";
import { Aviso, hoje, lerCorpo, lerToken, ontem, resumo, rota, segundaDaSemana } from "../lib/comum.js";
import { sortearGato } from "../lib/gato.js";
import { obterPersonagens } from "../lib/planilha.js";
import { pintarSilhueta } from "../lib/silhueta.js";
import { ARTISTAS, MUSICAS } from "../public/musicas.js";
import { PALAVRAS } from "../public/palavras.js";
import { SORTEAVEIS, arte } from "../public/pokemon.js";
import { definirProximidade } from "../public/kanji.js";
import { KANJIS } from "../public/kanjis.js";
import { proximidade } from "../public/proximidade.js";
import { definirPersonagens } from "../public/mais18.js";
import { JOGOS_ATIVOS, SEM_PLACAR, criar, jogar, visao } from "../public/regras.js";

const DIA = 24 * 3600;
definirProximidade(proximidade);

const OPCOES = {
  stop: PALAVRAS,
  forca: PALAVRAS,
  pokemon: SORTEAVEIS.map(({ id }) => ({ id })),
  musica: MUSICAS.map(({ id, genero }) => ({ id, genero })),
  artista: ARTISTAS.map(({ id, genero }) => ({ id, genero })),
  kanji: KANJIS.map(({ id }) => ({ id }))
};
const sortear = lista => lista[Math.floor(Math.random() * lista.length)];

// Na primeira partida do dia, sorteia uma opção que ainda não saiu
async function sorteioDoDia(dia, jogo) {
  const chave = `palavra:${dia}:${jogo}`;
  const [pronto] = await redis(["GET", chave]);
  if (pronto) return JSON.parse(pronto);

  const opcoes = OPCOES[jogo] ?? await obterPersonagens();   // a aba +18 pode vir da planilha
  const marca = opcao => String(opcao.id ?? opcao.palavra);
  const jaSairam = opcoes === PALAVRAS ? "usadas" : `usados:${jogo}`;

  const [usadas] = await redis(["SMEMBERS", jaSairam]);
  let livres = opcoes.filter(o => !usadas.includes(marca(o)));
  if (livres.length === 0) {
    await redis(["DEL", jaSairam]);
    livres = opcoes;
  }
  // Na música, sorteia o gênero primeiro, para os que têm mais músicas não dominarem
  const { genero } = sortear([...new Set(livres.map(o => o.genero))].map(g => ({ genero: g })));
  const sorteio = sortear(livres.filter(o => o.genero === genero));
  // Se duas pessoas chegarem juntas, vale a primeira gravação
  const [, valendo] = await redis(
    ["SET", chave, JSON.stringify(sorteio), "NX", "EX", 3 * DIA], ["GET", chave]);
  await redis(["SADD", jaSairam, marca(JSON.parse(valendo))]);
  return JSON.parse(valendo);
}

// A silhueta do dia é feita uma vez só e fica guardada no banco
async function silhuetaDoDia(dia, id) {
  const chave = `silhueta:${dia}`;
  const [pronta] = await redis(["GET", chave]);
  if (pronta) return pronta;
  try {
    const resposta = await fetch(arte(id), { signal: AbortSignal.timeout(5000) });
    if (!resposta.ok) throw new Error(`imagem ${resposta.status}`);
    const png = pintarSilhueta(Buffer.from(await resposta.arrayBuffer()));
    const imagem = "data:image/png;base64," + png.toString("base64");
    await redis(["SET", chave, imagem, "EX", 3 * DIA]);
    return imagem;
  } catch (erro) {
    console.error(erro);   // sem a imagem, o jogo continua com as outras dicas
    return null;
  }
}

export const POST = rota(async request => {
  const { jogo, acao, valor, dia: diaDaTela } = await lerCorpo(request);
  if (!JOGOS_ATIVOS.includes(jogo)) throw new Aviso(400, "Jogo inválido.");

  const token = lerToken(request);
  const [id] = token ? await redis(["GET", `sessao:${token}`]) : [null];
  if (!id) throw new Aviso(401, "Entre com seu nome para jogar.", { sair: true });

  if (jogo === "mais18") {
    const [livre18] = await redis(["GET", `livre18:${id}`]);
    if (!livre18) throw new Aviso(403, "Digite o código para liberar esta aba.", { travado: true });
    definirPersonagens(await obterPersonagens());
  }

  const dia = hoje();
  if (diaDaTela && diaDaTela !== dia) {
    throw new Aviso(409, "Virou o dia! Já tem desafio novo.", { virou: true });
  }

  // Uma jogada por vez, para ninguém pontuar duas vezes com pedidos juntos
  const trava = `trava:${id}`;
  const [livre] = await redis(["SET", trava, "1", "NX", "EX", 10]);
  if (!livre) throw new Aviso(429, "Calma, uma jogada por vez!");

  try {
    const chave = `partida:${dia}:${jogo}:${id}`;
    const [salva, dadosJogador] = await redis(["GET", chave], ["GET", `jogador:${id}`]);
    const jogador = JSON.parse(dadosJogador);
    if (!jogador.gato && acao === "ver") {
      jogador.gato = await sortearGato();
      if (jogador.gato) await redis(["SET", `jogador:${id}`, JSON.stringify(jogador)]);
    }
    const agora = Date.now();

    let partida = salva && JSON.parse(salva);
    if (!partida) {
      // No Stop, o relógio só começa quando a pessoa clica em Começar
      if (jogo === "stop" && acao !== "comecar") {
        return { dia, jogador: resumo(jogador, dia), partida: { jogo, esperando: true } };
      }
      partida = criar(jogo, await sorteioDoDia(dia, jogo), agora);
    }

    const jaTinhaAcabado = partida.fim;
    const antes = JSON.stringify(partida);
    const mensagem = jogar(partida, acao, String(valor ?? "").slice(0, 100), agora);
    const mudou = JSON.stringify(partida) !== antes || acao === "comecar";
    const gravarPartida = ["SET", chave, JSON.stringify(partida), "EX", 3 * DIA];

    if (partida.fim && !jaTinhaAcabado && !SEM_PLACAR.includes(jogo)) {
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

    const tela = visao(partida, agora);
    if (tela.silhueta) tela.imagem = await silhuetaDoDia(dia, partida.id);
    return { dia, jogador: resumo(jogador, dia), partida: tela, mensagem };
  } finally {
    await redis(["DEL", trava]);
  }
});
