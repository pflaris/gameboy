// Resumo do dia para a tela inicial: o que a pessoa já jogou e quantos pontos fez
import { redis } from "../lib/banco.js";
import { Aviso, hoje, lerToken, resumo, rota } from "../lib/comum.js";
import { sortearGato } from "../lib/gato.js";
import { JOGOS_ATIVOS } from "../public/regras.js";

export const GET = rota(async request => {
  const token = lerToken(request);
  const [id] = token ? await redis(["GET", `sessao:${token}`]) : [null];
  if (!id) throw new Aviso(401, "Entre com seu nome para jogar.", { sair: true });

  const dia = hoje();
  const [dados, partidas] = await redis(
    ["GET", `jogador:${id}`], ["MGET", ...JOGOS_ATIVOS.map(jogo => `partida:${dia}:${jogo}:${id}`)]);
  let jogador = JSON.parse(dados);

  if (!jogador.gato) {
    const gato = await sortearGato();
    // Mesma trava das jogadas, para não atropelar uma sequência que esteja sendo salva
    const [livre] = gato ? await redis(["SET", `trava:${id}`, "1", "NX", "EX", 10]) : [null];
    if (livre) {
      const [atual] = await redis(["GET", `jogador:${id}`]);
      jogador = { ...JSON.parse(atual), gato };
      await redis(["SET", `jogador:${id}`, JSON.stringify(jogador)], ["DEL", `trava:${id}`]);
    }
  }

  const jogos = {};
  JOGOS_ATIVOS.forEach((jogo, i) => {
    if (!partidas[i]) return;
    const { fim, pontos } = JSON.parse(partidas[i]);
    jogos[jogo] = { fim, pontos };
  });
  return { dia, jogador: resumo(jogador, dia), jogos };
});
