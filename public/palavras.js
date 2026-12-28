// Lista de palavras do jogo, usada na palavra do dia e no treino.
// Para aumentar, é só escrever mais. Use palavras sem espaço e sem hífen.
const LISTAS = {
  "Fruta": "Abacate Abacaxi Açaí Acerola Ameixa Amora Banana Cacau Cajá Caju Caqui Carambola Cereja Coco Cupuaçu Figo Framboesa Goiaba Graviola Jabuticaba Jaca Kiwi Laranja Limão Maçã Mamão Manga Maracujá Melancia Melão Mexerica Morango Nectarina Pera Pêssego Pitanga Pitaya Romã Tamarindo Uva",
  "Animal": "Abelha Águia Aranha Avestruz Baleia Barata Borboleta Búfalo Burro Cabra Cachorro Camelo Canguru Capivara Caranguejo Cavalo Cobra Coelho Coruja Elefante Esquilo Flamingo Foca Formiga Galinha Gato Girafa Golfinho Gorila Hipopótamo Jacaré Javali Leão Lobo Macaco Morcego Ovelha Papagaio Pinguim Polvo Raposa Rinoceronte Sapo Tamanduá Tartaruga Tatu Tigre Tubarão Tucano Urso Zebra",
  "País": "Alemanha Angola Argentina Austrália Áustria Bélgica Bolívia Brasil Canadá Chile China Colômbia Croácia Cuba Dinamarca Egito Equador Espanha Finlândia França Grécia Holanda Hungria Índia Indonésia Irlanda Islândia Itália Jamaica Japão Marrocos México Moçambique Nigéria Noruega Panamá Paraguai Peru Polônia Portugal Rússia Suécia Suíça Tailândia Turquia Uruguai Venezuela",
  "Cor": "Amarelo Azul Bege Bordô Branco Cinza Dourado Laranja Lilás Marrom Mostarda Prateado Preto Rosa Roxo Salmão Turquesa Verde Vermelho Vinho Violeta",
  "Objeto": "Agulha Almofada Balde Bolsa Borracha Cadeado Caderno Caneta Carteira Chave Dado Envelope Escova Espelho Garrafa Guitarra Isqueiro Lâmpada Lanterna Lápis Livro Martelo Mochila Óculos Parafuso Pente Pincel Relógio Sabonete Tesoura Toalha Vassoura Vela Ventilador Violão",
  "Profissão": "Advogado Arquiteto Astronauta Ator Bibliotecário Bombeiro Cabeleireiro Cantor Carpinteiro Carteiro Contador Costureira Cozinheiro Dentista Eletricista Encanador Enfermeiro Engenheiro Faxineiro Fotógrafo Garçom Jardineiro Jornalista Juiz Mecânico Médico Motorista Músico Padeiro Pedreiro Pescador Piloto Pintor Porteiro Professor Psicólogo Sapateiro Veterinário",
  "Comida": "Acarajé Arroz Bolo Brigadeiro Canjica Churrasco Coxinha Empada Estrogonofe Farofa Feijoada Hambúrguer Lasanha Macarrão Mingau Moqueca Nhoque Omelete Paçoca Pamonha Panqueca Pastel Pipoca Pizza Polenta Pudim Quindim Risoto Salada Sanduíche Sopa Sorvete Tapioca Torta Vatapá",
  "Esporte": "Atletismo Badminton Basquete Boliche Boxe Capoeira Ciclismo Corrida Escalada Esgrima Futebol Ginástica Golfe Handebol Hipismo Judô Natação Paraquedismo Patinação Remo Rugby Skate Surfe Tênis Triatlo Vôlei Xadrez",
  "Parte do corpo": "Barriga Boca Bochecha Braço Cabeça Calcanhar Cintura Coração Costela Cotovelo Dedo Dente Estômago Fígado Garganta Joelho Língua Nariz Ombro Orelha Pescoço Pulmão Pulso Queixo Quadril Sobrancelha Testa Tornozelo Umbigo Unha",
  "Roupa ou acessório": "Avental Bermuda Blusa Boné Bota Brinco Cachecol Calça Camisa Camiseta Casaco Chapéu Chinelo Cinto Colar Gravata Jaqueta Luva Macacão Meia Moletom Pijama Pulseira Sandália Sapato Saia Shorts Tênis Terno Vestido",
  "Na cozinha": "Avental Bandeja Caneca Chaleira Colher Concha Copo Escorredor Espátula Faca Fogão Forno Frigideira Funil Garfo Geladeira Jarra Liquidificador Panela Peneira Pia Prato Ralador Rolo Tigela Torradeira Xícara",
  "Na casa": "Armário Banheiro Berço Cadeira Cama Chuveiro Cobertor Colchão Corredor Cortina Cozinha Escada Estante Garagem Janela Lençol Mesa Parede Piscina Poltrona Porta Quarto Quintal Sofá Tapete Telhado Televisão Torneira Travesseiro Varanda",
  "Lugar": "Aeroporto Biblioteca Cinema Circo Escola Estádio Farmácia Fazenda Floresta Hospital Hotel Igreja Livraria Mercado Museu Padaria Parque Praça Praia Prefeitura Restaurante Rodoviária Sítio Teatro Universidade Zoológico",
  "Transporte": "Ambulância Avião Balão Barco Bicicleta Caminhão Canoa Carro Carroça Foguete Helicóptero Jangada Lancha Metrô Motocicleta Navio Ônibus Patinete Submarino Táxi Trator Trem Veleiro",
  "Natureza": "Areia Cachoeira Caverna Chuva Deserto Estrela Folha Furacão Geleira Granizo Ilha Lago Lua Mar Montanha Neblina Neve Nuvem Oceano Pedra Planeta Raio Relâmpago Rio Semente Terremoto Trovão Vento Vulcão",
  "Música": "Acordeão Bateria Berimbau Cavaquinho Clarinete Flauta Forró Frevo Funk Gaita Guitarra Harpa Pagode Pandeiro Piano Reggae Rock Samba Sanfona Saxofone Sertanejo Tambor Trompete Violão Violino Zabumba",
  "Escola": "Aluno Apontador Biologia Borracha Caderno Carteira Cola Compasso Dicionário Estojo Física Geografia História Inglês Lápis Lousa Matemática Merenda Mochila Português Professora Prova Química Recreio Redação Régua Uniforme",
  "Cidade do Brasil": "Aracaju Belém Blumenau Brasília Campinas Cuiabá Curitiba Florianópolis Fortaleza Goiânia Gramado Joinville Londrina Macapá Maceió Manaus Natal Niterói Olinda Palmas Petrópolis Recife Salvador Santos Sorocaba Teresina Uberlândia Vitória",
  "Verdura ou legume": "Abóbora Abobrinha Aipim Alface Alho Batata Berinjela Beterraba Brócolis Cebola Cenoura Chuchu Couve Ervilha Espinafre Inhame Jiló Milho Nabo Pepino Pimentão Quiabo Rabanete Repolho Rúcula Tomate Vagem",
  "Festa e brincadeira": "Amarelinha Aniversário Bambolê Balão Boneca Carnaval Confete Convite Dominó Fantasia Fogueira Formatura Peteca Pião Pipa Presente Quadrilha Queimada Serpentina Stop"
};

export const PALAVRAS = [];
for (const categoria in LISTAS) {
  for (const palavra of LISTAS[categoria].split(" ")) PALAVRAS.push({ categoria, palavra });
}
