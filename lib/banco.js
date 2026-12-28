// Conversa com o banco Redis da Upstash pela internet (sem instalar nada).
// A Vercel preenche estas variáveis sozinha quando o banco é conectado ao projeto.
import { Aviso } from "./comum.js";

const variavel = (...finais) => {
  const nome = Object.keys(process.env).find(n => finais.some(f => n.endsWith(f)));
  return nome && process.env[nome];
};

async function enviar(caminho, comandos) {
  const url = variavel("KV_REST_API_URL", "REDIS_REST_URL");
  const token = variavel("KV_REST_API_TOKEN", "REDIS_REST_TOKEN");
  if (!url || !token) throw new Aviso(503, "O banco de dados ainda não foi conectado.");

  const resposta = await fetch(url.replace(/\/$/, "") + caminho, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(comandos)
  });
  const dados = await resposta.json();
  if (!Array.isArray(dados)) throw new Error(`Redis: ${dados.error ?? resposta.status}`);
  return dados.map(d => {
    if (d.error) throw new Error(`Redis: ${d.error}`);
    return d.result;
  });
}

// Vários comandos numa viagem só
export const redis = (...comandos) => enviar("/pipeline", comandos);
// Igual, mas tudo ou nada
export const redisJunto = (...comandos) => enviar("/multi-exec", comandos);
