# Desafios do dia

Forca, Pokémon, música, artista e kanji novos por dia, com nome, sequência de dias e placar.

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

### 4. Códigos da aba +18
1. No projeto da Vercel, abra **Settings > Environment Variables**.
2. Crie a variável `CODIGOS_18` e coloque as palavras separadas por vírgula, na ordem da sua lista numerada.
3. Faça **Redeploy**, como no passo anterior.

Não escreva as palavras em nenhum arquivo do GitHub. O site pede uma palavra pelo número, e o número muda a cada tentativa. Quem acerta fica liberado por 90 dias.

### 5. Planilha dos personagens da aba +18 (opcional)
Sem a planilha, vale a lista do `lib/personagens.js`.

1. Com um Gmail pessoal, crie uma planilha em sheets.new.
2. Abra **Extensões > Apps Script**, apague o que estiver lá e cole todo o `google/script-da-planilha.txt`. Salve.
3. Escolha a função **prepararPlanilha** no topo e clique em **Executar**. O Google pede permissão para o seu próprio script: se avisar que o app não foi verificado, entre em **Avançado** e continue.
4. Clique em **Implantar > Nova implantação**, escolha o tipo **App da Web**, em "Executar como" deixe **Eu** e em "Quem pode acessar" escolha **Qualquer pessoa**. Copie o endereço que termina em `/exec`.
5. Volte à planilha, recarregue a página e abra o menu **Jogo > Ver senha**.
6. Na Vercel, crie as variáveis `PLANILHA_URL` (o endereço) e `PLANILHA_SENHA` (a senha) e faça **Redeploy**.

Depois disso, linhas novas aparecem no jogo em até 10 minutos. Linhas incompletas são puladas: o menu **Jogo > Conferir planilha** mostra quais. Não compartilhe a planilha nem a senha.

### 6. Conferir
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
| Personagens da aba +18 (só inventados) | planilha do Google, ou `lib/personagens.js` sem ela |
| Recadinhos para algumas pessoas | `public/recados.js` |
| Aviso de novidades (texto e data final) | `public/novidades.js` |
| Kanjis, traduções e dicas | `public/kanjis.js` (o nível vai em `NIVEIS`, no fim) |
| Kanji: tentativas, pontos e cores | começo de `public/kanji.js` |
| Cidade da aba Clima | começo de `public/clima.js` |
| Ordem e nomes dos cartões da tela inicial | lista `CARTOES`, em `public/index.html` |
| Cores e textos | `public/index.html` |

## Como funciona

- O dia vira à meia-noite de Brasília.
- A sequência aumenta quando a pessoa termina pelo menos um dos desafios do dia, ganhando ou perdendo. Se ela pular um dia, volta para o começo.
- No Kanji são 20 tentativas. Acertar de primeira vale 10 pontos, cada 2 erros tiram 1, e cada dica tira 2. Palavra que o jogo não conhece não gasta tentativa.
- O treino e o modo difícil não contam para o placar. No difícil, a palavra aparece sem categoria.
- Os pontos entram no placar quando a partida termina. O placar da semana recomeça na segunda-feira.
- No Pokémon, acertar de primeira vale 10 pontos, e cada erro tira 1. São 8 tentativas, e a silhueta aparece depois de 3 erros.
- Quem entra ganha uma foto de gato sorteada na api.getcat.dev, sempre a mesma. A Vercel reduz a foto para o tamanho do ícone.
- No computador, o placar fica fixo à direita e se atualiza a cada minuto. No celular, ele abre pelo botão de baixo.
- A aba +18 não conta para o placar nem para a sequência.
- As respostas do dia ficam no servidor, que confere cada jogada. Recarregar a página não dá outra chance.
- Quem esquecer o código precisa de um reset. Na aba CLI da Upstash, rode `SET resetar:nome 1 EX 3600` (nome em minúsculas e sem acento). Na próxima hora, a pessoa entra com o mesmo nome e um código novo. Pontos, sequência e gato continuam.

## Trazer a aba +18 de volta

Ela está em desuso e bloqueada: não aparece no site, e o servidor recusa códigos e jogadas. Para voltar, acrescente `"mais18"` na lista `JOGOS_ATIVOS`, no começo de `public/regras.js`. Os passos 4 e 5 da publicação só são necessários nesse caso.

## Trazer o Stop de volta

O Stop está em desuso, mas o código continua no projeto. Para ele voltar, acrescente `"stop"` na lista `JOGOS_ATIVOS`, no começo de `public/regras.js`.

## Créditos

A proximidade entre palavras da aba Kanji usa vetores da Explosion (CC BY-SA 4.0), e os detalhes dos kanjis vêm da kanjiapi.dev. Mantenha o `LICENCA-vetores.txt` no projeto.

Parte das palavras vem do léxico pt-br, de Fernando Serboncini, o mesmo usado pelo Termo. A licença MIT está em `LICENCA-lexico.txt`; mantenha esse arquivo no projeto.

Os dados e as imagens dos Pokémon vêm da PokéAPI (https://pokeapi.co). Os dados estão copiados em `public/pokedex.js`, como a própria API pede. As imagens carregam do repositório dela no GitHub.

As fotos dos artistas vêm da Wikipédia e aparecem só no fim da partida, com link para a página. O jogo de música não toca trechos porque as regras do Spotify, da Deezer e da Apple não permitem usar áudio em jogos.

O clima vem da Open-Meteo (https://open-meteo.com), grátis para sites sem fins comerciais, com o crédito na aba.

As fotos de gato vêm da https://api.getcat.dev. A fonte é a Fredoka, com licença livre em `public/fonts/LICENCA-fredoka.txt`.

## Testar no computador (opcional)

Com o Node.js 20 ou mais novo instalado, rode `node local.js` nesta pasta e abra http://localhost:3000. Os dados somem quando você fecha.
