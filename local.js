// Roda o site no seu computador, sem conta em lugar nenhum: node local.js
// O banco aqui é de mentira e fica na memória: fechou, apagou.
// A Vercel não usa este arquivo.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const PORTA = Number(process.env.PORT ?? 3000);
const dados = new Map();   // chave -> { valor, expira }

function ler(chave) {
  const item = dados.get(chave);
  if (item?.expira && item.expira <= Date.now()) { dados.delete(chave); return null; }
  return item?.valor ?? null;
}
const ordenado = chave => [...(ler(chave) ?? new Map())]
  .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1));

const comandos = {
  GET: ler,
  MGET: (...chaves) => chaves.map(ler),
  DEL: chave => Number(dados.delete(chave)),
  SET(chave, valor, ...opcoes) {
    if (opcoes.includes("NX") && ler(chave) !== null) return null;
    const ex = opcoes.indexOf("EX");
    dados.set(chave, { valor: String(valor), expira: ex >= 0 ? Date.now() + opcoes[ex + 1] * 1000 : null });
    return "OK";
  },
  INCR(chave) {
    const valor = Number(ler(chave) ?? 0) + 1;
    dados.set(chave, { valor: String(valor), expira: dados.get(chave)?.expira });
    return valor;
  },
  EXPIRE(chave, s) {
    if (dados.has(chave)) dados.get(chave).expira = Date.now() + s * 1000;
    return 1;
  },
  SADD(chave, item) {
    if (!ler(chave)) dados.set(chave, { valor: new Set() });
    ler(chave).add(item);
    return 1;
  },
  SMEMBERS: chave => [...(ler(chave) ?? [])],
  ZINCRBY(chave, n, id) {
    if (!ler(chave)) dados.set(chave, { valor: new Map() });
    ler(chave).set(id, (ler(chave).get(id) ?? 0) + n);
    return String(ler(chave).get(id));
  },
  ZREVRANGE: (chave, de, ate) => ordenado(chave).slice(de, ate + 1).flatMap(([id, n]) => [id, String(n)]),
  ZREVRANK(chave, id) {
    const i = ordenado(chave).findIndex(([outro]) => outro === id);
    return i < 0 ? null : i;
  }
};

process.env.KV_REST_API_URL = `http://localhost:${PORTA}/_banco`;
process.env.KV_REST_API_TOKEN = "local";
process.env.CODIGOS_18 ??= "teste1,teste2,teste3";   // só para o teste local

const TIPOS = { woff2: "font/woff2", html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8" };

createServer(async (req, res) => {
  try {
    const pedacos = [];
    for await (const p of req) pedacos.push(p);
    const corpo = Buffer.concat(pedacos).toString();
    const url = new URL(req.url, `http://localhost:${PORTA}`);

    if (url.pathname.startsWith("/_banco/")) {
      const lista = JSON.parse(corpo).map(([nome, ...args]) => ({ result: comandos[nome](...args) }));
      return res.setHeader("Content-Type", "application/json").end(JSON.stringify(lista));
    }

    const api = url.pathname.match(/^\/api\/(entrar|jogar|placar|liberar|hoje)$/);
    if (api) {
      const modulo = await import(`./api/${api[1]}.js`);
      if (!modulo[req.method]) return res.writeHead(405).end();
      const resposta = await modulo[req.method](new Request(url, {
        method: req.method, headers: req.headers, body: corpo || undefined
      }));
      res.writeHead(resposta.status, Object.fromEntries(resposta.headers));
      return res.end(await resposta.text());
    }

    // Na Vercel, este endereço devolve a foto reduzida. Aqui vai a original.
    if (url.pathname === "/_vercel/image") {
      return res.writeHead(302, { Location: url.searchParams.get("url") }).end();
    }

    const arquivo = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (!/^(fonts\/)?[\w-]+\.(html|js|woff2)$/.test(arquivo)) return res.writeHead(404).end("Não encontrado");
    const conteudo = await readFile(new URL(`./public/${arquivo}`, import.meta.url));
    res.writeHead(200, { "Content-Type": TIPOS[arquivo.split(".").pop()] }).end(conteudo);
  } catch (erro) {
    if (erro.code !== "ENOENT") console.error(erro);
    res.writeHead(erro.code === "ENOENT" ? 404 : 500).end();
  }
}).listen(PORTA, () => console.log(`Abra http://localhost:${PORTA} no navegador`));
