// Mensagens e links do WhatsApp. As mensagens saem em texto puro; só o link codifica.
// O link do WhatsApp tem tamanho máximo. O limite vale para o texto JÁ CODIFICADO no link (acentos, "×" e quebras de
// linha viram %XX e ocupam 3 a 9 caracteres cada), senão um pedido com muitos acentos passaria do limite.
export const LIMITE_LINK = 1500;

// Textos padrão da mensagem do pedido (podem ser trocados em site.config.json → mensagemPedido).
export const MENSAGEM_PEDIDO_PADRAO = { inicio: 'Olá! Gostaria de encomendar:', fim: 'Pode me ajudar?' };

export function linkWhatsapp(numero, mensagem) {
  return `https://wa.me/${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
}

export const tamanhoCodificado = (texto) => encodeURIComponent(texto).length;

// Junta o texto do config com o padrão: campo ausente ou vazio usa o padrão.
export function textosPedido(config) {
  const limpo = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);
  return {
    inicio: limpo(config?.inicio) ?? MENSAGEM_PEDIDO_PADRAO.inicio,
    fim: limpo(config?.fim) ?? MENSAGEM_PEDIDO_PADRAO.fim,
  };
}

export function montarMensagemPedido(itens, textos = MENSAGEM_PEDIDO_PADRAO, limite = LIMITE_LINK) {
  const { inicio, fim } = textosPedido(textos);
  const linhas = itens.map((i) => `• ${i.quantidade}× ${i.nome}${i.tamanho ? ` (${i.tamanho})` : ''}\n`);
  let usadas = linhas.length;
  const montar = (n) => {
    const resto = linhas.length - n;
    return `${inicio}\n` + linhas.slice(0, n).join('') + (resto > 0 ? `… e mais ${resto} item(ns)\n` : '') + fim;
  };
  while (usadas > 0 && tamanhoCodificado(montar(usadas)) > limite) usadas--;
  return montar(usadas);
}

export function montarMensagemCriar(f) {
  const campos = [['Peça', f.peca], ['Tema', f.tema], ['Cores', f.cores], ['Tamanho', f.tamanho], ['Quantidade', f.quantidade], ['Observações', f.observacoes]];
  const linhas = campos.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '').map(([k, v]) => `• ${k}: ${String(v).trim()}`);
  return `Olá! Quero criar um tapete personalizado (Permita-se Criar):\n${linhas.join('\n')}\nPode me passar um orçamento?`;
}
