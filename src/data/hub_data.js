/**
 * Declarative public data module for A Máquina Mente — Hub de Soluções Abertas.
 *
 * To publish live destinations or update catalog/roadmap entries, edit only
 * this file without touching HTML templates, CSS tokens, or UI bindings.
 */

const TOOL_ONE_RELATIVE_PATH = "../qr-estatico-permanente/";
const TOOL_TWO_RELATIVE_PATH = "../corretor-planilha-excel/";

export const SITE_CONFIG = {
	brandName: "A Máquina Mente",
	toolOneRelativePath: TOOL_ONE_RELATIVE_PATH,
	toolTwoRelativePath: TOOL_TWO_RELATIVE_PATH,
	externalUrls: {
		toolOneLive: TOOL_ONE_RELATIVE_PATH,
		toolOneRepo: "https://github.com/amaquinamente/qr-estatico-permanente",
		toolOneVideo: null,
		toolTwoLive: TOOL_TWO_RELATIVE_PATH,
		toolTwoRepo: "https://github.com/amaquinamente/corretor-planilha-excel",
		toolTwoVideo: null,
		hubRepo: "https://github.com/amaquinamente/amaquinamente.github.io",
		youtubeChannel: "https://www.youtube.com/@amaquinamente",
		telegramCommunity: "https://t.me/amaquinamente",
		voluntarySupport: "https://livepix.gg/amaquinamente",
	},
};

export const SECTION_IDS = [
	"ferramentas",
	"agenda-publica",
	"servicos-sob-medida",
	"apoiar",
];

export const DIAGNOSTIC_ENV_DEFAULT = "Ainda não sei";
export const SUPPORT_AMOUNT_DEFAULT = "50";

export const ANCHORING_METRICS = {
	initial: {
		avg: 0,
		max: 0,
		count: 0,
		badgeClass: "status-pill",
		withDot: false,
		badgeText: "Ainda sem registros — seja o primeiro apoiador",
	},
};

export const SUPPORT_CONFIRMATION_NOTE =
	"O apoio voluntário via Pix é processado na página oficial da A Máquina Mente no LivePix, sem exigir conta ou expor dados pessoais.";

export const AVAILABLE_PROJECTS = [
	{
		id: 1,
		code: "#1",
		status: "available",
		cardId: "featured-tool-card",
		title: "Gerador Permanente de QR Code Estático (Sem PIX)",
		routePath: SITE_CONFIG.toolOneRelativePath,
		repoUrl: SITE_CONFIG.externalUrls.toolOneRepo,
		summary:
			"Gera códigos QR estáticos que gravam o destino final diretamente na imagem segundo a norma ISO/IEC 18004 (URL, WhatsApp, Wi-Fi, vCard 3.0 e Texto Simples). Inclui verificação automática de segurança para impressão e exportação vetorial em SVG, PNG e PDF — sem propagandas e sem servidores intermediários.",
		keywords:
			"qr code estatico permanente sem pix url whatsapp wi-fi wifi vcard cartao visita texto simples svg png pdf grafica impressao iso 18004 offline navegador",
	},
	{
		id: 2,
		code: "#2",
		status: "available",
		cardId: "featured-tool-card-2",
		title: "Corretor de Planilhas Quebradas no Excel",
		routePath: SITE_CONFIG.toolTwoRelativePath,
		repoUrl: SITE_CONFIG.externalUrls.toolTwoRepo,
		summary:
			"Corrige acentos corrompidos (como AÃ§Ã£o), colunas fora de lugar, zeros à esquerda em CPF, CNPJ e CEP e chaves NF-e de 44 dígitos contra 3,52E+43 ao abrir no Excel. Gera arquivo .xlsx local com travamento explícito de tipos — 100% offline no navegador e sem upload.",
		keywords:
			"planilhas quebradas excel acentos corrompidos mojibake cpf cnpj cep chave nfe dfe 44 digitos notacao cientifica separador colunas csv txt tsv xlsx navegador offline",
	},
];

export const ROADMAP_PROJECTS = [
	{
		id: 3,
		code: "#3",
		wave: "launch",
		waveLabel: "Onda de Lançamento",
		platform: "Navegador (Offline)",
		title: "Estúdio Offline em Lote para Fotos de Produto",
		description:
			"Remoção local de fundo, conversão de WebP para JPG ou PNG e redimensionamento com compressão em lote no navegador, com foco em processamento leve para notebooks comuns de escritório.",
		keywords:
			"fotos produto imagem remover fundo webp jpg png lote redimensionamento compressao catalogo loja e-commerce notebook escritorio",
	},
	{
		id: 4,
		code: "#4",
		wave: "launch",
		waveLabel: "Onda de Lançamento",
		platform: "Navegador (Offline)",
		title: "Consolidador Offline de XML (NFS-e Nacional + NF-e)",
		description:
			"Leitura local de arquivos XML já baixados para visualização de DANFSe e geração de planilha organizada de conferência e preparação CBS/IBS, sem pedir certificado digital A1 ou A3.",
		keywords:
			"xml nfse nacional nfe nota fiscal danfse planilha cbs ibs contabilidade impostos sem certificado a1 a3 offline",
	},
	{
		id: 5,
		code: "#5",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Navegador (Offline)",
		title:
			"Exportador Offline de Backup do WhatsApp (.txt/.zip) para PDF Pesquisável",
		description:
			"Converte backups oficiais exportados pelo próprio usuário (.txt ou .zip) em documento PDF limpo, organizado e pesquisável no formato brasileiro DD/MM/AAAA, sem uso de bots.",
		keywords:
			"whatsapp backup conversa txt zip pdf pesquisavel data dd/mm/aaaa comprovante atendimento sem bots",
	},
	{
		id: 6,
		code: "#6",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Navegador (Offline)",
		title: "Gerador Offline de Orçamento e Proposta Comercial em PDF",
		description:
			"Monta propostas e orçamentos de página única limpa em pt-BR com CPF/CNPJ, condições claras, validade e valor escrito também por extenso — sem marca d’água e sem login.",
		keywords:
			"orcamento proposta comercial pdf pagina unica cpf cnpj valor por extenso autonomo prestador servico sem marca dagua",
	},
	{
		id: 7,
		code: "#7",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Navegador (Offline)",
		title:
			"Recortador Offline Ilimitado de Etiquetas 100×150 mm de Marketplace",
		description:
			"Ajusta folhas de envio do Mercado Livre, Shopee e Correios para impressão térmica 100×150 mm com remoção opcional da Declaração de Conteúdo, sem enviar dados de clientes.",
		keywords:
			"etiquetas envio 100x150 termica etiquetadora impressora termica mercado livre shopee correios declaracao conteudo marketplace e-commerce",
	},
	{
		id: 8,
		code: "#8",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Extensão Auditada",
		title:
			"Captura de Rolagem Aninhada, Tarja LGPD Irreversível e PDF Vetorial",
		description:
			"Extensão aberta e auditada para capturar páginas longas, sistemas internos e conversas completas de IA, aplicando tarja irreversível LGPD e salvando em PDF vetorial com texto selecionável.",
		keywords:
			"captura tela print rolagem longa aninhada tarja lgpd ocultacao dados sensiveis conversas ia pdf vetorial extensao",
	},
	{
		id: 9,
		code: "#9",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Desktop Windows",
		title:
			"Extrator Offline em Lote de OCR e Tabelas de PDF Escaneado para Excel",
		description:
			"Aplicativo desktop para Windows dedicado a ler em lote notas, recibos e extratos escaneados como imagem (OCR), extraindo tabelas direto para o Excel sem nuvem.",
		keywords:
			"ocr pdf escaneado imagem tabela para excel lote notas recibos extratos aplicativo desktop windows",
	},
	{
		id: 10,
		code: "#10",
		wave: "backlog",
		waveLabel: "Backlog Inicial",
		platform: "Decisão por Voto",
		title: "Comparador Visual Offline de PDF ou Auditor de Fórmulas Excel",
		description:
			"Ferramenta de foco único a definir pelo voto direto da audiência: comparação lado a lado entre versões de documentos PDF ou auditoria visual de fórmulas e erros em planilhas Excel.",
		keywords:
			"comparador visual pdf versoes contrato auditor formulas excel voto audiencia escolha",
	},
];

export const ROUTE_CONFIGS = {
	"open-tool-1": {
		title: "Abrir Ferramenta #1 — QR Code Estático Permanente",
		badge: "Unidade Aprovada #1",
		description:
			"Esta ação navega diretamente para a aplicação independente do Gerador Permanente de QR Code Estático (Sem PIX), publicada como unidade estática separada para manter carregamento instantâneo e funcionamento 100% offline.",
		routeText: SITE_CONFIG.toolOneRelativePath,
		copyValue: SITE_CONFIG.toolOneRelativePath,
		copyButtonLabel: "Copiar rota relativa",
		note: "Zero login · Zero redirecionamento · Exportação vetorial SVG, PNG e PDF.",
	},
	"github-tool-1": {
		title: "Código-Fonte Aberto (Licença MIT)",
		badge: "Repositório Público",
		description:
			"Todo o código das ferramentas públicas da A Máquina Mente é aberto, auditável e livre de dependências ocultas, permitindo uso local permanente e inspeção técnica independente.",
		routeText: SITE_CONFIG.externalUrls.toolOneRepo,
		copyValue: SITE_CONFIG.externalUrls.toolOneRepo,
		copyButtonLabel: "Copiar endereço do repositório",
		actionUrl: SITE_CONFIG.externalUrls.toolOneRepo,
		actionLabel: "Abrir repositório no GitHub",
		note: "Licença MIT: uso comercial e pessoal livre, sem travas proprietárias.",
	},
	"video-tool-1": {
		title: "Vídeo de Demonstração e Votação no Canal",
		badge: "Em produção",
		description:
			"O vídeo oficial do Episódio #1 ainda está em produção. Acompanhe o canal oficial da A Máquina Mente no YouTube para assistir ao lançamento e votar nos próximos itens da fila aberta.",
		routeText: SITE_CONFIG.externalUrls.youtubeChannel,
		copyValue: "Quero votar na próxima ferramenta aberta da A Máquina Mente!",
		copyButtonLabel: "Copiar lembrete de voto",
		actionUrl:
			SITE_CONFIG.externalUrls.toolOneVideo ||
			SITE_CONFIG.externalUrls.youtubeChannel,
		actionLabel: "Abrir canal no YouTube",
		note: "Assim que o Episódio #1 for publicado, o link direto substituirá o atalho do canal.",
	},
	"video-tool-2": {
		title: "Vídeo de Demonstração e Votação no Canal",
		badge: "Em produção",
		description:
			"O vídeo oficial da Ferramenta #2 ainda está em produção. Acompanhe o canal oficial da A Máquina Mente no YouTube para assistir à demonstração e votar nos próximos itens da fila aberta.",
		routeText: SITE_CONFIG.externalUrls.youtubeChannel,
		copyValue: "Quero votar na próxima ferramenta aberta da A Máquina Mente!",
		copyButtonLabel: "Copiar lembrete de voto",
		actionUrl:
			SITE_CONFIG.externalUrls.toolTwoVideo ||
			SITE_CONFIG.externalUrls.youtubeChannel,
		actionLabel: "Abrir canal no YouTube",
		note: "Assim que o vídeo da Ferramenta #2 for publicado, o link direto substituirá o atalho do canal.",
	},
	"youtube-voting": {
		title: "Como Votar pela Fila Pública no YouTube",
		badge: "Votação Coletiva",
		description:
			"Para ajudar a definir qual ferramenta gratuita sobe na fila de produção, comente nos vídeos do canal informando o número do projeto (#3 a #10) e o impacto prático no seu trabalho.",
		routeText:
			'Modelo sugerido: "Voto no #3 (Estúdio Offline em Lote para Fotos de Produto) — enfrento esse problema toda semana."',
		copyValue:
			"Voto no #3 (Estúdio Offline em Lote para Fotos de Produto) — enfrento esse problema toda semana.",
		copyButtonLabel: "Copiar modelo de comentário",
		actionUrl: SITE_CONFIG.externalUrls.youtubeChannel,
		actionLabel: "Abrir canal no YouTube",
		note: "Dores coletivas recorrentes entram na fila aberta; fluxos exclusivos de uma empresa vão para Serviços Sob Medida.",
	},
	"telegram-community": {
		title: "Comunidade Aberta no Telegram",
		badge: "Telegram Oficial",
		description:
			"Canal público para receber avisos de novos lançamentos abertos, votar nas enquetes de desempate da Agenda Pública e encaminhar resumos da Triagem Sob Medida.",
		routeText: SITE_CONFIG.externalUrls.telegramCommunity,
		copyValue: SITE_CONFIG.externalUrls.telegramCommunity,
		copyButtonLabel: "Copiar endereço do canal",
		actionUrl: SITE_CONFIG.externalUrls.telegramCommunity,
		actionLabel: "Abrir comunidade no Telegram",
		note: "Acesso livre, sem robôs não oficiais e sem spam.",
	},
	"sponsorship-inquiry": {
		title: "Diretrizes para Patrocínios e Divulgação Alinhada",
		badge: "Parcerias Comerciais",
		description:
			"Aceitamos consultas de empresas cujos produtos ou serviços respeitem o consumidor brasileiro, não utilizem práticas enganosas e agreguem valor técnico real a profissionais e pequenos negócios.",
		routeText:
			"Assunto para contato comercial: [Patrocínio Alinhado] Nome da Empresa + Produto + Público-alvo",
		copyValue:
			"[Patrocínio Alinhado] Empresa: | Produto/Serviço: | Como ajuda profissionais no Brasil:",
		copyButtonLabel: "Copiar roteiro de consulta",
		note: "Independência editorial absoluta: ferramentas abertas nunca recebem bloqueios pagos nem telemetria comercial.",
	},
};
