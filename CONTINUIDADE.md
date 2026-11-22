# Confete — continuidade entre Codex e Claude Code

[Cartão do Confete no Notion]((link interno do Notion removido))

## Estado atual

Site demonstrativo em Next.js, com Pages Router, JavaScript, CSS e exportação estática para `dist/`. O Confete reúne portfólio de três festas fictícias, cardápio, dúvidas e um formulário que gera no navegador um resumo de orçamento copiável e baixável. ClickSpark, GlareHover e SpecularButton ficam em `src/bits/`, com licença em `REACT-BITS-LICENSE.md`. A implementação local está em revisão visual. O registro oficial React Bits está configurado. A conexão do MCP nesta máquina depende de ativação e de acesso ao npm.

Para abrir, execute `npm start` na pasta do Confete e acesse `http://127.0.0.1:4178/`. O comando serve o `dist/` com Node.js. Para editar e recompilar em um ambiente sem dependências, use `npm ci` e depois `npm run build`.

## 21/11/2026 — Rodada de movimento e foco no celular

- **Objetivo:** deixar o site menos parado, principalmente no celular, mantendo identidade, textos e acessibilidade.
- **Feito (`src/Confete.jsx`, `src/site.css`):** confete flutuando no hero, formas e foto com movimento lento, faixa de categorias em rolagem contínua, selos balançando, parallax leve no hero, barra de progresso de rolagem, cabeçalho que esconde ao descer e volta ao subir (celular), revelação por scroll com cascata (cards, acordeões, títulos), menu móvel com itens em cascata, filtros em carrossel, diálogo como gaveta de baixo para cima no celular e feedback de toque (`:active`). Tudo usa `transform`/`opacity`/`translate`/`rotate`/`scale`, sem dependências novas.
- **Movimento reduzido:** o atributo `data-motion` só é ativado sem `prefers-reduced-motion`; com ele, tudo fica estático e visível.
- **Verificado:** build ok; Playwright em 390px (toque) e 1440px; sem erros de página; movimento reduzido conferido. Aviso de WebGL do SpecularButton já existia. Não publicado.

## 21/11/2026 — Configurar o catálogo React Bits

- **Objetivo:** conferir os componentes existentes e disponibilizar o catálogo para consultas e instalações futuras pelo shadcn.
- **Decisões:** `components.json` registra `@react-bits` e usa JavaScript com CSS, compatível com a stack existente. `jsconfig.json` mapeia `@/*` para `src/` e o alias de componentes aponta para `src/bits/`. `.codex/config.toml` configura o servidor no escopo da pasta do Confete e usa `cmd.exe` para chamar o `npx` no Windows. A configuração global do usuário requer acesso fora da área gravável desta sessão.
- **Arquivos:** `components.json`, `jsconfig.json`, `.codex/config.toml` e este registro de continuidade.
- **Referências:** [React Bits MCP](https://reactbits.dev/get-started/mcp), [instalação do React Bits](https://reactbits.dev/get-started/installation), [MCP do Codex](https://developers.openai.com/codex/mcp), [schema do shadcn](https://ui.shadcn.com/schema.json), [guia de Mayk Brito](https://maykbrito.dev/blog/seguran-a-para-vibe-code-apps-guia-completo/), [OWASP ASVS](https://owasp.org/projects/asvs/) e `../SEGURANCA-WEB.md`.
- **Verificações:** os arquivos JSON e TOML foram lidos com sucesso, e `npm run build` compilou e exportou o site. A inspeção de `dist/` encontrou apenas artefatos públicos e nenhum dos arquivos internos de configuração, mapas de código ou arquivos típicos de chave verificados. A alteração não adicionou dependências ao app nem modificou o lockfile. Login, banco, upload, pagamentos e endpoints de orçamento não fazem parte desta mudança de ferramenta de desenvolvimento.
- **Pendências:** `codex mcp get shadcn` não encontrou o servidor nesta sessão. A consulta com `shadcn view` e `npm audit` falharam porque o ambiente não resolveu `registry.npmjs.org`. A próxima sessão deve abrir `site03-confete` como projeto confiável, reiniciar o Codex e confirmar `/mcp`. Se o cliente exigir configuração global, rodar `codex mcp add shadcn -- cmd.exe /d /c npx --yes shadcn@latest mcp` no terminal local, dentro de `site03-confete`, e reiniciar. Validar com `npx.cmd --yes shadcn@latest view @react-bits/GlareHover-JS-CSS`. A verificação dos controles da hospedagem fica para a publicação.

## 21/11/2026 — Retomada e validação da entrega local

- **Objetivo:** finalizar a implementação local do site de festas e buffet e verificar seus fluxos antes da entrega.
- **Decisões e arquivos:** mantida a exportação em Next.js com conteúdo fictício e imagens ilustrativas locais. `src/Confete.jsx` volta o foco para o controle de fechar ao trocar o detalhe da festa pelo orçamento e para o campo de tipo de evento ao editar o resumo. O orçamento processa os dados no navegador. O método do formulário evita que dados apareçam na URL caso ocorra um envio nativo.
- **Referências:** [Taste Skill](https://github.com/Leonxlnx/taste-skill), [Transitions.dev](https://transitions.dev/), [React Bits](https://reactbits.dev/get-started/introduction), [exportação estática do Next.js](https://nextjs.org/docs/pages/guides/static-exports), [guia de Mayk Brito](https://maykbrito.dev/blog/seguran-a-para-vibe-code-apps-guia-completo/), [OWASP ASVS](https://owasp.org/projects/asvs/) e [procedimento do ProjetoSite](../SEGURANCA-WEB.md).
- **Testes desta sessão:** `npm run build` passou após recriar os arquivos intermediários de `.next`. O lint de texto retornou zero falhas e zero avisos. O teste em processo do servidor validou GET, HEAD, respostas 404/405, os 19 caminhos de recursos conferidos e os cabeçalhos, incluindo os hashes da CSP. Os 27 arquivos publicados pelo build foram inspecionados e não apresentaram mapas de código, arquivos internos ou correspondências aos padrões de credenciais buscados.
- **Controles e pendências:** login, banco, uploads, pagamentos, IA e API de orçamento não se aplicam. O `npm audit` falhou ao resolver o registro npm. O verificador visual não iniciou o Chrome (`GATE: ERROR`), o navegador não alcançou o servidor de loopback e a política de navegação bloqueou a abertura do arquivo local. Ainda faltam os testes em desktop e celular, a emulação de movimento reduzido e a confirmação do formulário no navegador. A publicação e os cabeçalhos do provedor ficam para uma etapa futura.
