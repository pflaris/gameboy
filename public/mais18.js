// Regras da aba +18. A lista de personagens não fica aqui: ela vem do servidor,
// só depois que a pessoa acerta o código.
let personagens = [];
export const definirPersonagens = lista => personagens = lista;
const buscar = id => personagens.find(p => p.id === id);

export const CHUTES = 8;
export const FRASE_APOS = 3;      // erros até aparecer a frase típica
export const INICIAIS_APOS = 5;   // erros até aparecerem as iniciais
const PONTOS = 10;

// O que conta como "quase" (amarelo): coisas do mesmo grupo
const GRUPOS = {
  bebida: [["Cerveja", "Vinho", "Gin"], ["Café", "Energético", "Refrigerante", "Chá", "Água"]],
  tipo: [["Nerdola3000", "Ouve rap de anime", "Usa muito twt"], ["Toma bomba", "Hétero top"]],
  vibe: [["Gente boa", "Fof"], ["Desgraçad", "Desgraçad plus"], ["Meh", "Tadinh"]]
};
// "Fofo" e "Fofa" são a mesma vibe
const base = texto => texto.replace(/^(Fof|Desgraçad|Tadinh)[oa]/, "$1");

function comparar(c, a) {
  const caixa = (campo, chave) => {
    const x = base(c[chave]), y = base(a[chave]);
    const quase = chave === "legal" ? [x, y].includes("Não sei")
      : (GRUPOS[chave] ?? []).some(g => g.includes(x) && g.includes(y));
    return { campo, texto: c[chave], resultado: x === y ? "igual" : quase ? "parcial" : "diferente" };
  };
  return [caixa("Gênero", "genero"), caixa("Legal", "legal"), caixa("Calvo", "calvo"),
    caixa("Bebe", "bebida"), caixa("Tipo", "tipo"), caixa("Vibe", "vibe")];
}

// Guarda uma cópia do personagem sorteado, para a partida não quebrar se a planilha mudar
export const criarMais18 = alvo => ({ jogo: "mais18", id: alvo.id, alvo: alvo.nome ? alvo : buscar(alvo.id), chutes: [], pontos: 0, fim: false, venceu: false });

export function jogarMais18(e, acao, valor) {
  if (acao !== "palpite") return null;
  const chute = buscar(valor);
  if (!chute) return { texto: "Escolha alguém da lista.", classe: "errado", manter: true };
  if (e.chutes.includes(chute.id)) return { texto: `Você já tentou ${chute.nome}.`, classe: "errado", manter: true };
  e.chutes.push(chute.id);

  if (chute.id === e.id) {
    e.fim = e.venceu = true;
    e.pontos = PONTOS - (e.chutes.length - 1);
    return { texto: `Acertou, é ${chute.nome}!`, classe: "certo" };
  }
  if (e.chutes.length >= CHUTES) {
    e.fim = true;
    return { texto: `Acabaram as tentativas! Era ${(e.alvo ?? buscar(e.id)).nome}.`, classe: "errado" };
  }
  const abriu = [FRASE_APOS, INICIAIS_APOS].includes(e.chutes.length) ? " Abriu uma dica nova!" : "";
  return { texto: `Não é ${chute.nome}.${abriu}`, classe: "errado" };
}

export function visaoMais18(e) {
  const alvo = e.alvo ??= buscar(e.id), erros = e.chutes.length;
  return {
    jogo: "mais18", fim: e.fim, venceu: e.venceu, pontos: e.pontos, restam: CHUTES - erros,
    frase: e.fim || erros >= FRASE_APOS ? alvo.frase : null,
    iniciais: e.fim || erros >= INICIAIS_APOS ? alvo.nome.split(" ").map(p => p[0] + "_".repeat(p.length - 1)).join(" ") : null,
    chutes: e.chutes.filter(buscar).map(id => {
      const c = buscar(id);
      return { id, nome: c.nome, gato: c.gato, comparacao: comparar(c, alvo) };
    }),
    resposta: e.fim ? { nome: alvo.nome, gato: alvo.gato, frase: alvo.frase } : null
  };
}
