// Aba Clima: últimos 7 dias, hoje e os próximos 6, comparados com o ano passado.
// Os dados vêm da Open-Meteo, direto para o navegador de quem abre a aba.

// Para trocar a cidade, mude o nome e as coordenadas (no Google Maps, clique com
// o botão direito no lugar para copiar).
export const CIDADE = { nome: "São João da Boa Vista", latitude: -21.969, longitude: -46.798 };

const VALIDADE = 60 * 60 * 1000;   // guarda por 1 hora, para não pedir toda vez
const CHAVE = `stop-forca:clima:${CIDADE.latitude},${CIDADE.longitude}`;
const CORES = { temperatura: "#3f7fb5", sensacao: "#d9622b", passado: "#857d8f" };
const DIAS_ANTES = 7;

const CONDICOES = [[0, "Sol"], [2, "Sol e nuvens"], [3, "Nublado"], [48, "Neblina"], [57, "Garoa"],
  [67, "Chuva"], [77, "Neve"], [82, "Pancadas de chuva"], [86, "Neve"], [99, "Temporal"]];
const condicao = codigo => CONDICOES.find(([ate]) => codigo <= ate)?.[1] ?? "";

const grau = n => n == null ? "–" : `${Math.round(n)}°`;
const data = dia => new Date(dia + "T12:00:00");
const semana = dia => data(dia).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
const curta = dia => data(dia).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

async function pedir(endereco, extra) {
  const resposta = await fetch(endereco + "?" + new URLSearchParams({
    latitude: CIDADE.latitude, longitude: CIDADE.longitude, timezone: "America/Sao_Paulo", ...extra
  }));
  const dados = await resposta.json();
  if (!resposta.ok || dados.error) throw new Error(dados.reason ?? resposta.status);
  return dados.daily;
}

const anoAntes = dia => {
  const d = new Date(dia + "T12:00:00Z");
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  return d.toISOString().slice(0, 10);
};

async function buscar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && Date.now() - salvo.quando < VALIDADE) return salvo.dias;
  } catch {}
  const agora = await pedir("https://api.open-meteo.com/v1/forecast", {
    daily: "temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_probability_max,weather_code",
    past_days: DIAS_ANTES, forecast_days: 7
  });
  // Se só o ano passado falhar, o resto do gráfico aparece assim mesmo
  const antes = await pedir("https://archive-api.open-meteo.com/v1/archive", {
    daily: "temperature_2m_max,apparent_temperature_max",
    start_date: anoAntes(agora.time[0]), end_date: anoAntes(agora.time.at(-1))
  }).catch(() => null);
  const dias = agora.time.map((dia, i) => ({
    dia, max: agora.temperature_2m_max[i], min: agora.temperature_2m_min[i], sensacao: agora.apparent_temperature_max[i],
    chuva: agora.precipitation_probability_max[i], codigo: agora.weather_code[i],
    maxAntes: antes?.temperature_2m_max[i] ?? null, sensacaoAntes: antes?.apparent_temperature_max[i] ?? null
  }));
  if (antes) try { localStorage.setItem(CHAVE, JSON.stringify({ quando: Date.now(), dias })); } catch {}
  return dias;
}

// ===== DESENHO =====
function criar(tag, texto, classe) {
  const e = document.createElement(tag);
  if (texto != null) e.textContent = texto;
  if (classe) e.className = classe;
  return e;
}
function svg(tag, atributos, texto) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const a in atributos) e.setAttribute(a, atributos[a]);
  if (texto != null) e.textContent = texto;
  return e;
}

function desenharGrafico(dias, largura) {
  const altura = largura < 480 ? 250 : 300;
  const m = { cima: 26, baixo: 40, esq: 34, dir: 14 };
  const valores = dias.flatMap(d => [d.max, d.sensacao, d.maxAntes]).filter(v => v != null);
  const base = Math.floor((Math.min(...valores) - 1) / 5) * 5;
  const topo = Math.ceil((Math.max(...valores) + 1) / 5) * 5;
  const x = i => m.esq + i * (largura - m.esq - m.dir) / (dias.length - 1);
  const y = v => m.cima + (topo - v) * (altura - m.cima - m.baixo) / (topo - base);
  const g = svg("svg", { viewBox: `0 0 ${largura} ${altura}`, width: largura, height: altura, "aria-hidden": "true" });

  // Fundo da parte que ainda é previsão
  const hoje = DIAS_ANTES;
  g.append(svg("rect", { x: x(hoje), y: m.cima, width: largura - m.dir - x(hoje), height: altura - m.cima - m.baixo, fill: "#efeaf9" }));
  for (let v = base; v <= topo; v += 5) {
    g.append(svg("line", { x1: m.esq, x2: largura - m.dir, y1: y(v), y2: y(v), stroke: "#e3dce9" }),
      svg("text", { x: m.esq - 7, y: y(v) + 4, "text-anchor": "end" }, v + "°"));
  }
  g.append(svg("text", { x: x(hoje) - 8, y: 16, "text-anchor": "end" }, "já passou"),
    svg("text", { x: x(hoje) + 8, y: 16 }, "previsão"));

  dias.forEach((d, i) => {
    if (largura < 480 && (i - hoje) % 2 !== 0) return;
    const forte = i === hoje ? { "font-weight": 700 } : {};
    g.append(svg("text", { x: x(i), y: altura - 20, "text-anchor": "middle", ...forte }, i === hoje ? "hoje" : semana(d.dia)),
      svg("text", { x: x(i), y: altura - 5, "text-anchor": "middle", ...forte }, curta(d.dia).slice(0, 2)));
  });

  const linha = (campo, cor, extra) => {
    let caminho = "", novo = true;
    dias.forEach((d, i) => {
      if (d[campo] == null) { novo = true; return; }
      caminho += `${novo ? "M" : "L"}${x(i).toFixed(1)} ${y(d[campo]).toFixed(1)}`;
      novo = false;
    });
    g.append(svg("path", { d: caminho, fill: "none", stroke: cor, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round", ...extra }));
  };
  linha("maxAntes", CORES.passado, { "stroke-dasharray": "2 5" });
  linha("max", CORES.temperatura);
  linha("sensacao", CORES.sensacao);

  // Só o dia de hoje leva número; os outros estão na tabela
  const h = dias[hoje];
  const sensacaoEmCima = h.sensacao >= h.max;
  for (const [valor, cor, emCima] of [[h.max, CORES.temperatura, !sensacaoEmCima], [h.sensacao, CORES.sensacao, sensacaoEmCima]]) {
    g.append(svg("circle", { cx: x(hoje), cy: y(valor), r: 5, fill: cor, stroke: "#fffaf5", "stroke-width": 2 }),
      svg("text", { x: x(hoje), y: y(valor) + (emCima ? -11 : 21), "text-anchor": "middle", "font-weight": 700, class: "valor" }, grau(valor)));
  }
  return g;
}

const media = (dias, campo) => {
  const v = dias.map(d => d[campo]).filter(n => n != null);
  return v.length ? v.reduce((a, b) => a + b) / v.length : null;
};

function resumir(dias) {
  const passados = dias.slice(0, DIAS_ANTES);
  const agora = media(passados, "max"), antes = media(passados, "maxAntes"), sensacao = media(passados, "sensacao");
  let frase = `Nos últimos 7 dias, a máxima ficou em ${grau(agora)} na média, com sensação de ${grau(sensacao)}.`;
  if (antes != null) {
    const dif = Math.round(agora) - Math.round(antes);
    frase += dif === 0 ? " Foi igual à mesma semana do ano passado."
      : ` Foram ${Math.abs(dif)}° a ${dif > 0 ? "mais" : "menos"} que na mesma semana do ano passado (${grau(antes)}).`;
  }
  return frase;
}

function criarLegenda(temPassado) {
  const legenda = criar("div", null, "clima-legenda");
  const itens = [["Temperatura", CORES.temperatura, "solid"], ["Sensação térmica", CORES.sensacao, "solid"]];
  if (temPassado) itens.push(["Temperatura no ano passado", CORES.passado, "dotted"]);
  for (const [nome, cor, traco] of itens) {
    const item = criar("span", nome), risco = criar("i");
    risco.style.borderTop = `3px ${traco} ${cor}`;
    item.prepend(risco);
    legenda.append(item);
  }
  return legenda;
}

function criarPrevisao(dias) {
  const lista = criar("ul", null, "previsao");
  dias.slice(DIAS_ANTES).forEach((d, i) => {
    const li = criar("li"), numeros = criar("span", null, "graus");
    numeros.append(criar("strong", grau(d.max)), ` / ${grau(d.min)}`);
    li.append(criar("b", i === 0 ? "Hoje" : `${semana(d.dia)} ${curta(d.dia).slice(0, 2)}`), criar("span", condicao(d.codigo), "ceu"),
      numeros, criar("span", d.chuva == null ? "" : `chuva ${d.chuva}%`));
    lista.append(li);
  });
  return lista;
}

function criarTabela(dias) {
  const detalhes = criar("details"), rolagem = criar("div", null, "rolagem"), tabela = criar("table");
  const linha = (celulas, tag) => {
    const tr = criar("tr");
    tr.append(...celulas.map(c => criar(tag, c)));
    return tr;
  };
  const ano = anoAntes(dias[DIAS_ANTES].dia).slice(0, 4);
  tabela.append(linha(["Dia", "Temp.", "Sensação", `Temp. ${ano}`, `Sens. ${ano}`], "th"),
    ...dias.map(d => linha([`${semana(d.dia)} ${curta(d.dia)}`, grau(d.max), grau(d.sensacao), grau(d.maxAntes), grau(d.sensacaoAntes)], "td")));
  rolagem.append(tabela);
  detalhes.append(criar("summary", "Ver os números"), rolagem);
  return detalhes;
}

let observador = null, carregando = false;
export async function mostrarClima(lugar) {
  if (carregando) return;
  carregando = true;
  if (!lugar.childElementCount) lugar.append(criar("p", "Olhando o céu...", "mensagem"));
  try {
    const dias = await buscar();
    const grafico = criar("div", null, "grafico");
    lugar.replaceChildren(criar("p", resumir(dias), "clima-resumo"), criarLegenda(dias.some(d => d.maxAntes != null)), grafico,
      criar("p", "Máxima de cada dia", "clima-nota"), criarPrevisao(dias), criarTabela(dias));
    observador?.disconnect();
    let ultima = 0;
    observador = new ResizeObserver(([{ contentRect }]) => {
      const largura = Math.floor(contentRect.width);
      if (!largura || largura === ultima) return;
      ultima = largura;
      grafico.replaceChildren(desenharGrafico(dias, largura));
    });
    observador.observe(grafico);
  } catch (erro) {
    console.error("clima", erro);
    lugar.replaceChildren(criar("p", "Não deu para carregar o clima agora. Tente mais tarde.", "mensagem errado"));
  }
  carregando = false;
}
