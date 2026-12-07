# Site de portfólio — Tapetes Kalke

Site estático (Astro + React) com catálogo, pedido por WhatsApp, "Permita-se Criar" e rotas.
Os tapetes e as fotos vêm do Sistema Tapetes Kalke: a cada publicação o build lê
`GET {API_URL}/api/v1/publico/catalogo` e baixa as fotos de `GET {API_URL}/api/v1/publico/fotos/{id}` (o `id` de cada foto no catálogo é um token público; a API entrega a foto já com a marca d'água "Tapetes Kalke", sem alterar a original guardada no sistema). O rodapé traz o aviso de direitos: designs e fotos protegidos, proibida a cópia ou reprodução sem autorização.

## Como atualizar o site
- **Automático:** o workflow `Publicar site` roda a cada 6 horas.
- **Por botão:** no sistema, em Produtos, "Atualizar site" (leva de 2 a 5 minutos).
- **Manual:** aba *Actions* → *Publicar site* → *Run workflow*.

Se a API não responder, a publicação falha e **o site anterior continua no ar**.
Sem a variável `API_URL` o build **também falha** (para nunca publicar os preços de exemplo).

Atenção: o GitHub desliga workflows agendados depois de 60 dias sem nenhuma atividade no repositório.
Se isso acontecer, basta rodar o workflow uma vez pela aba *Actions* (ou usar o botão do sistema) para reativar.

## Configuração
- `site.config.json`: nome, WhatsApp, endereço (com `lat`/`lng` quando houver o pin exato), horário, Instagram e
  `mensagemPedido` (`inicio` e `fim` da mensagem do pedido no WhatsApp; campo vazio usa o texto padrão).
- Variável do repositório `API_URL` (ex.: `https://tapetes-kalke-api.onrender.com`). Sem ela o site usa o catálogo de exemplo.
- Nunca coloque senhas, chaves ou tokens neste repositório: ele é público.

## Endereço do site
https://emanuelgandra28.github.io/Portfolio_Tapetes_Kalke/

## Pedido (carrinho)
- Fica guardado só no navegador do visitante. Itens que saíram do catálogo (ou deixaram de estar à venda) são descartados sozinhos.
- A mensagem para o WhatsApp é cortada para o link codificado não passar de 1500 caracteres; o que ficar de fora aparece como "… e mais N item(ns)".
- O painel "Meu pedido" leva o foco para dentro ao abrir, mantém o Tab dentro dele, fecha com Esc e devolve o foco ao botão.

## Desenvolvimento
```
npm install
npm run dev      # usa o catálogo de exemplo (src/data/catalogo.exemplo.json)
npm test
npm run build
```

## Direitos

Todos os direitos reservados à Tapetes Kalke (ver `LICENSE`). O repositório é público só para a publicação gratuita no GitHub Pages; isso não autoriza copiar o código, os textos, as fotos ou os designs.
