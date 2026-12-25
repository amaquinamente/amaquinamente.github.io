# A Máquina Mente — Hub de Soluções Abertas

Portal público estático, gratuito e de código aberto do projeto **A Máquina Mente**, desenvolvido para profissionais, autônomos e pequenos negócios no Brasil.

O Hub reúne em um único endereço leve e compatível com uso offline:

- **Catálogo de soluções abertas:** acesso rápido às ferramentas gratuitas sob licença MIT (iniciando pelas unidades `#1` `qr-estatico-permanente` e `#2` `corretor-planilha-excel`).
- **Agenda pública de produção:** mapa transparente dos próximos projetos (`#3` a `#10`), organizados entre onda de lançamento e backlog inicial, com modelo de voto pronto para copiar e enviar nos comentários do YouTube ou no Telegram.
- **Triagem consultiva para serviços sob medida:** estruturador de diagnóstico executado 100% no navegador do visitante, sem envio automático para servidores externos, acompanhado das proteções de contrato em escopo fechado.
- **Apoio voluntário transparente:** métricas exibidas de forma honesta (`R$ 0,00` e `0` apoiadores no estado inicial), validação de valores em reais e reconhecimento **anônimo por padrão** (nenhum nome é exibido sem autorização expressa).

## Privacidade e arquitetura

- **Zero dependências de execução (`dependencies: {}`):** apenas HTML, CSS e JavaScript nativos, compilados estaticamente com [Vite](https://vite.dev/) (`devDependencies`).
- **Sem contas, sem paywall e sem cookies de rastreamento:** na versão `0.0.1` o Hub não inclui scripts de análise nem envia formulários para terceiros. Qualquer coleta agregada futura sem cookies ou acompanhamento por métricas externas dependerá de aprovação explícita.
- **Política de segurança estrita (CSP):** sem `'unsafe-inline'`, sem `innerHTML` e sem carregamento de fontes ou bibliotecas externas em tempo de execução.
- **PWA offline seguro para subpastas:** usa `base: "./"`, manifesto local e `Service Worker` gerado no build (`sw.js`) com prefixo próprio (`amm-hub-`). O fallback offline de navegação atua exclusivamente dentro do escopo do próprio Hub, evitando interferência com ferramentas irmãs hospedadas no mesmo domínio (como `../qr-estatico-permanente/` e `../corretor-planilha-excel/`).

## Como executar localmente

Requer **Node.js 22+** e **npm**.

```bash
# Instalar dependências de desenvolvimento
npm install

# Ambiente local de desenvolvimento
npm run dev

# Build estático de produção (gera ./dist)
npm run build

# Pré-visualizar o build local
npm run preview
```

## Como executar os testes

O comando principal reconstrói `dist/` automaticamente antes de validar lógica pura, segurança, funcionamento offline e fidelidade visual:

```bash
npm test
```

Também é possível executar cada etapa separadamente (após um build prévio):

```bash
npm run test:unit
npm run test:e2e
```

A suíte E2E utiliza o Chromium local detectado automaticamente no cache padrão do Playwright do sistema operacional (ou via variável `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`).

## Como atualizar links, ferramentas e métricas

Toda a configuração editorial fica concentrada em um único arquivo declarativo: [`src/data/hub_data.js`](./src/data/hub_data.js).

- **Ferramentas publicadas (`#1`, `#2`, ...) e hospedagem em raiz vs. subpasta:** ajuste `SITE_CONFIG.toolOneRelativePath`, `SITE_CONFIG.toolTwoRelativePath` e `AVAILABLE_PROJECTS`. Os padrões `../qr-estatico-permanente/` e `../corretor-planilha-excel/` resolvem corretamente tanto quando o Hub é servido na raiz (`/`) quanto em uma subpasta de projeto (`/a-maquina-mente-hub/`).
- **Links externos publicados (GitHub, YouTube, Telegram, apoio voluntário):** atualize os endereços oficiais em `SITE_CONFIG.externalUrls` e os textos correspondentes em `ROUTE_CONFIGS`. Caso algum link seja definido como `null`, o botão exibe um aviso local honesto com texto copiável em vez de levar a um destino quebrado.
- **Agenda pública (`#3`–`#10`):** edite `ROADMAP_PROJECTS` para alterar onda, plataforma ou status.
- **Métricas de apoio voluntário:** edite `ANCHORING_METRICS.initial` mantendo sempre os valores reais apurados (padrão honesto: `R$ 0,00` e `0` apoiadores).

## Estrutura do projeto

```text
a-maquina-mente-hub/
  index.html
  package.json
  vite.config.js
  docs/
    problem_anchor.md
    design_references/
  public/
    manifest.webmanifest
    theme-init.js
    icons/
  src/
    main.js
    core/hub_logic.js
    data/hub_data.js
    styles/main.css
    ui/
  tests/
    unit/core.test.js
    e2e/verify_pwa.mjs
```

## Publicação estática (GitHub Pages / Cloudflare Pages)

Como `vite.config.js` usa `base: "./"`, o conteúdo gerado em `dist/` funciona sem alterações tanto em domínio próprio na raiz (`/`) quanto em subpasta (`/a-maquina-mente-hub/`).

## Licença e atribuições

- Código e documentação deste repositório: **Licença MIT** ([`LICENSE`](./LICENSE)).
- Ferramentas utilizadas apenas em desenvolvimento e teste: `vite` (MIT) e `playwright-core` (Apache-2.0). Nenhuma biblioteca externa é incluída em tempo de execução no navegador.
