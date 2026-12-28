// Sorteia a foto de gato de quem acabou de entrar. O endereço fica salvo com o
// jogador, então cada pessoa mantém sempre o mesmo gato.
export async function sortearGato() {
  try {
    const resposta = await fetch("https://api.getcat.dev/", { signal: AbortSignal.timeout(3000) });
    const { url } = await resposta.json();
    return /^https:\/\/cdn\.getcat\.dev\/cats\/[\w.-]+$/.test(url) ? url : null;
  } catch (erro) {
    console.error("gato", erro);
    return null;   // sem foto, a tela mostra a inicial do nome e tenta de novo depois
  }
}
