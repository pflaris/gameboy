// Kanjis da aba Kanji. Cada linha:
// kanji | leitura | resposta | outras respostas certas | dica 1 | dica 2
// O nível JLPT fica em NIVEIS, no fim. Traços, leituras e outros detalhes vêm da kanjiapi.dev.
const LISTA = `
猫 | ねこ | gato | gata, gatinho, felino | É um animal. | Costuma miar e dormir muito.
犬 | いぬ | cachorro | cão, cadela, cachorra, cachorrinho | É um animal. | Abana o rabo quando você chega.
鳥 | とり | pássaro | ave, passarinho | É um animal. | Tem penas e bico.
魚 | さかな | peixe | peixes | É um animal. | Respira debaixo da água.
馬 | うま | cavalo | égua | É um animal. | Dá para montar nele e galopar.
牛 | うし | vaca | boi, gado, touro | É um animal. | Dá leite e come capim.
虫 | むし | inseto | bicho, insetos | É um ser bem pequeno. | Formiga e abelha são exemplos.
貝 | かい | concha | marisco, conchas | Vem do mar. | Você acha na areia da praia.
羊 | ひつじ | ovelha | carneiro | É um animal. | Dá lã, e muita gente conta para dormir.
象 | ぞう | elefante | elefanta | É um animal. | É enorme e tem tromba.
水 | みず | água | aguinha | Está na natureza. | Você precisa beber todo dia.
火 | ひ | fogo | chama, fogueira | Está na natureza. | É quente e queima.
木 | き | árvore | madeira | Está na natureza. | Tem tronco, galhos e folhas.
土 | つち | terra | solo, chão | Está na natureza. | É onde a gente planta.
山 | やま | montanha | monte, morro, serra | É parte da paisagem. | Pode ter neve no topo.
川 | かわ | rio | riacho, córrego | É parte da paisagem. | A água corre até o mar.
海 | うみ | mar | oceano | É parte da paisagem. | É salgado e tem ondas.
空 | そら | céu | firmamento | Está lá fora. | Fica acima de todo mundo.
雨 | あめ | chuva | temporal | Tem a ver com o clima. | Pede guarda-chuva.
雪 | ゆき | neve | nevasca | Tem a ver com o clima. | É branca e gelada.
風 | かぜ | vento | brisa, ventania | Tem a ver com o clima. | Você sente, mas não vê.
雲 | くも | nuvem | nuvens | Tem a ver com o clima. | Parece algodão no alto.
月 | つき | lua | mês | Está no espaço. | Aparece à noite e muda de forma.
日 | ひ | sol | dia | Está no espaço. | Nasce de manhã e se põe à tarde.
星 | ほし | estrela | estrelas, astro | Está no espaço. | Brilha à noite, bem longe.
花 | はな | flor | flores | Vem de uma planta. | Tem pétalas e perfume.
草 | くさ | grama | capim, erva, mato, relva | É uma planta. | Cobre o jardim e o campo de futebol.
竹 | たけ | bambu | bambus | É uma planta. | É a comida preferida do panda.
葉 | は | folha | folhas, folhagem | É parte de uma planta. | Cai no outono.
森 | もり | floresta | bosque, mata, selva | É um lugar da natureza. | O desenho repete "árvore" três vezes.
林 | はやし | bosque | mata, floresta, arvoredo | É um lugar da natureza. | O desenho repete "árvore" duas vezes.
石 | いし | pedra | rocha, pedras | Está na natureza. | É dura e está no meio do caminho.
島 | しま | ilha | ilhas | É parte da paisagem. | Tem água por todos os lados.
谷 | たに | vale | vales | É parte da paisagem. | Fica entre as montanhas.
池 | いけ | lago | lagoa | Tem água. | Costuma ter patos ou carpas.
庭 | にわ | jardim | quintal | Fica do lado de fora da casa. | Tem flores e grama.
光 | ひかり | luz | brilho, claridade | Você precisa dela para enxergar. | É o contrário de escuridão.
影 | かげ | sombra | silhueta | Aparece quando tem luz. | Ela segue você no chão.
人 | ひと | pessoa | gente, humano | Tem a ver com gente. | Você é uma.
男 | おとこ | homem | masculino, rapaz, macho | Tem a ver com gente. | Rei, pai e tio são.
女 | おんな | mulher | feminino, moça, fêmea | Tem a ver com gente. | Rainha, mãe e tia são.
子供 | こども | criança | filho, menino, menina | Tem a ver com gente. | Gosta de brincar e ainda vai crescer.
父 | ちち | pai | papai | É alguém da família. | O dia dele no Brasil é em agosto.
母 | はは | mãe | mamãe | É alguém da família. | O dia dela no Brasil é em maio.
兄 | あに | irmão | irmão mais velho | É alguém da família. | Nasceu antes de você, dos mesmos pais.
妹 | いもうと | irmã | irmã mais nova, irmãzinha | É alguém da família. | Nasceu depois de você, dos mesmos pais.
友達 | ともだち | amigo | amiga, amigos, colega | Tem a ver com gente. | Você escolhe e conta os segredos.
王 | おう | rei | monarca | Tem a ver com gente. | Usa coroa e mora no castelo.
医者 | いしゃ | médico | doutor, médica, doutora | Tem a ver com saúde. | Você procura quando fica doente.
体 | からだ | corpo | organismo | Todo mundo tem um. | Cabeça, tronco e membros.
目 | め | olho | olhos | É parte do corpo. | Pisca o dia inteiro.
耳 | みみ | orelha | ouvido, orelhas, ouvidos | É parte do corpo. | Segura os óculos e os brincos.
口 | くち | boca | bocas | É parte do corpo. | O desenho é um quadrado aberto.
手 | て | mão | mãos | É parte do corpo. | Tem cinco dedos.
足 | あし | pé | perna, pés, pernas | É parte do corpo. | Usa meia e sapato.
頭 | あたま | cabeça | cuca | É parte do corpo. | O chapéu vai nela.
首 | くび | pescoço | pescoços | É parte do corpo. | O colar e o cachecol vão nele.
顔 | かお | rosto | cara, face | É parte do corpo. | É por ele que você reconhece alguém.
髪 | かみ | cabelo | cabelos | É parte do corpo. | O cabeleireiro corta.
歯 | は | dente | dentes | É parte do corpo. | Você escova depois de comer.
指 | ゆび | dedo | dedos | É parte do corpo. | O anel vai nele.
血 | ち | sangue | sangues | Está dentro do corpo. | É vermelho e dá para doar.
骨 | ほね | osso | ossos | Está dentro do corpo. | O cachorro adora roer.
心 | こころ | coração | mente, alma, espírito | Todo mundo tem um. | Bate mais forte quando você se apaixona.
食事 | しょくじ | refeição | comida, almoço, jantar | Tem a ver com o dia a dia. | São três por dia, ou mais.
米 | こめ | arroz | grão | É de comer. | Vai com feijão, e também no sushi.
肉 | にく | carne | bife | É de comer. | Vai na churrasqueira.
卵 | たまご | ovo | ovos | É de comer. | A galinha bota.
茶 | ちゃ | chá | chás | É de beber. | Pode ser verde, preto ou de camomila.
酒 | さけ | bebida | álcool, saquê, saque | É de beber. | Só para maiores de 18 anos.
塩 | しお | sal | sais | Está na cozinha. | Deixa a comida menos sem graça.
皿 | さら | prato | pratos, pires | Está na cozinha. | A comida vai em cima dele.
豆 | まめ | feijão | grão, ervilha, soja | É de comer. | Faz par com o arroz.
果物 | くだもの | fruta | fruto, frutas | É de comer. | Maçã e banana são exemplos.
家 | いえ | casa | lar, moradia, residência | É um lugar. | É para onde você volta no fim do dia.
門 | もん | portão | porta, portões | É parte de uma construção. | Abre para entrar no terreno.
戸 | と | porta | portas | É parte de uma construção. | Você bate antes de entrar.
窓 | まど | janela | janelas | É parte de uma construção. | Dá para ver a rua por ela.
部屋 | へや | quarto | cômodo, sala, aposento | É parte da casa. | Costuma ter cama e guarda-roupa.
店 | みせ | loja | comércio, mercado, venda | É um lugar. | Você entra para comprar.
駅 | えき | estação | estações | É um lugar. | É onde se pega o trem.
町 | まち | cidade | bairro, vila | É um lugar. | Tem prefeito, ruas e praças.
村 | むら | aldeia | vila, vilarejo, povoado | É um lugar. | É bem menor que uma cidade.
国 | くに | país | nação, pátria | É um lugar. | Brasil e Japão são exemplos.
寺 | てら | templo | templos, mosteiro | É um lugar. | É onde vivem os monges budistas.
城 | しろ | castelo | fortaleza, palácio | É um lugar. | Rei e rainha moram lá.
橋 | はし | ponte | pontes | É uma construção. | Passa por cima do rio.
道 | みち | caminho | estrada, rua, via | Você passa por ele. | Leva de um lugar a outro.
車 | くるま | carro | automóvel, veículo | É um meio de transporte. | Tem volante e quatro rodas.
船 | ふね | navio | barco, embarcação | É um meio de transporte. | Flutua e tem capitão.
電車 | でんしゃ | trem | metrô, trens | É um meio de transporte. | Anda sobre trilhos.
本 | ほん | livro | livros | É um objeto. | Tem páginas, e você lê.
紙 | かみ | papel | folha, papéis | É um objeto. | O origami é feito dele.
筆 | ふで | pincel | caneta, escova | É um objeto. | Serve para pintar e escrever kanji.
絵 | え | desenho | pintura, quadro, imagem, figura | Tem a ver com arte. | Pode ir para a moldura ou para a geladeira.
字 | じ | letra | caractere, escrita, letras | Tem a ver com escrita. | O alfabeto tem 26.
手紙 | てがみ | carta | cartas, correspondência | É um objeto. | Vai no envelope, com selo.
名前 | なまえ | nome | nomes | Todo mundo tem um. | É a primeira coisa que você diz ao se apresentar.
言葉 | ことば | palavra | palavras, linguagem, língua | Tem a ver com falar. | O dicionário está cheio delas.
声 | こえ | voz | vozes | Tem a ver com falar. | O cantor cuida muito da dele.
音 | おと | som | barulho, ruído | Você percebe com o ouvido. | O alto-falante faz.
歌 | うた | música | canção, canto | Tem a ver com arte. | No karaokê, todo mundo tem a sua.
金 | かね | dinheiro | ouro, grana | Todo mundo quer ter. | Fica na carteira ou no banco.
刀 | かたな | espada | katana, sabre | É um objeto. | Era a arma do samurai.
弓 | ゆみ | arco | arcos | É um objeto. | Serve para atirar flechas.
糸 | いと | linha | fio, fios, linhas | É um objeto. | Passa pelo buraco da agulha.
服 | ふく | roupa | roupas, vestimenta | É de usar. | Fica no armário e vai para a máquina de lavar.
靴 | くつ | sapato | sapatos, calçado, tênis | É de usar. | No Japão, você tira antes de entrar em casa.
傘 | かさ | guarda-chuva | sombrinha, guardachuva | É um objeto. | Todo mundo esquece no ônibus.
鏡 | かがみ | espelho | espelhos | É um objeto. | Mostra você ao contrário.
鍵 | かぎ | chave | chaves | É um objeto. | Abre a porta.
箱 | はこ | caixa | caixas, caixote | É um objeto. | O presente vem dentro dela.
机 | つくえ | mesa | escrivaninha, carteira | É um móvel. | É onde você estuda ou trabalha.
時計 | とけい | relógio | relógios | É um objeto. | Mostra as horas.
電話 | でんわ | telefone | celular, ligação | É um objeto. | Você atende e diz "alô".
薬 | くすり | remédio | medicamento, droga | Tem a ver com saúde. | Você compra na farmácia.
春 | はる | primavera | primaveras | É uma estação do ano. | É a época das cerejeiras.
夏 | なつ | verão | verões | É uma estação do ano. | É a mais quente.
秋 | あき | outono | outonos | É uma estação do ano. | É quando as folhas caem.
冬 | ふゆ | inverno | invernos | É uma estação do ano. | É a mais fria.
朝 | あさ | manhã | manhãs | É uma parte do dia. | É hora do café.
夜 | よる | noite | noites | É uma parte do dia. | É hora de dormir.
年 | とし | ano | anos, idade | Mede o tempo. | Tem 12 meses.
時 | とき | tempo | hora, momento | O relógio mede. | Dizem que é dinheiro e que voa.
赤 | あか | vermelho | rubro, encarnado | É uma cor. | É a do tomate e do sangue.
青 | あお | azul | azulado | É uma cor. | É a do céu limpo.
白 | しろ | branco | branca, alvo | É uma cor. | É a da neve.
黒 | くろ | preto | negro, preta | É uma cor. | É a da noite sem lua.
色 | いろ | cor | cores | Você percebe com os olhos. | Azul e verde são exemplos.
愛 | あい | amor | afeto, paixão, carinho | É um sentimento. | É o tema da maioria das músicas.
夢 | ゆめ | sonho | sonhos | Acontece de noite. | Também é o que você quer realizar.
力 | ちから | força | poder, potência | Você faz para levantar peso. | O super-herói tem de sobra.
死 | し | morte | falecimento, morrer | Tem a ver com a vida. | É o fim dela.
神 | かみ | deus | divindade, deuses | Tem a ver com religião. | Quem tem fé reza para ele.
鬼 | おに | demônio | ogro, diabo, monstro | Aparece em lendas. | Tem chifres e é o vilão de "Kimetsu no Yaiba".
学校 | がっこう | escola | colégio | É um lugar. | Tem professor, aluno e recreio.
先生 | せんせい | professor | professora, mestre | Tem a ver com gente. | Dá aula e corrige prova.
学生 | がくせい | estudante | aluno, aluna, estudantes | Tem a ver com gente. | Faz lição e presta prova.
仕事 | しごと | trabalho | emprego, serviço | Tem a ver com o dia a dia. | Paga o salário no fim do mês.
世界 | せかい | mundo | mundos | É muito grande. | Tem todos os países dentro.
天気 | てんき | clima | tempo | Muda todo dia. | A previsão fala dele.
旅行 | りょこう | viagem | viagens, passeio, turismo | É uma coisa que se faz. | Pede mala e passaporte.
写真 | しゃしん | foto | fotografia, fotos, retrato | É um objeto. | Você tira com o celular.
映画 | えいが | filme | cinema, filmes | É uma diversão. | Combina com pipoca.
野菜 | やさい | verdura | legume, vegetal, legumes, verduras, hortaliça | É de comer. | Alface e cenoura são exemplos.
牛乳 | ぎゅうにゅう | leite | laticínio | É de beber. | É branco e vem da vaca.
飛行機 | ひこうき | avião | aeronave, aviões | É um meio de transporte. | Voa e pousa no aeroporto.
図書館 | としょかん | biblioteca | bibliotecas | É um lugar. | Pede silêncio e empresta livros.
病院 | びょういん | hospital | hospitais, clínica | É um lugar. | Tem médicos, enfermeiros e ambulâncias.
`;

// ===== ROMAJI =====
const SILABAS = {
  あ: "a", い: "i", う: "u", え: "e", お: "o", か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so", た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no", は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo", や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro", わ: "wa", を: "o", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go", ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do", ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po"
};
export function romaji(kana) {
  let saida = "", dobrar = false;
  for (const c of kana) {
    if (c === "っ") { dobrar = true; continue; }
    const pequena = { ゃ: "ya", ゅ: "yu", ょ: "yo" }[c];
    if (pequena) {
      saida = saida.slice(0, -1) + (/(sh|ch|j)i$/.test(saida) ? pequena[1] : pequena);
      continue;
    }
    const s = SILABAS[c] ?? c;
    saida += dobrar ? s[0] + s : s;
    dobrar = false;
  }
  return saida;
}

// ===== NÍVEIS (JLPT, do N5, mais fácil, ao N1) =====
const NIVEIS = {
  N5: "水 火 木 土 山 川 雨 月 日 人 男 女 父 母 国 車 電車 本 名前 金 電話 年 時 白 学校 先生 学生 天気",
  N4: "犬 鳥 魚 牛 海 空 風 花 兄 妹 医者 体 目 口 手 足 心 食事 肉 茶 家 店 駅 町 道 紙 字 手紙 音 歌 服 時計 春 夏 秋 冬 朝 夜 赤 青 黒 色 力 死 仕事 世界 旅行 写真 映画 図書館 病院",
  N3: "猫 馬 雪 草 葉 石 庭 光 子供 友達 王 耳 頭 首 顔 髪 歯 指 米 酒 果物 窓 部屋 船 絵 言葉 声 靴 箱 薬 愛 夢 神 飛行機",
  N2: "虫 貝 象 雲 星 竹 森 林 島 谷 池 血 骨 卵 塩 皿 門 戸 村 寺 城 橋 筆 糸 机 野菜 牛乳",
  N1: "羊 影 豆 刀 弓 傘 鏡 鍵 鬼"
};
const nivelDe = {};
for (const nivel in NIVEIS) for (const kanji of NIVEIS[nivel].split(" ")) nivelDe[kanji] = nivel;

export const KANJIS = LISTA.trim().split("\n").map(linha => {
  const [id, leitura, resposta, outras, ...dicas] = linha.split("|").map(p => p.trim());
  return { id, leitura, romaji: romaji(leitura), resposta, outras: outras.split(",").map(p => p.trim()), dicas, nivel: nivelDe[id] };
});
