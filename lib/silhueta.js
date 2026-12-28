// Transforma a arte oficial numa silhueta de uma cor só. Isso é feito no servidor
// porque o endereço da imagem original tem o número do Pokémon, ou seja, a resposta.
import { deflateSync, inflateSync } from "node:zlib";

const COR = [0x6f, 0x65, 0x87];

const TABELA = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function crc(dados) {
  let c = 0xffffffff;
  for (const byte of dados) c = TABELA[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function bloco(tipo, dados) {
  const corpo = Buffer.concat([Buffer.from(tipo, "latin1"), dados]);
  const saida = Buffer.alloc(corpo.length + 8);
  saida.writeUInt32BE(dados.length, 0);
  corpo.copy(saida, 4);
  saida.writeUInt32BE(crc(corpo), corpo.length + 4);
  return saida;
}

// Recebe um PNG RGBA de 8 bits e devolve um PNG de 1 bit: transparente ou COR
export function pintarSilhueta(png) {
  const largura = png.readUInt32BE(16), altura = png.readUInt32BE(20);
  if (png[24] !== 8 || png[25] !== 6 || png[28] !== 0) throw new Error("PNG em formato inesperado");

  const partes = [];
  for (let i = 8; i < png.length;) {
    const tamanho = png.readUInt32BE(i);
    if (png.toString("latin1", i + 4, i + 8) === "IDAT") partes.push(png.subarray(i + 8, i + 8 + tamanho));
    i += tamanho + 12;
  }
  const bruto = inflateSync(Buffer.concat(partes));
  const passo = largura * 4;
  const colunas = Math.ceil(largura / 8);
  const saida = Buffer.alloc((colunas + 1) * altura);
  let acima = new Uint8Array(passo);

  for (let y = 0; y < altura; y++) {
    const inicio = y * (passo + 1);
    const filtro = bruto[inicio];
    const linha = new Uint8Array(passo);
    // Só a transparência interessa (o 4º byte de cada ponto)
    for (let x = 3; x < passo; x += 4) {
      const a = x >= 4 ? linha[x - 4] : 0, b = acima[x], c = x >= 4 ? acima[x - 4] : 0;
      let previsto = 0;
      if (filtro === 1) previsto = a;
      else if (filtro === 2) previsto = b;
      else if (filtro === 3) previsto = (a + b) >> 1;
      else if (filtro === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        previsto = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      linha[x] = bruto[inicio + 1 + x] + previsto;
      const coluna = x >> 2;
      if (linha[x] > 127) saida[y * (colunas + 1) + 1 + (coluna >> 3)] |= 128 >> (coluna & 7);
    }
    acima = linha;
  }

  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(largura, 0);
  cabecalho.writeUInt32BE(altura, 4);
  cabecalho.set([1, 3, 0, 0, 0], 8);
  return Buffer.concat([
    png.subarray(0, 8), bloco("IHDR", cabecalho), bloco("PLTE", Buffer.from([0, 0, 0, ...COR])),
    bloco("tRNS", Buffer.from([0, 255])), bloco("IDAT", deflateSync(saida)), bloco("IEND", Buffer.alloc(0))
  ]);
}
