// Os 20 primeiros da semana ou de todos os tempos, mais a posição de quem pediu
import { redis } from "../lib/banco.js";
import { hoje, lerToken, rota, segundaDaSemana, sequenciaAtual } from "../lib/comum.js";

export const GET = rota(async request => {
  const geral = new URL(request.url).searchParams.get("periodo") === "geral";
  const dia = hoje();
  const chave = geral ? "placar:geral" : `placar:${segundaDaSemana(dia)}`;
  const token = lerToken(request);

  const [lista, eu] = await redis(
    ["ZREVRANGE", chave, 0, 19, "WITHSCORES"], ["GET", `sessao:${token || "-"}`]);
  if (lista.length === 0) return { linhas: [], minhaPosicao: null };

  // A lista vem como [id, pontos, id, pontos, ...]
  const ids = lista.filter((_, i) => i % 2 === 0);
  const [jogadores, posicao] = await redis(
    ["MGET", ...ids.map(id => `jogador:${id}`)], ["ZREVRANK", chave, eu || "-"]);

  // Quem foi apagado do banco é pulado, para o placar não parar
  const linhas = ids.flatMap((id, i) => {
    if (!jogadores[i]) return [];
    const jogador = JSON.parse(jogadores[i]);
    return [{
      nome: jogador.nome, gato: jogador.gato ?? null, pontos: Number(lista[i * 2 + 1]),
      sequencia: sequenciaAtual(jogador, dia), eu: id === eu
    }];
  });
  // Empate de pontos divide a mesma posição
  linhas.forEach((l, i) => {
    l.posicao = i > 0 && linhas[i - 1].pontos === l.pontos ? linhas[i - 1].posicao : i + 1;
  });
  return { linhas, minhaPosicao: posicao === null ? null : posicao + 1 };
});
