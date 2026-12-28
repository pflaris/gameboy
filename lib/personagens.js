// Personagens da aba +18. São todos inventados: não use pessoas reais aqui.
// Ficam no servidor e só chegam ao navegador de quem acertou o código.
// Nome | gênero | legal | calvo | bebida | tipo | vibe | frase típica
const LISTA = `
Cleitinho do Whey | Homem | Não sei | Não | Energético | Toma bomba | Meh | "Já bateu a proteína hoje?"
Dona Neide do RH | Mulher | Sim | Não | Café | Normie | Fofa | "Passa aqui que tem bolo."
Otávio Planilha | Homem | Não | Sim | Café | Nerdola3000 | Tadinho | "Isso dá pra resolver com um PROCV."
Naruto da Contabilidade | Homem | Sim | Não | Energético | Ouve rap de anime | Gente boa | "Escuta esse aqui, é do vilão."
Tonhão Camarote | Homem | Sim | Sim | Cerveja | Hétero top | Gente boa | "O open bar é por minha conta."
Jurema Indireta | Mulher | Não | Não | Vinho | Usa muito twt | Desgraçada | "Não vou citar nomes, mas a pessoa sabe."
Seu Osvaldo Corneteiro | Homem | Não | Sim | Cerveja | Normie | Desgraçado plus | "No meu tempo isso não era assim."
Kelly Cristal | Mulher | Sim | Não | Gin | Hétero top | Gente boa | "Vamos? Eu já tô pronta."
Wanderson Supino | Homem | Não | Sim | Água | Toma bomba | Desgraçado | "Hoje não posso, é dia de peito."
Bia Print | Mulher | Não sei | Não | Refrigerante | Usa muito twt | Meh | "Eu tenho o print."
Everaldo Bitcoin | Homem | Não | Não | Energético | Nerdola3000 | Desgraçado plus | "Você ainda deixa dinheiro no banco?"
Tia Lurdes do Zap | Mulher | Sim | Não | Chá | Normie | Fofa | "Encaminhada com frequência."
Gilson Karaokê | Homem | Sim | Sim | Cerveja | Normie | Gente boa | "Coloca Evidências de novo!"
Priscila Signos | Mulher | Não sei | Não | Vinho | Usa muito twt | Tadinha | "Isso é muito coisa de escorpião."
Jefinho Setup | Homem | Sim | Não | Refrigerante | Nerdola3000 | Gente boa | "São só mais dois monitores."
Sheila Crossfit | Mulher | Não sei | Não | Água | Toma bomba | Gente boa | "Já te falei do meu box?"
Astolfo Reunião | Homem | Não | Sim | Café | Normie | Meh | "Só mais um pontinho rápido."
Marlene Fofoca | Mulher | Sim | Não | Café | Normie | Desgraçada | "Você não ouviu isso de mim."
Dudu Abertura | Homem | Sim | Não | Refrigerante | Ouve rap de anime | Fofo | "Não pula a abertura!"
Valdemar Churrasco | Homem | Sim | Sim | Cerveja | Hétero top | Fofo | "Ninguém mexe na minha grelha."
Jéssica Textão | Mulher | Não | Não | Chá | Usa muito twt | Desgraçada plus | "Segue o fio."
Robson Rebaixado | Homem | Não | Não | Energético | Hétero top | Desgraçado | "Escuta o ronco desse motor."
Ivone Planta | Mulher | Sim | Não | Chá | Nerdola3000 | Fofa | "Conversa com ela que ela cresce."
Tadeu Dieta | Homem | Não sei | Sim | Água | Normie | Tadinho | "Segunda-feira eu começo."
Kauã Senpai | Homem | Não | Não | Energético | Ouve rap de anime | Tadinho | "O mangá é melhor."
Suzana Happy Hour | Mulher | Sim | Não | Gin | Normie | Gente boa | "É só uma, prometo."
Norberto Coach | Homem | Não | Sim | Água | Hétero top | Desgraçado plus | "Enquanto eles dormem, eu acordo."
Lívia Cosplay | Mulher | Sim | Não | Refrigerante | Ouve rap de anime | Fofa | "A peruca foi mais cara que a passagem."
Zeca Polêmica | Homem | Não sei | Não | Cerveja | Usa muito twt | Desgraçado | "Vou falar e sair correndo."
Creusa Marombeira | Mulher | Não | Não | Energético | Toma bomba | Desgraçada plus | "Vai usar esse aparelho?"`;

// As fotos são gatinhos numerados da getcat.dev, uma fixa para cada personagem
export const PERSONAGENS = LISTA.trim().split("\n").map((linha, i) => {
  const [nome, genero, legal, calvo, bebida, tipo, vibe, frase] = linha.split("|").map(p => p.trim());
  return { id: nome, nome, genero, legal, calvo, bebida, tipo, vibe, frase, gato: `https://cdn.getcat.dev/cats/${100 + i}.jpeg` };
});
