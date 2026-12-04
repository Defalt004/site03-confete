<div align="center">

# Confete · Festas e Buffet

**Site colorido de uma empresa de festas, com portfólio de eventos, cardápio e um formulário que monta uma prévia de orçamento direto no navegador.**

[![Ver o site](https://img.shields.io/badge/ver_o_site-site03--confete.vercel.app-FF4F8B?style=for-the-badge)](https://site03-confete.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=fff)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![React Bits](https://img.shields.io/badge/React_Bits-ClickSpark_·_GlareHover_·_SpecularButton-5227FF)

<img src="public/share.jpg" alt="Capa do site Confete com cores de festa" width="820">

</div>

## O que é

Site demonstrativo de uma empresa **fictícia** de festas e buffet. O objetivo era passar alegria sem perder a clareza: o visitante vê festas do portfólio, consulta o cardápio e sai com um orçamento pronto para mandar.

## Seções e funcionalidades

- **Topo** com confete flutuando, formas e foto em movimento lento e parallax leve.
- **Nossas festas:** portfólio de três festas fictícias, com filtros e detalhes de cada uma.
- **Cardápio** e **dúvidas** em acordeão.
- **Monte seu orçamento:** o formulário gera no navegador uma prévia que pode ser **copiada** ou **baixada**. Nenhum dado é enviado a servidor, e o método do formulário evita que dados apareçam na URL.
- **Microinterações do React Bits:** faíscas no clique (ClickSpark), reflexo nos cartões (GlareHover) e botão especular (SpecularButton).
- **No celular:** cabeçalho que esconde ao descer e volta ao subir, barra de progresso da rolagem e menu com itens em cascata.
- Com `prefers-reduced-motion`, tudo fica estático e visível.

## Como rodar

```bash
npm ci
npm run build      # exporta o site estático em dist/
npm start          # serve em http://127.0.0.1:4178/
```

## Como abrir

No Windows, dê dois cliques em **`Abrir Confete.cmd`**. Ele confere o Node.js, instala as dependências e compila o site se for preciso, sobe um servidor local e abre o navegador em `http://127.0.0.1:4178/`. Porta diferente: defina `CONFETE_PORT` antes de abrir.

## Como encerrar

Feche a janela do `Abrir Confete.cmd` (ou aperte `Ctrl+C` no terminal).

## Testes

```bash
npm test             # lógica pura (node:test): valida src/content.js
npm run test:smoke   # fumaça no navegador (Python + Playwright), exige npm run build
```

O teste de fumaça abre o site em 1440x900, em 390x844 com toque e com movimento reduzido. Confere status 200, título, um único H1, ausência de erros no console, e preenche o orçamento com dados fictícios, conferindo que eles não aparecem na URL nem em nenhuma requisição de rede e que o botão do WhatsApp aponta para `https://wa.me/`. Precisa de `pip install playwright` e `playwright install chromium`. Usa `SMOKE_URL` ou o servidor da porta 4178 se já estiver no ar; senão sobe `scripts/serve.mjs` sozinho.

## CI

`.github/workflows/ci.yml` roda em push na `main` e em pull requests, com permissão só de leitura: `npm ci`, `npm test` e `npm run build` em Node 22. Sem segredos e sem deploy. O teste de fumaça roda apenas localmente.

## Estrutura

```
src/Confete.jsx   página e interações
src/content.js    festas, cardápio e perguntas
src/site.css      estilos e movimento
src/bits/         componentes do React Bits adaptados
public/           fotos ilustrativas e imagem de compartilhamento
```

## Créditos

- Componentes do **React Bits** (David Haz), licença em `REACT-BITS-LICENSE.md`.
- Fontes Bricolage Grotesque e DM Sans, SIL Open Font License (`bricolage-OFL.txt`, `dm-sans-OFL.txt`).

## Licença

O código está sob a [licença MIT](LICENSE). Componentes do React Bits e fontes mantêm as licenças próprias.
