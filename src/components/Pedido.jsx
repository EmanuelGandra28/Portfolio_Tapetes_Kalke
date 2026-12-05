import { useEffect, useRef, useState } from 'react';
import { useCarrinho } from './useCarrinho.js';
import { resumir } from '../lib/carrinho.js';
import { formatarPreco } from '../lib/catalogo.js';
import { linkWhatsapp, montarMensagemPedido } from '../lib/whatsapp.js';
import './pedido.css';

// Botão "Meu pedido" no menu + painel lateral com a lista e o envio para o WhatsApp.
const FOCAVEIS = 'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function Pedido({ produtos, whatsapp, textos, catalogoUrl }) {
  const { itens, carrinho } = useCarrinho();
  const [aberto, setAberto] = useState(false);
  const botaoRef = useRef(null);
  const painelRef = useRef(null);

  // Itens guardados no navegador que não estão mais à venda no site são descartados.
  useEffect(() => {
    if (carrinho && Array.isArray(produtos)) carrinho.podar(produtos.map((p) => p.id));
  }, [carrinho, produtos]);

  // Ao abrir: foco no painel (botão Fechar). Ao fechar: o foco volta para "Meu pedido".
  const fechar = () => {
    setAberto(false);
    requestAnimationFrame(() => botaoRef.current?.focus());
  };
  useEffect(() => {
    if (aberto) painelRef.current?.querySelector('.pedido-fechar')?.focus();
  }, [aberto]);

  // Tab e Shift+Tab ficam dentro do painel enquanto ele está aberto.
  const prenderFoco = (e) => {
    if (e.key !== 'Tab' || !painelRef.current) return;
    const lista = [...painelRef.current.querySelectorAll(FOCAVEIS)];
    if (!lista.length) return;
    const primeiro = lista[0];
    const ultimo = lista[lista.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  };
  const resumo = resumir(itens, produtos);
  const quantidade = resumo.linhas.reduce((s, l) => s + l.quantidade, 0);

  useEffect(() => {
    if (!aberto) return undefined;
    const tecla = (e) => { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [aberto]);

  const mensagem = montarMensagemPedido(
    resumo.linhas.map((l) => ({ nome: l.produto.nome, tamanho: l.produto.tamanho, quantidade: l.quantidade })),
    textos,
  );

  return (
    <>
      <button type="button" ref={botaoRef} className="pedido-botao" onClick={() => setAberto(true)} aria-haspopup="dialog" aria-expanded={aberto}>
        Meu pedido
        {quantidade > 0 && (
          <span className="pedido-contador" aria-label={`${quantidade} itens`}>
            {quantidade}
          </span>
        )}
      </button>
      {aberto && (
        <div className="pedido-fundo" onClick={fechar}>
          <aside ref={painelRef} className="pedido-painel" role="dialog" aria-modal="true" aria-label="Meu pedido" onClick={(e) => e.stopPropagation()} onKeyDown={prenderFoco}>
            <header>
              <h2>Meu pedido</h2>
              <button type="button" className="pedido-fechar" onClick={fechar} aria-label="Fechar">
                ×
              </button>
            </header>
            {resumo.linhas.length === 0 ? (
              <div className="pedido-vazio">
                <p>Seu pedido está vazio.</p>
                <a className="btn" href={catalogoUrl} onClick={() => setAberto(false)}>
                  Ver catálogo
                </a>
              </div>
            ) : (
              <>
                <ul className="pedido-lista">
                  {resumo.linhas.map(({ produto, quantidade: q, subtotal }) => (
                    <li key={produto.id}>
                      <div className="pedido-info">
                        <strong>{produto.nome}</strong>
                        <span>{produto.tamanho || ' '}</span>
                        <span className="pedido-preco">{subtotal === null ? 'Sob consulta' : formatarPreco(subtotal)}</span>
                      </div>
                      <div className="pedido-qtd">
                        <button type="button" onClick={() => carrinho.definir(produto.id, q - 1)} aria-label={`Diminuir ${produto.nome}`}>
                          −
                        </button>
                        <span aria-live="polite">{q}</span>
                        <button type="button" onClick={() => carrinho.definir(produto.id, q + 1)} aria-label={`Aumentar ${produto.nome}`}>
                          +
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <details className="pedido-previa">
                  <summary>Ver a mensagem que será enviada</summary>
                  <pre>{mensagem}</pre>
                </details>
                <footer>
                  {resumo.total > 0 && (
                    <p className="pedido-total">
                      Total dos itens com preço: <strong>{formatarPreco(resumo.total)}</strong>
                    </p>
                  )}
                  <p className="pedido-aviso">
                    {resumo.temSemPreco ? 'Itens “sob consulta”, ' : ''}frete e peças personalizadas são combinados pelo WhatsApp.
                  </p>
                  <a className="btn wa" href={linkWhatsapp(whatsapp, mensagem)} target="_blank" rel="noopener">
                    Encomendar pelo WhatsApp
                  </a>
                  <button type="button" className="pedido-limpar" onClick={() => carrinho.limpar()}>
                    Esvaziar pedido
                  </button>
                </footer>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
