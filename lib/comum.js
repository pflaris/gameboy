// Erro com mensagem que pode aparecer para quem joga
export class Aviso extends Error {
  constructor(status, mensagem, extra = {}) {
    super(mensagem);
    this.status = status;
    this.extra = extra;
  }
}

const json = (dados, status = 200) =>
  Response.json(dados, { status, headers: { "Cache-Control": "no-store" } });

// Envolve uma rota e transforma erros em respostas
export const rota = funcao => async request => {
  try {
    return json(await funcao(request));
  } catch (erro) {
    if (erro instanceof Aviso) return json({ erro: erro.message, ...erro.extra }, erro.status);
    console.error(erro);
    return json({ erro: "Algo deu errado no servidor. Tente de novo." }, 500);
  }
};

export async function lerCorpo(request) {
  const corpo = await request.json().catch(() => null);
  if (!corpo || typeof corpo !== "object") throw new Aviso(400, "Pedido inválido.");
  return corpo;
}

export const lerToken = request =>
  (request.headers.get("authorization") ?? "").replace(/^Bearer /, "").slice(0, 100);

// ===== DATAS (o dia vira à meia-noite de Brasília) =====
export const hoje = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(Date.now());

function somarDias(dia, quantos) {
  const data = new Date(dia + "T12:00:00Z");
  data.setUTCDate(data.getUTCDate() + quantos);
  return data.toISOString().slice(0, 10);
}
export const ontem = dia => somarDias(dia, -1);
export const segundaDaSemana = dia =>
  somarDias(dia, -((new Date(dia + "T12:00:00Z").getUTCDay() + 6) % 7));

// A sequência só vale se a pessoa jogou hoje ou ontem
export const sequenciaAtual = (jogador, dia) =>
  jogador.ultimoDia === dia || jogador.ultimoDia === ontem(dia) ? jogador.sequencia : 0;

export const resumo = (jogador, dia) => ({
  nome: jogador.nome, sequencia: sequenciaAtual(jogador, dia), jogouHoje: jogador.ultimoDia === dia,
  gato: jogador.gato ?? null
});
