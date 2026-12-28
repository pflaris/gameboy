// Busca os personagens da aba +18 na planilha do Google (veja google/script-da-planilha.txt).
// O endereço e a senha ficam nas variáveis PLANILHA_URL e PLANILHA_SENHA, na Vercel.
// Sem elas, vale a lista do personagens.js.
import { redis } from "./banco.js";
import { PERSONAGENS } from "./personagens.js";

const VALIDADE = 10 * 60;   // segundos até olhar a planilha de novo
const MAXIMO = 200;
const CAMPOS = ["nome", "genero", "legal", "calvo", "bebida", "tipo", "vibe", "frase"];

// Quem não tem número de gato na planilha ganha um pelo nome, sempre o mesmo
function gatoDe(numero, nome) {
  const n = Number(numero);
  if (Number.isInteger(n) && n > 0 && n < 10000) return n;
  let soma = 0;
  for (const letra of nome) soma = (soma * 31 + letra.codePointAt(0)) % 200;
  return 130 + soma;
}

// Pula linhas incompletas, compridas demais ou repetidas
export function limpar(linhas) {
  const vistos = new Set(), lista = [];
  for (const linha of Array.isArray(linhas) ? linhas : []) {
    const p = Object.fromEntries(CAMPOS.map(c => [c, String(linha?.[c] ?? "").trim()]));
    const completa = CAMPOS.every(c => p[c] && p[c].length <= (c === "frase" ? 120 : 30));
    if (!completa || vistos.has(p.nome)) continue;
    vistos.add(p.nome);
    lista.push({ id: p.nome, ...p, gato: `https://cdn.getcat.dev/cats/${gatoDe(linha.gato, p.nome)}.jpeg` });
    if (lista.length === MAXIMO) break;
  }
  return lista;
}

export async function obterPersonagens() {
  const { PLANILHA_URL: url, PLANILHA_SENHA: senha } = process.env;
  if (!url || !senha) return PERSONAGENS;

  const [recente, ultima] = await redis(["GET", "planilha:recente"], ["GET", "planilha:ultima"]);
  if (recente) return JSON.parse(recente);
  try {
    // A senha vai no corpo, para não aparecer no endereço
    const resposta = await fetch(url.trim(), {
      method: "POST", body: JSON.stringify({ senha: senha.trim() }), signal: AbortSignal.timeout(8000)
    });
    const dados = await resposta.json();
    if (dados.erro) throw new Error(dados.erro);
    const lista = limpar(dados.personagens);
    if (lista.length < 2) throw new Error("menos de 2 linhas completas");
    const texto = JSON.stringify(lista);
    await redis(["SET", "planilha:recente", texto, "EX", VALIDADE], ["SET", "planilha:ultima", texto]);
    return lista;
  } catch (erro) {
    // Google fora do ar ou planilha com problema: usa a última lista boa e tenta de novo em 1 minuto
    console.error("planilha:", erro.message);
    const reserva = ultima ?? JSON.stringify(PERSONAGENS);
    await redis(["SET", "planilha:recente", reserva, "EX", 60]);
    return JSON.parse(reserva);
  }
}
