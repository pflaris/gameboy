// Código da aba +18. O site pede uma das palavras pelo número, e o número muda
// a cada tentativa. As palavras ficam na variável CODIGOS_18, na Vercel, e não
// aparecem no GitHub.
import { redis } from "../lib/banco.js";
import { Aviso, lerCorpo, lerToken, rota } from "../lib/comum.js";
import { obterPersonagens } from "../lib/planilha.js";
import { JOGOS_ATIVOS, normalizar } from "../public/regras.js";

const MAX_ERROS = 10;               // depois disso, espera 15 minutos
const VALIDADE = 90 * 24 * 3600;    // segundos que a aba fica liberada

export const POST = rota(async request => {
  if (!JOGOS_ATIVOS.includes("mais18")) throw new Aviso(403, "Esta aba está desativada.");
  const { codigo } = await lerCorpo(request);
  const token = lerToken(request);
  const [id] = token ? await redis(["GET", `sessao:${token}`]) : [null];
  if (!id) throw new Aviso(401, "Entre com seu nome primeiro.", { sair: true });

  const [livre, pedido, erros] = await redis(
    ["GET", `livre18:${id}`], ["GET", `pedido18:${id}`], ["GET", `erros18:${id}`]);
  if (livre) return { liberado: true, personagens: await obterPersonagens() };

  const palavras = (process.env.CODIGOS_18 ?? "").split(",").map(normalizar).filter(Boolean);
  if (palavras.length < 2) throw new Aviso(503, "O código desta aba ainda não foi configurado.");
  if (Number(erros) >= MAX_ERROS) throw new Aviso(429, "Muitas tentativas. Espere 15 minutos.");

  if (codigo !== undefined) {
    // Cada pedido só vale uma vez: DEL devolve 0 se outra tentativa já usou
    const [valendo] = await redis(["DEL", `pedido18:${id}`]);
    if (pedido && valendo && normalizar(codigo) === palavras[pedido - 1]) {
      await redis(["SET", `livre18:${id}`, "1", "EX", VALIDADE], ["DEL", `erros18:${id}`]);
      return { liberado: true, personagens: await obterPersonagens() };
    }
    await redis(["INCR", `erros18:${id}`], ["EXPIRE", `erros18:${id}`, 15 * 60]);
  }

  const outras = palavras.map((_, i) => i + 1).filter(n => n !== Number(pedido));
  const numero = outras[Math.floor(Math.random() * outras.length)];
  await redis(["SET", `pedido18:${id}`, numero, "EX", 30 * 60]);
  return { liberado: false, numero, errou: codigo !== undefined };
});
