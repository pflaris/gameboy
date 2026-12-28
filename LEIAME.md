# Desafios do dia

Forca, Pokémon, música e artista novos por dia, com nome, sequência de dias e placar.

## Publicar

Os nomes dos botões podem mudar um pouco nos sites.

### 1. Colocar no GitHub
1. Crie uma conta em github.com e depois um repositório novo, chamado `stop-forca`. Pode ser privado.
2. Na página do repositório vazio, clique em **uploading an existing file**.
3. Abra esta pasta no computador, selecione **tudo o que está dentro dela** (`api`, `lib`, `public` e os arquivos soltos) e arraste para a página.
4. Clique em **Commit changes**.

O `package.json` precisa aparecer logo na primeira página do repositório, e não dentro de outra pasta.

### 2. Publicar na Vercel
1. Entre em vercel.com com a sua conta do GitHub, no plano Hobby (grátis).
2. Clique em **Add New > Project**, escolha o `stop-forca` e clique em **Deploy**. Não precisa mudar nenhuma opção.

O treino e o modo difícil já funcionam. O modo Do dia avisa que falta conectar o banco.

### 3. Conectar o banco
1. No projeto, abra **Storage**, escolha **Upstash** e depois **Redis**.
2. Escolha o plano grátis e a região **São Paulo**.
3. Conecte o banco ao projeto `stop-forca`. A Vercel guarda as senhas sozinha.
4. Em **Deployments**, abra o menu do último e clique em **Redeploy**. Sem isso o site não enxerga o banco.

Se São Paulo não aparecer, escolha Washington (`us-east-1`) e troque `gru1` por `iad1` no `vercel.json`, para o jogo não ficar lento.

### 4. Conferir
Abra o link, entre com um nome, termine uma palavra e veja se os pontos aparecem no Placar. Depois é só mandar o link.

## Mudar o jogo

Edite o arquivo no GitHub e salve. A Vercel atualiza o site sozinha.

| O que mudar | Onde |
|---|---|
| Palavras e categorias | `public/palavras.js` |
| Pontos, pétalas, palpite inteiro | começo de `public/regras.js` |
| Pokémon: tentativas, silhueta e gerações sorteadas | começo de `public/pokemon.js` |
| Artistas e músicas | `public/musicas.js` |
| Música: tentativas e dicas | começo de `public/musica.js` |
| Aviso de novidades (texto e data final) | `public/novidades.js` |
| Cores e textos | `public/index.html` |

## Como funciona

- O dia vira à meia-noite de Brasília.
- A sequência aumenta quando a pessoa termina pelo menos um dos desafios do dia, ganhando ou perdendo. Se ela pular um dia, volta para o começo.
- O treino e o modo difícil não contam para o placar. No difícil, a palavra aparece sem categoria.
- Os pontos entram no placar quando a partida termina. O placar da semana recomeça na segunda-feira.
- No Pokémon, acertar de primeira vale 10 pontos, e cada erro tira 1. São 8 tentativas, e a silhueta aparece depois de 3 erros.
- Quem entra ganha uma foto de gato sorteada na api.getcat.dev, sempre a mesma. A Vercel reduz a foto para o tamanho do ícone.
- No computador, o placar fica fixo à direita e se atualiza a cada minuto. No celular, ele é uma aba.
- As respostas do dia ficam no servidor, que confere cada jogada. Recarregar a página não dá outra chance.
- Quem esquecer o código não consegue recuperar o nome sozinho. Para liberar o nome, apague a chave `jogador:nome` (em minúsculas e sem acento) no painel da Upstash. A sequência se perde, mas os pontos ficam.

## Trazer o Stop de volta

O Stop está em desuso, mas o código continua no projeto. Para ele voltar, acrescente `"stop"` na lista `JOGOS_ATIVOS`, no começo de `public/regras.js`.

## Créditos

Parte das palavras vem do léxico pt-br, de Fernando Serboncini, o mesmo usado pelo Termo. A licença MIT está em `LICENCA-lexico.txt`; mantenha esse arquivo no projeto.

Os dados e as imagens dos Pokémon vêm da PokéAPI (https://pokeapi.co). Os dados estão copiados em `public/pokedex.js`, como a própria API pede. As imagens carregam do repositório dela no GitHub.

As fotos dos artistas vêm da Wikipédia e aparecem só no fim da partida, com link para a página. O jogo de música não toca trechos porque as regras do Spotify, da Deezer e da Apple não permitem usar áudio em jogos.

As fotos de gato vêm da https://api.getcat.dev. A fonte é a Fredoka, com licença livre em `public/fonts/LICENCA-fredoka.txt`.

## Testar no computador (opcional)

Com o Node.js 20 ou mais novo instalado, rode `node local.js` nesta pasta e abra http://localhost:3000. Os dados somem quando você fecha.
