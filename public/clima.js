// Aba Clima: últimos 7 dias, hoje e os próximos 6, comparados com o ano passado.
// Os dados vêm da Open-Meteo, direto para o navegador de quem abre a aba.

// Para trocar a cidade, mude o nome e as coordenadas (no Google Maps, clique com
// o botão direito no lugar para copiar).
export const CIDADE = { nome: "São João da Boa Vista", latitude: -21.969, longitude: -46.798 };

const VALIDADE = 60 * 60 * 1000;   // guarda por 1 hora, para não pedir toda vez
const CHAVE = `stop-forca:clima:${CIDADE.latitude},${CIDADE.longitude}`;
const CORES = { temperatura: "#3f7fb5", sensacao: "#d9622b", passado: "#857d8f" };
const DIAS_ANTES = 7;

// Peças dos ícones, num quadro de 48 x 48
const NUVEM = '<path d="M14 33a8 8 0 0 1-.6-16A11 11 0 0 1 34.500 15.500 8.800 8.800 0 0 1 34 33z" fill="#fff" stroke="#8f86a3" stroke-width="2" stroke-linejoin="round"/>';
const raios = (cx, cy, de, ate) => Array.from({ length: 8 }, (_, i) => {
  const a = i * Math.PI / 4, p = r => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  return `M${p(de)}L${p(ate)}`;
}).join("");
const sol = (cx, cy, r) => `<path d="${raios(cx, cy, r + 4, r + 8)}" stroke="#e0a526" stroke-width="2.500" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f7cf5e" stroke="#e0a526" stroke-width="2"/>`;
const riscos = d => `<path d="${d}" stroke="#3f7fb5" stroke-width="2.500" stroke-linecap="round" fill="none"/>`;

const ICONES = {
  sol: sol(24, 24, 10),
  solNuvem: sol(32, 15, 7) + `<g transform="translate(-3 7)">${NUVEM}</g>`,
  nublado: `<g transform="translate(9 -5) scale(.85)" opacity=".6">${NUVEM}</g><g transform="translate(-2 6)">${NUVEM}</g>`,
  neblina: `<g transform="translate(0 -6)">${NUVEM}</g><path d="M9 33h30M14 39h20M10 45h12M28 45h10" stroke="#8f86a3" stroke-width="2.500" stroke-linecap="round"/>`,
  garoa: `<g transform="translate(0 -4)">${NUVEM}</g>` + riscos("M16 35v2M24 35v2M32 35v2M20 42v2M28 42v2"),
  chuva: `<g transform="translate(0 -5)">${NUVEM}</g>` + riscos("M17 34l-3 9M25 34l-3 9M33 34l-3 9"),
  pancadas: sol(34, 12, 6) + `<g transform="translate(-3 0)">${NUVEM}</g>` + riscos("M15 38l-2 6M23 38l-2 6M31 38l-2 6"),
  temporal: `<g transform="translate(0 -5)">${NUVEM}</g><path d="M26 25l-8 11h6l-3 10 10-13h-6.500l4-8z" fill="#f7b63c" stroke="#c98416" stroke-width="1.500" stroke-linejoin="round"/>` + riscos("M13 34l-2 6M36 34l-2 6"),
  neve: `<g transform="translate(0 -5)">${NUVEM}</g><g fill="#7fb2d9"><circle cx="15" cy="35" r="2.200"/><circle cx="24" cy="38" r="2.200"/><circle cx="33" cy="35" r="2.200"/><circle cx="19" cy="44" r="2.200"/><circle cx="29" cy="44" r="2.200"/></g>`
};

// Código do tempo da Open-Meteo, até qual número: nome e ícone
const CONDICOES = [[0, "Sol", "sol"], [2, "Sol e nuvens", "solNuvem"], [3, "Nublado", "nublado"], [48, "Neblina", "neblina"],
  [57, "Garoa", "garoa"], [67, "Chuva", "chuva"], [77, "Neve", "neve"], [82, "Pancadas de chuva", "pancadas"],
  [86, "Neve", "neve"], [99, "Temporal", "temporal"]];
const condicao = codigo => codigo == null ? ["", ""] : CONDICOES.find(([ate]) => codigo <= ate)?.slice(1) ?? ["", ""];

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

let pedido = null;   // se a tela inicial e a aba pedirem juntas, busca uma vez só
const buscar = () => pedido ??= buscarDias().finally(() => pedido = null);

async function buscarDias() {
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

function desenharIcone(icone) {
  const desenho = svg("svg", { viewBox: "0 0 48 48", fill: "none", "aria-hidden": "true", class: "icone" });
  desenho.innerHTML = ICONES[icone] ?? "";
  return desenho;
}

// Para o cartão da tela inicial
export async function climaDeHoje() {
  const d = (await buscar())[DIAS_ANTES];
  const [nome, icone] = condicao(d.codigo);
  return { texto: `${grau(d.max)} · ${nome}`, icone: desenharIcone(icone) };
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
    const [nome, icone] = condicao(d.codigo);
    const desenho = desenharIcone(icone);
    numeros.append(criar("strong", grau(d.max)), ` / ${grau(d.min)}`);
    li.append(criar("b", i === 0 ? "Hoje" : `${semana(d.dia)} ${curta(d.dia).slice(0, 2)}`), desenho, criar("span", nome, "ceu"),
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
