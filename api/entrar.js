// Entra com nome e código. Se o nome ainda não existe, cria o jogador.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { redis } from "../lib/banco.js";
import { Aviso, hoje, lerCorpo, resumo, rota } from "../lib/comum.js";
import { normalizar } from "../public/regras.js";

const MAX_FALHAS = 10;           // códigos errados seguidos antes de travar o nome
const TRAVA = 15 * 60;           // segundos
const SESSAO = 365 * 24 * 3600;  // segundos

const embaralhar = (codigo, sal) => scryptSync(codigo, sal, 32).toString("hex");

export const POST = rota(async request => {
  const corpo = await lerCorpo(request);
  const nome = String(corpo.nome ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
  const codigo = String(corpo.codigo ?? "").trim();
  if (!/^[\p{L}\p{N} ]{2,16}$/u.test(nome)) {
    throw new Aviso(400, "O nome precisa ter de 2 a 16 letras ou números.");
  }
  if (codigo.length < 4 || codigo.length > 20) {
    throw new Aviso(400, "O código precisa ter de 4 a 20 caracteres.");
  }

  const id = normalizar(nome);
  const chave = `jogador:${id}`;
  const falhas = `falhas:${id}`;
  const sal = randomBytes(16).toString("hex");
  const novo = { nome, sal, codigo: embaralhar(codigo, sal), sequencia: 0, ultimoDia: "" };

  // NX: só grava se o nome estiver livre
  const [criou, salvo, erradas] = await redis(
    ["SET", chave, JSON.stringify(novo), "NX"], ["GET", chave], ["GET", falhas]);
  const jogador = JSON.parse(salvo);

  if (!criou) {
    if (Number(erradas) >= MAX_FALHAS) {
      throw new Aviso(429, "Muitas tentativas com esse nome. Espere 15 minutos.");
    }
    const confere = timingSafeEqual(
      Buffer.from(embaralhar(codigo, jogador.sal), "hex"), Buffer.from(jogador.codigo, "hex"));
    if (!confere) {
      await redis(["INCR", falhas], ["EXPIRE", falhas, TRAVA]);
      throw new Aviso(401, "Esse nome já está em uso e o código não confere.");
    }
  }

  const token = randomBytes(24).toString("hex");
  await redis(["SET", `sessao:${token}`, id, "EX", SESSAO], ["DEL", falhas]);
  return { token, novo: Boolean(criou), jogador: resumo(jogador, hoje()) };
});
